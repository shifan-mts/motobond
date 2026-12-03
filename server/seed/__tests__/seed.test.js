import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { setupDB, teardownDB } from '../../src/test-utils/harness.js';
import { seedDatabase } from '../index.js';
import { Product } from '../../src/models/Product.js';
import { Vendor } from '../../src/models/Vendor.js';
import { Roll } from '../../src/models/Roll.js';
import { StockTransaction } from '../../src/models/StockTransaction.js';
import { Enquiry } from '../../src/models/Enquiry.js';
import { CATEGORIES } from '../../src/models/constants.js';

beforeAll(setupDB);
afterAll(teardownDB);

describe('seed database', () => {
  it('creates a deterministic, internally consistent dataset', async () => {
    const first = await seedDatabase({ log: false });
    expect(first.counts.products).toBe(210);
    expect(first.counts.vendors).toBe(12);
    expect(first.counts.rolls).toBeGreaterThanOrEqual(650);
    expect(first.counts.rolls).toBeLessThanOrEqual(750);
    expect(first.counts.damagedRolls).toBeGreaterThanOrEqual(5);
    expect(first.counts.depletedRolls).toBeGreaterThanOrEqual(20);
    expect(first.counts.receipts).toBe(first.counts.rolls);
    expect(first.counts.enquiries).toBe(3);

    const products = await Product.find({}).lean();
    const vendors = await Vendor.find({}).lean();
    const rolls = await Roll.find({}).lean();
    const txns = await StockTransaction.find({}).lean();

    const enquiries = await Enquiry.find({}).lean();
    expect(enquiries).toHaveLength(3);
    expect(products).toHaveLength(210);
    expect(vendors).toHaveLength(12);
    expect(new Set(products.map((p) => p.sku)).size).toBe(210);
    for (const category of CATEGORIES) {
      const count = products.filter((p) => p.category === category).length;
      expect(count).toBeGreaterThanOrEqual(25);
      expect(count).toBeLessThanOrEqual(27);
    }
    for (const product of products) {
      expect(product.sku).toMatch(/^MB-[A-Z]{3}-\d{4}$/);
      expect(product.purchasePricePerMetre).toBeGreaterThan(0);
      expect(product.sellingPricePerMetre).toBeGreaterThan(0);
      expect(product.standardRollLengthM).toBeGreaterThan(0);
    }

    const lowStock = products.filter((p) => p.isActive).filter((p) => {
      const available = rolls
        .filter((r) => r.productId.equals(p._id) && r.status === 'AVAILABLE')
        .reduce((sum, r) => sum + r.remainingLengthMm, 0);
      return available / 1000 < p.minStockM;
    });
    expect(lowStock.length).toBeGreaterThanOrEqual(18);
    expect(lowStock.length).toBeLessThanOrEqual(28);

    const byRoll = new Map();
    for (const txn of txns) {
      const key = txn.rollId.toString();
      if (!byRoll.has(key)) byRoll.set(key, []);
      byRoll.get(key).push(txn);
    }
    for (const roll of rolls) {
      const list = (byRoll.get(roll._id.toString()) || []).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      expect(list.length).toBeGreaterThan(0);
      expect(list[0].type).toBe('RECEIPT');
      let balance = 0;
      for (const row of list) {
        expect(row.beforeMm).toBe(balance);
        balance = row.afterMm;
      }
      expect(balance).toBe(roll.remainingLengthMm);
      expect(roll.rollCode).toMatch(/^RL-\d{4}-\d{6}$/);
    }

    const rollCodes = rolls.map((r) => r.rollCode).sort();
    const second = await seedDatabase({ log: false });
    expect(second.summary).toEqual(first.summary);
    expect(second.counts).toEqual(first.counts);
    const secondRolls = await Roll.find({}).lean();
    expect(secondRolls.map((r) => r.rollCode).sort()).toEqual(rollCodes);
  });
});
