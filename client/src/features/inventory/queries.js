import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet, apiGetWithMeta } from '../../lib/api.js';
import { qk } from '../../lib/queryKeys.js';

export function useProducts(params = {}, options = {}) {
  return useQuery({
    queryKey: qk.products(params),
    queryFn: () => apiGetWithMeta('/products', params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useProduct(id, options = {}) {
  return useQuery({
    queryKey: qk.product(id),
    queryFn: () => apiGet(`/products/${id}`),
    enabled: Boolean(id),
    ...options,
  });
}

export function useProductRolls(productId, status = 'AVAILABLE', options = {}) {
  return useQuery({
    queryKey: qk.rolls(productId, status),
    queryFn: () => apiGet(`/products/${productId}/rolls`, { status }),
    enabled: Boolean(productId),
    ...options,
  });
}

export function useInventoryRolls(params = {}, options = {}) {
  return useQuery({
    queryKey: ['inventoryRolls', params],
    queryFn: () => apiGetWithMeta('/inventory/rolls', params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useTransactions(params = {}, options = {}) {
  return useQuery({
    queryKey: qk.transactions(params),
    queryFn: () => apiGetWithMeta('/inventory/transactions', params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useVendors(params = {}, options = {}) {
  return useQuery({
    queryKey: qk.vendors(params),
    queryFn: () => apiGetWithMeta('/vendors', params),
    placeholderData: keepPreviousData,
    ...options,
  });
}
