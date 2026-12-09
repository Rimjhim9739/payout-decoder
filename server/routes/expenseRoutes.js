const router = require('express').Router();
const { z } = require('zod');
const Expense = require('../models/Expense');
const { requireAuth } = require('../middleware/auth');

const expenseSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  category: z.enum(['Fuel', 'Vehicle maintenance', 'Mobile recharge', 'Food during work', 'Insurance', 'Other expenses']),
  amount: z.number().positive().max(1000000),
  description: z.string().trim().max(300).optional().default('')
});

router.use(requireAuth);

router.get('/', async (req, res) => {
  const month = typeof req.query.month === 'string' ? req.query.month : '';
  const filter = { userId: req.userId };
  if (/^\d{4}-\d{2}$/.test(month)) filter.date = { $regex: `^${month}` };
  const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).lean();
  res.json({ expenses });
});

router.post('/', async (req, res, next) => {
  try {
    const data = expenseSchema.parse(req.body);
    const expense = await Expense.create({
      userId: req.userId,
      date: data.date,
      category: data.category,
      amountPaise: Math.round(data.amount * 100),
      description: data.description
    });
    res.status(201).json({ expense });
  } catch (error) { if (error.name === 'ZodError') error.status = 400; next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const data = expenseSchema.partial().parse(req.body);
    if (data.amount !== undefined) { data.amountPaise = Math.round(data.amount * 100); delete data.amount; }
    const expense = await Expense.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, data, { new: true, runValidators: true });
    if (!expense) return res.status(404).json({ message: 'Expense record not found' });
    res.json({ expense });
  } catch (error) { if (error.name === 'ZodError') error.status = 400; next(error); }
});

router.delete('/:id', async (req, res) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!expense) return res.status(404).json({ message: 'Expense record not found' });
  res.status(204).end();
});

module.exports = router;
