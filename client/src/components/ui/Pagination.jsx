import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/cn.js';

function pageWindow(page, totalPages) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  return [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
}

export function Pagination({ page = 1, totalPages = 1, onPageChange, total }) {
  if (!totalPages || totalPages <= 1) {
    return total !== undefined ? (
      <p className="px-1 py-3 text-xs text-ink-muted">{total} result{total === 1 ? '' : 's'}</p>
    ) : null;
  }

  const pages = pageWindow(page, totalPages);

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 px-1 py-3" aria-label="Pagination">
      {total !== undefined ? (
        <p className="text-xs text-ink-muted">
          Page <span className="font-medium text-brand-900">{page}</span> of {totalPages} · {total} total
        </p>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-surface-border px-2 text-xs font-medium text-brand-800 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:text-ink-soft"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>
        {pages.map((p, index) => {
          const previous = pages[index - 1];
          const gap = previous && p - previous > 1;
          return (
            <span key={p} className="flex items-center gap-1">
              {gap && <span className="px-1 text-xs text-ink-soft">…</span>}
              <button
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === page ? 'page' : undefined}
                className={cn(
                  'h-8 min-w-8 rounded-lg px-2 text-xs font-medium transition',
                  p === page
                    ? 'bg-brand-900 text-white'
                    : 'border border-surface-border text-brand-800 hover:bg-brand-50',
                )}
              >
                {p}
              </button>
            </span>
          );
        })}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-surface-border px-2 text-xs font-medium text-brand-800 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:text-ink-soft"
          aria-label="Next page"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
