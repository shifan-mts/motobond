import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiPatch, apiPost } from '../../lib/api.js';

function invalidateProductQueries(queryClient) {
  for (const queryKey of [['products'], ['product'], ['dashboard']]) {
    queryClient.invalidateQueries({ queryKey });
  }
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body) => apiPost('/products', body),
    onSuccess: () => invalidateProductQueries(queryClient),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => apiPatch(`/products/${id}`, body),
    onSuccess: () => invalidateProductQueries(queryClient),
  });
}

export function useSetProductActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }) => apiPatch(`/products/${id}/${active ? 'activate' : 'deactivate'}`),
    onSuccess: () => invalidateProductQueries(queryClient),
  });
}
