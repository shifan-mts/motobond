import { z } from 'zod';
import { CATEGORIES } from '../models/constants.js';

const positive = z.number().gt(0);
const nonNegative = z.number().min(0);

export const createProductSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(3)
    .max(24)
    .regex(/^[A-Za-z0-9-]{3,24}$/, 'SKU must be 3 to 24 characters of A-Z, 0-9 and dashes.')
    .transform((v) => v.toUpperCase()),
  name: z.string().trim().min(3).max(120),
  category: z.enum(CATEGORIES),
  widthMm: positive,
  thicknessMm: positive,
  brand: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional(),
  standardRollLengthM: positive,
  purchasePricePerMetre: nonNegative,
  sellingPricePerMetre: nonNegative,
  minStockM: nonNegative,
  isActive: z.boolean().optional(),
});

export const updateProductSchema = createProductSchema.partial();
