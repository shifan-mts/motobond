import { Drawer } from '../../components/ui/Drawer.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { Table, THead, TBody, TR, TH, TD } from '../../components/ui/Table.jsx';
import { formatDate, formatINR, formatMetres, formatNumber } from '../../lib/format.js';
import { useVendorPurchases } from './queries.js';

export function VendorPurchasesDrawer({ open, onClose, vendor }) {
  const query = useVendorPurchases(vendor?.id);
  const data = query.data;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={vendor ? vendor.name : 'Purchases'}
      description="Receipts from this vendor"
      size="lg"
    >
      {query.isLoading && <TableSkeleton rows={8} cols={4} />}
      {query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      {!query.isLoading && !query.isError && data && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard label="Total rolls" value={formatNumber(data.summary.totalRolls)} />
            <StatCard label="Total metres" value={formatMetres(data.summary.totalMetres)} />
            <StatCard label="Total spend" value={formatINR(data.summary.totalSpend)} tone="success" />
            <StatCard
              label="Last purchase"
              value={data.summary.lastPurchaseAt ? formatDate(data.summary.lastPurchaseAt) : '—'}
            />
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-brand-900">By product</h3>
            {data.byProduct.length === 0 ? (
              <EmptyState title="No purchases yet" description="Receipts from this vendor will appear here." />
            ) : (
              <div className="rounded-card border border-surface-border">
                <Table caption="Purchases by product">
                  <THead>
                    <TR>
                      <TH>Product</TH>
                      <TH numeric>Rolls</TH>
                      <TH numeric>Metres</TH>
                      <TH numeric>Spend</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {data.byProduct.map((row) => (
                      <TR key={row.productId}>
                        <TD>
                          <p className="max-w-[220px] truncate text-sm font-medium text-brand-900" title={row.name}>
                            {row.name}
                          </p>
                          <p className="font-mono text-[11px] text-ink-muted">{row.sku}</p>
                        </TD>
                        <TD numeric>{formatNumber(row.rolls)}</TD>
                        <TD numeric>{formatMetres(row.metres)}</TD>
                        <TD numeric>{formatINR(row.spend)}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </div>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-brand-900">Recent receipts</h3>
            {data.receipts.length === 0 ? (
              <p className="text-sm text-ink-muted">No receipts recorded.</p>
            ) : (
              <ul className="divide-y divide-surface-border rounded-card border border-surface-border">
                {data.receipts.map((receipt) => (
                  <li key={`${receipt.rollCode}-${receipt.date}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-ink-muted">{receipt.rollCode}</p>
                      <p className="truncate text-sm text-brand-900">{receipt.name}</p>
                      <p className="text-[11px] text-ink-muted">
                        {formatDate(receipt.date)}
                        {receipt.reference ? ` · ${receipt.reference}` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium tabular-nums text-brand-900">{formatMetres(receipt.lengthM)}</p>
                      <p className="text-[11px] text-ink-muted">{formatINR(receipt.costPerMetre)}/m</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}
