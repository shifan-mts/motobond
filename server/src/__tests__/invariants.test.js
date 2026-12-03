import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { setupDB, teardownDB, resetDB, api, createProductDoc, createVendorDoc } from '../test-utils/harness.js';
import { Roll } from '../models/Roll.js';
import { StockTransaction } from '../models/StockTransaction.js';

beforeAll(setupDB);
afterAll(teardownDB);

function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

async function assertInvariants(productId) {
  const rolls = await Roll.find({ productId }).lean();
  const available = rolls.filter((roll) => roll.status === 'AVAILABLE');
  const availableMm = available.reduce((sum, roll) => sum + roll.remainingLengthMm, 0);
  for (const roll of rolls) {
    expect(roll.remainingLengthMm).toBeGreaterThanOrEqual(0);
    expect(roll.remainingLengthMm).toBeLessThanOrEqual(roll.receivedLengthMm);

    const txns = await StockTransaction.find({ rollId: roll._id }).sort({ createdAt: 1, _id: 1 }).lean();
    expect(txns.length).toBeGreaterThan(0);
    expect(txns[0].type).toBe('RECEIPT');
    let balance = 0;
    for (const txn of txns) {
      expect(txn.beforeMm).toBe(balance);
      balance = txn.afterMm;
    }
    expect(balance).toBe(roll.remainingLengthMm);
  }

  const productRes = await api().get(`/api/products/${productId}`);
  expect(productRes.status).toBe(200);
  expect(productRes.body.data.stock.availableRolls).toBe(available.length);
  expect(productRes.body.data.stock.availableMetres).toBe(Math.round(availableMm / 1000 * 1000) / 1000);
  return { available, availableMm };
}

describe('inventory invariant suite', () => {
  it('keeps product stock equal to the rolling ledger under random operations', async () => {
    await resetDB();
    const product = await createProductDoc({ sku: 'MB-INV-0001', minStockM: 0 });
    const vendor = await createVendorDoc({ name: 'Invariant Vendor' });
    const productId = product._id.toString();

    const receipt = await api()
      .post('/api/inventory/receipts')
      .send({ productId, vendorId: vendor._id.toString(), rollsCount: 5, lengthPerRollM: 20 });
    expect(receipt.status).toBe(201);

    const random = rng(42);
    for (let step = 0; step < 30; step += 1) {
      const { available } = await assertInvariants(productId);
      if (available.length === 0) break;
      const roll = available[Math.floor(random() * available.length)];
      const remainingM = roll.remainingLengthMm / 1000;
      const action = random();

      if (action < 0.6) {
        const cut = Math.min(remainingM, Math.max(0.001, Math.round(random() * remainingM * 1000) / 1000));
        const res = await api()
          .post('/api/inventory/cuts')
          .send({ productId, rollId: roll._id.toString(), cutLengthM: cut });
        expect([200, 201]).toContain(res.status);
      } else if (action < 0.8) {
        const res = await api()
          .post(`/api/inventory/rolls/${roll._id}/adjust`)
          .send({ newRemainingM: Math.max(0, Math.round(remainingM * 0.5 * 1000) / 1000), reason: 'Random audit' });
        expect(res.status).toBe(200);
      } else {
        const res = await api()
          .post(`/api/inventory/rolls/${roll._id}/damage`)
          .send({ notes: 'Random damage test' });
        expect(res.status).toBe(200);
      }
    }

    await assertInvariants(productId);
  });
});
