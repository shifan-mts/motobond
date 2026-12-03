import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { createProductSchema, updateProductSchema } from '../validators/product.validator.js';
import * as controller from '../controllers/productController.js';

export const productRouter = Router();

productRouter.get('/', asyncHandler(controller.list));
productRouter.post('/', validate(createProductSchema), asyncHandler(controller.create));
productRouter.get('/:id/rolls', asyncHandler(controller.rolls));
productRouter.patch('/:id/deactivate', asyncHandler(controller.deactivate));
productRouter.patch('/:id/activate', asyncHandler(controller.activate));
productRouter.patch('/:id', validate(updateProductSchema), asyncHandler(controller.update));
productRouter.get('/:id', asyncHandler(controller.get));
