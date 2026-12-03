import { Product } from '../models/Product.js';
import { Roll } from '../models/Roll.js';
import { notFound, validationError } from '../utils/errors.js';
import { ensureObjectId } from '../utils/objectId.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { escapeRegex } from '../utils/text.js';
import { buildStockMap } from './stock.js';
import { computeStock, mapProduct, mapRoll } from './serializers.js';

const SORTABLE = new Set(['name', '-name', 'sku', '-sku', 'availableMetres', '-availableMetres']);

function sortSpec(sort) {
  switch (sort) {
    case '-name':
      return { name: -1, _id: 1 };
    case 'sku':
      return { sku: 1, _id: 1 };
    case '-sku':
      return { sku: -1, _id: 1 };
    case 'name':
      return { name: 1, _id: 1 };
    default:
      return { name: 1, _id: 1 };
  }
}

export async function listProducts(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};

  const status = query.status || 'active';
  if (status === 'active') filter.isActive = true;
  else if (status === 'inactive') filter.isActive = false;

  if (query.category) filter.category = query.category;

  if (query.search && String(query.search).trim()) {
    const re = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [{ name: re }, { sku: re }];
  }

  const sort = SORTABLE.has(query.sort) ? query.sort : 'name';
  const needsStockSort = sort === 'availableMetres' || sort === '-availableMetres';
  const onlyLowStock = query.lowStock === 'true' || query.lowStock === true;

  if (needsStockSort || onlyLowStock) {
    const docs = await Product.find(filter).lean();
    const stockMap = await buildStockMap(docs.map((d) => d._id));
    let rows = docs.map((doc) => {
      const stock = computeStock(doc, stockMap.get(doc._id.toString()));
      return { doc, stock };
    });
    if (onlyLowStock) rows = rows.filter((r) => r.stock.isLowStock);

    const dir = sort === '-availableMetres' ? -1 : 1;
    rows.sort((a, b) => {
      const diff = a.stock.availableMetres - b.stock.availableMetres;
      if (diff !== 0) return diff * dir;
      return a.doc.name.localeCompare(b.doc.name);
    });

    const total = rows.length;
    const pageRows = rows.slice(skip, skip + limit);
    return {
      items: pageRows.map((r) => mapProduct(r.doc, r.stock)),
      meta: buildMeta(page, limit, total),
    };
  }

  const total = await Product.countDocuments(filter);
  const docs = await Product.find(filter).sort(sortSpec(sort)).skip(skip).limit(limit).lean();
  const stockMap = await buildStockMap(docs.map((d) => d._id));
  const items = docs.map((doc) =>
    mapProduct(doc, computeStock(doc, stockMap.get(doc._id.toString()))),
  );
  return { items, meta: buildMeta(page, limit, total) };
}

export async function getProductById(id) {
  ensureObjectId(id, 'product id');
  const product = await Product.findById(id).lean();
  if (!product) throw notFound('Product not found.');
  const stockMap = await buildStockMap([product._id]);
  return mapProduct(product, computeStock(product, stockMap.get(product._id.toString())));
}

export async function getRollsForProduct(id, status) {
  ensureObjectId(id, 'product id');
  const product = await Product.findById(id).select('_id').lean();
  if (!product) throw notFound('Product not found.');

  const filter = { productId: product._id };
  if (!status || status === 'AVAILABLE') filter.status = 'AVAILABLE';
  else if (status !== 'all') filter.status = status;

  const rolls = await Roll.find(filter)
    .sort({ receivedAt: 1, _id: 1 })
    .populate('vendorId', 'name')
    .lean();
  return rolls.map((roll) => mapRoll(roll));
}

export async function createProduct(data) {
  const product = await Product.create(data);
  return getProductById(product._id.toString());
}

export async function updateProduct(id, data) {
  ensureObjectId(id, 'product id');
  if (Object.keys(data).length === 0) throw validationError({ _: 'No fields to update.' });
  const product = await Product.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  if (!product) throw notFound('Product not found.');
  const stockMap = await buildStockMap([product._id]);
  return mapProduct(product, computeStock(product, stockMap.get(product._id.toString())));
}

export async function setProductActive(id, isActive) {
  return updateProduct(id, { isActive });
}
