const router = require('express').Router();
const { z } = require('zod');
const rateLimit = require('express-rate-limit');
const { requireAuth } = require('../middleware/auth');
const { synthesizeSpeech } = require('../services/azureSpeech');

router.post('/synthesize', requireAuth, rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}), async (req, res, next) => {
  try {
    const { text, language } = z.object({
      text: z.string().trim().min(1).max(4000),
      language: z.enum(['en', 'hi', 'kn']).default('en')
    }).parse(req.body);
    const audio = await synthesizeSpeech({ text, language });
    res.set({ 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, no-store' }).send(audio);
  } catch (error) {
    if (error.name === 'ZodError') error.status = 400;
    next(error);
  }
});

module.exports = router;
