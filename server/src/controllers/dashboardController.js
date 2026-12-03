import * as dashboardService from '../services/dashboardService.js';

export async function summary(_req, res) {
  const data = await dashboardService.getSummary();
  res.json({ success: true, data });
}

export async function lowStock(req, res) {
  const limit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
  const data = await dashboardService.getLowStock(limit);
  res.json({ success: true, data });
}

export async function recentMovements(req, res) {
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const data = await dashboardService.getRecentMovements(limit);
  res.json({ success: true, data });
}

export async function stockByCategory(_req, res) {
  const data = await dashboardService.getStockByCategory();
  res.json({ success: true, data });
}

export async function movementTrend(req, res) {
  const data = await dashboardService.getMovementTrend(req.query.days);
  res.json({ success: true, data });
}
