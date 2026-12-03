import mongoose from 'mongoose';
import { CATEGORIES } from './constants.js';
import { toJSONOptions } from './toJSON.js';

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9-]{3,24}$/, 'SKU must be 3 to 24 characters of A-Z, 0-9 and dashes.'],
    },
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 120, index: true },
    category: { type: String, required: true, enum: CATEGORIES, index: true },
    widthMm: { type: Number, required: true, min: 0.01 },
    thicknessMm: { type: Number, required: true, min: 0.001 },
    brand: { type: String, required: true, trim: true },
    description: { type: String, default: '', maxlength: 500, trim: true },
    standardRollLengthM: { type: Number, required: true, min: 0.001 },
    purchasePricePerMetre: { type: Number, required: true, min: 0 },
    sellingPricePerMetre: { type: Number, required: true, min: 0 },
    minStockM: { type: Number, required: true, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: toJSONOptions },
);

export const Product = mongoose.model('Product', productSchema);
