import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true, enum: ['roll', 'txn'] },
    seq: { type: Number, default: 0, min: 0 },
  },
  { timestamps: false, versionKey: false },
);

export const Counter = mongoose.model('Counter', counterSchema);
