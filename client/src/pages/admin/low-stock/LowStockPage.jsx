import { useMemo, useState } from 'react';
import { CheckCircle2, TriangleAlert } from 'lucide-react';
import { EmptyState } from '../../../components/common/EmptyState.jsx';
import { ErrorState } from '../../../components/common/ErrorState.jsx';
import { PageHeader } from '../../../components/common/PageHeader.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { TableSkeleton } from '../../../components/ui/Skeleton.jsx';
import { useLowStock } from '../../../features/admin/queries.js';
import { LowStockCard, LowStockTable } from './LowStockList.jsx';

const LIMIT = 200;

export default function LowStockPage() {
  const [severity, setSeverity] = useState('all');
  const query = useLowStock(LIMIT);

  const items = useMemo(() => query.data ?? [], [query.data]);
  const counts = useMemo(
    () => ({
      LOW: items.filter((item) => item.severity === 'LOW').length,
      CRITICAL: items.filter((item) => item.severity === 'CRITICAL').length,
    }),
    [items],
  );
  const visible = severity === 'all' ? items : items.filter((item) => item.severity === severity);
  const loading = query.isPending;

  return (
    <div>
      <PageHeader
        title="Low stock alerts"
        description="Active products whose available metres have fallen below their minimum stock level."
      />

      <div className="mb-4 flex flex-col gap-3 rounded-card border border-surface-border bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="danger">
            <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
            {counts.CRITICAL} critical
          </Badge>
          <Badge tone="warning">{counts.LOW} low</Badge>
          <span className="text-xs text-ink-muted">
            {items.length} product{items.length === 1 ? '' : 's'} below minimum in total
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="low-stock-severity" className="text-xs font-medium text-ink-muted">
            Severity
          </label>
          <Select
            id="low-stock-severity"
            value={severity}
            onChange={(event) => setSeverity(event.target.value)}
            className="min-w-36"
          >
            <option value="all">All severities</option>
            <option value="CRITICAL">Critical only</option>
            <option value="LOW">Low only</option>
          </Select>
        </div>
      </div>

      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : loading ? (
        <Card padding="none">
          <div className="p-4">
            <TableSkeleton rows={8} cols={6} />
          </div>
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-6 w-6" aria-hidden="true" />}
          title="All products are above their minimum stock"
          description="Nothing needs replenishing right now. Alerts appear here as soon as available metres fall below a product's minimum."
          action={
            <Button variant="outline" onClick={() => query.refetch()}>
              Refresh
            </Button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-6 w-6" aria-hidden="true" />}
          title={`No ${severity.toLowerCase()} stock alerts`}
          description="Try a different severity to see the other products that need replenishing."
          action={
            <Button variant="outline" onClick={() => setSeverity('all')}>
              Show all severities
            </Button>
          }
        />
      ) : (
        <Card padding="none">
          <div className="hidden md:block">
            <LowStockTable items={visible} />
          </div>
          <div className="grid gap-3 p-4 md:hidden">
            {visible.map((item) => (
              <LowStockCard key={item.productId} item={item} />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
