import mongoose from 'mongoose';
import { toJSONOptions } from './toJSON.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      validate: { validator: (v) => EMAIL_RE.test(v), message: 'Email is not valid.' },
    },
    phone: { type: String, trim: true, default: '' },
    company: { type: String, trim: true, default: '' },
    message: { type: String, required: true, trim: true, minlength: 5, maxlength: 2000 },
    productInterest: { type: String, trim: true, default: '' },
  },
  { timestamps: true, toJSON: toJSONOptions },
);

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
