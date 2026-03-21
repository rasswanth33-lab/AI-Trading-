import mongoose from 'mongoose';

const tradeSchema = new mongoose.Schema(
  {
    asset: { type: String, required: true },
    direction: { type: String, enum: ['Buy', 'Sell', 'NO TRADE'], required: true },
    entry: { type: Number, required: true },
    stopLoss: { type: Number, required: true },
    takeProfits: [{ type: Number }],
    confidence: { type: Number, min: 0, max: 100, required: true },
    mode: { type: String, enum: ['scalp', 'swing'], required: true },
    reason: { type: String, required: true },
    status: { type: String, default: 'Watching' },
  },
  { timestamps: true },
);

export const Trade = mongoose.models.Trade || mongoose.model('Trade', tradeSchema);
