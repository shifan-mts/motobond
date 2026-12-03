import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { receiptSchema, cutSchema, damageSchema, adjustSchema } from '../validators/inventory.validator.js';
import * as controller from '../controllers/inventoryController.js';

export const inventoryRouter = Router();

inventoryRouter.post('/receipts', validate(receiptSchema), asyncHandler(controller.receipts));
inventoryRouter.post('/cuts', validate(cutSchema), asyncHandler(controller.cuts));
inventoryRouter.post('/rolls/:rollId/damage', validate(damageSchema), asyncHandler(controller.damage));
inventoryRouter.post('/rolls/:rollId/adjust', validate(adjustSchema), asyncHandler(controller.adjust));
inventoryRouter.get('/rolls', asyncHandler(controller.rolls));
inventoryRouter.get('/transactions', asyncHandler(controller.transactions));
