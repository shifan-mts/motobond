import * as inventoryService from '../services/inventoryService.js';

export async function receipts(req, res) {
  const data = await inventoryService.createReceipts(req.body);
  res.status(201).json({ success: true, data });
}

export async function cuts(req, res) {
  const data = await inventoryService.cutRoll(req.body);
  res.json({ success: true, data });
}

export async function damage(req, res) {
  const data = await inventoryService.damageRoll(req.params.rollId, req.body);
  res.json({ success: true, data });
}

export async function adjust(req, res) {
  const data = await inventoryService.adjustRoll(req.params.rollId, req.body);
  res.json({ success: true, data });
}

export async function rolls(req, res) {
  const { items, meta } = await inventoryService.listRolls(req.query);
  res.json({ success: true, data: items, meta });
}

export async function transactions(req, res) {
  const { items, meta } = await inventoryService.listTransactions(req.query);
  res.json({ success: true, data: items, meta });
}
