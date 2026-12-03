import { Product } from '../models/Product.js';
import { Vendor } from '../models/Vendor.js';
import { Roll } from '../models/Roll.js';
import { StockTransaction } from '../models/StockTransaction.js';
import { mToMm, mmToM } from '../utils/units.js';
import { nextSequence, formatCode } from '../utils/counters.js';
import {
  internalError,
  notFound,
  productInactive,
  rollNotAvailable,
  rollProductMismatch,
  insufficientRollLength,
  validationError,
  vendorInactive,
} from '../utils/errors.js';
import { ensureObjectId } from '../utils/objectId.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { escapeRegex, isDateOnly } from '../utils/text.js';
import { buildStockMap } from './stock.js';
import { computeStock, mapProduct, mapRoll, mapTransaction } from './serializers.js';

const nowYear = () => new Date().getUTCFullYear();

async function loadActiveProduct(productId) {
  ensureObjectId(productId, 'product id');
  const product = await Product.findById(productId);
  if (!product) throw notFound('Product not found.');
  if (!product.isActive) throw productInactive();
  return product;
}

async function productAfterMovement(productId) {
  const product = await Product.findById(productId).lean();
  const stockMap = await buildStockMap([product._id]);
  return mapProduct(product, computeStock(product, stockMap.get(product._id.toString())));
}

async function populateTransaction(txn) {
  await txn.populate([
    { path: 'productId', select: 'sku name' },
    { path: 'vendorId', select: 'name' },
  ]);
  return mapTransaction(txn);
}

export async function createReceipts(payload) {
  const product = await loadActiveProduct(payload.productId);
  const vendor = await Vendor.findById(payload.vendorId);
  if (!vendor) throw notFound('Vendor not found.');
  if (!vendor.isActive) throw vendorInactive();

  const lengthMm = mToMm(payload.lengthPerRollM);
  if (lengthMm <= 0) throw validationError({ lengthPerRollM: 'Length must be greater than zero.' });

  const costPerMetre =
    payload.purchasePricePerMetre !== undefined ? payload.purchasePricePerMetre : product.purchasePricePerMetre;
  const receivedAt = payload.receivedAt ? new Date(payload.receivedAt) : new Date();
  const year = nowYear();

  const rollStart = await nextSequence('roll', payload.rollsCount);
  const txnStart = await nextSequence('txn', payload.rollsCount);

  const rollDocs = Array.from({ length: payload.rollsCount }, (_, index) => ({
    rollCode: formatCode('RL', year, rollStart + index),
    productId: product._id,
    vendorId: vendor._id,
    receivedLengthMm: lengthMm,
    remainingLengthMm: lengthMm,
    costPerMetre,
    purchaseReference: payload.purchaseReference || '',
    batchNumber: payload.batchNumber || '',
    status: 'AVAILABLE',
    receivedAt,
    location: 'SHELF-A',
  }));

  let rolls;
  try {
    rolls = await Roll.insertMany(rollDocs);
  } catch {
    throw internalError('Could not create the rolls. Nothing was saved.');
  }

  const transactions = rolls.map((roll, index) => ({
    transactionCode: formatCode('TXN', year, txnStart + index),
    type: 'RECEIPT',
    productId: product._id,
    rollId: roll._id,
    rollCode: roll.rollCode,
    vendorId: vendor._id,
    quantityMm: lengthMm,
    beforeMm: 0,
    afterMm: lengthMm,
    unitCost: costPerMetre,
    reference: payload.purchaseReference || '',
    notes: payload.notes || '',
    performedBy: payload.performedBy || 'Floor Operator',
    createdAt: receivedAt,
  }));

  try {
    await StockTransaction.insertMany(transactions);
  } catch {
    await Roll.deleteMany({ _id: { $in: rolls.map((r) => r._id) } });
    throw internalError('Could not record the receipt. Nothing was saved.');
  }

  return {
    rolls: rolls.map((roll) => mapRoll(roll, vendor.name)),
    product: await productAfterMovement(product._id),
  };
}

async function explainCutFailure(rollId, productId, cutLengthM, cutMm) {
  const existing = await Roll.findById(rollId).lean();
  if (!existing) throw notFound('Roll not found.');
  if (existing.productId.toString() !== productId.toString()) throw rollProductMismatch();
  if (existing.status !== 'AVAILABLE') throw rollNotAvailable(`Roll ${existing.rollCode} is not available.`);
  const remainingM = mmToM(existing.remainingLengthMm);
  if (existing.remainingLengthMm < cutMm) {
    throw insufficientRollLength(
      `Cut of ${cutLengthM} m exceeds the ${remainingM} m remaining on roll ${existing.rollCode}.`,
      remainingM,
    );
  }
  throw rollNotAvailable(`Roll ${existing.rollCode} could not be cut right now.`);
}

export async function cutRoll(payload) {
  const product = await loadActiveProduct(payload.productId);
  ensureObjectId(payload.rollId, 'roll id');
  const cutMm = mToMm(payload.cutLengthM);
  if (cutMm <= 0) throw validationError({ cutLengthM: 'Cut length must be greater than zero.' });

  const roll = await Roll.findOneAndUpdate(
    { _id: payload.rollId, productId: product._id, status: 'AVAILABLE', remainingLengthMm: { $gte: cutMm } },
    [
      {
        $set: {
          remainingLengthMm: { $subtract: ['$remainingLengthMm', cutMm] },
          status: {
            $cond: [{ $eq: [{ $subtract: ['$remainingLengthMm', cutMm] }, 0] }, 'DEPLETED', '$status'],
          },
        },
      },
    ],
    { new: true },
  );

  if (!roll) {
    await explainCutFailure(payload.rollId, product._id, payload.cutLengthM, cutMm);
  }

  const seq = await nextSequence('txn');
  const transactionCode = formatCode('TXN', nowYear(), seq);
  let txn;
  try {
    txn = await StockTransaction.create({
      transactionCode,
      type: 'CUT',
      productId: product._id,
      rollId: roll._id,
      rollCode: roll.rollCode,
      vendorId: roll.vendorId,
      quantityMm: cutMm,
      beforeMm: roll.remainingLengthMm + cutMm,
      afterMm: roll.remainingLengthMm,
      unitCost: null,
      reference: payload.reference || '',
      notes: payload.notes || '',
      performedBy: payload.performedBy || 'Floor Operator',
    });
  } catch {
    await Roll.updateOne(
      { _id: roll._id, remainingLengthMm: roll.remainingLengthMm },
      { $inc: { remainingLengthMm: cutMm }, $set: { status: 'AVAILABLE' } },
    );
    throw internalError('Could not record the cut. The roll was left unchanged.');
  }

  await roll.populate({ path: 'vendorId', select: 'name' });

  return {
    roll: mapRoll(roll),
    transaction: await populateTransaction(txn),
    product: await productAfterMovement(product._id),
  };
}

async function loadAvailableRoll(rollId) {
  ensureObjectId(rollId, 'roll id');
  const roll = await Roll.findById(rollId);
  if (!roll) throw notFound('Roll not found.');
  if (roll.status !== 'AVAILABLE') throw rollNotAvailable(`Roll ${roll.rollCode} is not available.`);
  return roll;
}

export async function damageRoll(rollId, payload) {
  const roll = await loadAvailableRoll(rollId);
  const remainingMm = roll.remainingLengthMm;

  const updated = await Roll.findOneAndUpdate(
    { _id: roll._id, status: 'AVAILABLE' },
    { $set: { status: 'DAMAGED' } },
    { new: true },
  );
  if (!updated) throw rollNotAvailable(`Roll ${roll.rollCode} is not available.`);

  try {
    const seq = await nextSequence('txn');
    const txn = await StockTransaction.create({
      transactionCode: formatCode('TXN', nowYear(), seq),
      type: 'DAMAGE',
      productId: roll.productId,
      rollId: roll._id,
      rollCode: roll.rollCode,
      vendorId: roll.vendorId,
      quantityMm: remainingMm,
      beforeMm: remainingMm,
      afterMm: remainingMm,
      unitCost: null,
      reference: '',
      notes: payload.notes,
      performedBy: payload.performedBy || 'Floor Operator',
    });

    await updated.populate({ path: 'vendorId', select: 'name' });
    return {
      roll: mapRoll(updated),
      transaction: await populateTransaction(txn),
      product: await productAfterMovement(roll.productId),
    };
  } catch {
    await Roll.updateOne({ _id: roll._id, status: 'DAMAGED' }, { $set: { status: 'AVAILABLE' } });
    throw internalError('Could not record the damage. The roll was left unchanged.');
  }
}

export async function adjustRoll(rollId, payload) {
  const roll = await loadAvailableRoll(rollId);
  const newMm = mToMm(payload.newRemainingM);
  if (newMm > roll.receivedLengthMm) {
    throw validationError({
      newRemainingM: `New remaining length cannot exceed the received length of ${mmToM(roll.receivedLengthMm)} m.`,
    });
  }

  const beforeMm = roll.remainingLengthMm;
  const nextStatus = newMm === 0 ? 'DEPLETED' : 'AVAILABLE';

  const updated = await Roll.findOneAndUpdate(
    { _id: roll._id, status: 'AVAILABLE' },
    { $set: { remainingLengthMm: newMm, status: nextStatus } },
    { new: true },
  );
  if (!updated) throw rollNotAvailable(`Roll ${roll.rollCode} is not available.`);

  try {
    const seq = await nextSequence('txn');
    const txn = await StockTransaction.create({
      transactionCode: formatCode('TXN', nowYear(), seq),
      type: 'ADJUSTMENT',
      productId: roll.productId,
      rollId: roll._id,
      rollCode: roll.rollCode,
      vendorId: roll.vendorId,
      quantityMm: Math.abs(newMm - beforeMm),
      beforeMm,
      afterMm: newMm,
      unitCost: null,
      reference: '',
      notes: payload.reason,
      performedBy: payload.performedBy || 'Floor Operator',
    });

    await updated.populate({ path: 'vendorId', select: 'name' });
    return {
      roll: mapRoll(updated),
      transaction: await populateTransaction(txn),
      product: await productAfterMovement(roll.productId),
    };
  } catch {
    await Roll.updateOne(
      { _id: roll._id },
      { $set: { remainingLengthMm: beforeMm, status: 'AVAILABLE' } },
    );
    throw internalError('Could not record the adjustment. The roll was left unchanged.');
  }
}

export async function listRolls(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};

  if (query.productId) {
    ensureObjectId(query.productId, 'product id');
    filter.productId = query.productId;
  }
  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.search && String(query.search).trim()) {
    filter.rollCode = new RegExp(escapeRegex(String(query.search).trim()), 'i');
  }

  const total = await Roll.countDocuments(filter);
  const rolls = await Roll.find(filter)
    .sort({ receivedAt: 1, _id: 1 })
    .skip(skip)
    .limit(limit)
    .populate('vendorId', 'name')
    .lean();

  return { items: rolls.map((roll) => mapRoll(roll)), meta: buildMeta(page, limit, total) };
}

function transactionDateFilter(from, to) {
  const range = {};
  if (from) {
    const d = new Date(from);
    if (!Number.isNaN(d.getTime())) {
      if (isDateOnly(from)) d.setUTCHours(0, 0, 0, 0);
      range.$gte = d;
    }
  }
  if (to) {
    const d = new Date(to);
    if (!Number.isNaN(d.getTime())) {
      if (isDateOnly(to)) d.setUTCHours(23, 59, 59, 999);
      range.$lte = d;
    }
  }
  return Object.keys(range).length ? range : null;
}

export async function listTransactions(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};

  if (query.type) filter.type = query.type;
  if (query.productId) {
    ensureObjectId(query.productId, 'product id');
    filter.productId = query.productId;
  }
  if (query.vendorId) {
    ensureObjectId(query.vendorId, 'vendor id');
    filter.vendorId = query.vendorId;
  }
  if (query.rollId) {
    ensureObjectId(query.rollId, 'roll id');
    filter.rollId = query.rollId;
  }

  const dateRange = transactionDateFilter(query.from, query.to);
  if (dateRange) filter.createdAt = dateRange;

  if (query.search && String(query.search).trim()) {
    const re = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    const products = await Product.find({ $or: [{ sku: re }, { name: re }] }).select('_id').lean();
    filter.$or = [{ rollCode: re }, { productId: { $in: products.map((p) => p._id) } }];
  }

  const total = await StockTransaction.countDocuments(filter);
  const txns = await StockTransaction.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .populate('productId', 'sku name')
    .populate('vendorId', 'name')
    .lean();

  return { items: txns.map((txn) => mapTransaction(txn)), meta: buildMeta(page, limit, total) };
}
