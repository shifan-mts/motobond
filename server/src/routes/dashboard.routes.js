import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as controller from '../controllers/dashboardController.js';

export const dashboardRouter = Router();

dashboardRouter.get('/summary', asyncHandler(controller.summary));
dashboardRouter.get('/low-stock', asyncHandler(controller.lowStock));
dashboardRouter.get('/recent-movements', asyncHandler(controller.recentMovements));
dashboardRouter.get('/stock-by-category', asyncHandler(controller.stockByCategory));
dashboardRouter.get('/movement-trend', asyncHandler(controller.movementTrend));
