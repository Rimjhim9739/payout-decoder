const router = require('express').Router();
const fs = require('fs/promises');
const path = require('path');
const Payout = require('../models/Payout');
const { requireAuth } = require('../middleware/auth');
const { upload, hasValidImageSignature } = require('../middleware/upload');
const { reconcilePayout } = require('../utils/financial');

router.use(requireAuth);

function readRupees(value) {
  if (value === undefined || value === null || value === '') return null;
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0 || amount > Number.MAX_SAFE_INTEGER / 100) {
    const error = new Error('Financial amounts must be valid non-negative rupee values');
    error.status = 400;
    throw error;
  }
  return Math.round(amount * 100);
}

function readPaise(value) {
  if (value === undefined || value === null || value === '') return null;
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount < 0) {
    const error = new Error('Financial amounts must be valid non-negative paise values');
    error.status = 400;
    throw error;
  }
  return amount;
}

function getAmount(body, paiseKey, rupeeKey) {
  return body[paiseKey] !== undefined ? readPaise(body[paiseKey]) : readRupees(body[rupeeKey]);
}

function parseJsonObject(value) {
  if (!value) return {};
  const parsed = JSON.parse(value);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('OCR and correction values must be JSON objects');
  }
  return parsed;
}

function addMissingFieldWarnings(payout) {
  const fields = [
    ['payoutDate', payout.payoutDate],
    ['base pay', payout.basePayPaise],
    ['incentives', payout.incentivePaise],
    ['bonus', payout.bonusPaise],
    ['penalties', payout.penaltiesPaise],
    ['deductions', payout.deductionsPaise],
    ['other deductions', payout.otherDeductionsPaise],
    ['displayed total', payout.displayedTotalPaise]
  ];
  return fields.filter(([, value]) => value === null || value === '').map(([name]) => `Missing ${name}`);
}

router.get('/', async (req, res) => {
  const month = typeof req.query.month === 'string' ? req.query.month : '';
  const filter = { userId: req.userId };
  if (/^\d{4}-\d{2}$/.test(month)) filter.date = { $regex: `^${month}` };
  const payouts = await Payout.find(filter).sort({ date: -1, createdAt: -1 }).lean();
  res.json({ payouts });
});

router.post('/', upload.single('screenshot'), async (req, res, next) => {
  let keepUpload = false;
  try {
    if (req.file && !hasValidImageSignature(req.file.path)) {
      return res.status(400).json({ message: 'The uploaded file is not a valid JPG or PNG image' });
    }

    const body = req.body;
    const date = body.payoutDate || body.date || '';
    const payoutData = {
      userId: req.userId,
      date,
      payoutDate: date,
      workerId: typeof body.workerId === 'string' ? body.workerId.slice(0, 120) : '',
      platformName: typeof body.platformName === 'string' ? body.platformName.slice(0, 120) : '',
      trips: body.trips === '' || body.trips === undefined ? null : Number(body.trips),
      deliveries: body.deliveries === '' || body.deliveries === undefined ? null : Number(body.deliveries),
      basePayPaise: getAmount(body, 'basePayPaise', 'basePay'),
      incentivePaise: getAmount(body, 'incentivePaise', 'incentives'),
      bonusPaise: getAmount(body, 'bonusPaise', 'bonuses'),
      penaltiesPaise: getAmount(body, 'penaltiesPaise', 'penalties'),
      deductionsPaise: getAmount(body, 'deductionsPaise', 'deductions'),
      otherDeductionsPaise: getAmount(body, 'otherDeductionsPaise', 'otherDeductions'),
      displayedTotalPaise: getAmount(body, 'displayedTotalPaise', 'displayedPayout'),
      screenshotPath: req.file ? req.file.filename : null,
      originalImageReference: req.file ? req.file.filename : null,
      extractedText: typeof body.extractedText === 'string' ? body.extractedText.slice(0, 20000) : '',
      extractionConfidence: body.extractionConfidence === '' || body.extractionConfidence === undefined
        ? null
        : Math.min(1, Math.max(0, Number(body.extractionConfidence))),
      ocrMetadata: parseJsonObject(body.ocrMetadata),
      originalOcr: parseJsonObject(body.originalOcr),
      originalExtractedValues: parseJsonObject(body.originalOcr),
      correctedValues: parseJsonObject(body.correctedValues)
    };
    payoutData.incentivesPaise = payoutData.incentivePaise;
    payoutData.bonusesPaise = payoutData.bonusPaise;
    payoutData.displayedPayoutPaise = payoutData.displayedTotalPaise;

    for (const key of ['trips', 'deliveries']) {
      if (payoutData[key] !== null && (!Number.isSafeInteger(payoutData[key]) || payoutData[key] < 0 || payoutData[key] > 100000)) {
        return res.status(400).json({ message: `${key} must be a non-negative whole number` });
      }
    }
    const reconciliation = reconcilePayout(payoutData);
    payoutData.calculatedTotalPaise = reconciliation.calculatedTotalPaise;
    payoutData.discrepancyPaise = reconciliation.discrepancyPaise;
    payoutData.status = reconciliation.status;
    payoutData.verificationStatus = reconciliation.status;
    payoutData.warnings = addMissingFieldWarnings(payoutData);
    if (reconciliation.status === 'NEEDS REVIEW') payoutData.warnings.push('Calculated total differs from displayed total');

    const payout = await Payout.create(payoutData);
    keepUpload = true;
    res.status(201).json({ payout, reconciliation });
  } catch (error) {
    if (error instanceof SyntaxError) {
      error.status = 400;
      error.message = 'OCR and correction values must contain valid JSON';
    }
    next(error);
  } finally {
    if (req.file && !keepUpload) await fs.unlink(req.file.path).catch(() => {});
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const payout = await Payout.findOne({ _id: req.params.id, userId: req.userId });
    if (!payout) return res.status(404).json({ message: 'Payout record not found' });
    const mappings = {
      date: 'date',
      payoutDate: 'payoutDate',
      trips: 'trips',
      deliveries: 'deliveries',
      workerId: 'workerId',
      platformName: 'platformName',
      basePayPaise: 'basePayPaise',
      incentivePaise: 'incentivePaise',
      bonusPaise: 'bonusPaise',
      penaltiesPaise: 'penaltiesPaise',
      deductionsPaise: 'deductionsPaise',
      otherDeductionsPaise: 'otherDeductionsPaise',
      displayedTotalPaise: 'displayedTotalPaise',
      correctedValues: 'correctedValues'
    };
    for (const [input, field] of Object.entries(mappings)) {
      if (req.body[input] !== undefined) payout[field] = req.body[input];
    }
    if (req.body.payoutDate !== undefined) payout.date = req.body.payoutDate;
    payout.incentivesPaise = payout.incentivePaise;
    payout.bonusesPaise = payout.bonusPaise;
    payout.displayedPayoutPaise = payout.displayedTotalPaise;

    const reconciliation = reconcilePayout(payout.toObject());
    payout.calculatedTotalPaise = reconciliation.calculatedTotalPaise;
    payout.discrepancyPaise = reconciliation.discrepancyPaise;
    payout.status = reconciliation.status;
    payout.verificationStatus = reconciliation.status;
    payout.warnings = addMissingFieldWarnings(payout);
    if (reconciliation.status === 'NEEDS REVIEW') payout.warnings.push('Calculated total differs from displayed total');
    await payout.save();
    res.json({ payout, reconciliation });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res) => {
  const payout = await Payout.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!payout) return res.status(404).json({ message: 'Payout record not found' });
  if (payout.screenshotPath) {
    const uploadPath = path.join(req.app.locals.uploadDirectory, path.basename(payout.screenshotPath));
    await fs.unlink(uploadPath).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
  }
  res.status(204).end();
});

module.exports = router;
