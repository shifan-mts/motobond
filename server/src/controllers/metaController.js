import mongoose from 'mongoose';
import { CATEGORIES } from '../models/constants.js';

export function health(_req, res) {
  const dbUp = mongoose.connection.readyState === 1;
  res.json({ status: 'ok', db: dbUp ? 'up' : 'down', time: new Date().toISOString() });
}

export function categories(_req, res) {
  res.json({ success: true, data: CATEGORIES });
}
