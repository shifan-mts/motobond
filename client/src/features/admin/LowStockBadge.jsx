import { cn } from '../../lib/cn.js';
import { useDashboardSummary } from './queries.js';

/**
 * Count badge for the admin navigation. The nav item is already a link, so this
 * renders a plain span; the summary query is shared with the dashboard by key.
 */
export function LowStockBadge({ className }) {
  const { data } = useDashboardSummary();
  const count = data ? data.lowStockCount : 0;
  if (!count) return null;

  return (
    <span
      className={cn(
        'inline-flex min-w-5 items-center justify-center rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-amber-800 ring-1 ring-inset ring-amber-300',
        className,
      )}
      aria-label={`${count} product${count === 1 ? '' : 's'} below minimum stock`}
    >
      {count}
    </span>
  );
}
