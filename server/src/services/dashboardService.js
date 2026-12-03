import { Product } from '../models/Product.js';
import { Roll } from '../models/Roll.js';
import { StockTransaction } from '../models/StockTransaction.js';
import { mmToM } from '../utils/units.js';
import { buildStockMap } from './stock.js';
import { computeStock, mapTransaction } from './serializers.js';

function round2(value) {
  return Math.round(value * 100) / 100;
}

async function activeProductsWithStock() {
  const products = await Product.find({ isActive: true }).lean();
  const stockMap = await buildStockMap(products.map((p) => p._id));
  return products.map((product) => ({
    product,
    stock: computeStock(product, stockMap.get(product._id.toString())),
  }));
}

function lowStockRows(rows) {
  return rows
    .filter((row) => row.stock.isLowStock)
    .map((row) => ({
      productId: row.product._id.toString(),
      sku: row.product.sku,
      name: row.product.name,
      category: row.product.category,
      availableRolls: row.stock.availableRolls,
      availableMetres: row.stock.availableMetres,
      minStockM: row.product.minStockM,
      shortfallM: mmToM(Math.max(0, Math.round(row.product.minStockM * 1000) - Math.round(row.stock.availableMetres * 1000))),
      severity: row.stock.severity,
    }));
}

export async function getSummary() {
  const [totalProducts, availableAgg, inventoryAgg, depletedRolls, damagedRolls, rows] = await Promise.all([
    Product.countDocuments({ isActive: true }),
    Roll.aggregate([
      { $match: { status: 'AVAILABLE', remainingLengthMm: { $gt: 0 } } },
      { $group: { _id: null, rolls: { $sum: 1 }, mm: { $sum: '$remainingLengthMm' } } },
    ]),
    Roll.aggregate([
      { $match: { status: 'AVAILABLE', remainingLengthMm: { $gt: 0 } } },
      {
        $group: {
          _id: null,
          value: {
            $sum: {
              $multiply: [{ $divide: ['$remainingLengthMm', 1000] }, '$costPerMetre'],
            },
          },
        },
      },
    ]),
    Roll.countDocuments({ status: 'DEPLETED' }),
    Roll.countDocuments({ status: 'DAMAGED' }),
    activeProductsWithStock(),
  ]);

  const available = availableAgg[0] || { rolls: 0, mm: 0 };
  const inventory = inventoryAgg[0] || { value: 0 };

  return {
    totalProducts,
    totalAvailableRolls: available.rolls,
    totalAvailableMetres: mmToM(available.mm),
    inventoryValue: round2(inventory.value),
    lowStockCount: rows.filter((row) => row.stock.isLowStock).length,
    depletedRolls,
    damagedRolls,
  };
}

export async function getLowStock(limit = 50) {
  const rows = await activeProductsWithStock();
  const items = lowStockRows(rows)
    .sort((a, b) => b.shortfallM - a.shortfallM)
    .slice(0, limit);
  return items;
}

export async function getRecentMovements(limit = 10) {
  const txns = await StockTransaction.find({})
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .populate('productId', 'sku name')
    .populate('vendorId', 'name')
    .lean();
  return txns.map((txn) => mapTransaction(txn));
}

export async function getStockByCategory() {
  const rows = await activeProductsWithStock();
  const map = new Map();
  for (const row of rows) {
    const key = row.product.category;
    if (!map.has(key)) {
      map.set(key, { category: key, products: 0, availableRolls: 0, mm: 0 });
    }
    const entry = map.get(key);
    entry.products += 1;
    entry.availableRolls += row.stock.availableRolls;
    entry.mm += Math.round(row.stock.availableMetres * 1000);
  }
  return Array.from(map.values()).map((entry) => ({
    category: entry.category,
    products: entry.products,
    availableRolls: entry.availableRolls,
    availableMetres: mmToM(entry.mm),
  }));
}

export async function getMovementTrend(days = 14) {
  const span = Math.min(120, Math.max(1, Number.parseInt(days, 10) || 14));
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - (span - 1));

  const txns = await StockTransaction.find({
    createdAt: { $gte: start },
    type: { $in: ['RECEIPT', 'CUT'] },
  })
    .select('type quantityMm createdAt')
    .lean();

  const buckets = new Map();
  for (const txn of txns) {
    const key = txn.createdAt.toISOString().slice(0, 10);
    if (!buckets.has(key)) buckets.set(key, { receivedMm: 0, cutMm: 0 });
    const bucket = buckets.get(key);
    if (txn.type === 'RECEIPT') bucket.receivedMm += txn.quantityMm;
    else bucket.cutMm += txn.quantityMm;
  }

  const result = [];
  for (let i = 0; i < span; i += 1) {
    const day = new Date(start);
    day.setUTCDate(start.getUTCDate() + i);
    const key = day.toISOString().slice(0, 10);
    const bucket = buckets.get(key) || { receivedMm: 0, cutMm: 0 };
    result.push({ date: key, receivedM: mmToM(bucket.receivedMm), cutM: mmToM(bucket.cutMm) });
  }
  return result;
}
