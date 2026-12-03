export const qk = {
  products: (params) => ['products', params],
  product: (id) => ['product', id],
  rolls: (productId, status = 'AVAILABLE') => ['rolls', productId, status],
  transactions: (params) => ['transactions', params],
  vendors: (params) => ['vendors', params],
  vendor: (id) => ['vendor', id],
  vendorPurchases: (id) => ['vendorPurchases', id],
  dashboard: (part, params) => ['dashboard', part, params],
  categories: () => ['categories'],
};
