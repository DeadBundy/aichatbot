import mongoose from 'mongoose';

const journalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  content: { type: String, default: '' },
  mood: { type: String, default: null } 
}, { timestamps: true });

journalSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model('Journal', journalSchema);
