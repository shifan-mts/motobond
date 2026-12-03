import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { setupDB, teardownDB, resetDB, api, createProductDoc, createVendorDoc } from '../test-utils/harness.js';
import { Product } from '../models/Product.js';

const validProduct = {
  sku: 'MB-DSF-0001',
  name: 'Motobond Double-Sided Foam Tape 18mm',
  category: 'Double-Sided Foam',
  widthMm: 18,
  thicknessMm: 1,
  brand: 'Motobond ProSeries',
  standardRollLengthM: 30,
  purchasePricePerMetre: 22,
  sellingPricePerMetre: 31,
  minStockM: 150,
};

beforeAll(setupDB);
afterAll(teardownDB);
beforeEach(resetDB);

describe('meta', () => {
  it('returns the eight categories', async () => {
    const res = await api().get('/api/meta/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(8);
    expect(res.body.data).toContain('VHB Acrylic Foam');
  });

  it('reports health', async () => {
    const res = await api().get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('up');
  });
});

describe('products', () => {
  it('creates a product with stock defaults and no mongo internals', async () => {
    const res = await api().post('/api/products').send(validProduct);
    expect(res.status).toBe(201);
    const product = res.body.data;
    expect(product.id).toBeTruthy();
    expect(product.sku).toBe('MB-DSF-0001');
    expect(product.stock).toEqual({
      availableRolls: 0,
      availableMetres: 0,
      isLowStock: true,
      severity: 'CRITICAL',
    });
    expect(product._id).toBeUndefined();
    expect(product.__v).toBeUndefined();
  });

  it('rejects a duplicate SKU with 409 DUPLICATE_SKU', async () => {
    await api().post('/api/products').send(validProduct);
    const res = await api().post('/api/products').send({ ...validProduct, name: 'Another name' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_SKU');
  });

  it('rejects an invalid body with 422 and field details', async () => {
    const res = await api().post('/api/products').send({ ...validProduct, sku: 'x', widthMm: -1 });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.sku).toBeTruthy();
    expect(res.body.error.details.widthMm).toBeTruthy();
  });

  it('returns 400 INVALID_ID for a malformed id', async () => {
    const res = await api().get('/api/products/not-an-id');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_ID');
  });

  it('lists active products by default and all when asked', async () => {
    await createProductDoc({ sku: 'MB-VHB-0001', isActive: true });
    await createProductDoc({ sku: 'MB-VHB-0002', name: 'Inactive VHB', isActive: false });
    const active = await api().get('/api/products');
    expect(active.body.data).toHaveLength(1);
    const all = await api().get('/api/products?status=all');
    expect(all.body.data).toHaveLength(2);
    expect(all.body.meta.total).toBe(2);
  });

  it('searches by name and sku', async () => {
    await createProductDoc({ sku: 'MB-VHB-0001', name: 'VHB Acrylic Foam Tape' });
    await createProductDoc({ sku: 'MB-MSK-0002', name: 'Masking Tape', category: 'Masking & Paint' });
    const res = await api().get('/api/products?search=masking');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].sku).toBe('MB-MSK-0002');
  });

  it('deactivates and activates a product', async () => {
    const product = await createProductDoc();
    const off = await api().patch(`/api/products/${product._id}/deactivate`);
    expect(off.status).toBe(200);
    expect(off.body.data.isActive).toBe(false);
    const on = await api().patch(`/api/products/${product._id}/activate`);
    expect(on.body.data.isActive).toBe(true);
  });

  it('updates product fields', async () => {
    const product = await createProductDoc();
    const res = await api().patch(`/api/products/${product._id}`).send({ sellingPricePerMetre: 99 });
    expect(res.status).toBe(200);
    expect(res.body.data.sellingPricePerMetre).toBe(99);
  });

  it('returns product rolls oldest first (FIFO)', async () => {
    const product = await createProductDoc();
    const vendor = await createVendorDoc();
    const { Roll } = await import('../models/Roll.js');
    await Roll.create({
      rollCode: 'RL-2026-000002',
      productId: product._id,
      vendorId: vendor._id,
      receivedLengthMm: 100000,
      remainingLengthMm: 100000,
      costPerMetre: 10,
      receivedAt: new Date('2026-01-02T00:00:00Z'),
    });
    await Roll.create({
      rollCode: 'RL-2026-000001',
      productId: product._id,
      vendorId: vendor._id,
      receivedLengthMm: 50000,
      remainingLengthMm: 50000,
      costPerMetre: 10,
      receivedAt: new Date('2026-01-01T00:00:00Z'),
    });
    const res = await api().get(`/api/products/${product._id}/rolls`);
    expect(res.status).toBe(200);
    expect(res.body.data.map((r) => r.rollCode)).toEqual(['RL-2026-000001', 'RL-2026-000002']);
  });

  it('filters low-stock products', async () => {
    await createProductDoc({ sku: 'MB-VHB-0001', minStockM: 100 });
    await createProductDoc({ sku: 'MB-VHB-0002', name: 'Well stocked', minStockM: 0 });
    const res = await api().get('/api/products?lowStock=true');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].sku).toBe('MB-VHB-0001');
  });

  it('computes stock from available rolls only', async () => {
    const product = await createProductDoc({ minStockM: 0 });
    const vendor = await createVendorDoc();
    const { Roll } = await import('../models/Roll.js');
    await Roll.create([
      {
        rollCode: 'RL-2026-000010',
        productId: product._id,
        vendorId: vendor._id,
        receivedLengthMm: 100000,
        remainingLengthMm: 65000,
        costPerMetre: 10,
        status: 'AVAILABLE',
      },
      {
        rollCode: 'RL-2026-000011',
        productId: product._id,
        vendorId: vendor._id,
        receivedLengthMm: 100000,
        remainingLengthMm: 40000,
        costPerMetre: 10,
        status: 'DAMAGED',
      },
      {
        rollCode: 'RL-2026-000012',
        productId: product._id,
        vendorId: vendor._id,
        receivedLengthMm: 100000,
        remainingLengthMm: 0,
        costPerMetre: 10,
        status: 'DEPLETED',
      },
    ]);
    const res = await api().get(`/api/products/${product._id}`);
    expect(res.body.data.stock).toEqual({
      availableRolls: 1,
      availableMetres: 65,
      isLowStock: false,
      severity: 'OK',
    });
    expect(await Product.countDocuments({})).toBe(1);
  });
});
