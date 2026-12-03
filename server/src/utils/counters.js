import { Counter } from '../models/Counter.js';

/**
 * Atomically reserve a contiguous block of sequence numbers and return the first
 * value of the block. `seq` in the database is the last number handed out.
 */
export async function nextSequence(key, count = 1) {
  const doc = await Counter.findOneAndUpdate(
    { _id: key },
    { $inc: { seq: count } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  const last = doc.seq;
  return last - count + 1;
}

export function formatCode(prefix, year, sequence) {
  return `${prefix}-${year}-${String(sequence).padStart(6, '0')}`;
}
