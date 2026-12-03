import { Link } from 'react-router-dom';
import { ArrowRight, History } from 'lucide-react';
import { ErrorState } from '../../../components/common/ErrorState.jsx';
import { StatusBadge } from '../../../components/common/StatusBadge.jsx';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { formatDateTime, formatMetres } from '../../../lib/format.js';

function MovementRow({ movement }) {
  return (
    <li className="flex flex-col gap-2 border-t border-surface-border py-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <StatusBadge status={movement.type} className="mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-brand-900">{movement.product.name}</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            <span className="font-mono">{movement.rollCode}</span>
            {movement.reference ? ` · ${movement.reference}` : ''}
          </p>
        </div>
      </div>
      <div className="shrink-0 text-left sm:text-right">
        <p className="text-sm font-medium tabular-nums text-brand-900">
          {formatMetres(movement.quantityM)}
          <span className="ml-1 font-normal text-ink-soft">
            ({formatMetres(movement.beforeM)} → {formatMetres(movement.afterM)})
          </span>
        </p>
        <p className="text-[11px] text-ink-muted">{formatDateTime(movement.createdAt)}</p>
      </div>
    </li>
  );
}

export function RecentMovements({ items, loading, error, onRetry }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle as="h2">Recent stock movements</CardTitle>
          <p className="mt-0.5 text-xs text-ink-muted">Latest receipts, cuts, adjustments and damage.</p>
        </div>
        <Link
          to="/admin/history"
          className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 transition hover:text-accent-600"
        >
          View history
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      {error ? (
        <ErrorState error={error} onRetry={onRetry} />
      ) : loading ? (
        <div className="space-y-3" role="status" aria-label="Loading recent movements">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-4 border-t border-surface-border py-3 first:border-t-0">
              <div className="w-full space-y-2">
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="h-3.5 w-24 shrink-0" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-surface-border px-4 py-8 text-center">
          <History className="h-8 w-8 text-ink-soft" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-brand-900">No stock movements yet</p>
          <p className="mt-1 text-xs text-ink-muted">Receipts and cuts will appear here as the floor works.</p>
        </div>
      ) : (
        <ul>
          {items.map((movement) => (
            <MovementRow key={movement.id} movement={movement} />
          ))}
        </ul>
      )}
    </Card>
  );
}
