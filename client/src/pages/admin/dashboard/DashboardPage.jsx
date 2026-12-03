import { Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { PackagePlus } from 'lucide-react';
import { ErrorState } from '../../../components/common/ErrorState.jsx';
import { PageHeader } from '../../../components/common/PageHeader.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { useDashboardSummary, useLowStock, useRecentMovements } from '../../../features/admin/queries.js';
import { KpiGrid } from './KpiGrid.jsx';
import { LowStockAlert, LowStockPanel } from './LowStockPanel.jsx';
import { QuickActions } from './QuickActions.jsx';
import { RecentMovements } from './RecentMovements.jsx';

const DashboardCharts = lazy(() => import('./DashboardCharts.jsx'));

function ChartsFallback() {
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
        <div className="xl:col-span-2">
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
