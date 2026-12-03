import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { setupDB, teardownDB, resetDB, api, createProductDoc, createVendorDoc } from '../test-utils/harness.js';
import { Roll } from '../models/Roll.js';
import { StockTransaction } from '../models/StockTransaction.js';

beforeAll(setupDB);
afterAll(teardownDB);
beforeEach(resetDB);

let stockSeq = 0;

async function makeStock({ lengthPerRollM = 100, rollsCount = 1, minStockM = 0 } = {}) {
  stockSeq += 1;
  const suffix = String(stockSeq).padStart(4, '0');
  const product = await createProductDoc({ sku: `MB-TST-${suffix}`, minStockM });
  const vendor = await createVendorDoc({ name: `Test Vendor ${suffix}` });
  const res = await api()
    .post('/api/inventory/receipts')
    .send({ productId: product._id.toString(), vendorId: vendor._id.toString(), rollsCount, lengthPerRollM });
  return { product, vendor, receipt: res };
}

describe('receipts', () => {
  it('creates rolls and a RECEIPT ledger row per roll', async () => {
    const { product, vendor, receipt } = await makeStock({ rollsCount: 2 });
    expect(receipt.status).toBe(201);
    expect(receipt.body.data.rolls).toHaveLength(2);
    for (const roll of receipt.body.data.rolls) {
      expect(roll.rollCode).toMatch(/^RL-\d{4}-\d{6}$/);
      expect(roll.receivedLengthM).toBe(100);
      expect(roll.remainingLengthM).toBe(100);
      expect(roll.status).toBe('AVAILABLE');
      expect(roll.vendorName).toBe(vendor.name);
      expect(roll.costPerMetre).toBe(38.5);
    }
    expect(receipt.body.data.product.stock.availableRolls).toBe(2);
    expect(receipt.body.data.product.stock.availableMetres).toBe(200);

    const txns = await StockTransaction.find({ productId: product._id }).lean();
    expect(txns).toHaveLength(2);
    for (const txn of txns) {
      expect(txn.type).toBe('RECEIPT');
      expect(txn.beforeMm).toBe(0);
      expect(txn.afterMm).toBe(100000);
      expect(txn.quantityMm).toBe(100000);
      expect(txn.unitCost).toBe(38.5);
      expect(txn.transactionCode).toMatch(/^TXN-\d{4}-\d{6}$/);
    }
  });

  it('uses an explicit purchase price and reference', async () => {
    const product = await createProductDoc();
    const vendor = await createVendorDoc();
    const res = await api()
      .post('/api/inventory/receipts')
      .send({
        productId: product._id.toString(),
        vendorId: vendor._id.toString(),
        rollsCount: 1,
        lengthPerRollM: 50,
        purchasePricePerMetre: 40,
        purchaseReference: 'INV-1042',
      });
    expect(res.status).toBe(201);
    expect(res.body.data.rolls[0].costPerMetre).toBe(40);
    expect(res.body.data.rolls[0].purchaseReference).toBe('INV-1042');
  });

  it('rejects receipts for an inactive product or vendor', async () => {
    const product = await createProductDoc({ isActive: false });
    const vendor = await createVendorDoc();
    const res = await api()
      .post('/api/inventory/receipts')
      .send({ productId: product._id.toString(), vendorId: vendor._id.toString(), rollsCount: 1, lengthPerRollM: 10 });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('PRODUCT_INACTIVE');

    const activeProduct = await createProductDoc({ sku: 'MB-VHB-0002' });
    const inactiveVendor = await createVendorDoc({ name: 'Dormant Supplies', isActive: false });
    const res2 = await api()
      .post('/api/inventory/receipts')
      .send({ productId: activeProduct._id.toString(), vendorId: inactiveVendor._id.toString(), rollsCount: 1, lengthPerRollM: 10 });
    expect(res2.status).toBe(409);
    expect(res2.body.error.code).toBe('VENDOR_INACTIVE');
  });

  it('validates roll count and length', async () => {
    const product = await createProductDoc();
    const vendor = await createVendorDoc();
    const tooMany = await api()
      .post('/api/inventory/receipts')
      .send({ productId: product._id.toString(), vendorId: vendor._id.toString(), rollsCount: 201, lengthPerRollM: 10 });
    expect(tooMany.status).toBe(422);
    const zero = await api()
      .post('/api/inventory/receipts')
      .send({ productId: product._id.toString(), vendorId: vendor._id.toString(), rollsCount: 1, lengthPerRollM: 0 });
    expect(zero.status).toBe(422);
    const fourDp = await api()
      .post('/api/inventory/receipts')
      .send({ productId: product._id.toString(), vendorId: vendor._id.toString(), rollsCount: 1, lengthPerRollM: 1.2345 });
    expect(fourDp.status).toBe(422);
  });
});

describe('cuts (PRD worked example)', () => {
  it('receives 100, cuts 35, keeps 65 available; rejects 101; exact remainder depletes', async () => {
    const { product, receipt } = await makeStock({ lengthPerRollM: 100 });
    const productId = product._id.toString();
    const roll = receipt.body.data.rolls[0];

    const cut = await api()
      .post('/api/inventory/cuts')
      .send({ productId, rollId: roll.id, cutLengthM: 35, reference: 'Order #402' });
    expect(cut.status).toBe(200);
    expect(cut.body.data.roll.remainingLengthM).toBe(65);
    expect(cut.body.data.roll.status).toBe('AVAILABLE');
    expect(cut.body.data.transaction.type).toBe('CUT');
    expect(cut.body.data.transaction.beforeM).toBe(100);
    expect(cut.body.data.transaction.afterM).toBe(65);
    expect(cut.body.data.transaction.quantityM).toBe(35);
    expect(cut.body.data.product.stock.availableMetres).toBe(65);

    const over = await api().post('/api/inventory/cuts').send({ productId, rollId: roll.id, cutLengthM: 101 });
    expect(over.status).toBe(409);
    expect(over.body.error.code).toBe('INSUFFICIENT_ROLL_LENGTH');
    expect(over.body.error.details.remainingLengthM).toBe(65);

    const unchanged = await Roll.findById(roll.id).lean();
    expect(unchanged.remainingLengthMm).toBe(65000);
    expect(unchanged.status).toBe('AVAILABLE');

    const exact = await api().post('/api/inventory/cuts').send({ productId, rollId: roll.id, cutLengthM: 65 });
    expect(exact.status).toBe(200);
    expect(exact.body.data.roll.remainingLengthM).toBe(0);
    expect(exact.body.data.roll.status).toBe('DEPLETED');
    expect(exact.body.data.product.stock.availableRolls).toBe(0);
    expect(exact.body.data.product.stock.availableMetres).toBe(0);
  });

  it('rejects a cut over the remaining length without clamping', async () => {
    const { product, receipt } = await makeStock({ lengthPerRollM: 50 });
    const res = await api()
      .post('/api/inventory/cuts')
      .send({ productId: product._id.toString(), rollId: receipt.body.data.rolls[0].id, cutLengthM: 50.001 });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INSUFFICIENT_ROLL_LENGTH');
    const roll = await Roll.findById(receipt.body.data.rolls[0].id).lean();
    expect(roll.remainingLengthMm).toBe(50000);
  });

  it('stores fractional cuts exactly with no floating-point residue', async () => {
    const { product, receipt } = await makeStock({ lengthPerRollM: 50 });
    const productId = product._id.toString();
    const rollId = receipt.body.data.rolls[0].id;
    const cut = await api().post('/api/inventory/cuts').send({ productId, rollId, cutLengthM: 12.5 });
    expect(cut.status).toBe(200);
    expect(cut.body.data.roll.remainingLengthM).toBe(37.5);
    const roll = await Roll.findById(rollId).lean();
    expect(roll.remainingLengthMm).toBe(37500);
    const txn = await StockTransaction.findById(cut.body.data.transaction.id).lean();
    expect(txn.quantityMm).toBe(12500);
    expect(txn.beforeMm).toBe(50000);
    expect(txn.afterMm).toBe(37500);
  });

  it('allows only one of two simultaneous 60 m cuts on a 100 m roll', async () => {
    const { product, receipt } = await makeStock({ lengthPerRollM: 100 });
    const productId = product._id.toString();
    const rollId = receipt.body.data.rolls[0].id;
    const attempts = await Promise.all([
      api().post('/api/inventory/cuts').send({ productId, rollId, cutLengthM: 60 }),
      api().post('/api/inventory/cuts').send({ productId, rollId, cutLengthM: 60 }),
    ]);
    const statuses = attempts.map((res) => res.status).sort();
    expect(statuses).toEqual([200, 409]);
    const failed = attempts.find((res) => res.status === 409);
    expect(failed.body.error.code).toBe('INSUFFICIENT_ROLL_LENGTH');
    const roll = await Roll.findById(rollId).lean();
    expect(roll.remainingLengthMm).toBe(40000);
    expect(await StockTransaction.countDocuments({ rollId, type: 'CUT' })).toBe(1);
  });

  it('rejects cuts on depleted rolls, wrong products, inactive products and unknown rolls', async () => {
    const { product, receipt } = await makeStock({ lengthPerRollM: 10 });
    const productId = product._id.toString();
    const rollId = receipt.body.data.rolls[0].id;
    await api().post('/api/inventory/cuts').send({ productId, rollId, cutLengthM: 10 });

    const depleted = await api().post('/api/inventory/cuts').send({ productId, rollId, cutLengthM: 1 });
    expect(depleted.status).toBe(409);
    expect(depleted.body.error.code).toBe('ROLL_NOT_AVAILABLE');

    const otherProduct = await createProductDoc({ sku: 'MB-VHB-0009' });
    const mismatch = await api()
      .post('/api/inventory/cuts')
      .send({ productId: otherProduct._id.toString(), rollId, cutLengthM: 1 });
    expect(mismatch.status).toBe(409);
    expect(mismatch.body.error.code).toBe('ROLL_PRODUCT_MISMATCH');

    const missing = await api()
      .post('/api/inventory/cuts')
      .send({ productId, rollId: '6650a1b2c3d4e5f6a7b8c9d0', cutLengthM: 1 });
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');

    const { product: freshProduct, receipt: fresh } = await makeStock({ lengthPerRollM: 10 });
    await api().patch(`/api/products/${freshProduct._id}/deactivate`);
    const inactive = await api()
      .post('/api/inventory/cuts')
      .send({ productId: freshProduct._id.toString(), rollId: fresh.body.data.rolls[0].id, cutLengthM: 1 });
    expect(inactive.status).toBe(409);
    expect(inactive.body.error.code).toBe('PRODUCT_INACTIVE');
  });
});

describe('damage and adjustment', () => {
  it('marks a roll damaged without changing its remaining length', async () => {
    const { product, receipt } = await makeStock({ lengthPerRollM: 80 });
    const productId = product._id.toString();
    const rollId = receipt.body.data.rolls[0].id;
    await api().post('/api/inventory/cuts').send({ productId, rollId, cutLengthM: 20 });

    const res = await api().post(`/api/inventory/rolls/${rollId}/damage`).send({ notes: 'Torn edge' });
    expect(res.status).toBe(200);
    expect(res.body.data.roll.status).toBe('DAMAGED');
    expect(res.body.data.roll.remainingLengthM).toBe(60);
    expect(res.body.data.transaction.type).toBe('DAMAGE');
    expect(res.body.data.transaction.quantityM).toBe(60);
    expect(res.body.data.transaction.beforeM).toBe(60);
    expect(res.body.data.transaction.afterM).toBe(60);
    expect(res.body.data.product.stock.availableRolls).toBe(0);
    expect(res.body.data.product.stock.availableMetres).toBe(0);
  });

  it('requires a damage note', async () => {
    const { receipt } = await makeStock();
    const res = await api().post(`/api/inventory/rolls/${receipt.body.data.rolls[0].id}/damage`).send({ notes: '' });
    expect(res.status).toBe(422);
  });

  it('adjusts the remaining length with an audit row', async () => {
    const { product, receipt } = await makeStock({ lengthPerRollM: 100 });
    const rollId = receipt.body.data.rolls[0].id;
    const down = await api()
      .post(`/api/inventory/rolls/${rollId}/adjust`)
      .send({ newRemainingM: 90, reason: 'Recount' });
    expect(down.status).toBe(200);
    expect(down.body.data.roll.remainingLengthM).toBe(90);
    expect(down.body.data.transaction.type).toBe('ADJUSTMENT');
    expect(down.body.data.transaction.quantityM).toBe(10);
    expect(down.body.data.transaction.beforeM).toBe(100);
    expect(down.body.data.transaction.afterM).toBe(90);

    const up = await api()
      .post(`/api/inventory/rolls/${rollId}/adjust`)
      .send({ newRemainingM: 95, reason: 'Correction' });
    expect(up.body.data.transaction.quantityM).toBe(5);

    const zero = await api()
      .post(`/api/inventory/rolls/${rollId}/adjust`)
      .send({ newRemainingM: 0, reason: 'Written off' });
    expect(zero.body.data.roll.status).toBe('DEPLETED');
    expect(zero.body.data.product.stock.availableRolls).toBe(0);

    const { receipt: second } = await makeStock({ lengthPerRollM: 30 });
    const tooMuch = await api()
      .post(`/api/inventory/rolls/${second.body.data.rolls[0].id}/adjust`)
      .send({ newRemainingM: 31, reason: 'Too much' });
    expect(tooMuch.status).toBe(422);
    expect(tooMuch.body.error.details.newRemainingM).toBeTruthy();
    expect(product._id).toBeTruthy();
  });
});

describe('ledger and inventory reads', () => {
  it('keeps the ledger replayable and contiguous', async () => {
    const { product, receipt } = await makeStock({ lengthPerRollM: 100 });
    const productId = product._id.toString();
    const rollId = receipt.body.data.rolls[0].id;
    await api().post('/api/inventory/cuts').send({ productId, rollId, cutLengthM: 30 });
    await api().post(`/api/inventory/rolls/${rollId}/adjust`).send({ newRemainingM: 80, reason: 'Recount' });

    const txns = await StockTransaction.find({ rollId }).sort({ createdAt: 1, _id: 1 }).lean();
    expect(txns).toHaveLength(3);
    expect(txns[0].beforeMm).toBe(0);
    expect(txns[0].afterMm).toBe(100000);
    expect(txns[1].beforeMm).toBe(100000);
    expect(txns[1].afterMm).toBe(70000);
    expect(txns[2].beforeMm).toBe(70000);
    expect(txns[2].afterMm).toBe(80000);

    const roll = await Roll.findById(rollId).lean();
    expect(roll.remainingLengthMm).toBe(txns[txns.length - 1].afterMm);
  });

  it('lists rolls with filters and pagination meta', async () => {
    const { product, receipt } = await makeStock({ rollsCount: 3, lengthPerRollM: 10 });
    await api()
      .post('/api/inventory/cuts')
      .send({ productId: product._id.toString(), rollId: receipt.body.data.rolls[0].id, cutLengthM: 10 });

    const available = await api().get(`/api/inventory/rolls?productId=${product._id}&status=AVAILABLE`);
    expect(available.body.data).toHaveLength(2);
    const depleted = await api().get(`/api/inventory/rolls?productId=${product._id}&status=DEPLETED`);
    expect(depleted.body.data).toHaveLength(1);
    const paged = await api().get('/api/inventory/rolls?page=1&limit=2');
    expect(paged.body.data).toHaveLength(2);
    expect(paged.body.meta.total).toBe(3);
    expect(paged.body.meta.totalPages).toBe(2);
  });

  it('lists transactions newest first with filters', async () => {
    const { product, receipt } = await makeStock({ lengthPerRollM: 20 });
    const productId = product._id.toString();
    const rollId = receipt.body.data.rolls[0].id;
    await api().post('/api/inventory/cuts').send({ productId, rollId, cutLengthM: 5 });

    const all = await api().get(`/api/inventory/transactions?productId=${productId}`);
    expect(all.body.data).toHaveLength(2);
    expect(all.body.data[0].type).toBe('CUT');

    const cuts = await api().get('/api/inventory/transactions?type=CUT');
    expect(cuts.body.data).toHaveLength(1);
    const byRoll = await api().get(`/api/inventory/transactions?rollId=${rollId}`);
    expect(byRoll.body.data).toHaveLength(2);
    const bySearch = await api().get(`/api/inventory/transactions?search=${receipt.body.data.rolls[0].rollCode}`);
    expect(bySearch.body.data).toHaveLength(2);
  });
});
