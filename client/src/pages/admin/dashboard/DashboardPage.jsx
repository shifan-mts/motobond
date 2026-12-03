import { Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { PackagePlus } from 'lucide-react';
import { ErrorState } from '../../../components/common/ErrorState.jsx';
import { PageHeader } from '../../../components/common/PageHeader.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { useDashboardSummary, useLowStock, useRecentMovements } from '../../../features/admin/queries.js';
import { KpiGrid } from './KpiGrid.jsx';
import { LowStockAlert, LowStockPanel } from './LowStockPanel.jsx';
import { QuickActions } from './QuickActions.jsx';
import { RecentMovements } from './RecentMovements.jsx';

const DashboardCharts = lazy(() => import('./DashboardCharts.jsx'));

const CHART_CARDS = [
  { title: 'Stock by category', description: 'Available metres held in each tape category.' },
  { title: '14-day movement trend', description: 'Metres received against metres cut each day.' },
];

/** Mirrors the loaded chart cards exactly so the lazy chunk causes no layout shift. */
function ChartsFallback() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {CHART_CARDS.map((card) => (
        <Card key={card.title}>
          <CardHeader>
            <div>
              <CardTitle as="h2">{card.title}</CardTitle>
              <p className="mt-0.5 text-xs text-ink-muted">{card.description}</p>
            </div>
          </CardHeader>
          <div className="h-72 w-full px-2 pb-2" role="status" aria-label={`Loading ${card.title}`}>
            <Skeleton className="h-full w-full" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const summaryQuery = useDashboardSummary();
  const lowStockQuery = useLowStock(8);
  const movementsQuery = useRecentMovements(10);
  const summary = summaryQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Live inventory position across the Motobond Industries warehouse, derived from individual rolls."
        actions={
          <Button
            onClick={() => navigate('/admin/stock-in')}
            leftIcon={<PackagePlus className="h-4 w-4" />}
          >
            Receive stock
          </Button>
        }
      />

      {summaryQuery.isError ? (
        <ErrorState error={summaryQuery.error} onRetry={() => summaryQuery.refetch()} />
      ) : (
        <>
          <LowStockAlert count={summary ? summary.lowStockCount : 0} />
          <KpiGrid summary={summary} loading={summaryQuery.isPending} />
        </>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <LowStockPanel
            items={lowStockQuery.data ?? []}
            loading={lowStockQuery.isPending}
            error={lowStockQuery.error}
            onRetry={() => lowStockQuery.refetch()}
          />
        </div>
        <QuickActions />
      </div>

      <Suspense fallback={<ChartsFallback />}>
        <DashboardCharts />
      </Suspense>

      <RecentMovements
        items={movementsQuery.data ?? []}
        loading={movementsQuery.isPending}
        error={movementsQuery.error}
        onRetry={() => movementsQuery.refetch()}
      />
    </div>
  );
}
