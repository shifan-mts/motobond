import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, Eye, PackagePlus, Scissors, SearchX, TriangleAlert } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader.jsx';
import { SearchInput } from '../../../components/common/SearchInput.jsx';
import { EmptyState } from '../../../components/common/EmptyState.jsx';
import { ErrorState } from '../../../components/common/ErrorState.jsx';
import { RollProgress } from '../../../components/common/RollProgress.jsx';
import { StatusBadge } from '../../../components/common/StatusBadge.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { Drawer } from '../../../components/ui/Drawer.jsx';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table.jsx';
import { Pagination } from '../../../components/ui/Pagination.jsx';
import { TableSkeleton } from '../../../components/ui/Skeleton.jsx';
import { Seo } from '../../../seo/Seo.jsx';
import { formatMetres, formatNumber } from '../../../lib/format.js';
import { usePortalBase } from '../../../lib/hooks.js';
import { CATEGORIES, categoryChip } from '../../../config/categories.js';
import {
  useProducts,
  useProductRolls,
  RollList,
  AdjustRollDialog,
  DamageRollDialog,
} from '../../../features/inventory/index.js';

const PAGE_SIZE = 12;

export default function InventoryPage() {
  const base = usePortalBase();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [openProduct, setOpenProduct] = useState(null);
  const [rollStatus, setRollStatus] = useState('AVAILABLE');
  const [adjustRoll, setAdjustRoll] = useState(null);
  const [damageRoll, setDamageRoll] = useState(null);

  const rollsQuery = useProductRolls(openProduct ? openProduct.id : '', rollStatus);
  const rolls = rollsQuery.data || [];

  const params = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      sort: '-availableMetres',
      ...(search ? { search } : {}),
      ...(category ? { category } : {}),
      ...(lowStockOnly ? { lowStock: 'true' } : {}),
    }),
    [page, search, category, lowStockOnly],
  );

  const query = useProducts(params);
  const products = (query.data && query.data.data) || [];
  const meta = query.data && query.data.meta;

  function updateFilter(setter) {
    return (value) => {
      setter(value);
      setPage(1);
    };
  }

  const hasFilters = Boolean(search || category || lowStockOnly);

  return (
    <>
      <Seo title="Inventory" description="Browse available tape inventory." path="/employee/inventory" noIndex />
      <PageHeader
        title="Inventory"
        description="Live stock derived from individual rolls. Available metres exclude depleted and damaged rolls."
        actions={
          <>
            <Link
              to={`${base}/stock-in`}
              className="inline-flex h-10 items-center gap-2 rounded-input bg-accent-500 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-accent-600"
            >
              <PackagePlus className="h-4 w-4" aria-hidden="true" />
              Add stock
            </Link>
            <Link
              to={`${base}/cut`}
              className="inline-flex h-10 items-center gap-2 rounded-input border border-surface-border bg-white px-4 text-sm font-medium text-brand-900 transition hover:bg-brand-50"
            >
              <Scissors className="h-4 w-4" aria-hidden="true" />
              Cut tape
            </Link>
          </>
        }
      />

      <Card padding="md" className="mb-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput
            value={search}
            onChange={updateFilter(setSearch)}
            placeholder="Search product name or SKU…"
            className="lg:max-w-sm lg:flex-1"
          />
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={category}
              onChange={(event) => updateFilter(setCategory)(event.target.value)}
              className="input-base h-10 w-auto min-w-[180px] pr-8"
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => updateFilter(setLowStockOnly)(!lowStockOnly)}
              aria-pressed={lowStockOnly}
              className={`inline-flex h-10 items-center gap-1.5 rounded-input border px-3 text-sm font-medium transition ${
                lowStockOnly
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-surface-border bg-white text-brand-800 hover:bg-brand-50'
              }`}
            >
              <TriangleAlert className="h-4 w-4" aria-hidden="true" />
              Low stock only
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('');
                  setLowStockOnly(false);
                  setPage(1);
                }}
                className="h-10 rounded-input px-2 text-xs font-medium text-ink-muted underline decoration-brand-200 underline-offset-4 hover:text-brand-900"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </Card>

      {query.isLoading && (
        <Card>
          <TableSkeleton rows={8} cols={6} />
        </Card>
      )}

      {query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}

      {!query.isLoading && !query.isError && products.length === 0 && (
        <EmptyState
          icon={hasFilters ? <SearchX className="h-5 w-5" /> : <Boxes className="h-5 w-5" />}
          title={hasFilters ? 'No products match these filters' : 'No products yet'}
          description={
            hasFilters
              ? 'Try a different search, category or turn off the low-stock filter.'
              : 'Products are added by the admin team. Once a product exists, you can receive stock here.'
          }
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('');
                  setLowStockOnly(false);
                  setPage(1);
                }}
                className="rounded-input border border-surface-border px-3 py-2 text-sm font-medium text-brand-800 hover:bg-brand-50"
              >
                Clear filters
              </button>
            ) : (
              <Link to="/admin/products?new=1" className="rounded-input bg-brand-900 px-3 py-2 text-sm font-medium text-white">
                Add a product
              </Link>
            )
          }
        />
      )}

      {!query.isLoading && !query.isError && products.length > 0 && (
        <>
          <Card padding="none" className="hidden md:block">
            <Table caption="Inventory by product">
              <THead>
                <TR>
                  <TH>Product</TH>
                  <TH>Category</TH>
                  <TH numeric>Available</TH>
                  <TH numeric>Min stock</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {products.map((product) => (
                  <TR key={product.id}>
                    <TD>
                      <p className="max-w-[280px] truncate font-medium text-brand-900" title={product.name}>
                        {product.name}
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted">{product.sku}</p>
                    </TD>
                    <TD>
                      <span className={`chip ${categoryChip(product.category)}`}>{product.category}</span>
                    </TD>
                    <TD numeric>
                      <p className="font-semibold text-brand-900">{formatMetres(product.stock.availableMetres)}</p>
                      <p className="text-[11px] text-ink-muted">
                        {formatNumber(product.stock.availableRolls)} roll
                        {product.stock.availableRolls === 1 ? '' : 's'}
                      </p>
                    </TD>
                    <TD numeric className="text-ink-muted">
                      {formatMetres(product.minStockM)}
                    </TD>
                    <TD>
                      <StatusBadge status={product.stock.isLowStock ? product.stock.severity : 'OK'} />
                    </TD>
                    <TD>
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenProduct(product);
                            setRollStatus('AVAILABLE');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-surface-border px-2 py-1 text-xs font-medium text-brand-800 transition hover:bg-brand-50"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Rolls
                        </button>
                        <Link
                          to={`${base}/stock-in?product=${product.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-surface-border px-2 py-1 text-xs font-medium text-brand-800 transition hover:bg-brand-50"
                        >
                          <PackagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add
                        </Link>
                        <Link
                          to={`${base}/cut?product=${product.id}`}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition ${
                            product.stock.availableMetres > 0
                              ? 'border-surface-border text-brand-800 hover:bg-brand-50'
                              : 'pointer-events-none border-surface-border text-ink-soft opacity-60'
                          }`}
                          aria-disabled={product.stock.availableMetres <= 0}
                        >
                          <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                          Cut
                        </Link>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </Card>

          <div className="space-y-3 md:hidden">
            {products.map((product) => (
              <div key={product.id} className="card-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-brand-900">{product.name}</p>
                    <p className="font-mono text-[11px] text-ink-muted">{product.sku}</p>
                  </div>
                  <StatusBadge status={product.stock.isLowStock ? product.stock.severity : 'OK'} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-ink-soft">Available</p>
                    <p className="font-semibold tabular-nums text-brand-900">{formatMetres(product.stock.availableMetres)}</p>
                    <p className="text-[11px] text-ink-muted">{product.stock.availableRolls} rolls</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-ink-soft">Min stock</p>
                    <p className="font-medium tabular-nums text-brand-900">{formatMetres(product.minStockM)}</p>
                    <span className={`chip mt-1 ${categoryChip(product.category)}`}>{product.category}</span>
                  </div>
                </div>
                <div className="mt-3">
                  <RollProgress
                    remainingM={product.stock.availableMetres}
                    receivedM={Math.max(product.stock.availableMetres, product.minStockM)}
                    showLabel={false}
                  />
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenProduct(product);
                      setRollStatus('AVAILABLE');
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-surface-border px-3 py-2 text-xs font-medium text-brand-800"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Rolls
                  </button>
                  <Link
                    to={`${base}/stock-in?product=${product.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-surface-border px-3 py-2 text-xs font-medium text-brand-800"
                  >
                    <PackagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add stock
                  </Link>
                  <Link
                    to={`${base}/cut?product=${product.id}`}
                    className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium ${
                      product.stock.availableMetres > 0
                        ? 'border-surface-border text-brand-800'
                        : 'pointer-events-none border-surface-border text-ink-soft opacity-60'
                    }`}
                    aria-disabled={product.stock.availableMetres <= 0}
                  >
                    <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                    Cut
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={meta?.page || page}
            totalPages={meta?.totalPages || 1}
            total={meta?.total}
            onPageChange={setPage}
          />
        </>
      )}

      <Drawer
        open={Boolean(openProduct)}
        onClose={() => setOpenProduct(null)}
        title={openProduct ? openProduct.name : 'Rolls'}
        description={openProduct ? `${openProduct.sku} · ${openProduct.category}` : undefined}
        footer={
          openProduct ? (
            <>
              <Link
                to={`${base}/stock-in?product=${openProduct.id}`}
                className="inline-flex h-10 items-center gap-2 rounded-input border border-surface-border bg-white px-4 text-sm font-medium text-brand-900 transition hover:bg-brand-50"
              >
                <PackagePlus className="h-4 w-4" aria-hidden="true" />
                Add stock
              </Link>
              <Link
                to={`${base}/cut?product=${openProduct.id}`}
                className="inline-flex h-10 items-center gap-2 rounded-input bg-accent-500 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-accent-600"
              >
                <Scissors className="h-4 w-4" aria-hidden="true" />
                Cut tape
              </Link>
            </>
          ) : null
        }
      >
        <div className="mb-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRollStatus('AVAILABLE')}
            aria-pressed={rollStatus === 'AVAILABLE'}
            className={`inline-flex h-9 items-center rounded-input border px-3 text-xs font-medium transition ${
              rollStatus === 'AVAILABLE'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-surface-border bg-white text-brand-800 hover:bg-brand-50'
            }`}
          >
            Available
          </button>
          <button
            type="button"
            onClick={() => setRollStatus('all')}
            aria-pressed={rollStatus === 'all'}
            className={`inline-flex h-9 items-center rounded-input border px-3 text-xs font-medium transition ${
              rollStatus === 'all'
                ? 'border-brand-300 bg-brand-50 text-brand-900'
                : 'border-surface-border bg-white text-brand-800 hover:bg-brand-50'
            }`}
          >
            All rolls
          </button>
        </div>

        {rollsQuery.isLoading && (
          <div className="space-y-3" role="status" aria-label="Loading rolls">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-card bg-slate-200/70" />
            ))}
          </div>
        )}

        {rollsQuery.isError && <ErrorState error={rollsQuery.error} onRetry={() => rollsQuery.refetch()} />}

        {rollsQuery.isSuccess && (
          <RollList
            rolls={rolls}
            onAdjust={(roll) => setAdjustRoll(roll)}
            onDamage={(roll) => setDamageRoll(roll)}
            emptyMessage={
              rollStatus === 'AVAILABLE'
                ? 'No available rolls for this product.'
                : 'No rolls have been received for this product yet.'
            }
          />
        )}
      </Drawer>

      <AdjustRollDialog open={Boolean(adjustRoll)} roll={adjustRoll} onClose={() => setAdjustRoll(null)} />
      <DamageRollDialog open={Boolean(damageRoll)} roll={damageRoll} onClose={() => setDamageRoll(null)} />
    </>
  );
}
