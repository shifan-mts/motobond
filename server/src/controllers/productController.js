import * as productService from '../services/productService.js';

export async function list(req, res) {
  const { items, meta } = await productService.listProducts(req.query);
  res.json({ success: true, data: items, meta });
}

export async function get(req, res) {
  const product = await productService.getProductById(req.params.id);
  res.json({ success: true, data: product });
}

export async function create(req, res) {
  const product = await productService.createProduct(req.body);
  res.status(201).json({ success: true, data: product });
}

export async function update(req, res) {
  const product = await productService.updateProduct(req.params.id, req.body);
  res.json({ success: true, data: product });
}

export async function deactivate(req, res) {
  const product = await productService.setProductActive(req.params.id, false);
  res.json({ success: true, data: product });
}

export async function activate(req, res) {
  const product = await productService.setProductActive(req.params.id, true);
  res.json({ success: true, data: product });
}

export async function rolls(req, res) {
  const items = await productService.getRollsForProduct(req.params.id, req.query.status);
  res.json({ success: true, data: items });
}
