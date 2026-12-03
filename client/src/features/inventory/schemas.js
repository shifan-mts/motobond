import { z } from 'zod';

const atMostThreeDecimals = (value) => Math.abs(value * 1000 - Math.round(value * 1000)) < 1e-6;
const lengthM = z
  .number({ invalid_type_error: 'Enter a valid length.' })
  .gt(0, 'Length must be greater than zero.')
  .refine(atMostThreeDecimals, 'Use at most 3 decimal places.');

export const stockInSchema = z.object({
  productId: z.string().min(1, 'Select a product.'),
  vendorId: z.string().min(1, 'Select a vendor.'),
  rollsCount: z
    .number({ invalid_type_error: 'Enter a roll count.' })
    .int('Roll count must be a whole number.')
    .min(1, 'At least 1 roll.')
    .max(200, 'At most 200 rolls per receipt.'),
  lengthPerRollM: lengthM,
  purchasePricePerMetre: z
    .number({ invalid_type_error: 'Enter a valid price.' })
    .min(0, 'Price cannot be negative.')
    .optional(),
  purchaseReference: z.string().max(120).optional(),
  batchNumber: z.string().max(120).optional(),
  receivedAt: z.string().min(1, 'Choose the receipt date.'),
  notes: z.string().max(500).optional(),
  performedBy: z.string().max(120).optional(),
});

export const cutSchema = z.object({
  cutLengthM: lengthM,
  reference: z.string().max(120).optional(),
  notes: z.string().max(500).optional(),
  performedBy: z.string().max(120).optional(),
});

export const damageSchema = z.object({
  notes: z.string().trim().min(1, 'Add a note describing the damage.').max(500),
  performedBy: z.string().max(120).optional(),
});

// The maximum new remaining length is the roll's received length, so the
// schema is built per roll. newRemainingM may be 0 (depletes the roll).
export function makeAdjustSchema(receivedLengthM) {
  const max = Number(receivedLengthM) || 0;
  return z.object({
    newRemainingM: z
      .number({ invalid_type_error: 'Enter a valid length.' })
      .min(0, 'Length cannot be negative.')
      .max(max, `Cannot exceed the received length of ${max} m.`),
    reason: z.string().trim().min(1, 'Add a reason for the adjustment.').max(500),
    performedBy: z.string().max(120).optional(),
  });
}
