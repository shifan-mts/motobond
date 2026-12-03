import { z } from 'zod';

const atMostThreeDecimals = (value) => Math.abs(value * 1000 - Math.round(value * 1000)) < 1e-6;
const lengthM = z
  .number()
  .gt(0, 'Length must be greater than zero.')
  .refine(atMostThreeDecimals, 'Length must have at most 3 decimal places.');

const optionalText = (max) => z.string().trim().max(max).optional();

export const receiptSchema = z.object({
  productId: z.string().min(1),
  vendorId: z.string().min(1),
  rollsCount: z.number().int().min(1).max(200),
  lengthPerRollM: lengthM,
  purchasePricePerMetre: z.number().min(0).optional(),
  purchaseReference: optionalText(120),
  batchNumber: optionalText(120),
  receivedAt: z.coerce.date().optional(),
  notes: optionalText(500),
  performedBy: optionalText(120),
});

export const cutSchema = z.object({
  productId: z.string().min(1),
  rollId: z.string().min(1),
  cutLengthM: lengthM,
  reference: optionalText(120),
  notes: optionalText(500),
  performedBy: optionalText(120),
});

export const damageSchema = z.object({
  notes: z.string().trim().min(1, 'A note is required.').max(500),
  performedBy: optionalText(120),
});

export const adjustSchema = z.object({
  newRemainingM: z
    .number()
    .min(0)
    .refine(atMostThreeDecimals, 'Length must have at most 3 decimal places.'),
  reason: z.string().trim().min(1, 'A reason is required.').max(500),
  performedBy: optionalText(120),
});
