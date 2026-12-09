const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const User = require('../models/User');
const Payout = require('../models/Payout');
const Expense = require('../models/Expense');
const SavingsGoal = require('../models/SavingsGoal');
const { requireAuth, issueAuthCookie } = require('../middleware/auth');

const credentialsSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72)
});

router.post('/register', async (req, res, next) => {
  try {
    const data = credentialsSchema.extend({ name: z.string().trim().min(2).max(80) }).parse(req.body);
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) return res.status(409).json({ message: 'An account already exists with this email' });
    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({ name: data.name, email: data.email.toLowerCase(), passwordHash });
    issueAuthCookie(res, user.id);
    res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, language: user.language } });
  } catch (error) { if (error.name === 'ZodError') error.status = 400; next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const data = credentialsSchema.omit({ name: true }).parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    issueAuthCookie(res, user.id);
    res.json({ user: { id: user.id, name: user.name, email: user.email, language: user.language } });
  } catch (error) { if (error.name === 'ZodError') error.status = 400; next(error); }
});

router.post('/logout', (req, res) => {
  res.clearCookie('payout_access', { httpOnly: true, sameSite: 'lax', path: '/' });
  res.status(204).end();
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  res.json({ user: user ? { id: user.id, name: user.name, email: user.email, language: user.language } : null });
});

router.patch('/profile', requireAuth, async (req, res, next) => {
  try {
    const data = z.object({ name: z.string().trim().min(2).max(80).optional(), language: z.enum(['en', 'hi', 'kn']).optional() }).parse(req.body);
    const user = await User.findByIdAndUpdate(req.userId, data, { new: true, runValidators: true });
    res.json({ user: { id: user.id, name: user.name, email: user.email, language: user.language } });
  } catch (error) { if (error.name === 'ZodError') error.status = 400; next(error); }
});

router.delete('/account', requireAuth, async (req, res) => {
  await Promise.all([
    Payout.deleteMany({ userId: req.userId }),
    Expense.deleteMany({ userId: req.userId }),
    SavingsGoal.deleteMany({ userId: req.userId }),
    User.findByIdAndDelete(req.userId)
  ]);
  res.clearCookie('payout_access', { path: '/' });
  res.status(204).end();
});

module.exports = router;
