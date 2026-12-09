const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const Payout = require('../models/Payout');
const Expense = require('../models/Expense');
const SavingsGoal = require('../models/SavingsGoal');
const { createMonthlySummary } = require('../services/monthlySummary');
const { runPayoutAnalytics } = require('../services/pythonAnalytics');

router.get('/monthly', requireAuth, async (req, res, next) => {
  try {
    const month = typeof req.query.month === 'string' ? req.query.month : new Date().toISOString().slice(0, 7);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({ message: 'Month must use YYYY-MM format' });
    }
    const start = `${month}-01`;
    const endDate = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 1));
    const end = endDate.toISOString().slice(0, 10);
    const [payouts, expenses, goals, allPayouts] = await Promise.all([
      Payout.find({ userId: req.userId, date: { $gte: start, $lt: end } }).lean(),
      Expense.find({ userId: req.userId, date: { $gte: start, $lt: end } }).lean(),
      SavingsGoal.find({ userId: req.userId }).lean(),
      Payout.find({ userId: req.userId }).sort({ date: 1 }).limit(200).lean()
    ]);
    const summary = createMonthlySummary({ payouts, expenses, goals, allPayouts, month });
    summary.experimentalStatisticalAnalysis = await runPayoutAnalytics(allPayouts);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
