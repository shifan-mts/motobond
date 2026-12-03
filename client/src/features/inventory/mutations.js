import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiPost } from '../../lib/api.js';

const INVALIDATE_PREFIXES = [
  ['products'],
  ['product'],
  ['rolls'],
  ['inventoryRolls'],
  ['transactions'],
  ['dashboard'],
  ['vendorPurchases'],
  ['vendors'],
];

export function useInventoryMutation() {
  const queryClient = useQueryClient();
  return {
    onSuccess: () => {
      for (const queryKey of INVALIDATE_PREFIXES) {
        queryClient.invalidateQueries({ queryKey });
      }
    },
  };
}

export function useCreateReceipt() {
  const events = useInventoryMutation();
  return useMutation({ mutationFn: (body) => apiPost('/inventory/receipts', body), ...events });
}

export function useCutRoll() {
  const events = useInventoryMutation();
  return useMutation({ mutationFn: (body) => apiPost('/inventory/cuts', body), ...events });
}

export function useDamageRoll() {
  const events = useInventoryMutation();
  return useMutation({
    mutationFn: ({ rollId, body }) => apiPost(`/inventory/rolls/${rollId}/damage`, body),
    ...events,
  });
}

export function useAdjustRoll() {
  const events = useInventoryMutation();
  return useMutation({
    mutationFn: ({ rollId, body }) => apiPost(`/inventory/rolls/${rollId}/adjust`, body),
    ...events,
  });
}
