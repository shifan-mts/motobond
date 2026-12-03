import { Pencil, Power } from 'lucide-react';
import { StatusBadge } from '../../../components/common/StatusBadge.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { formatINR, formatMetres } from '../../../lib/format.js';

export function ProductCard({ product, onEdit, onToggleActive }) {
  return (
    <Card padding="md" className={product.isActive ? undefined : 'opacity-70'}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wide text-ink-muted">{product.sku}</p>
          <h3 className="mt-0.5 text-sm font-semibold text-brand-900">{product.name}</h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            {product.brand} · {product.widthMm} × {product.thicknessMm} mm
          </p>
        </div>
        <StatusBadge status={product.isActive ? 'ACTIVE' : 'INACTIVE'} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge tone="neutral">{product.category}</Badge>
        <Badge tone="neutral">Roll {formatMetres(product.standardRollLengthM)}</Badge>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        <div>
          <dt className="text-ink-muted">Available</dt>
          <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-brand-900">
            {formatMetres(product.stock.availableMetres)}
            <StatusBadge status={product.stock.severity} />
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted">Minimum</dt>
          <dd className="mt-0.5 font-medium text-brand-900">{formatMetres(product.minStockM)}</dd>
        </div>
        <div>
          <dt className="text-ink-muted">Purchase / sale</dt>
          <dd className="mt-0.5 font-medium text-brand-900">
            {formatINR(product.purchasePricePerMetre)} / {formatINR(product.sellingPricePerMetre)}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted">Rolls in stock</dt>
          <dd className="mt-0.5 font-medium text-brand-900">{product.stock.availableRolls}</dd>
        </div>
      </dl>

      <div className="mt-3 flex items-center gap-2 border-t border-surface-border pt-3">
        <Button variant="outline" size="sm" onClick={() => onEdit(product)} leftIcon={<Pencil className="h-3.5 w-3.5" />}>
          Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onToggleActive(product)}
          leftIcon={<Power className="h-3.5 w-3.5" />}
          className={product.isActive ? 'text-danger hover:bg-red-50' : undefined}
        >
          {product.isActive ? 'Deactivate' : 'Activate'}
        </Button>
      </div>
    </Card>
  );
}
