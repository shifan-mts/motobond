import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { createEnquirySchema } from '../validators/enquiry.validator.js';
import { isTest } from '../config/env.js';
import * as controller from '../controllers/enquiryController.js';

// Public write endpoint: stricter than the global API limit to deter spam.
const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => isTest,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: { code: 'RATE_LIMITED', message: 'Too many enquiries. Please try again shortly.' },
    });
  },
});

export const enquiryRouter = Router();

enquiryRouter.post('/', enquiryLimiter, validate(createEnquirySchema), asyncHandler(controller.create));
enquiryRouter.get('/', asyncHandler(controller.list));
