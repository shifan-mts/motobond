import { PackageOpen } from 'lucide-react';
import { RollProgress } from '../../components/common/RollProgress.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { formatDate, formatMetres } from '../../lib/format.js';

/**
 * Presentational list of individual rolls. Shared by the inventory drawer and
 * the cut page so the admin portal reuses the exact same markup.
 */
export function RollList({ rolls = [], onAdjust, onDamage, emptyMessage = 'No rolls to show.' }) {
  if (!rolls.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-surface-border bg-white/60 px-6 py-10 text-center">
        <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <PackageOpen className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="text-sm text-ink-muted">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {rolls.map((roll) => {
        const available = roll.status === 'AVAILABLE';
        return (
          <li key={roll.id} className="rounded-card border border-surface-border bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-sm font-medium text-brand-900">{roll.rollCode}</p>
                <p className="truncate text-xs text-ink-muted" title={roll.vendorName}>
                  {roll.vendorName || 'Unknown vendor'}
                </p>
              </div>
              <StatusBadge status={roll.status} />
            </div>

            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] uppercase tracking-wide text-ink-soft">Remaining</span>
                <span className="text-sm font-semibold tabular-nums text-brand-900">
                  {formatMetres(roll.remainingLengthM)}
                </span>
              </div>
              <div className="mt-1">
                <RollProgress remainingM={roll.remainingLengthM} receivedM={roll.receivedLengthM} showLabel={false} />
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="text-ink-soft">Received</dt>
                <dd className="tabular-nums text-ink">{formatMetres(roll.receivedLengthM)}</dd>
              </div>
              <div>
                <dt className="text-ink-soft">Received on</dt>
                <dd className="text-ink">{formatDate(roll.receivedAt)}</dd>
              </div>
            </dl>

            {available && (onAdjust || onDamage) && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-surface-border pt-3">
                {onAdjust && (
                  <Button variant="outline" size="sm" onClick={() => onAdjust(roll)}>
                    Adjust length
                  </Button>
                )}
                {onDamage && (
                  <Button variant="ghost" size="sm" className="text-danger hover:bg-red-50" onClick={() => onDamage(roll)}>
                    Mark damaged
                  </Button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}