import { z } from 'zod';

export const createEnquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email('Email is not valid.').max(160),
  phone: z.string().trim().max(40).optional(),
  company: z.string().trim().max(160).optional(),
  message: z.string().trim().min(5).max(2000),
  productInterest: z.string().trim().max(120).optional(),
});
