import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { createVendorSchema, updateVendorSchema } from '../validators/vendor.validator.js';
import * as controller from '../controllers/vendorController.js';

export const vendorRouter = Router();

vendorRouter.get('/', asyncHandler(controller.list));
vendorRouter.post('/', validate(createVendorSchema), asyncHandler(controller.create));
vendorRouter.get('/:id/purchases', asyncHandler(controller.purchases));
vendorRouter.patch('/:id', validate(updateVendorSchema), asyncHandler(controller.update));
vendorRouter.get('/:id', asyncHandler(controller.get));
