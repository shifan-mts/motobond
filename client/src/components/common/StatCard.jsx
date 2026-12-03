import { cn } from '../../lib/cn.js';

const TONE = {
  neutral: 'bg-brand-50 text-brand-700',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-700',
};

export function StatCard({ label, value, hint, icon, tone = 'neutral', loading = false }) {
  return (
    <div className="card-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{label}</p>
        {icon && (
          <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg', TONE[tone] || TONE.neutral)}>
            {icon}
          </span>
        )}
      </div>
      {loading ? (
        <div className="mt-3 h-8 w-24 animate-pulse rounded bg-slate-200/80" />
      ) : (
        <p className="mt-2 text-2xl font-semibold tabular-nums text-brand-900">{value}</p>
      )}
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}
