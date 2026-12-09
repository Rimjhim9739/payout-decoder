const router = require('express').Router();
const { z } = require('zod');
const SavingsGoal = require('../models/SavingsGoal');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', async (req, res) => {
  res.json({ goals: await SavingsGoal.find({ userId: req.userId }).sort({ targetDate: 1 }).lean() });
});

router.post('/', async (req, res, next) => {
  try {
    const data = z.object({
      name: z.string().trim().min(2).max(100),
      target: z.number().positive().max(1000000),
      current: z.number().min(0).max(1000000).default(0),
      targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
    }).parse(req.body);
    const goal = await SavingsGoal.create({
      userId: req.userId,
      name: data.name,
      targetPaise: Math.round(data.target * 100),
      currentPaise: Math.round(data.current * 100),
      targetDate: data.targetDate
    });
    res.status(201).json({ goal });
  } catch (error) { if (error.name === 'ZodError') error.status = 400; next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const data = z.object({
      name: z.string().trim().min(2).max(100).optional(),
      target: z.number().positive().max(1000000).optional(),
      current: z.number().min(0).max(1000000).optional(),
      targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()
    }).parse(req.body);
    if (data.target !== undefined) { data.targetPaise = Math.round(data.target * 100); delete data.target; }
    if (data.current !== undefined) { data.currentPaise = Math.round(data.current * 100); delete data.current; }
    const goal = await SavingsGoal.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, data, { new: true, runValidators: true });
    if (!goal) return res.status(404).json({ message: 'Savings goal not found' });
    res.json({ goal });
  } catch (error) { if (error.name === 'ZodError') error.status = 400; next(error); }
});

router.delete('/:id', async (req, res) => {
  const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!goal) return res.status(404).json({ message: 'Savings goal not found' });
  res.status(204).end();
});

module.exports = router;
