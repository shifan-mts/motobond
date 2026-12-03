import { describe, expect, it } from 'vitest';
import { cutSchema, stockInSchema } from '../schemas.js';

describe('cutSchema', () => {
  it('accepts positive lengths with at most three decimals', () => {
    expect(cutSchema.safeParse({ cutLengthM: 35 }).success).toBe(true);
    expect(cutSchema.safeParse({ cutLengthM: 0.001 }).success).toBe(true);
    expect(cutSchema.safeParse({ cutLengthM: 35.125 }).success).toBe(true);
  });

  it('rejects zero, negative, over-precise and missing lengths', () => {
    expect(cutSchema.safeParse({ cutLengthM: 0 }).success).toBe(false);
    expect(cutSchema.safeParse({ cutLengthM: -1 }).success).toBe(false);
    expect(cutSchema.safeParse({ cutLengthM: 1.2345 }).success).toBe(false);
    const missing = cutSchema.safeParse({ cutLengthM: '' });
    expect(missing.success).toBe(false);
    expect(missing.error.issues[0].message).toMatch(/valid length/i);
  });
});

describe('stockInSchema', () => {
  const valid = {
    productId: 'abc',
    vendorId: 'def',
    rollsCount: 2,
    lengthPerRollM: 100,
    purchasePricePerMetre: 38.5,
    receivedAt: '2026-12-03',
  };

  it('accepts a valid receipt and optional blank price', () => {
    expect(stockInSchema.safeParse(valid).success).toBe(true);
    expect(stockInSchema.safeParse({ ...valid, purchasePricePerMetre: undefined }).success).toBe(true);
  });

  it('rejects missing product, vendor and whole roll counts', () => {
    const noProduct = stockInSchema.safeParse({ ...valid, productId: '' });
    expect(noProduct.success).toBe(false);
    expect(noProduct.error.issues[0].message).toMatch(/select a product/i);

    const noVendor = stockInSchema.safeParse({ ...valid, vendorId: '' });
    expect(noVendor.success).toBe(false);
    expect(noVendor.error.issues[0].message).toMatch(/select a vendor/i);

    expect(stockInSchema.safeParse({ ...valid, rollsCount: 1.5 }).success).toBe(false);
    expect(stockInSchema.safeParse({ ...valid, rollsCount: 0 }).success).toBe(false);
    expect(stockInSchema.safeParse({ ...valid, rollsCount: 201 }).success).toBe(false);
  });

  it('rejects negative prices and over-precise lengths', () => {
    expect(stockInSchema.safeParse({ ...valid, purchasePricePerMetre: -1 }).success).toBe(false);
    expect(stockInSchema.safeParse({ ...valid, lengthPerRollM: 10.0001 }).success).toBe(false);
  });
});
