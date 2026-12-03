export const PORTALS = {
  employee: {
    label: 'Employee Portal',
    home: '/employee/inventory',
    groups: [
      {
        label: 'Daily operations',
        items: [
          { label: 'Inventory', to: '/employee/inventory', icon: 'Boxes' },
          { label: 'Add stock', to: '/employee/stock-in', icon: 'PackagePlus' },
          { label: 'Cut tape', to: '/employee/cut', icon: 'Scissors' },
          { label: 'History', to: '/employee/history', icon: 'History' },
        ],
      },
    ],
  },
  admin: {
    label: 'Admin Portal',
    home: '/admin/dashboard',
    groups: [
      {
        label: 'Overview',
        items: [
          { label: 'Dashboard', to: '/admin/dashboard', icon: 'LayoutDashboard' },
          { label: 'Low stock', to: '/admin/low-stock', icon: 'TriangleAlert' },
        ],
      },
      {
        label: 'Catalog',
        items: [
          { label: 'Products', to: '/admin/products', icon: 'Package' },
          { label: 'Vendors', to: '/admin/vendors', icon: 'Truck' },
        ],
      },
      {
        label: 'Inventory operations',
        items: [
          { label: 'Inventory', to: '/admin/inventory', icon: 'Boxes' },
          { label: 'Add stock', to: '/admin/stock-in', icon: 'PackagePlus' },
          { label: 'Cut tape', to: '/admin/cut', icon: 'Scissors' },
          { label: 'History', to: '/admin/history', icon: 'History' },
        ],
      },
    ],
  },
};
