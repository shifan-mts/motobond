import { useMemo, useState } from 'react';
import { ArrowRight, Download, History as HistoryIcon, SearchX } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader.jsx';
import { SearchInput } from '../../../components/common/SearchInput.jsx';
import { EmptyState } from '../../../components/common/EmptyState.jsx';
import { ErrorState } from '../../../components/common/ErrorState.jsx';
import { StatusBadge } from '../../../components/common/StatusBadge.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table.jsx';
import { Pagination } from '../../../components/ui/Pagination.jsx';
import { TableSkeleton } from '../../../components/ui/Skeleton.jsx';
import { Seo } from '../../../seo/Seo.jsx';
import { formatDateTime, formatMetres } from '../../../lib/format.js';
import { useTransactions } from '../../../features/inventory/index.js';

const TYPES = ['RECEIPT', 'CUT', 'ADJUSTMENT', 'DAMAGE'];

function signedQuantity(txn) {
  if (txn.type === 'RECEIPT') return txn.quantityM;
  if (txn.type === 'CUT' || txn.type === 'DAMAGE') return -txn.quantityM;
  return txn.afterM - txn.beforeM;
}

function csvCell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function downloadCsv(rows) {
  const header = [
    'Date and time',
    'Type',
    'Product SKU',
    'Product',
    'Roll code',
    'Quantity (m)',
    'Before (m)',
    'After (m)',
    'Vendor or reference',
    'Performed by',
  ];
  const lines = rows.map((txn) =>
    [
      formatDateTime(txn.createdAt),
      txn.type,
      txn.product.sku,
      txn.product.name,
      txn.rollCode,
      signedQuantity(txn),
      txn.beforeM,
      txn.afterM,
      txn.vendor ? txn.vendor.name : txn.reference || txn.notes || '',
      txn.performedBy,
    ]
      .map(csvCell)
      .join(','),
  );
  const csv = [header.join(','), ...lines].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `motobond-history-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function HistoryPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);

  const params = useMemo(
    () => ({
      page,
      limit: 20,
      ...(search ? { search } : {}),
      ...(type ? { type } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    }),
    [page, search, type, from, to],
  );

  const query = useTransactions(params);
  const transactions = (query.data && query.data.data) || [];
  const meta = query.data && query.data.meta;
  const hasFilters = Boolean(search || type || from || to);

  function clearFilters() {
    setSearch('');
    setType('');
    setFrom('');
    setTo('');
    setPage(1);
  }

  return (
    <>
      <Seo title="History" description="Browse every stock movement." path="/employee/history" noIndex />
      <PageHeader
        title="Movement history"
        description="An append-only ledger of every receipt, cut, adjustment and damage event, newest first."
        actions={
          <Button
            variant="outline"
            size="md"
            disabled={transactions.length === 0}
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() => downloadCsv(transactions)}
          >
            Export CSV
          </Button>
        }
      />

      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_auto]">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search roll, SKU or product…"
          />
          <select
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setPage(1);
            }}
            className="input-base h-10"
            aria-label="Filter by movement type"
          >
            <option value="">All types</option>
            {TYPES.map((item) => (
              <option key={item} value={item}>
                {item.charAt(0) + item.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
          <label className="flex flex-col gap-1 text-[11px] font-medium uppercase tracking-wide text-ink-soft">
            From
            <input
              type="date"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value);
                setPage(1);
              }}
              className="input-base h-10 text-sm font-normal normal-case tracking-normal text-ink"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] font-medium uppercase tracking-wide text-ink-soft">
            To
            <input
              type="date"
              value={to}
              onChange={(event) => {
                setTo(event.target.value);
                setPage(1);
              }}
              className="input-base h-10 text-sm font-normal normal-case tracking-normal text-ink"
            />
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasFilters}
              className="h-10 rounded-input px-3 text-xs font-medium text-ink-muted underline decoration-brand-200 underline-offset-4 transition hover:text-brand-900 disabled:cursor-not-allowed disabled:no-underline disabled:opacity-50"
            >
              Clear
            </button>
          </div>
        </div>
      </Card>

      {query.isLoading && (
        <Card>
          <TableSkeleton rows={8} cols={7} />
        </Card>
      )}

      {query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}

      {!query.isLoading && !query.isError && transactions.length === 0 && (
        <EmptyState
          icon={hasFilters ? <SearchX className="h-5 w-5" /> : <HistoryIcon className="h-5 w-5" />}
          title={hasFilters ? 'No movements match these filters' : 'No movements yet'}
          description={
            hasFilters
              ? 'Try a wider date range, different type or clear the search.'
              : 'Receipts, cuts and adjustments will appear here as soon as stock moves.'
          }
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-input border border-surface-border px-3 py-2 text-sm font-medium text-brand-800 hover:bg-brand-50"
              >
                Clear filters
              </button>
            ) : null
          }
        />
      )}

      {!query.isLoading && !query.isError && transactions.length > 0 && (
        <>
          <Card padding="none" className="hidden lg:block">
            <Table caption="Stock movement history">
              <THead>
                <TR>
                  <TH>When</TH>
                  <TH>Type</TH>
                  <TH>Product</TH>
                  <TH>Roll</TH>
                  <TH numeric>Qty</TH>
                  <TH numeric>Balance</TH>
                  <TH>Reference</TH>
                  <TH>By</TH>
                </TR>
              </THead>
              <TBody>
                {transactions.map((txn) => (
                  <TR key={txn.id}>
                    <TD className="whitespace-nowrap text-ink-muted">{formatDateTime(txn.createdAt)}</TD>
                    <TD>
                      <StatusBadge status={txn.type} />
                    </TD>
                    <TD>
                      <p className="max-w-[220px] truncate font-medium text-brand-900" title={txn.product.name}>
                        {txn.product.name || '—'}
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted">{txn.product.sku}</p>
                    </TD>
                    <TD mono className="text-xs text-ink-muted">
                      {txn.rollCode}
                    </TD>
                    <TD numeric className="font-medium">
                      {formatMetres(txn.quantityM)}
                    </TD>
                    <TD numeric className="text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        {formatMetres(txn.beforeM)}
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        {formatMetres(txn.afterM)}
                      </span>
                    </TD>
                    <TD className="max-w-[180px] truncate text-xs text-ink-muted" title={txn.reference || txn.notes}>
                      {txn.reference || txn.notes || '—'}
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-ink-muted">{txn.performedBy}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </Card>

          <div className="space-y-3 lg:hidden">
            {transactions.map((txn) => (
              <div key={txn.id} className="card-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-brand-900">{txn.product.name || '—'}</p>
                    <p className="font-mono text-[11px] text-ink-muted">
                      {txn.product.sku} · {txn.rollCode}
                    </p>
                  </div>
                  <StatusBadge status={txn.type} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-ink-soft">Quantity</p>
                    <p className="font-semibold tabular-nums text-brand-900">{formatMetres(txn.quantityM)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-ink-soft">Balance</p>
                    <p className="text-xs tabular-nums text-ink-muted">
                      {formatMetres(txn.beforeM)} → {formatMetres(txn.afterM)}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[11px] text-ink-muted">
                  {formatDateTime(txn.createdAt)} · {txn.performedBy}
                  {txn.reference ? ` · ${txn.reference}` : ''}
                </p>
              </div>
            ))}
          </div>

          <Pagination
            page={meta?.page || page}
            totalPages={meta?.totalPages || 1}
            total={meta?.total}
            onPageChange={setPage}
          />
          {meta && meta.totalPages > 1 && (
            <p className="px-1 text-[11px] text-ink-soft">
              CSV export includes the current page ({transactions.length} of {meta.total} movements). Use the filters or
              page controls to narrow the export.
            </p>
          )}
        </>
      )}
    </>
  );
}
