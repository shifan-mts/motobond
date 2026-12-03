import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiPatch, apiPost } from '../../lib/api.js';

function invalidateVendors(queryClient) {
  for (const queryKey of [['vendors'], ['vendor'], ['vendorPurchases']]) {
    queryClient.invalidateQueries({ queryKey });
  }
}

export function useCreateVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body) => apiPost('/vendors', body),
    onSuccess: () => invalidateVendors(queryClient),
  });
}

export function useUpdateVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => apiPatch(`/vendors/${id}`, body),
    onSuccess: () => invalidateVendors(queryClient),
  });
}
