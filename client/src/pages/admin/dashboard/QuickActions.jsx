import { Link } from 'react-router-dom';
import { History, PackagePlus, PackageSearch, Truck } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card.jsx';

const ACTIONS = [
  {
    to: '/admin/products?new=1',
    label: 'Add product',
    description: 'Create a catalogue item',
    icon: PackageSearch,
  },
  {
    to: '/admin/vendors?new=1',
    label: 'Add vendor',
    description: 'Register a supplier',
    icon: Truck,
  },
  {
    to: '/admin/stock-in',
    label: 'Receive stock',
    description: 'Record new rolls',
    icon: PackagePlus,
  },
  {
    to: '/admin/history',
    label: 'View history',
    description: 'Audit every movement',
    icon: History,
  },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Quick actions</CardTitle>
      </CardHeader>
      <div className="grid grid-cols-2 gap-2">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group flex flex-col gap-2 rounded-lg border border-surface-border p-3 transition hover:border-brand-300 hover:bg-brand-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition group-hover:bg-white">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xs font-semibold text-brand-900">{action.label}</span>
                <span className="mt-0.5 block text-[11px] leading-tight text-ink-muted">{action.description}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
