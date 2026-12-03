const MM_PER_METRE = 1000;
const DECIMAL_TOLERANCE = 1e-6;

/**
 * Convert a length in metres to integer millimetres.
 * Rejects non-numbers, NaN/Infinity, negative values and more than 3 decimals.
 * Zero is allowed (an adjustment may set a roll to zero).
 */
export function mToMm(metres) {
  if (typeof metres !== 'number' || !Number.isFinite(metres)) {
    throw new Error('Length must be a finite number.');
  }
  if (metres < 0) {
    throw new Error('Length must not be negative.');
  }
  const scaled = metres * MM_PER_METRE;
  const rounded = Math.round(scaled);
  if (Math.abs(scaled - rounded) > DECIMAL_TOLERANCE) {
    throw new Error('Length must have at most 3 decimal places.');
  }
  return rounded;
}

/** Convert integer millimetres to metres with at most 3 decimals. */
export function mmToM(millimetres) {
  return Math.round((Number(millimetres) / MM_PER_METRE) * 1000) / 1000;
}

export { MM_PER_METRE };
