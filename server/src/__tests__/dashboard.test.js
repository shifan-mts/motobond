import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { setupDB, teardownDB, resetDB, api, createProductDoc, createVendorDoc } from '../test-utils/harness.js';

beforeAll(setupDB);
afterAll(teardownDB);
beforeEach(resetDB);

let vendorSeq = 0;

async function receive(product, { rolls = 1, length = 40, price } = {}) {
  vendorSeq += 1;
  const vendor = await createVendorDoc({ name: `Dashboard Vendor ${vendorSeq}` });
  const res = await api()
    .post('/api/inventory/receipts')
    .send({
      productId: product._id.toString(),
      vendorId: vendor._id.toString(),
      rollsCount: rolls,
      lengthPerRollM: length,
      ...(price !== undefined ? { purchasePricePerMetre: price } : {}),
    });
  expect(res.status).toBe(201);
  return { vendor, rolls: res.body.data.rolls };
}

async function buildFixture() {
  const low = await createProductDoc({ sku: 'MB-VHB-0100', minStockM: 100 });
  const critical = await createProductDoc({ sku: 'MB-VHB-0101', minStockM: 100 });
  const healthy = await createProductDoc({ sku: 'MB-VHB-0102', minStockM: 0 });
  await createProductDoc({ sku: 'MB-VHB-0103', minStockM: 500, isActive: false });

  await receive(low, { rolls: 2, length: 40 });
  const criticalStock = await receive(critical, { rolls: 1, length: 30 });
  await receive(healthy, { rolls: 1, length: 10 });
  return { low, critical, healthy, criticalStock };
}

describe('dashboard summary', () => {
  it('aggregates active products, rolls, metres and inventory value', async () => {
    await buildFixture();
    const res = await api().get('/api/dashboard/summary');
    expect(res.status).toBe(200);
    const data = res.body.data;
    expect(data.totalProducts).toBe(3);
    expect(data.totalAvailableRolls).toBe(4);
    expect(data.totalAvailableMetres).toBe(120);
    expect(data.inventoryValue).toBe(4620);
    expect(data.lowStockCount).toBe(2);
    expect(data.depletedRolls).toBe(0);
    expect(data.damagedRolls).toBe(0);
  });

  it('excludes depleted and damaged rolls from inventory totals', async () => {
    const { criticalStock } = await buildFixture();
    const rollId = criticalStock.rolls[0].id;
    await api().post(`/api/inventory/rolls/${rollId}/damage`).send({ notes: 'Crushed' });
    const res = await api().get('/api/dashboard/summary');
    expect(res.body.data.totalAvailableRolls).toBe(3);
    expect(res.body.data.totalAvailableMetres).toBe(90);
    expect(res.body.data.damagedRolls).toBe(1);
  });
});

describe('dashboard low stock', () => {
  it('orders by biggest shortfall and marks CRITICAL below half the threshold', async () => {
    await buildFixture();
    const res = await api().get('/api/dashboard/low-stock');
    expect(res.status).toBe(200);
    const items = res.body.data;
    expect(items).toHaveLength(2);
    expect(items[0].sku).toBe('MB-VHB-0101');
    expect(items[0].availableMetres).toBe(30);
    expect(items[0].shortfallM).toBe(70);
    expect(items[0].severity).toBe('CRITICAL');
    expect(items[1].sku).toBe('MB-VHB-0100');
    expect(items[1].availableMetres).toBe(80);
    expect(items[1].shortfallM).toBe(20);
    expect(items[1].severity).toBe('LOW');
  });

  it('respects the limit parameter', async () => {
    await buildFixture();
    const res = await api().get('/api/dashboard/low-stock?limit=1');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].sku).toBe('MB-VHB-0101');
  });
});

describe('dashboard other reads', () => {
  it('returns recent movements newest first', async () => {
    const { low } = await buildFixture();
    const rolls = await api().get(`/api/products/${low._id}/rolls`);
    await api()
      .post('/api/inventory/cuts')
      .send({ productId: low._id.toString(), rollId: rolls.body.data[0].id, cutLengthM: 5 });
    const res = await api().get('/api/dashboard/recent-movements?limit=2');
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0].type).toBe('CUT');
    expect(res.body.data[1].type).toBe('RECEIPT');
  });

  it('groups stock by category', async () => {
    await buildFixture();
    const res = await api().get('/api/dashboard/stock-by-category');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0]).toMatchObject({
      category: 'VHB Acrylic Foam',
      products: 3,
      availableRolls: 4,
      availableMetres: 120,
    });
  });

  it('returns a continuous movement trend window', async () => {
    const { low } = await buildFixture();
    const rolls = await api().get(`/api/products/${low._id}/rolls`);
    await api()
      .post('/api/inventory/cuts')
      .send({ productId: low._id.toString(), rollId: rolls.body.data[0].id, cutLengthM: 15 });
    const res = await api().get('/api/dashboard/movement-trend?days=5');
    expect(res.body.data).toHaveLength(5);
    const received = res.body.data.reduce((sum, d) => sum + d.receivedM, 0);
    const cut = res.body.data.reduce((sum, d) => sum + d.cutM, 0);
    expect(received).toBe(120);
    expect(cut).toBe(15);
    for (const day of res.body.data) {
      expect(day.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
