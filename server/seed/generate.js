import { randFloat, randInt, shuffle, weighted } from './rng.js';

const PERFORMED_BY = ['Floor Operator', 'Amit Kulkarni', 'Priya Deshmukh', 'Ravi Shankar', 'Neha Patil'];
const HOUR = 60 * 60 * 1000;

function dateBetween(rng, start, end) {
  const startMs = start.getTime();
  const endMs = end.getTime();
  if (endMs <= startMs) return new Date(startMs);
  const ms = startMs + Math.floor(rng() * (endMs - startMs));
  return new Date(Math.floor(ms / 60000) * 60000);
}

function afterRoll(rng, lastDate, rollIndex, minimum, anchor) {
  const start = new Date(Math.min(anchor.getTime(), Math.max(lastDate[rollIndex].getTime() + 60000, minimum.getTime())));
  const createdAt = dateBetween(rng, start, anchor);
  lastDate[rollIndex] = createdAt;
  return createdAt;
}

function splitCut(totalMm, rng) {
  if (totalMm <= 0) return [];
  let parts = weighted(rng, [
    [1, 50],
    [2, 35],
    [3, 15],
  ]);
  if (totalMm < 1500) parts = 1;
  else if (totalMm < 3000) parts = Math.min(parts, 2);

  const pieces = [];
  let remaining = totalMm;
  for (let i = 0; i < parts; i += 1) {
    if (i === parts - 1) {
      pieces.push(remaining);
      break;
    }
    const minPart = 500;
    const maxPart = remaining - (parts - i - 1) * minPart;
    if (maxPart < minPart) {
      pieces.push(remaining);
      return pieces;
    }
    const part = Math.max(minPart, Math.min(maxPart, Math.round(randFloat(rng, 0.3, 0.7) * remaining)));
    pieces.push(part);
    remaining -= part;
  }
  return pieces.filter((p) => p > 0);
}

function addBaseRolls(products, vendors, rolls, txns, rng, anchor, lastDate) {
  products.forEach((product, productIndex) => {
    const count = weighted(rng, [
      [2, 30],
      [3, 30],
      [4, 20],
      [5, 12],
      [6, 8],
    ]);

    for (let i = 0; i < count; i += 1) {
      const vendorIndex = randInt(rng, 0, vendors.length - 1);
      const receivedLengthMm = Math.round(product.standardRollLengthM * 1000);
      const costPerMetre = Math.round(product.purchasePricePerMetre * randFloat(rng, 0.88, 1.12) * 100) / 100;

      const receivedAt = new Date(anchor.getTime());
      receivedAt.setUTCDate(receivedAt.getUTCDate() - randInt(rng, 1, 45));
      receivedAt.setUTCHours(randInt(rng, 8, 19), randInt(rng, 0, 59), 0, 0);

      const outcome = rng();
      let status;
      let remainingLengthMm;
      if (outcome < 0.015) {
        status = 'DAMAGED';
        remainingLengthMm = Math.round(receivedLengthMm * randFloat(rng, 0.25, 0.85));
      } else if (outcome < 0.07) {
        status = 'DEPLETED';
        remainingLengthMm = 0;
      } else {
        status = 'AVAILABLE';
        remainingLengthMm = Math.round(receivedLengthMm * randFloat(rng, 0.12, 0.95));
      }

      const rollIndex = rolls.length;
      const roll = {
        productIndex,
        vendorIndex,
        receivedLengthMm,
        remainingLengthMm,
        costPerMetre,
        receivedAt,
        status,
        purchaseReference: `INV-${randInt(rng, 1000, 9999)}`,
        batchNumber: `B-${randInt(rng, 1000, 9999)}`,
        location: `SHELF-${String.fromCharCode(65 + randInt(rng, 0, 3))}`,
      };
      rolls.push(roll);
      lastDate[rollIndex] = receivedAt;

      txns.push({
        rollIndex,
        type: 'RECEIPT',
        quantityMm: receivedLengthMm,
        beforeMm: 0,
        afterMm: receivedLengthMm,
        unitCost: costPerMetre,
        createdAt: receivedAt,
        reference: roll.purchaseReference,
        notes: '',
        performedBy: PERFORMED_BY[0],
      });

      const totalCut = receivedLengthMm - remainingLengthMm;
      const pieces = splitCut(totalCut, rng);
      const cutStart = new Date(receivedAt.getTime() + HOUR);
      const cutDates = pieces
        .map(() => dateBetween(rng, cutStart, anchor))
        .sort((a, b) => a.getTime() - b.getTime());

      let balance = receivedLengthMm;
      pieces.forEach((piece, index) => {
        const before = balance;
        balance -= piece;
        lastDate[rollIndex] = cutDates[index];
        txns.push({
          rollIndex,
          type: 'CUT',
          quantityMm: piece,
          beforeMm: before,
          afterMm: balance,
          unitCost: null,
          createdAt: cutDates[index],
          reference: `Order #${randInt(rng, 100, 999)}`,
          notes: '',
          performedBy: PERFORMED_BY[randInt(rng, 0, PERFORMED_BY.length - 1)],
        });
      });

      if (status === 'DAMAGED') {
        const damagedAt = afterRoll(rng, lastDate, rollIndex, cutStart, anchor);
        txns.push({
          rollIndex,
          type: 'DAMAGE',
          quantityMm: remainingLengthMm,
          beforeMm: remainingLengthMm,
          afterMm: remainingLengthMm,
          unitCost: null,
          createdAt: damagedAt,
          reference: '',
          notes: 'Damaged in storage',
          performedBy: PERFORMED_BY[randInt(rng, 0, PERFORMED_BY.length - 1)],
        });
      }
    }
  });
}

function addAdjustments(rolls, txns, rng, anchor, lastDate) {
  const eligible = rolls
    .map((roll, index) => ({ roll, index }))
    .filter(({ roll }) => roll.status === 'AVAILABLE' && roll.remainingLengthMm > 20000)
    .map(({ index }) => index);

  const chosen = shuffle(rng, eligible).slice(0, 12);
  chosen.forEach((rollIndex) => {
    const roll = rolls[rollIndex];
    const direction = rng() < 0.5 ? -1 : 1;
    const delta = Math.round(roll.remainingLengthMm * randFloat(rng, 0.05, 0.15));
    const proposed = roll.remainingLengthMm + direction * delta;
    const newRemaining = Math.max(1000, Math.min(roll.receivedLengthMm, proposed));
    if (newRemaining === roll.remainingLengthMm) return;

    const before = roll.remainingLengthMm;
    roll.remainingLengthMm = newRemaining;
    const createdAt = afterRoll(rng, lastDate, rollIndex, new Date(roll.receivedAt.getTime() + HOUR), anchor);
    txns.push({
      rollIndex,
      type: 'ADJUSTMENT',
      quantityMm: Math.abs(newRemaining - before),
      beforeMm: before,
      afterMm: newRemaining,
      unitCost: null,
      createdAt,
      reference: '',
      notes: 'Physical recount adjustment',
      performedBy: PERFORMED_BY[randInt(rng, 0, PERFORMED_BY.length - 1)],
    });
  });
}

export function generateRolls(products, vendors, rng, anchor) {
  const rolls = [];
  const txns = [];
  const lastDate = [];
  addBaseRolls(products, vendors, rolls, txns, rng, anchor, lastDate);
  addAdjustments(rolls, txns, rng, anchor, lastDate);
  return { rolls, txns };
}

export function assignCodes(rolls, txns) {
  const rollsByDate = [...rolls].sort(
    (a, b) => a.receivedAt.getTime() - b.receivedAt.getTime() || a.productIndex - b.productIndex,
  );
  rollsByDate.forEach((roll, index) => {
    roll.rollCode = `RL-${roll.receivedAt.getUTCFullYear()}-${String(index + 1).padStart(6, '0')}`;
  });

  const typeOrder = { RECEIPT: 0, CUT: 1, ADJUSTMENT: 2, DAMAGE: 3 };
  const txnsByDate = [...txns].sort(
    (a, b) =>
      a.createdAt.getTime() - b.createdAt.getTime() ||
      a.rollIndex - b.rollIndex ||
      typeOrder[a.type] - typeOrder[b.type],
  );
  txnsByDate.forEach((txn, index) => {
    txn.transactionCode = `TXN-${txn.createdAt.getUTCFullYear()}-${String(index + 1).padStart(6, '0')}`;
  });
}
