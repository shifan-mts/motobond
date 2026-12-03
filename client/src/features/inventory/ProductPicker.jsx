import { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown, Package, Search, X } from 'lucide-react';
import { useDebouncedValue } from '../../lib/hooks.js';
import { useProducts } from './queries.js';
import { formatMetres } from '../../lib/format.js';
import { cn } from '../../lib/cn.js';

/**
 * Server-backed product picker. Keeps working with 210+ products by searching
 * the API rather than loading every record into a native select.
 */
export function ProductPicker({ value, onChange, disabled = false, placeholder = 'Search product by name or SKU…' }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search, 300);
  const containerRef = useRef(null);

  const { data, isFetching, isError } = useProducts(
    { search: debounced, status: 'active', limit: 20, page: 1 },
    { enabled: open },
  );

  useEffect(() => {
    if (!open) return undefined;
    function handleClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false);
    }
    function handleKey(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const items = (data && data.data) || [];

  if (value) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-input border border-surface-border bg-white px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            <Package className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-brand-900">{value.name}</p>
            <p className="font-mono text-[11px] text-ink-muted">
              {value.sku} · {formatMetres(value.stock?.availableMetres)} available
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onChange(null);
            setSearch('');
            setOpen(true);
          }}
          disabled={disabled}
          className="rounded-lg p-1.5 text-ink-muted transition hover:bg-slate-100 hover:text-brand-900 disabled:cursor-not-allowed"
          aria-label="Change product"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
        <input
          type="text"
          value={search}
          disabled={disabled}
          onChange={(event) => {
            setSearch(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className="input-base pl-9 pr-9"
          aria-label="Search products"
          aria-expanded={open}
          aria-haspopup="listbox"
          role="combobox"
        />
        <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
      </div>

      {open && (
        <div className="absolute z-30 mt-1 max-h-80 w-full overflow-y-auto rounded-input border border-surface-border bg-white p-1 shadow-pop" role="listbox">
          {isFetching && <p className="px-3 py-2 text-xs text-ink-muted">Searching…</p>}
          {isError && <p className="px-3 py-2 text-xs text-danger">Could not load products.</p>}
          {!isFetching && !isError && items.length === 0 && (
            <p className="px-3 py-3 text-xs text-ink-muted">No active products match this search.</p>
          )}
          {items.map((product) => (
            <button
              key={product.id}
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => {
                onChange(product);
                setOpen(false);
                setSearch('');
              }}
              className={cn(
                'flex w-full items-start justify-between gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-brand-50',
              )}
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-brand-900">{product.name}</span>
                <span className="block font-mono text-[11px] text-ink-muted">
                  {product.sku} · {formatMetres(product.stock?.availableMetres)} available
                </span>
              </span>
              <Check className="mt-1 h-4 w-4 shrink-0 text-transparent" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
