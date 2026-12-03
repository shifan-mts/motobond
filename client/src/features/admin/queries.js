import { useQuery } from '@tanstack/react-query';
import { qk } from '../../lib/queryKeys.js';
import {
  fetchDashboardSummary,
  fetchLowStock,
  fetchMovementTrend,
  fetchRecentMovements,
  fetchStockByCategory,
} from './api.js';

export function useDashboardSummary() {
  return useQuery({
    queryKey: qk.dashboard('summary'),
    queryFn: fetchDashboardSummary,
  });
}

export function useLowStock(limit = 50) {
  return useQuery({
    queryKey: qk.dashboard('low-stock', { limit }),
    queryFn: () => fetchLowStock(limit),
  });
}

export function useRecentMovements(limit = 10) {
  return useQuery({
    queryKey: qk.dashboard('recent-movements', { limit }),
    queryFn: () => fetchRecentMovements(limit),
  });
}

export function useStockByCategory() {
  return useQuery({
    queryKey: qk.dashboard('stock-by-category'),
    queryFn: fetchStockByCategory,
  });
}

export function useMovementTrend(days = 14) {
  return useQuery({
    queryKey: qk.dashboard('movement-trend', { days }),
    queryFn: () => fetchMovementTrend(days),
  });
}
