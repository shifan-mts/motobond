import { Vendor } from '../models/Vendor.js';
import { Roll } from '../models/Roll.js';
import { notFound, validationError } from '../utils/errors.js';
import { ensureObjectId } from '../utils/objectId.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { escapeRegex } from '../utils/text.js';
import { mmToM } from '../utils/units.js';

function mapVendor(vendor) {
  return {
    id: vendor._id.toString(),
    name: vendor.name,
    contactPerson: vendor.contactPerson || '',
    email: vendor.email || '',
    phone: vendor.phone || '',
    address: vendor.address || '',
    gstNumber: vendor.gstNumber || '',
    notes: vendor.notes || '',
    isActive: vendor.isActive,
    createdAt: vendor.createdAt,
    updatedAt: vendor.updatedAt,
  };
}

export async function listVendors(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  const status = query.status || 'active';
  if (status === 'active') filter.isActive = true;
  else if (status === 'inactive') filter.isActive = false;

  if (query.search && String(query.search).trim()) {
    const re = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [{ name: re }, { contactPerson: re }, { email: re }];
  }

  const total = await Vendor.countDocuments(filter);
  const vendors = await Vendor.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean();
  return { items: vendors.map(mapVendor), meta: buildMeta(page, limit, total) };
}

export async function getVendorById(id) {
  ensureObjectId(id, 'vendor id');
  const vendor = await Vendor.findById(id).lean();
  if (!vendor) throw notFound('Vendor not found.');
  return mapVendor(vendor);
}

export async function createVendor(data) {
  const vendor = await Vendor.create(data);
  return mapVendor(vendor.toObject());
}

export async function updateVendor(id, data) {
  ensureObjectId(id, 'vendor id');
  if (Object.keys(data).length === 0) throw validationError({ _: 'No fields to update.' });
  const vendor = await Vendor.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  if (!vendor) throw notFound('Vendor not found.');
  return mapVendor(vendor);
}

export async function getVendorPurchases(id) {
  ensureObjectId(id, 'vendor id');
  const vendor = await Vendor.findById(id).select('_id').lean();
  if (!vendor) throw notFound('Vendor not found.');

  const rolls = await Roll.find({ vendorId: vendor._id })
    .sort({ receivedAt: -1, _id: -1 })
    .populate('productId', 'sku name')
    .lean();

  let totalMm = 0;
  let totalSpend = 0;
  let lastPurchaseAt = null;
  const byProductMap = new Map();

  for (const roll of rolls) {
    totalMm += roll.receivedLengthMm;
    totalSpend += (roll.receivedLengthMm / 1000) * (roll.costPerMetre || 0);
    if (!lastPurchaseAt || roll.receivedAt > lastPurchaseAt) lastPurchaseAt = roll.receivedAt;

    const product = roll.productId && roll.productId.sku ? roll.productId : null;
    const key = product ? product._id.toString() : String(roll.productId);
    if (!byProductMap.has(key)) {
      byProductMap.set(key, {
        productId: key,
        sku: product ? product.sku : '',
        name: product ? product.name : '',
        rolls: 0,
        mm: 0,
        spend: 0,
      });
    }
    const entry = byProductMap.get(key);
    entry.rolls += 1;
    entry.mm += roll.receivedLengthMm;
    entry.spend += (roll.receivedLengthMm / 1000) * (roll.costPerMetre || 0);
  }

  const byProduct = Array.from(byProductMap.values())
    .map((entry) => ({
      productId: entry.productId,
      sku: entry.sku,
      name: entry.name,
      rolls: entry.rolls,
      metres: mmToM(entry.mm),
      spend: Math.round(entry.spend * 100) / 100,
    }))
    .sort((a, b) => b.metres - a.metres);

  const receipts = rolls.slice(0, 100).map((roll) => {
    const product = roll.productId && roll.productId.sku ? roll.productId : null;
    return {
      date: roll.receivedAt,
      rollCode: roll.rollCode,
      productId: product ? product._id.toString() : String(roll.productId),
      sku: product ? product.sku : '',
      name: product ? product.name : '',
      lengthM: mmToM(roll.receivedLengthMm),
      costPerMetre: roll.costPerMetre,
      reference: roll.purchaseReference || '',
    };
  });

  return {
    summary: {
      totalRolls: rolls.length,
      totalMetres: mmToM(totalMm),
      totalSpend: Math.round(totalSpend * 100) / 100,
      productsCount: byProductMap.size,
      lastPurchaseAt,
    },
    byProduct,
    receipts,
  };
}
