import mongoose from 'mongoose';
import { createApp } from '../server/src/app.js';
import { connectDB } from '../server/src/config/db.js';

let cachedApp = null;

export default async function handler(req, res) {
  if (!cachedApp) {
    if (mongoose.connection.readyState === 0) {
      await connectDB();
    }
    cachedApp = createApp({ serveClient: false });
  }
  return cachedApp(req, res);
}