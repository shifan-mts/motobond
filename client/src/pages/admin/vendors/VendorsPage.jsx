import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Eye, Pencil, Power, SearchX, Truck } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader.jsx';
import { SearchInput } from '../../../components/common/SearchInput.jsx';
import { EmptyState } from '../../../components/common/EmptyState.jsx';
import { ErrorState } from '../../../components/common/ErrorState.jsx';
import { StatusBadge } from '../../../components/common/StatusBadge.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog.jsx';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table.jsx';
import { Pagination } from '../../../components/ui/Pagination.jsx';
import { TableSkeleton } from '../../../components/ui/Skeleton.jsx';
import { Seo } from '../../../seo/Seo.jsx';
import {
  VendorFormModal,
  VendorPurchasesDrawer,
  useUpdateVendor,
  useVendors,
} from '../../../features/vendors/index.js';

const PAGE_SIZE = 12;

export default function VendorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('active');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [purchasesFor, setPurchasesFor] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const params = useMemo(
    () => ({ page, limit: PAGE_SIZE, status, ...(search ? { search } : {}) }),
    [page, status, search],
  );

  const query = useVendors(params);
  const update = useUpdateVendor();
  const vendors = (query.data && query.data.data) || [];
  const meta = query.data && query.data.meta;
  const hasFilters = Boolean(search || status !== 'active');

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditing(null);
      setFormOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  async function toggleActive(vendor, isActive) {
    try {
      await update.mutateAsync({ id: vendor.id, body: { isActive } });
      toast.success(isActive ? 'Vendor activated' : 'Vendor deactivated');
      setConfirmTarget(null);
    } catch (error) {
      toast.error(error.message || 'Could not update the vendor.');
    }
  }

  return (
    <>
      <Seo title="Vendors" description="Manage tape suppliers." path="/admin/vendors" noIndex />
      <PageHeader
        title="Vendors"
        description="Suppliers that deliver rolls. Inactive vendors can no longer receive new stock."
        actions={
          <Button
            leftIcon={<Truck className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            New vendor
          </Button>
        }
      />

      <Card className="mb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search vendor, contact or email…"
            className="sm:max-w-sm sm:flex-1"
          />
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="input-base h-10 w-auto min-w-[150px]"
            aria-label="Filter by status"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="all">All statuses</option>
          </select>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatus('active');
                setPage(1);
              }}
              className="text-xs font-medium text-ink-muted underline decoration-brand-200 underline-offset-4 hover:text-brand-900 sm:ml-auto"
            >
              Clear filters
            </button>
          )}
        </div>
      </Card>

      {query.isLoading && (
        <Card>
          <TableSkeleton rows={8} cols={5} />
        </Card>
      )}

      {query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}

      {!query.isLoading && !query.isError && vendors.length === 0 && (
        <EmptyState
          icon={hasFilters ? <SearchX className="h-5 w-5" /> : <Truck className="h-5 w-5" />}
          title={hasFilters ? 'No vendors match these filters' : 'No vendors yet'}
          description={
            hasFilters
              ? 'Adjust the search or status filter.'
              : 'Add the first supplier to start receiving rolls.'
          }
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatus('active');
                  setPage(1);
                }}
                className="rounded-input border border-surface-border px-3 py-2 text-sm font-medium text-brand-800 hover:bg-brand-50"
              >
                Clear filters
              </button>
            ) : (
              <Button
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                New vendor
              </Button>
            )
          }
        />
      )}

      {!query.isLoading && !query.isError && vendors.length > 0 && (
        <>
          <Card padding="none" className="hidden lg:block">
            <Table caption="Vendors">
              <THead>
                <TR>
                  <TH>Vendor</TH>
                  <TH>Contact</TH>
                  <TH>Address</TH>
                  <TH>GST</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {vendors.map((vendor) => (
                  <TR key={vendor.id}>
                    <TD>
                      <p className="font-medium text-brand-900">{vendor.name}</p>
                      <p className="text-[11px] text-ink-muted">{vendor.contactPerson || '—'}</p>
                    </TD>
                    <TD>
                      <p className="text-sm text-brand-900">{vendor.email || '—'}</p>
                      <p className="text-[11px] text-ink-muted">{vendor.phone || ''}</p>
                    </TD>
                    <TD className="max-w-[220px] truncate text-xs text-ink-muted" title={vendor.address}>
                      {vendor.address || '—'}
                    </TD>
                    <TD mono className="text-xs text-ink-muted">
                      {vendor.gstNumber || '—'}
                    </TD>
                    <TD>
                      <StatusBadge status={vendor.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </TD>
                    <TD>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setPurchasesFor(vendor)}
                          className="rounded-lg border border-surface-border p-1.5 text-brand-800 transition hover:bg-brand-50"
                          aria-label={`View purchases from ${vendor.name}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(vendor);
                            setFormOpen(true);
                          }}
                          className="rounded-lg border border-surface-border p-1.5 text-brand-800 transition hover:bg-brand-50"
                          aria-label={`Edit ${vendor.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => (vendor.isActive ? setConfirmTarget(vendor) : toggleActive(vendor, true))}
                          className={`rounded-lg border p-1.5 transition ${
                            vendor.isActive
                              ? 'border-red-200 text-danger hover:bg-red-50'
                              : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          }`}
                          aria-label={vendor.isActive ? `Deactivate ${vendor.name}` : `Activate ${vendor.name}`}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </Card>

          <div className="space-y-3 lg:hidden">
            {vendors.map((vendor) => (
              <div key={vendor.id} className="card-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-brand-900">{vendor.name}</p>
                    <p className="text-[11px] text-ink-muted">{vendor.contactPerson || 'No contact person'}</p>
                  </div>
                  <StatusBadge status={vendor.isActive ? 'ACTIVE' : 'INACTIVE'} />
                </div>
                <div className="mt-3 space-y-1 text-xs text-ink-muted">
                  <p>{vendor.email || '—'}</p>
                  <p>{vendor.phone || ''}</p>
                  <p className="truncate">{vendor.address || '—'}</p>
                  {vendor.gstNumber && <p className="font-mono">GST {vendor.gstNumber}</p>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" leftIcon={<Eye className="h-3.5 w-3.5" />} onClick={() => setPurchasesFor(vendor)}>
                    Purchases
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Pencil className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEditing(vendor);
                      setFormOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant={vendor.isActive ? 'danger' : 'outline'}
                    leftIcon={<Power className="h-3.5 w-3.5" />}
                    onClick={() => (vendor.isActive ? setConfirmTarget(vendor) : toggleActive(vendor, true))}
                  >
                    {vendor.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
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

      <VendorFormModal open={formOpen} onClose={() => setFormOpen(false)} vendor={editing} />
      <VendorPurchasesDrawer
        open={Boolean(purchasesFor)}
        onClose={() => setPurchasesFor(null)}
        vendor={purchasesFor}
      />

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => toggleActive(confirmTarget, false)}
        title="Deactivate vendor?"
        message={
          confirmTarget
            ? `${confirmTarget.name} will no longer receive new stock receipts. Existing rolls and history stay unchanged.`
            : ''
        }
        confirmLabel="Deactivate"
        tone="danger"
        loading={update.isPending}
      />
    </>
  );
}
