const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: String, required: true },
  category: { type: String, enum: ['Fuel', 'Vehicle maintenance', 'Mobile recharge', 'Food during work', 'Insurance', 'Other expenses'], required: true },
  amountPaise: { type: Number, required: true, min: 0 },
  description: { type: String, trim: true, maxlength: 300, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
