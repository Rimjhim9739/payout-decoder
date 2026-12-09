const router = require('express').Router();
const fs = require('fs/promises');
const { requireAuth } = require('../middleware/auth');
const { upload, hasValidImageSignature } = require('../middleware/upload');
const { analyzeImage } = require('../services/ocr/azureVision');

router.post('/analyze', requireAuth, upload.single('screenshot'), async (req, res, next) => {
  if (!req.file) return res.status(400).json({ message: 'A JPG or PNG screenshot is required' });
  try {
    if (!hasValidImageSignature(req.file.path)) {
      return res.status(400).json({ message: 'The uploaded file is not a valid JPG or PNG image' });
    }
    const result = await analyzeImage(req.file.path);
    if (!result.text.trim()) return res.status(422).json({ message: 'No readable text was found in the screenshot' });
    res.json(result);
  } catch (error) {
    next(error);
  } finally {
    await fs.unlink(req.file.path).catch(() => {});
  }
});

module.exports = router;
