import mongoose from 'mongoose';
import { TXN_TYPE } from './constants.js';
import { toJSONOptions } from './toJSON.js';

const transactionSchema = new mongoose.Schema(
  {
    transactionCode: { type: String, required: true, unique: true, trim: true },
    type: { type: String, required: true, enum: TXN_TYPE },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    rollId: { type: mongoose.Schema.Types.ObjectId, ref: 'Roll', required: true },
    rollCode: { type: String, required: true, trim: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', default: null },
    quantityMm: { type: Number, required: true, min: 0 },
    beforeMm: { type: Number, required: true, min: 0 },
    afterMm: { type: Number, required: true, min: 0 },
    unitCost: { type: Number, default: null },
    reference: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    performedBy: { type: String, trim: true, default: 'Floor Operator' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false, toJSON: toJSONOptions },
);

transactionSchema.index({ createdAt: -1 });
transactionSchema.index({ productId: 1, createdAt: -1 });
transactionSchema.index({ vendorId: 1, createdAt: -1 });
transactionSchema.index({ rollId: 1 });

export const StockTransaction = mongoose.model('StockTransaction', transactionSchema);
