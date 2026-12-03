import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { setupDB, teardownDB, resetDB, api, createProductDoc, createVendorDoc } from '../test-utils/harness.js';
import { Enquiry } from '../models/Enquiry.js';

beforeAll(setupDB);
afterAll(teardownDB);
beforeEach(resetDB);

const validVendor = {
  name: 'Shree Balaji Adhesives',
  contactPerson: 'Rakesh Mehta',
  email: 'sales@balaji.example.com',
  phone: '+91 98200 11111',
  address: 'MIDC, Pune',
  gstNumber: '27AAAAA0000A1Z5',
};

describe('vendors', () => {
  it('creates a vendor and rejects a duplicate name', async () => {
    const res = await api().post('/api/vendors').send(validVendor);
    expect(res.status).toBe(201);
    expect(res.body.data.id).toBeTruthy();
    expect(res.body.data.name).toBe(validVendor.name);

    const dup = await api().post('/api/vendors').send({ ...validVendor, email: 'other@balaji.example.com' });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('DUPLICATE_NAME');
  });

  it('rejects an invalid email with 422', async () => {
    const res = await api().post('/api/vendors').send({ ...validVendor, email: 'not-an-email' });
    expect(res.status).toBe(422);
    expect(res.body.error.details.email).toBeTruthy();
  });

  it('updates, deactivates and filters vendors', async () => {
    const vendor = await createVendorDoc();
    const patch = await api().patch(`/api/vendors/${vendor._id}`).send({ phone: '+91 90000 00000' });
    expect(patch.status).toBe(200);
    expect(patch.body.data.phone).toBe('+91 90000 00000');
    await api().patch(`/api/vendors/${vendor._id}`).send({ isActive: false });
    const active = await api().get('/api/vendors');
    expect(active.body.data).toHaveLength(0);
    const all = await api().get('/api/vendors?status=all');
    expect(all.body.data).toHaveLength(1);
    expect(all.body.data[0].isActive).toBe(false);
  });

  it('returns purchase history and summary', async () => {
    const vendor = await createVendorDoc();
    const product = await createProductDoc();
    await api().post('/api/inventory/receipts').send({
      productId: product._id.toString(),
      vendorId: vendor._id.toString(),
      rollsCount: 2,
      lengthPerRollM: 100,
      purchasePricePerMetre: 38.5,
    });
    await api().post('/api/inventory/receipts').send({
      productId: product._id.toString(),
      vendorId: vendor._id.toString(),
      rollsCount: 1,
      lengthPerRollM: 50,
      purchasePricePerMetre: 40,
    });

    const res = await api().get(`/api/vendors/${vendor._id}/purchases`);
    expect(res.status).toBe(200);
    expect(res.body.data.summary).toMatchObject({
      totalRolls: 3,
      totalMetres: 250,
      totalSpend: 9700,
      productsCount: 1,
    });
    expect(res.body.data.byProduct).toHaveLength(1);
    expect(res.body.data.byProduct[0]).toMatchObject({
      sku: 'MB-VHB-0001',
      rolls: 3,
      metres: 250,
      spend: 9700,
    });
    expect(res.body.data.receipts).toHaveLength(3);
    expect(res.body.data.receipts[0].rollCode).toMatch(/^RL-/);
  });
});

describe('enquiries', () => {
  it('persists a valid enquiry and returns it in the list', async () => {
    const payload = {
      name: 'Ananya Sharma',
      email: 'ananya@example.com',
      phone: '+91 90000 12345',
      company: 'Sharma Motors',
      message: 'We need VHB tape for 500 vehicles.',
      productInterest: 'VHB Acrylic Foam',
    };
    const res = await api().post('/api/enquiries').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.data.id).toBeTruthy();
    expect(await Enquiry.countDocuments({})).toBe(1);

    const list = await api().get('/api/enquiries');
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].message).toBe(payload.message);
    expect(list.body.meta.total).toBe(1);
  });

  it('rejects invalid enquiries', async () => {
    const res = await api().post('/api/enquiries').send({ name: 'A', email: 'bad', message: '' });
    expect(res.status).toBe(422);
    expect(res.body.error.details.email).toBeTruthy();
    expect(res.body.error.details.name).toBeTruthy();
    expect(res.body.error.details.message).toBeTruthy();
  });
});

describe('API envelope and safety', () => {
  it('returns a NOT_FOUND envelope for unknown routes', async () => {
    const res = await api().get('/api/unknown');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('rejects malformed JSON with 400 INVALID_JSON', async () => {
    const res = await api()
      .post('/api/products')
      .set('Content-Type', 'application/json')
      .send('{"sku":');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('never leaks mongo internals and never returns stack traces', async () => {
    const product = await createProductDoc();
    const res = await api().get(`/api/products/${product._id}`);
    expect(res.body.data._id).toBeUndefined();
    expect(res.body.data.__v).toBeUndefined();
    const missing = await api().get('/api/products/6650a1b2c3d4e5f6a7b8c9d0');
    expect(missing.status).toBe(404);
    expect(missing.body.error).toEqual({ code: 'NOT_FOUND', message: 'Product not found.' });
    expect(JSON.stringify(missing.body)).not.toContain('stack');
  });

  it('disables the x-powered-by header', async () => {
    const res = await api().get('/api/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
