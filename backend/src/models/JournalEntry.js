import mongoose from 'mongoose';

const journalEntrySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    mood: { type: String, required: true },
    performance: { type: String, required: true },
    content: { type: String, required: true },
  },
  { timestamps: true },
);

export const JournalEntry = mongoose.models.JournalEntry || mongoose.model('JournalEntry', journalEntrySchema);
