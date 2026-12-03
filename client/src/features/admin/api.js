import { apiGet } from '../../lib/api.js';

export function fetchDashboardSummary() {
  return apiGet('/dashboard/summary');
}

export function fetchLowStock(limit = 50) {
  return apiGet('/dashboard/low-stock', { limit });
}

export function fetchRecentMovements(limit = 10) {
  return apiGet('/dashboard/recent-movements', { limit });
}

export function fetchStockByCategory() {
  return apiGet('/dashboard/stock-by-category');
}

export function fetchMovementTrend(days = 14) {
  return apiGet('/dashboard/movement-trend', { days });
}
