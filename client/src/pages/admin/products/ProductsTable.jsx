import { Pencil, Power } from 'lucide-react';
import { StatusBadge } from '../../../components/common/StatusBadge.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Table, TBody, TD, TH, THead, TR } from '../../../components/ui/Table.jsx';
import { formatINR, formatMetres } from '../../../lib/format.js';

export function ProductsTable({ products, onEdit, onToggleActive }) {
  return (
    <Table caption="Product catalogue">
      <THead>
        <TR>
          <TH>SKU</TH>
          <TH>Product</TH>
          <TH>Category</TH>
          <TH numeric>Width × thickness</TH>
          <TH>Brand</TH>
          <TH numeric>Roll length</TH>
          <TH numeric>Purchase ₹/m</TH>
          <TH numeric>Selling ₹/m</TH>
          <TH numeric>Min stock</TH>
          <TH numeric>Available</TH>
          <TH>Status</TH>
          <TH>Actions</TH>
        </TR>
      </THead>
      <TBody>
        {products.map((product) => (
          <TR key={product.id} className={product.isActive ? undefined : 'bg-slate-50/70 opacity-60'}>
            <TD mono className="whitespace-nowrap text-xs font-medium">
              {product.sku}
            </TD>
            <TD className="min-w-[240px] max-w-[320px]">
              <span className="font-medium text-brand-900">{product.name}</span>
            </TD>
            <TD className="whitespace-nowrap text-xs text-ink-muted">{product.category}</TD>
            <TD numeric mono>
              {product.widthMm} × {product.thicknessMm} mm
            </TD>
            <TD className="whitespace-nowrap text-xs text-ink-muted">{product.brand}</TD>
            <TD numeric>{formatMetres(product.standardRollLengthM)}</TD>
            <TD numeric>{formatINR(product.purchasePricePerMetre)}</TD>
            <TD numeric>{formatINR(product.sellingPricePerMetre)}</TD>
            <TD numeric>{formatMetres(product.minStockM)}</TD>
            <TD numeric>
              <span className="flex flex-col items-end gap-1">
                <span className="font-medium">{formatMetres(product.stock.availableMetres)}</span>
                <StatusBadge status={product.stock.severity} />
              </span>
            </TD>
            <TD>
              <StatusBadge status={product.isActive ? 'ACTIVE' : 'INACTIVE'} />
            </TD>
            <TD>
              <span className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(product)}
                  leftIcon={<Pencil className="h-3.5 w-3.5" />}
                >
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
              </span>
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
