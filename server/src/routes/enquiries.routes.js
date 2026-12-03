import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { createEnquirySchema } from '../validators/enquiry.validator.js';
import * as controller from '../controllers/enquiryController.js';

export const enquiryRouter = Router();

enquiryRouter.post('/', validate(createEnquirySchema), asyncHandler(controller.create));
enquiryRouter.get('/', asyncHandler(controller.list));
