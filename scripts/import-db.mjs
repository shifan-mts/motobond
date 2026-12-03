#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import '../server/src/models/Product.js';
import '../server/src/models/Vendor.js';
import '../server/src/models/Roll.js';
import '../server/src/models/StockTransaction.js';
import '../server/src/models/Enquiry.js';
import '../server/src/models/Counter.js';

dotenv.config({ path: process.env.ENV_FILE || 'server/.env' });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is not set. Create server/.env first.');
  process.exit(1);
}

const inputDir = path.resolve(process.env.DUMP_DIR || 'dump');
const { EJSON } = mongoose.mongo.BSON;

async function main() {
  const entries = await fs.readdir(inputDir);
  const files = entries.filter((name) => name.endsWith('.json') && name !== 'manifest.json').sort();
  if (files.length === 0) {
    throw new Error(`No collection JSON files found in ${inputDir}`);
  }

  await mongoose.connect(uri);
  try {
    for (const file of files) {
      const name = file.replace(/\.json$/, '');
      const text = await fs.readFile(path.join(inputDir, file), 'utf8');
      const docs = EJSON.parse(text, { relaxed: false });
      const collection = mongoose.connection.db.collection(name);
      await collection.deleteMany({});
      if (docs.length > 0) {
        await collection.insertMany(docs, { ordered: true });
      }
      console.log(`  ${name}: ${docs.length}`);
    }

    const models = mongoose.models;
    for (const model of Object.values(models)) {
      await model.createIndexes();
    }
    console.log(`\nImported ${files.length} collections from ${inputDir}`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
