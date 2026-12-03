import { Boxes, IndianRupee, Package, Ruler } from 'lucide-react';
import { StatCard } from '../../../components/common/StatCard.jsx';
import { formatINR, formatMetres, formatNumber } from '../../../lib/format.js';

export function KpiGrid({ summary, loading }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total products"
        value={formatNumber(summary ? summary.totalProducts : 0)}
        hint="Active catalogue items"
        icon={<Package className="h-4 w-4" aria-hidden="true" />}
        loading={loading}
      />
      <StatCard
        label="Available rolls"
        value={formatNumber(summary ? summary.totalAvailableRolls : 0)}
        hint="Rolls with stock remaining"
        icon={<Boxes className="h-4 w-4" aria-hidden="true" />}
        tone="success"
        loading={loading}
      />
      <StatCard
        label="Available inventory"
        value={formatMetres(summary ? summary.totalAvailableMetres : 0)}
        hint="Across all available rolls"
        icon={<Ruler className="h-4 w-4" aria-hidden="true" />}
        tone="neutral"
        loading={loading}
      />
      <StatCard
        label="Inventory value"
        value={formatINR(summary ? summary.inventoryValue : 0)}
        hint="At receipt cost"
        icon={<IndianRupee className="h-4 w-4" aria-hidden="true" />}
        tone="warning"
        loading={loading}
      />
    </div>
  );
}
