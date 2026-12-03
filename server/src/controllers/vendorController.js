import * as vendorService from '../services/vendorService.js';

export async function list(req, res) {
  const { items, meta } = await vendorService.listVendors(req.query);
  res.json({ success: true, data: items, meta });
}

export async function get(req, res) {
  const vendor = await vendorService.getVendorById(req.params.id);
  res.json({ success: true, data: vendor });
}

export async function create(req, res) {
  const vendor = await vendorService.createVendor(req.body);
  res.status(201).json({ success: true, data: vendor });
}

export async function update(req, res) {
  const vendor = await vendorService.updateVendor(req.params.id, req.body);
  res.json({ success: true, data: vendor });
}

export async function purchases(req, res) {
  const data = await vendorService.getVendorPurchases(req.params.id);
  res.json({ success: true, data });
}
