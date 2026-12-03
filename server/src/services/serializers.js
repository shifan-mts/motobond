import mongoose from 'mongoose';
import { mmToM } from '../utils/units.js';

export function computeStock(product, aggregate) {
  const availableRolls = aggregate?.rolls || 0;
  const availableMetres = mmToM(aggregate?.mm || 0);
  const isLowStock = Boolean(product.isActive) && availableMetres < product.minStockM;
  let severity = 'OK';
  if (isLowStock) severity = availableMetres < 0.5 * product.minStockM ? 'CRITICAL' : 'LOW';
  return { availableRolls, availableMetres, isLowStock, severity };
}

export function mapProduct(product, stock) {
  return {
    id: product._id.toString(),
    sku: product.sku,
    name: product.name,
    category: product.category,
    widthMm: product.widthMm,
    thicknessMm: product.thicknessMm,
    brand: product.brand,
    description: product.description || '',
    standardRollLengthM: product.standardRollLengthM,
    purchasePricePerMetre: product.purchasePricePerMetre,
    sellingPricePerMetre: product.sellingPricePerMetre,
    minStockM: product.minStockM,
    isActive: product.isActive,
    stock,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

function idOf(value) {
  if (!value) return null;
  if (value instanceof mongoose.Types.ObjectId) return value.toString();
  if (typeof value === 'object' && value._id) return value._id.toString();
  return String(value);
}

export function mapRoll(roll, vendorName) {
  const vendor = roll.vendorId && typeof roll.vendorId === 'object' && roll.vendorId.name ? roll.vendorId : null;
  return {
    id: roll._id.toString(),
    rollCode: roll.rollCode,
    productId: idOf(roll.productId),
    vendorId: vendor ? vendor._id.toString() : idOf(roll.vendorId),
    vendorName: vendor ? vendor.name : vendorName || '',
    receivedLengthM: mmToM(roll.receivedLengthMm),
    remainingLengthM: mmToM(roll.remainingLengthMm),
    costPerMetre: roll.costPerMetre,
    purchaseReference: roll.purchaseReference || '',
    batchNumber: roll.batchNumber || '',
    status: roll.status,
    receivedAt: roll.receivedAt,
    location: roll.location || 'SHELF-A',
  };
}

export function mapTransaction(txn) {
  const product = txn.productId && txn.productId.sku ? txn.productId : null;
  const vendor = txn.vendorId && txn.vendorId.name ? txn.vendorId : null;
  return {
    id: txn._id.toString(),
    transactionCode: txn.transactionCode,
    type: txn.type,
    product: product
      ? { id: product._id.toString(), sku: product.sku, name: product.name }
      : { id: idOf(txn.productId), sku: '', name: '' },
    rollId: idOf(txn.rollId),
    rollCode: txn.rollCode,
    vendor: vendor ? { id: vendor._id.toString(), name: vendor.name } : null,
    quantityM: mmToM(txn.quantityMm),
    beforeM: mmToM(txn.beforeMm),
    afterM: mmToM(txn.afterMm),
    unitCost: txn.unitCost ?? null,
    reference: txn.reference || '',
    notes: txn.notes || '',
    performedBy: txn.performedBy || 'Floor Operator',
    createdAt: txn.createdAt,
  };
}
