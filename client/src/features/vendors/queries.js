import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet, apiGetWithMeta } from '../../lib/api.js';
import { qk } from '../../lib/queryKeys.js';

export function useVendors(params = {}) {
  return useQuery({
    queryKey: qk.vendors(params),
    queryFn: () => apiGetWithMeta('/vendors', params),
    placeholderData: keepPreviousData,
  });
}

export function useVendorPurchases(id) {
  return useQuery({
    queryKey: qk.vendorPurchases(id),
    queryFn: () => apiGet(`/vendors/${id}/purchases`),
    enabled: Boolean(id),
  });
}
