require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

const { connectDatabase } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const payoutRoutes = require('./routes/payoutRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const savingsRoutes = require('./routes/savingsRoutes');
const assistantRoutes = require('./routes/assistantRoutes');
const ocrRoutes = require('./routes/ocrRoutes');
const extractionRoutes = require('./routes/extractionRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const speechRoutes = require('./routes/speechRoutes');
const Payout = require('./models/Payout');
const { requireAuth } = require('./middleware/auth');
const { mutationGuard } = require('./middleware/mutationGuard');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const uploadDirectory = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });
app.locals.uploadDirectory = uploadDirectory;

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-origin' } }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', { skip: () => process.env.NODE_ENV === 'test' }));
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE']
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(mutationGuard);
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/payouts', payoutRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/savings', savingsRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/ocr', ocrRoutes);
app.use('/api/extraction', extractionRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/speech', speechRoutes);
app.get('/api/uploads/:filename', requireAuth, (req, res, next) => {
  if (!/^[a-zA-Z0-9._-]+$/.test(req.params.filename)) return res.status(400).json({ message: 'Invalid file name' });
  Payout.findOne({ userId: req.userId, screenshotPath: req.params.filename }).then((payout) => {
    if (!payout) return res.status(404).json({ message: 'File not found' });
    res.sendFile(path.join(uploadDirectory, req.params.filename), { headers: { 'Cache-Control': 'private, no-store' } });
  }).catch(next);
});

app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDatabase();
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => console.log(`Payout Decoder server listening on port ${port}`));
}

if (require.main === module) start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

module.exports = { app, start };
