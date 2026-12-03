import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet, apiGetWithMeta } from '../../lib/api.js';
import { qk } from '../../lib/queryKeys.js';

export function useProducts(params = {}) {
  return useQuery({
    queryKey: qk.products(params),
    queryFn: () => apiGetWithMeta('/products', params),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(id) {
  return useQuery({
    queryKey: qk.product(id),
    queryFn: () => apiGet(`/products/${id}`),
    enabled: Boolean(id),
  });
}
