import mongoose from 'mongoose';
import { toJSONOptions } from './toJSON.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const vendorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, minlength: 2, maxlength: 120 },
    contactPerson: { type: String, trim: true, default: '' },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: undefined,
      validate: {
        validator: (v) => v === undefined || v === '' || EMAIL_RE.test(v),
        message: 'Email is not valid.',
      },
    },
    phone: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    gstNumber: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: toJSONOptions },
);

export const Vendor = mongoose.model('Vendor', vendorSchema);
