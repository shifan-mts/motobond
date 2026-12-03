import { Product } from '../src/models/Product.js';
import { Vendor } from '../src/models/Vendor.js';
import { Roll } from '../src/models/Roll.js';
import { StockTransaction } from '../src/models/StockTransaction.js';
import { Enquiry } from '../src/models/Enquiry.js';
import { Counter } from '../src/models/Counter.js';
import { getSummary } from '../src/services/dashboardService.js';
import { mmToM } from '../src/utils/units.js';
import { createRng, randFloat, shuffle } from './rng.js';
import { buildProducts, buildVendors } from './catalog.js';
import { generateRolls, assignCodes } from './generate.js';

const SEED = 20261203;
const TARGET_LOW_STOCK = 24;

function round1(value) {
  return Math.round(value * 10) / 10;
}

/**
 * Derive realistic low-stock thresholds from the generated inventory so that
 * roughly 10-12% of products are below their threshold (a few CRITICAL).
 */
function calibrateLowStock(products, rolls, rng) {
  const availableMm = products.map(() => 0);
  for (const roll of rolls) {
    if (roll.status === 'AVAILABLE' && roll.remainingLengthMm > 0) {
      availableMm[roll.productIndex] += roll.remainingLengthMm;
    }
  }

  const zeroStock = availableMm.filter((mm) => mm <= 0).length;
  const lowTarget = Math.max(10, TARGET_LOW_STOCK - zeroStock);
  const candidates = products
    .map((_product, index) => index)
    .filter((index) => availableMm[index] > 0);
  const chosen = shuffle(rng, candidates).slice(0, lowTarget);
  const lowSet = new Set(chosen);
  const criticalSet = new Set(chosen.slice(0, 6));

  products.forEach((product, index) => {
    const available = availableMm[index];
    let minMm;
    if (available <= 0) minMm = Math.round(product.standardRollLengthM * 1000);
    else if (criticalSet.has(index)) minMm = Math.round(available * randFloat(rng, 2.1, 2.6));
    else if (lowSet.has(index)) minMm = Math.round(available * randFloat(rng, 1.15, 1.8));
    else minMm = Math.round(available * randFloat(rng, 0.45, 0.8));
    product.minStockM = Math.max(0, round1(mmToM(minMm)));
  });
}

function anchorDate() {
  const anchor = new Date();
  anchor.setUTCHours(0, 0, 0, 0);
  return anchor;
}

export async function wipeDatabase() {
  await Promise.all([
    Product.deleteMany({}),
    Vendor.deleteMany({}),
    Roll.deleteMany({}),
    StockTransaction.deleteMany({}),
    Enquiry.deleteMany({}),
    Counter.deleteMany({}),
  ]);
}

function validateSeed(rolls, txns, products) {
  const byRoll = new Map();
  for (const txn of txns) {
    if (!byRoll.has(txn.rollIndex)) byRoll.set(txn.rollIndex, []);
    byRoll.get(txn.rollIndex).push(txn);
  }

  for (let index = 0; index < rolls.length; index += 1) {
    const roll = rolls[index];
    const list = (byRoll.get(index) || []).sort((a, b) => a.createdAt - b.createdAt);
    if (list.length === 0) throw new Error(`Seed integrity: roll ${index} has no ledger rows.`);
    if (list[0].type !== 'RECEIPT') throw new Error(`Seed integrity: roll ${index} does not start with a receipt.`);
    if (list[0].afterMm !== roll.receivedLengthMm) throw new Error(`Seed integrity: roll ${index} receipt does not match received length.`);
    let balance = 0;
    for (const txn of list) {
      if (txn.beforeMm !== balance) throw new Error(`Seed integrity: roll ${index} ledger is not contiguous.`);
      balance = txn.afterMm;
    }
    if (balance !== roll.remainingLengthMm) {
      throw new Error(`Seed integrity: roll ${index} replay ${balance} != remaining ${roll.remainingLengthMm}.`);
    }
    if (roll.status === 'DEPLETED' && roll.remainingLengthMm !== 0) {
      throw new Error(`Seed integrity: depleted roll ${index} has remaining stock.`);
    }
    if (roll.remainingLengthMm > 0 && roll.status === 'DAMAGED') {
      // damaged rolls keep their write-off balance, which is expected
    }
    if (roll.remainingLengthMm > roll.receivedLengthMm) {
      throw new Error(`Seed integrity: roll ${index} remaining exceeds received.`);
    }
    if (!products[roll.productIndex]) throw new Error(`Seed integrity: roll ${index} has no product.`);
  }
}

export async function seedDatabase({ log = true } = {}) {
  const rng = createRng(SEED);
  const anchor = anchorDate();
  const products = buildProducts(rng);
  const vendors = buildVendors(rng);
  const { rolls, txns } = generateRolls(products, vendors, rng, anchor);
  calibrateLowStock(products, rolls, rng);
  assignCodes(rolls, txns);
  validateSeed(rolls, txns, products);

  await wipeDatabase();

  const insertedProducts = await Product.insertMany(products);
  const insertedVendors = await Vendor.insertMany(vendors);

  const rollDocs = rolls.map((roll) => ({
    rollCode: roll.rollCode,
    productId: insertedProducts[roll.productIndex]._id,
    vendorId: insertedVendors[roll.vendorIndex]._id,
    receivedLengthMm: roll.receivedLengthMm,
    remainingLengthMm: roll.remainingLengthMm,
    costPerMetre: roll.costPerMetre,
    purchaseReference: roll.purchaseReference,
    batchNumber: roll.batchNumber,
    status: roll.status,
    receivedAt: roll.receivedAt,
    location: roll.location,
  }));
  const insertedRolls = await Roll.insertMany(rollDocs);

  const txnDocs = txns.map((txn) => {
    const roll = rolls[txn.rollIndex];
    return {
      transactionCode: txn.transactionCode,
      type: txn.type,
      productId: insertedProducts[roll.productIndex]._id,
      rollId: insertedRolls[txn.rollIndex]._id,
      rollCode: roll.rollCode,
      vendorId: txn.type === 'RECEIPT' ? insertedVendors[roll.vendorIndex]._id : null,
      quantityMm: txn.quantityMm,
      beforeMm: txn.beforeMm,
      afterMm: txn.afterMm,
      unitCost: txn.unitCost,
      reference: txn.reference,
      notes: txn.notes,
      performedBy: txn.performedBy,
      createdAt: txn.createdAt,
    };
  });
  await StockTransaction.insertMany(txnDocs);

  await Counter.create([
    { _id: 'roll', seq: rolls.length },
    { _id: 'txn', seq: txns.length },
  ]);

  const sampleEnquiries = [
    {
      name: 'Northline Auto Components',
      email: 'sourcing@northline.example',
      phone: '+91 80 4000 1200',
      company: 'Northline Auto Components',
      message: 'We need a 12 mm VHB roll for exterior trim trials. Please share lead time and a sample.',
      productInterest: 'VHB Acrylic Foam',
      createdAt: new Date(anchor.getTime() - 6 * 86400000),
    },
    {
      name: 'Sundara Interiors',
      email: 'projects@sundara.example',
      phone: '+91 44 4000 3300',
      company: 'Sundara Interiors',
      message: 'Looking for a low-residue masking tape for a premium paint line. What widths do you stock?',
      productInterest: 'Masking & Paint',
      createdAt: new Date(anchor.getTime() - 3 * 86400000),
    },
    {
      name: 'Kaveri Harness Systems',
      email: 'purchase@kaveri.example',
      company: 'Kaveri Harness Systems',
      message: 'Please quote friction tape for wire harness bundling, approximately 40 rolls monthly.',
      productInterest: 'Wire Harness',
      createdAt: new Date(anchor.getTime() - 86400000),
    },
  ];
  await Enquiry.insertMany(sampleEnquiries);

  const summary = await getSummary();
  const counts = {
    products: insertedProducts.length,
    vendors: insertedVendors.length,
    rolls: insertedRolls.length,
    transactions: txnDocs.length,
    receipts: txnDocs.filter((t) => t.type === 'RECEIPT').length,
    cuts: txnDocs.filter((t) => t.type === 'CUT').length,
    adjustments: txnDocs.filter((t) => t.type === 'ADJUSTMENT').length,
    damages: txnDocs.filter((t) => t.type === 'DAMAGE').length,
    depletedRolls: rollDocs.filter((r) => r.status === 'DEPLETED').length,
    damagedRolls: rollDocs.filter((r) => r.status === 'DAMAGED').length,
    enquiries: sampleEnquiries.length,
  };

  if (log) {
    console.log('Motobond seed complete');
    console.log(`  products:        ${counts.products}`);
    console.log(`  vendors:         ${counts.vendors}`);
    console.log(`  rolls:           ${counts.rolls} (depleted ${counts.depletedRolls}, damaged ${counts.damagedRolls})`);
    console.log(`  transactions:    ${counts.transactions} (receipt ${counts.receipts}, cut ${counts.cuts}, adjust ${counts.adjustments}, damage ${counts.damages})`);
    console.log(`  available rolls: ${summary.totalAvailableRolls}`);
    console.log(`  available m:     ${summary.totalAvailableMetres}`);
    console.log(`  inventory value: INR ${summary.inventoryValue}`);
    console.log(`  low-stock:       ${summary.lowStockCount}`);
    console.log(`  dashboard:       ${JSON.stringify(summary)}`);
    console.log(`  enquiries:       ${counts.enquiries}`);
  }

  return { counts, summary };
}
