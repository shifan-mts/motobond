import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Package, Plus, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '../../../components/common/EmptyState.jsx';
import { ErrorState } from '../../../components/common/ErrorState.jsx';
import { PageHeader } from '../../../components/common/PageHeader.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog.jsx';
import { Pagination } from '../../../components/ui/Pagination.jsx';
import { TableSkeleton } from '../../../components/ui/Skeleton.jsx';
import { ProductFormModal } from '../../../features/products/ProductFormModal.jsx';
import { useProducts, useSetProductActive } from '../../../features/products/index.js';
import { ProductCard } from './ProductCard.jsx';
import { ProductFilters } from './ProductFilters.jsx';
import { ProductsTable } from './ProductsTable.jsx';

const PAGE_SIZE = 20;
const EMPTY_PRODUCTS = [];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('active');
  const [sort, setSort] = useState('name');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Deep link `/admin/products?new=1` opens the create modal and is then
  // removed from the URL, per contracts 5.9.
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setCreateOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const formOpen = createOpen || Boolean(editing);

  const params = useMemo(
    () => ({
      search: search.trim() || undefined,
      category: category || undefined,
      status,
      sort,
      page,
      limit: PAGE_SIZE,
    }),
    [search, category, status, sort, page],
  );

  const query = useProducts(params);
  const setActive = useSetProductActive();
  const products = query.data?.data ?? EMPTY_PRODUCTS;
  const meta = query.data?.meta;
  const loading = query.isPending;
  const hasFilters = Boolean(search.trim()) || Boolean(category) || status !== 'active';

  function changeFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  function clearFilters() {
    setSearch('');
    setCategory('');
    setStatus('active');
    setSort('name');
    setPage(1);
  }

  function openCreate() {
    setCreateOpen(true);
  }

  function closeForm() {
    setCreateOpen(false);
    setEditing(null);
    if (searchParams.has('new')) {
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  }

  async function toggleActive() {
    if (!confirming) return;
    try {
      await setActive.mutateAsync({ id: confirming.id, active: !confirming.isActive });
      toast.success(
        confirming.isActive
          ? `${confirming.name} deactivated.`
          : `${confirming.name} reactivated.`,
      );
      setConfirming(null);
    } catch (error) {
      toast.error(error && error.message ? error.message : 'Could not update the product.');
    }
  }

  return (
    <div>
      <PageHeader
        title="Products"
        description="The tape catalogue. Stock is derived from individual rolls, so product numbers update as soon as stock moves."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Add product
          </Button>
        }
      />

      <ProductFilters
        search={search}
        category={category}
        status={status}
        sort={sort}
        onSearch={(value) => changeFilter(setSearch, value)}
        onCategory={(value) => changeFilter(setCategory, value)}
        onStatus={(value) => changeFilter(setStatus, value)}
        onSort={(value) => changeFilter(setSort, value)}
      />

      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : loading ? (
        <Card padding="none">
          <div className="p-4">
            <TableSkeleton rows={8} cols={6} />
          </div>
        </Card>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" aria-hidden="true" />}
          title={hasFilters ? 'No products match these filters' : 'No products yet'}
          description={
            hasFilters
              ? 'Try a different search, category or status, or clear the filters to see the full catalogue.'
              : 'Add the first product to start receiving rolls into inventory.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={clearFilters} leftIcon={<RotateCcw className="h-4 w-4" />}>
                Clear filters
              </Button>
            ) : (
              <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
                Add product
              </Button>
            )
          }
        />
      ) : (
        <Card padding="none">
          <div className="hidden md:block">
            <ProductsTable products={products} onEdit={setEditing} onToggleActive={setConfirming} />
          </div>
          <div className="grid gap-3 p-4 md:hidden">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={setEditing}
                onToggleActive={setConfirming}
              />
            ))}
          </div>
          <div className="border-t border-surface-border px-4">
            <Pagination
              page={page}
              totalPages={meta?.totalPages ?? 1}
              total={meta?.total}
              onPageChange={setPage}
            />
          </div>
        </Card>
      )}

      <ProductFormModal open={formOpen} product={editing} onClose={closeForm} />

      <ConfirmDialog
        open={Boolean(confirming)}
        onCancel={() => setConfirming(null)}
        onConfirm={toggleActive}
        title={confirming?.isActive ? 'Deactivate product?' : 'Reactivate product?'}
        message={
          confirming?.isActive
            ? `${confirming.name} will stop accepting receipts and cuts. Its rolls and history stay intact, and you can reactivate it at any time.`
            : `${confirming?.name} will accept receipts and cuts again and reappear in the employee product list.`
        }
        confirmLabel={confirming?.isActive ? 'Deactivate' : 'Activate'}
        tone={confirming?.isActive ? 'danger' : 'primary'}
        loading={setActive.isPending}
      />
    </div>
  );
}
