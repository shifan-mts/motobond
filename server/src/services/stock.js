import { Roll } from '../models/Roll.js';

/** Returns Map<productIdString, { rolls, mm }> for AVAILABLE rolls with remaining > 0. */
export async function buildStockMap(productIds) {
  const ids = productIds.filter(Boolean);
  if (ids.length === 0) return new Map();
  const rows = await Roll.aggregate([
    { $match: { productId: { $in: ids }, status: 'AVAILABLE', remainingLengthMm: { $gt: 0 } } },
    { $group: { _id: '$productId', rolls: { $sum: 1 }, mm: { $sum: '$remainingLengthMm' } } },
  ]);
  const map = new Map();
  for (const row of rows) {
    map.set(row._id.toString(), { rolls: row.rolls, mm: row.mm });
  }
  return map;
}
