import { cn } from '../../lib/cn.js';

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-md bg-slate-200/80', className)} aria-hidden="true" />;
}

export function TableSkeleton({ rows = 5, cols = 4, className }) {
  return (
    <div className={cn('space-y-2', className)} role="status" aria-label="Loading table">
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }).map((_, index) => (
          <Skeleton key={`h-${index}`} className="h-3 w-2/3" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={`r-${rowIndex}`}
          className="grid gap-3 border-t border-surface-border/70 py-3"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }).map((_, colIndex) => (
            <Skeleton key={`c-${rowIndex}-${colIndex}`} className={colIndex === 0 ? 'h-4 w-4/5' : 'h-4 w-2/3'} />
          ))}
        </div>
      ))}
    </div>
  );
}
