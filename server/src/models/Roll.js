import mongoose from 'mongoose';
import { ROLL_STATUS } from './constants.js';
import { toJSONOptions } from './toJSON.js';

const rollSchema = new mongoose.Schema(
  {
    rollCode: { type: String, required: true, unique: true, trim: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    receivedLengthMm: { type: Number, required: true, min: 1 },
    remainingLengthMm: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator(value) {
          return value <= this.receivedLengthMm;
        },
        message: 'Remaining length cannot exceed the received length.',
      },
    },
    costPerMetre: { type: Number, required: true, min: 0 },
    purchaseReference: { type: String, trim: true, default: '' },
    batchNumber: { type: String, trim: true, default: '' },
    status: { type: String, enum: ROLL_STATUS, default: 'AVAILABLE' },
    receivedAt: { type: Date, default: Date.now },
    location: { type: String, trim: true, default: 'SHELF-A' },
  },
  { timestamps: true, toJSON: toJSONOptions },
);

rollSchema.index({ productId: 1, status: 1 });
rollSchema.index({ receivedAt: -1 });

export const Roll = mongoose.model('Roll', rollSchema);
