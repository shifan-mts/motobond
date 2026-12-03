import { z } from 'zod';

const optionalEmail = z.preprocess(
  (v) => (v === '' ? undefined : v),
  z.string().trim().email('Email is not valid.').max(160).optional(),
);

const optionalText = (max) => z.string().trim().max(max).optional();

export const createVendorSchema = z.object({
  name: z.string().trim().min(2).max(120),
  contactPerson: optionalText(120),
  email: optionalEmail,
  phone: optionalText(40),
  address: optionalText(300),
  gstNumber: optionalText(40),
  notes: optionalText(500),
  isActive: z.boolean().optional(),
});

export const updateVendorSchema = createVendorSchema.partial();
