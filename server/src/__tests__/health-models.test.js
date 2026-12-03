import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { setupDB, teardownDB, resetDB, api, createProductDoc, createVendorDoc } from '../test-utils/harness.js';
import { Roll } from '../models/Roll.js';

beforeAll(setupDB);
afterAll(teardownDB);
beforeEach(resetDB);

describe('meta and health', () => {
  it('reports database health', async () => {
    const res = await api().get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('up');
    expect(typeof res.body.time).toBe('string');
  });

  it('returns the eight contract categories', async () => {
    const res = await api().get('/api/meta/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual([
      'Double-Sided Foam',
      'VHB Acrylic Foam',
      'Masking & Paint',
      'Wire Harness',
      'Surface Protection',
      'NVH & Acoustic',
      'Thermal & Foil',
      'Branding & Graphics',
    ]);
  });

  it('returns the API envelope for unknown API routes', async () => {
    const res = await api().get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('roll model invariants', () => {
  it('rejects remaining length above the received length', async () => {
    const product = await createProductDoc();
    const vendor = await createVendorDoc();
    await expect(
      Roll.create({
        rollCode: 'RL-2026-999999',
        productId: product._id,
        vendorId: vendor._id,
        receivedLengthMm: 1000,
        remainingLengthMm: 1001,
        costPerMetre: 10,
      }),
    ).rejects.toThrow(/cannot exceed the received length/);
  });

  it('rejects duplicate roll codes', async () => {
    const product = await createProductDoc();
    const vendor = await createVendorDoc();
    const base = {
      rollCode: 'RL-2026-000001',
      productId: product._id,
      vendorId: vendor._id,
      receivedLengthMm: 1000,
      remainingLengthMm: 1000,
      costPerMetre: 10,
    };
    await Roll.create(base);
    await expect(Roll.create(base)).rejects.toThrow(/duplicate key/i);
  });
});
