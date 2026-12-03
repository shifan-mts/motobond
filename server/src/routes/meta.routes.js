import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as controller from '../controllers/metaController.js';

export const metaRouter = Router();
metaRouter.get('/categories', controller.categories);

export const healthRouter = Router();
healthRouter.get('/health', controller.health);

export { asyncHandler };
