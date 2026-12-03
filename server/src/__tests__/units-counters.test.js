import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { mToMm, mmToM } from '../utils/units.js';
import { nextSequence, formatCode } from '../utils/counters.js';
import { setupDB, teardownDB, resetDB } from '../test-utils/harness.js';

describe('mToMm', () => {
  it('converts metres to integer millimetres', () => {
    expect(mToMm(12.5)).toBe(12500);
    expect(mToMm(0.001)).toBe(1);
    expect(mToMm(100)).toBe(100000);
    expect(mToMm(0)).toBe(0);
  });

  it('rejects values with more than three decimals', () => {
    expect(() => mToMm(0.0001)).toThrow(/3 decimal places/);
    expect(() => mToMm(1.2345)).toThrow(/3 decimal places/);
  });

  it('rejects non-finite and negative values', () => {
    expect(() => mToMm(NaN)).toThrow(/finite/);
    expect(() => mToMm(Infinity)).toThrow(/finite/);
    expect(() => mToMm('10')).toThrow(/finite/);
    expect(() => mToMm(-1)).toThrow(/negative/);
  });

  it('round-trips cleanly through mmToM', () => {
    for (const metres of [0, 0.001, 1.5, 12.345, 100, 11883.484]) {
      expect(mmToM(mToMm(metres))).toBe(metres);
    }
  });
});

describe('sequence allocation', () => {
  beforeAll(setupDB);
  afterAll(teardownDB);
  beforeEach(resetDB);

  it('reserves contiguous blocks under concurrent callers', async () => {
    const blocks = await Promise.all(Array.from({ length: 10 }, () => nextSequence('roll', 5)));
    const used = new Set();
    for (const first of blocks) {
      for (let i = 0; i < 5; i += 1) used.add(first + i);
    }
    expect(used.size).toBe(50);
    expect(Math.min(...used)).toBe(1);
    expect(Math.max(...used)).toBe(50);
  });

  it('formats roll and transaction codes with six digits', () => {
    expect(formatCode('RL', 2026, 842)).toBe('RL-2026-000842');
    expect(formatCode('TXN', 2026, 7)).toBe('TXN-2026-000007');
  });
});
