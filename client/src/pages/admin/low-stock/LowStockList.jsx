import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { StatusBadge } from '../../../components/common/StatusBadge.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { Table, TBody, TD, TH, THead, TR } from '../../../components/ui/Table.jsx';
import { formatMetres } from '../../../lib/format.js';

function ReceiveLink({ productId, label = 'Receive stock' }) {
  return (
    <Link
      to={`/admin/stock-in?product=${productId}`}
      className="inline-flex items-center gap-1 rounded-lg border border-surface-border px-2.5 py-1.5 text-xs font-medium text-brand-800 transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
    >
      {label}
      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  );
}

export function LowStockTable({ items }) {
  return (
    <Table caption="Products below minimum stock">
      <THead>
        <TR>
          <TH>Product</TH>
          <TH>SKU</TH>
          <TH>Category</TH>
          <TH numeric>Rolls</TH>
          <TH numeric>Available</TH>
          <TH numeric>Minimum</TH>
          <TH numeric>Shortfall</TH>
          <TH>Severity</TH>
          <TH>Action</TH>
        </TR>
      </THead>
      <TBody>
        {items.map((item) => (
          <TR key={item.productId}>
            <TD className="min-w-[220px] max-w-[320px] font-medium text-brand-900">{item.name}</TD>
            <TD mono className="whitespace-nowrap text-xs">
              {item.sku}
            </TD>
            <TD className="whitespace-nowrap text-xs text-ink-muted">{item.category}</TD>
            <TD numeric>{item.availableRolls}</TD>
            <TD numeric className="font-medium">
              {formatMetres(item.availableMetres)}
            </TD>
            <TD numeric>{formatMetres(item.minStockM)}</TD>
            <TD numeric className="font-medium text-danger">
              {formatMetres(item.shortfallM)}
            </TD>
            <TD>
              <StatusBadge status={item.severity} />
            </TD>
            <TD>
              <ReceiveLink productId={item.productId} />
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}

export function LowStockCard({ item }) {
  return (
    <Card padding="md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-brand-900">{item.name}</h3>
          <p className="mt-0.5 font-mono text-[11px] text-ink-muted">{item.sku}</p>
        </div>
        <StatusBadge status={item.severity} />
      </div>

      <div className="mt-2">
        <Badge tone="neutral">{item.category}</Badge>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <div>
          <dt className="text-ink-muted">Available</dt>
          <dd className="mt-0.5 font-medium text-brand-900">{formatMetres(item.availableMetres)}</dd>
        </div>
        <div>
          <dt className="text-ink-muted">Minimum</dt>
          <dd className="mt-0.5 font-medium text-brand-900">{formatMetres(item.minStockM)}</dd>
        </div>
        <div>
          <dt className="text-ink-muted">Shortfall</dt>
          <dd className="mt-0.5 font-medium text-danger">{formatMetres(item.shortfallM)}</dd>
        </div>
      </dl>

      <div className="mt-3 border-t border-surface-border pt-3">
        <ReceiveLink productId={item.productId} />
      </div>
    </Card>
  );
}
