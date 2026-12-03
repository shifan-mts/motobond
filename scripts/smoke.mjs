#!/usr/bin/env node
/**
 * End-to-end smoke test for the Motobond Industries inventory system.
 * Usage: BASE_URL=https://your-app.example node scripts/smoke.mjs
 */
const rawBase = process.env.BASE_URL || 'http://localhost:5000';
const base = rawBase.replace(/\/+$/, '');
const apiBase = base.endsWith('/api') ? base : `${base}/api`;
const QA_SKU = 'MB-QA-0001';
const stamp = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
const QA_EMAIL = `qa+${stamp}@motobond.example`;

const results = [];
let failed = 0;

function record(id, title, ok, note = '') {
  results.push({ id, title, ok, note });
  if (!ok) failed += 1;
}

async function call(method, path, body) {
  const response = await fetch(`${apiBase}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }
  return { status: response.status, body: data };
}

function dataOf(res) {
  return res && res.body ? res.body.data : undefined;
}

function approx(actual, expected, tolerance = 0.011) {
  return Math.abs(Number(actual) - Number(expected)) <= tolerance;
}

function uniqueRollCodes(rolls) {
  return new Set(rolls.map((roll) => roll.rollCode)).size === rolls.length;
}

async function findProduct() {
  const res = await call('GET', `/products?search=${encodeURIComponent(QA_SKU)}&status=all&limit=10`);
  const items = dataOf(res) || [];
  return items.find((product) => product.sku === QA_SKU) || null;
}

async function ensureProduct() {
  const payload = {
    sku: QA_SKU,
    name: 'Motobond QA Verification Tape 25 mm',
    category: 'VHB Acrylic Foam',
    widthMm: 25,
    thicknessMm: 1,
    brand: 'Motobond QA',
    description: 'Dedicated product used by the automated smoke test.',
    standardRollLengthM: 100,
    purchasePricePerMetre: 20,
    sellingPricePerMetre: 30,
    minStockM: 500,
  };
  let product = await findProduct();
  if (!product) {
    const created = await call('POST', '/products', payload);
    if (created.status !== 201) {
      throw new Error(`Could not create QA product (HTTP ${created.status})`);
    }
    product = dataOf(created);
  } else {
    const updated = await call('PATCH', `/products/${product.id}`, { ...payload, isActive: true });
    if (updated.status !== 200) {
      throw new Error(`Could not reset QA product (HTTP ${updated.status})`);
    }
    product = dataOf(updated);
  }
  return product;
}

async function resetRolls(productId) {
  const res = await call('GET', `/products/${productId}/rolls?status=AVAILABLE`);
  const rolls = dataOf(res) || [];
  for (const roll of rolls) {
    await call('POST', `/inventory/rolls/${roll.id}/damage`, { notes: 'QA smoke reset' });
  }
  return rolls.length;
}

async function main() {
  // TC-DEP-01 / local health
  const health = await call('GET', '/health');
  record(
    'TC-DEP-01',
    'Health endpoint',
    health.status === 200 && health.body.status === 'ok' && health.body.db === 'up',
    `${apiBase}/health`,
  );

  const categories = await call('GET', '/meta/categories');
  record(
    'TC-SRC-03',
    'Eight categories exposed',
    categories.status === 200 && Array.isArray(dataOf(categories)) && dataOf(categories).length === 8,
  );

  const product = await ensureProduct();
  record('TC-PRD-01', 'QA product exists and is active', Boolean(product?.id) && product.isActive === true, QA_SKU);

  await resetRolls(product.id);

  const vendorRes = await call('GET', '/vendors?status=active&limit=1');
  const vendor = (dataOf(vendorRes) || [])[0];
  if (!vendor) throw new Error('No active vendor found. Run the seed first.');
  record('TC-VEN-01', 'Active vendor available', Boolean(vendor.id), vendor.name);

  const vendorBefore = dataOf(await call('GET', `/vendors/${vendor.id}/purchases`)).summary;
  const summaryBefore = dataOf(await call('GET', '/dashboard/summary'));

  // Receive 2 x 100 m
  const receipt = await call('POST', '/inventory/receipts', {
    productId: product.id,
    vendorId: vendor.id,
    rollsCount: 2,
    lengthPerRollM: 100,
    purchasePricePerMetre: 20,
    purchaseReference: 'QA-SMOKE',
    notes: 'Automated smoke test',
  });
  const received = dataOf(receipt);
  record(
    'TC-INV-01',
    'Receive 2 rolls × 100 m',
    receipt.status === 201 &&
      received.rolls.length === 2 &&
      uniqueRollCodes(received.rolls) &&
      approx(received.product.stock.availableMetres, 200) &&
      received.product.stock.availableRolls === 2,
    receipt.status === 201 ? `${received.rolls.length} roll codes, 200 m` : `HTTP ${receipt.status}`,
  );

  const summaryReceipt = dataOf(await call('GET', '/dashboard/summary'));
  record(
    'TC-DSH-01',
    'Dashboard moves on receipt',
    summaryReceipt.totalAvailableRolls === summaryBefore.totalAvailableRolls + 2 &&
      approx(summaryReceipt.totalAvailableMetres, summaryBefore.totalAvailableMetres + 200) &&
      approx(summaryReceipt.inventoryValue, summaryBefore.inventoryValue + 4000),
    `${summaryBefore.totalAvailableMetres} m → ${summaryReceipt.totalAvailableMetres} m`,
  );

  const searchSku = await call('GET', `/products?search=${encodeURIComponent(QA_SKU)}&limit=10`);
  record(
    'TC-SRC-01',
    'Search by exact SKU',
    searchSku.status === 200 && (dataOf(searchSku) || []).some((item) => item.sku === QA_SKU),
  );
  const searchName = await call('GET', '/products?search=verification&limit=10');
  record(
    'TC-SRC-02',
    'Search by name fragment',
    searchName.status === 200 && (dataOf(searchName) || []).some((item) => item.sku === QA_SKU),
  );

  const rollA = received.rolls[0];
  const rollB = received.rolls[1];

  // Cut 35 m
  const cut35 = await call('POST', '/inventory/cuts', {
    productId: product.id,
    rollId: rollA.id,
    cutLengthM: 35,
    reference: 'QA Order',
  });
  const cut35Data = dataOf(cut35);
  const rollBAfter = dataOf(await call('GET', `/products/${product.id}/rolls?status=AVAILABLE`)).find(
    (roll) => roll.id === rollB.id,
  );
  record(
    'TC-CUT-01',
    'Cut 35 m leaves 65 m available',
    cut35.status === 200 &&
      approx(cut35Data.roll.remainingLengthM, 65) &&
      cut35Data.roll.status === 'AVAILABLE' &&
      approx(cut35Data.transaction.beforeM, 100) &&
      approx(cut35Data.transaction.afterM, 65) &&
      rollBAfter &&
      approx(rollBAfter.remainingLengthM, 100),
  );

  const summaryCut = dataOf(await call('GET', '/dashboard/summary'));
  record(
    'TC-DSH-02',
    'Dashboard drops by exactly the cut length',
    approx(
      summaryReceipt.totalAvailableMetres - summaryCut.totalAvailableMetres,
      35,
    ) && approx(summaryReceipt.inventoryValue - summaryCut.inventoryValue, 700),
    `${summaryReceipt.totalAvailableMetres} m → ${summaryCut.totalAvailableMetres} m`,
  );

  const txnsBeforeOvercut = dataOf(
    await call('GET', `/inventory/transactions?productId=${product.id}&type=CUT&limit=100`),
  ).length;

  // Overcut rejected
  const overcut = await call('POST', '/inventory/cuts', {
    productId: product.id,
    rollId: rollA.id,
    cutLengthM: 101,
  });
  const rollAAfterOvercut = (await call('GET', `/products/${product.id}/rolls?status=AVAILABLE`)).body.data.find(
    (roll) => roll.id === rollA.id,
  );
  const txnsAfterOvercut = dataOf(
    await call('GET', `/inventory/transactions?productId=${product.id}&type=CUT&limit=100`),
  ).length;
  record(
    'TC-CUT-02',
    'Over-cut rejected without changing stock',
    overcut.status === 409 &&
      overcut.body.error.code === 'INSUFFICIENT_ROLL_LENGTH' &&
      approx(rollAAfterOvercut.remainingLengthM, 65) &&
      txnsBeforeOvercut === txnsAfterOvercut,
  );

  // Fractional validation (server rejects >3 decimals)
  const badCut = await call('POST', '/inventory/cuts', {
    productId: product.id,
    rollId: rollA.id,
    cutLengthM: 1.2345,
  });
  record('TC-CUT-04', 'Cut with four decimals rejected', badCut.status === 422);

  // Cut exact remainder
  const exact = await call('POST', '/inventory/cuts', {
    productId: product.id,
    rollId: rollA.id,
    cutLengthM: 65,
  });
  const exactData = dataOf(exact);
  record(
    'TC-CUT-03',
    'Exact remainder depletes the roll',
    exact.status === 200 && exactData.roll.status === 'DEPLETED' && approx(exactData.roll.remainingLengthM, 0),
  );

  // Damage the second roll
  const damage = await call('POST', `/inventory/rolls/${rollB.id}/damage`, {
    notes: 'QA smoke test damage',
  });
  const summaryAfterDamage = dataOf(await call('GET', '/dashboard/summary'));
  record(
    'TC-DMG-01',
    'Damaged roll excluded from totals',
    damage.status === 200 &&
      dataOf(damage).roll.status === 'DAMAGED' &&
      summaryAfterDamage.totalAvailableRolls === summaryBefore.totalAvailableRolls &&
      approx(summaryAfterDamage.totalAvailableMetres, summaryBefore.totalAvailableMetres),
  );

  const damagesNoNote = await call('POST', `/inventory/rolls/${rollB.id}/damage`, {});
  record('TC-DMG-02', 'Damage requires a note', damagesNoNote.status === 422);

  // History
  const history = await call('GET', `/inventory/transactions?productId=${product.id}&limit=100`);
  const types = new Set((dataOf(history) || []).map((txn) => txn.type));
  record(
    'TC-LED-01',
    'Movement history contains receipt, cut and damage',
    history.status === 200 && types.has('RECEIPT') && types.has('CUT') && types.has('DAMAGE'),
    [...types].join(', '),
  );

  // Vendor purchases
  const vendorAfter = dataOf(await call('GET', `/vendors/${vendor.id}/purchases`)).summary;
  record(
    'TC-VEN-03',
    'Vendor purchase history includes the new receipt',
    vendorAfter.totalRolls === vendorBefore.totalRolls + 2 &&
      approx(vendorAfter.totalMetres, vendorBefore.totalMetres + 200) &&
      approx(vendorAfter.totalSpend, vendorBefore.totalSpend + 4000),
    `${vendorBefore.totalRolls} → ${vendorAfter.totalRolls} rolls`,
  );

  // Deactivate hides from default list
  await call('PATCH', `/products/${product.id}/deactivate`);
  const hidden = await call('GET', `/products?search=${encodeURIComponent(QA_SKU)}&status=active&limit=10`);
  const visibleAll = await call('GET', `/products?search=${encodeURIComponent(QA_SKU)}&status=all&limit=10`);
  record(
    'TC-PRD-04',
    'Deactivated product hidden from default list',
    hidden.status === 200 &&
      (dataOf(hidden) || []).length === 0 &&
      (dataOf(visibleAll) || []).some((item) => item.sku === QA_SKU),
  );
  await call('PATCH', `/products/${product.id}/activate`);
  const visibleAgain = await call('GET', `/products?search=${encodeURIComponent(QA_SKU)}&status=active&limit=10`);
  record(
    'TC-PRD-05',
    'Reactivated product visible again',
    (dataOf(visibleAgain) || []).some((item) => item.sku === QA_SKU),
  );

  // Enquiry persists
  const enquiry = await call('POST', '/enquiries', {
    name: 'QA Smoke Customer',
    email: QA_EMAIL,
    company: 'Motobond QA',
    message: 'Automated smoke test enquiry. Please ignore.',
    productInterest: 'VHB Acrylic Foam',
  });
  let enquiryFound = false;
  if (enquiry.status === 201) {
    for (let page = 1; page <= 5 && !enquiryFound; page += 1) {
      const list = await call('GET', `/enquiries?page=${page}&limit=100`);
      const items = dataOf(list) || [];
      if (items.some((item) => item.email === QA_EMAIL)) enquiryFound = true;
      if (items.length < 100) break;
    }
  }
  record('TC-WEB-02', 'Enquiry persists', enquiry.status === 201 && enquiryFound, QA_EMAIL);

  // Cleanup: leave the dedicated QA product inactive, with no available rolls.
  const leftovers = dataOf(await call('GET', `/products/${product.id}/rolls?status=AVAILABLE`)) || [];
  for (const roll of leftovers) {
    await call('POST', `/inventory/rolls/${roll.id}/damage`, { notes: 'QA smoke cleanup' });
  }
  await call('PATCH', `/products/${product.id}/deactivate`);
}

try {
  await main();
} catch (error) {
  failed += 1;
  record('FATAL', 'Smoke run completed without fatal errors', false, error.message);
}

const pad = (value, width) => String(value).padEnd(width);
console.log('\nMotobond IMS smoke test');
console.log(`Target: ${apiBase}`);
console.log(`${pad('ID', 12)} ${pad('Result', 8)} Case`);
console.log('-'.repeat(78));
for (const result of results) {
  console.log(`${pad(result.id, 12)} ${pad(result.ok ? 'PASS' : 'FAIL', 8)} ${result.title}`);
  if (result.note) console.log(`${' '.repeat(21)}${result.note}`);
}
console.log('-'.repeat(78));
console.log(`${results.filter((r) => r.ok).length} passed, ${failed} failed`);

if (failed > 0) process.exitCode = 1;
