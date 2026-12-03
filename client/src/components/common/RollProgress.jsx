import { formatMetres } from '../../lib/format.js';

export function RollProgress({ remainingM = 0, receivedM = 0, showLabel = true }) {
  const ratio = receivedM > 0 ? Math.max(0, Math.min(1, remainingM / receivedM)) : 0;
  const percent = Math.round(ratio * 100);
  const bar =
    ratio > 0.5 ? 'bg-emerald-500' : ratio >= 0.2 ? 'bg-amber-500' : 'bg-red-500';
  const text = ratio > 0.5 ? 'text-emerald-700' : ratio >= 0.2 ? 'text-amber-700' : 'text-red-700';

  return (
    <div className="min-w-[120px]">
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={`${formatMetres(remainingM)} remaining of ${formatMetres(receivedM)}`}
      >
        <div className={`h-full rounded-full ${bar} transition-all`} style={{ width: `${percent}%` }} />
      </div>
      {showLabel && (
        <p className={`mt-1 text-[11px] font-medium ${text}`}>
          {formatMetres(remainingM)} <span className="font-normal text-ink-soft">/ {formatMetres(receivedM)}</span>
        </p>
      )}
    </div>
  );
}
