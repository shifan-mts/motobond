import mongoose from 'mongoose';
import { invalidId } from './errors.js';

export function ensureObjectId(value, label = 'id') {
  if (!mongoose.isValidObjectId(value)) {
    throw invalidId(`The provided ${label} is not a valid identifier.`);
  }
  return value;
}
