import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, TriangleAlert } from 'lucide-react';
import { StatusBadge } from '../../../components/common/StatusBadge.jsx';
import { ErrorState } from '../../../components/common/ErrorState.jsx';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { formatMetres } from '../../../lib/format.js';

function LowStockRow({ item }) {
  return (
    <li className="flex flex-col gap-2 border-t border-surface-border py-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-medium text-brand-900">{item.name}</span>
          <StatusBadge status={item.severity} />
        </div>
        <p className="mt-0.5 text-xs text-ink-muted">
          <span className="font-mono">{item.sku}</span> · {item.category}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:justify-end sm:gap-5">
        <div className="text-left sm:text-right">
          <p className="text-xs font-medium tabular-nums text-brand-900">
            {formatMetres(item.availableMetres)}
            <span className="font-normal text-ink-muted"> / {formatMetres(item.minStockM)}</span>
          </p>
          <p className="text-[11px] text-danger">Short by {formatMetres(item.shortfallM)}</p>
        </div>
        <Link
          to={`/admin/stock-in?product=${item.productId}`}
          className="inline-flex items-center gap-1 rounded-lg border border-surface-border px-2.5 py-1.5 text-xs font-medium text-brand-800 transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
        >
          Receive stock
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}

export function LowStockPanel({ items, loading, error, onRetry }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle as="h2">Low stock</CardTitle>
          <p className="mt-0.5 text-xs text-ink-muted">
            Products below their minimum stock, biggest shortfall first.
          </p>
        </div>
        <Link
          to="/admin/low-stock"
          className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 transition hover:text-accent-600"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      {error ? (
        <ErrorState error={error} onRetry={onRetry} />
      ) : loading ? (
        <div className="space-y-3" role="status" aria-label="Loading low-stock products">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-4 border-t border-surface-border py-3 first:border-t-0">
              <div className="w-full space-y-2">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-8 w-28 shrink-0" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg bg-emerald-50/60 px-4 py-8 text-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-brand-900">All products are above their minimum stock</p>
          <p className="mt-1 text-xs text-ink-muted">Nothing needs replenishing right now.</p>
        </div>
      ) : (
        <ul className="space-y-0">
          {items.map((item) => (
            <LowStockRow key={item.productId} item={item} />
          ))}
        </ul>
      )}
    </Card>
  );
}

export function LowStockAlert({ count }) {
  if (!count) return null;
  return (
    <Link
      to="/admin/low-stock"
      className="flex items-start gap-3 rounded-card border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900 transition hover:border-amber-400 hover:bg-amber-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 sm:items-center"
    >
      <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 sm:mt-0" aria-hidden="true" />
      <span className="flex-1 text-sm">
        <span className="font-semibold">{count} product{count === 1 ? '' : 's'} below minimum stock.</span>{' '}
        Review the shortfalls and receive stock before production is affected.
      </span>
      <span className="hidden shrink-0 items-center gap-1 text-xs font-semibold sm:inline-flex">
        View alerts
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
