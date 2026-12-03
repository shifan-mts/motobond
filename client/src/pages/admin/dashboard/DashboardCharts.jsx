import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ErrorState } from '../../../components/common/ErrorState.jsx';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { useMovementTrend, useStockByCategory } from '../../../features/admin/queries.js';
import { formatMetres, formatNumber } from '../../../lib/format.js';

const AXIS_TICK = { fontSize: 11, fill: '#64748B' };
const GRID = '#E2E8F0';

function shortDate(value) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', timeZone: 'UTC' });
}

function ChartCard({ title, description, children }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle as="h2">{title}</CardTitle>
          <p className="mt-0.5 text-xs text-ink-muted">{description}</p>
        </div>
      </CardHeader>
      {children}
    </Card>
  );
}

function ChartSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2" role="status" aria-label="Loading charts">
      {[0, 1].map((index) => (
        <Card key={index}>
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-2 h-3 w-56" />
          <Skeleton className="mt-4 h-64 w-full" />
        </Card>
      ))}
    </div>
  );
}

export default function DashboardCharts() {
  const categoriesQuery = useStockByCategory();
  const trendQuery = useMovementTrend(14);

  if (categoriesQuery.isPending && trendQuery.isPending) return <ChartSkeleton />;

  const categories = categoriesQuery.data ?? [];
  const trend = trendQuery.data ?? [];
  const categorySummary = categories
    .map((row) => `${row.category}: ${formatMetres(row.availableMetres)} across ${formatNumber(row.availableRolls)} rolls`)
    .join('; ');
  const trendSummary = trend
    .map((row) => `${shortDate(row.date)} received ${formatMetres(row.receivedM)}, cut ${formatMetres(row.cutM)}`)
    .join('; ');

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title="Stock by category" description="Available metres held in each tape category.">
        {categoriesQuery.isError ? (
          <ErrorState error={categoriesQuery.error} onRetry={() => categoriesQuery.refetch()} />
        ) : categories.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-muted">No stock has been received yet.</p>
        ) : (
          <>
            <div
              className="h-72 w-full"
              role="img"
              aria-label="Bar chart of available metres by product category"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                  <XAxis type="number" tick={AXIS_TICK} tickFormatter={(value) => formatNumber(value)} />
                  <YAxis type="category" dataKey="category" width={128} tick={AXIS_TICK} />
                  <Tooltip
                    formatter={(value) => [formatMetres(value), 'Available']}
                    contentStyle={{ borderRadius: 8, borderColor: GRID, fontSize: 12 }}
                  />
                  <Bar dataKey="availableMetres" name="Available" fill="#33506F" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="sr-only">Stock by category. {categorySummary}.</p>
          </>
        )}
      </ChartCard>

      <ChartCard title="14-day movement trend" description="Metres received against metres cut each day.">
        {trendQuery.isError ? (
          <ErrorState error={trendQuery.error} onRetry={() => trendQuery.refetch()} />
        ) : trend.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-muted">No movements in the last 14 days.</p>
        ) : (
          <>
            <div
              className="h-72 w-full"
              role="img"
              aria-label="Line chart of metres received and cut over the last 14 days"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                  <XAxis dataKey="date" tick={AXIS_TICK} tickFormatter={shortDate} minTickGap={16} />
                  <YAxis tick={AXIS_TICK} tickFormatter={(value) => formatNumber(value)} width={48} />
                  <Tooltip
                    labelFormatter={shortDate}
                    formatter={(value, name) => [formatMetres(value), name]}
                    contentStyle={{ borderRadius: 8, borderColor: GRID, fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="receivedM"
                    name="Received"
                    stroke="#16A34A"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line type="monotone" dataKey="cutM" name="Cut" stroke="#F97316" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="sr-only">Movement trend. {trendSummary}.</p>
          </>
        )}
      </ChartCard>
    </div>
  );
}
