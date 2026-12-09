const mongoose = require('mongoose');

const savingsGoalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  targetPaise: { type: Number, required: true, min: 1 },
  currentPaise: { type: Number, default: 0, min: 0 },
  targetDate: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('SavingsGoal', savingsGoalSchema);
