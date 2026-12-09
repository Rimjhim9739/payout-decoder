const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: String, default: '' },
  payoutDate: { type: String, default: '' },
  workerId: { type: String, trim: true, maxlength: 120, default: '' },
  platformName: { type: String, trim: true, maxlength: 120, default: '' },
  trips: { type: Number, min: 0, default: 0 },
  deliveries: { type: Number, min: 0, default: null },
  basePayPaise: { type: Number, min: 0, default: null },
  incentivesPaise: { type: Number, min: 0, default: null },
  incentivePaise: { type: Number, min: 0, default: null },
  bonusesPaise: { type: Number, min: 0, default: null },
  bonusPaise: { type: Number, min: 0, default: null },
  penaltiesPaise: { type: Number, min: 0, default: null },
  deductionsPaise: { type: Number, min: 0, default: null },
  otherDeductionsPaise: { type: Number, min: 0, default: null },
  displayedPayoutPaise: { type: Number, min: 0, default: null },
  calculatedTotalPaise: { type: Number, default: null },
  discrepancyPaise: { type: Number, default: null },
  screenshotPath: { type: String, default: null },
  originalImageReference: { type: String, default: null },
  extractedText: { type: String, maxlength: 20000, default: '' },
  extractionConfidence: { type: Number, min: 0, max: 1, default: null },
  ocrMetadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  originalOcr: { type: mongoose.Schema.Types.Mixed, default: {} },
  originalExtractedValues: { type: mongoose.Schema.Types.Mixed, default: {} },
  correctedValues: { type: mongoose.Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ['MATCHED', 'NEEDS REVIEW', 'INCOMPLETE'], default: 'INCOMPLETE' },
  verificationStatus: { type: String, enum: ['MATCHED', 'NEEDS REVIEW', 'INCOMPLETE'], default: 'INCOMPLETE' },
  warnings: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('Payout', payoutSchema);
