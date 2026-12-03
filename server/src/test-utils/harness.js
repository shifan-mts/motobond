import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app.js';
import { Product } from '../models/Product.js';
import { Vendor } from '../models/Vendor.js';
import { Roll } from '../models/Roll.js';
import { StockTransaction } from '../models/StockTransaction.js';
import { Enquiry } from '../models/Enquiry.js';
import { Counter } from '../models/Counter.js';

const app = createApp();
let mongod;

export async function setupDB() {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([
    Product.init(),
    Vendor.init(),
    Roll.init(),
    StockTransaction.init(),
    Enquiry.init(),
    Counter.init(),
  ]);
}

export async function teardownDB() {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
}

export async function resetDB() {
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.deleteMany({});
  }
  await Counter.deleteMany({});
}

export function api() {
  return request(app);
}

export async function createProductDoc(overrides = {}) {
  return Product.create({
    sku: 'MB-VHB-0001',
    name: 'Motobond ProSeries VHB Acrylic Foam Tape 12mm',
    category: 'VHB Acrylic Foam',
    widthMm: 12,
    thicknessMm: 1.1,
    brand: 'Motobond ProSeries',
    description: '',
    standardRollLengthM: 33,
    purchasePricePerMetre: 38.5,
    sellingPricePerMetre: 52,
    minStockM: 200,
    ...overrides,
  });
}

export async function createVendorDoc(overrides = {}) {
  return Vendor.create({
    name: 'Shree Balaji Adhesives',
    contactPerson: 'Rakesh Mehta',
    email: 'sales@balaji.example.com',
    phone: '+91 98200 11111',
    address: 'MIDC, Pune',
    gstNumber: '27AAAAA0000A1Z5',
    ...overrides,
  });
}
