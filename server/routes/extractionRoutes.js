const router = require('express').Router();
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth');
const { extractPayoutFields } = require('../services/payoutExtraction');

const requestSchema = z.object({
  text: z.string().trim().min(1).max(20000),
  lines: z.array(z.object({
    text: z.string().max(2000),
    boundingPolygon: z.array(z.object({ x: z.number(), y: z.number() })).max(16).optional(),
    confidence: z.number().min(0).max(1).nullable().optional()
  })).max(1000).optional()
});

router.post('/payout', requireAuth, async (req, res, next) => {
  try {
    const input = requestSchema.parse(req.body);
    res.json(await extractPayoutFields(input));
  } catch (error) {
    if (error.name === 'ZodError') error.status = 400;
    next(error);
  }
});

module.exports = router;
