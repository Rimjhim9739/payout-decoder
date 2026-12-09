const router = require('express').Router();
const { z } = require('zod');
const rateLimit = require('express-rate-limit');
const { requireAuth } = require('../middleware/auth');
const { createAssistantReply } = require('../services/aiService');
const Payout = require('../models/Payout');
const Expense = require('../models/Expense');
const SavingsGoal = require('../models/SavingsGoal');
const { createMonthlySummary } = require('../services/monthlySummary');
const { analyzeFinancialQuestion } = require('../services/azureLanguage');
const { translateText } = require('../services/azureTranslator');
const { assessText } = require('../services/azureContentSafety');

const requestSchema = z.object({
  message: z.string().trim().min(1).max(1200),
  language: z.enum(['en', 'hi', 'kn']).default('en'),
  consent: z.literal(true),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(1200)
  })).max(8).default([])
});

router.post('/chat', requireAuth, rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Assistant message limit reached. Please wait before trying again.' }
}), async (req, res, next) => {
  try {
    const input = requestSchema.parse(req.body);
    const moderation = await assessText({ text: input.message });
    if (moderation.blocked) {
      const safeReply = {
        en: 'I can help with general financial-literacy questions. Please rephrase your request.',
        hi: 'मैं सामान्य वित्तीय जानकारी में मदद कर सकता हूँ। कृपया अपना प्रश्न दूसरे तरीके से पूछें।',
        kn: 'ನಾನು ಸಾಮಾನ್ಯ ಆರ್ಥಿಕ ಮಾಹಿತಿ ನೀಡಬಹುದು. ದಯವಿಟ್ಟು ಪ್ರಶ್ನೆಯನ್ನು ಬೇರೆ ರೀತಿಯಲ್ಲಿ ಕೇಳಿ.'
      }[input.language];
      return res.json({
        reply: safeReply,
        providers: { contentSafety: moderation.provider, translation: 'not-used' }
      });
    }
    const languageAnalysis = await analyzeFinancialQuestion({ text: input.message, language: input.language });
    const month = new Date().toISOString().slice(0, 7);
    const start = `${month}-01`;
    const end = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 1)).toISOString().slice(0, 10);
    const [payouts, expenses, goals, allPayouts] = await Promise.all([
      Payout.find({ userId: req.userId, date: { $gte: start, $lt: end } }).lean(),
      Expense.find({ userId: req.userId, date: { $gte: start, $lt: end } }).lean(),
      SavingsGoal.find({ userId: req.userId }).lean(),
      Payout.find({ userId: req.userId }).sort({ date: 1 }).limit(200).lean()
    ]);
    const summary = createMonthlySummary({ payouts, expenses, goals, allPayouts, month });
    const expenseByCategory = expenses.reduce((result, expense) => {
      result[expense.category] = (result[expense.category] || 0) + expense.amountPaise;
      return result;
    }, {});
    const financialContext = {
      month,
      totals: summary.totals,
      bestEarningDay: summary.bestEarningDay,
      lowestEarningDay: summary.lowestEarningDay,
      weeklyComparison: summary.weeklyComparison,
      discrepancyRecords: summary.discrepancyRecords,
      expenseByCategory,
      savingsProgress: summary.savingsProgress.map(({ targetPaise, currentPaise, progressPercent }) => ({ targetPaise, currentPaise, progressPercent })),
      questionIntent: languageAnalysis.intent,
      questionEntities: languageAnalysis.entities
    };
    const translatorConfigured = Boolean(process.env.AZURE_TRANSLATOR_KEY && process.env.AZURE_TRANSLATOR_REGION);
    const useTranslator = translatorConfigured && input.language !== 'en';
    const generated = await createAssistantReply({
      ...input,
      language: useTranslator ? 'en' : input.language,
      financialContext
    });
    let reply = generated;
    let translationProvider = 'not-configured';
    if (useTranslator) {
      try {
        reply = await translateText({ text: generated, targetLanguage: input.language });
        translationProvider = 'azure-translator';
      } catch {
        reply = await createAssistantReply({ ...input, financialContext });
        translationProvider = 'assistant-language-fallback';
      }
    }
    const outputModeration = await assessText({ text: reply });
    if (outputModeration.blocked) {
      reply = {
        en: 'I can help with general financial-literacy questions. Please ask in a different way.',
        hi: 'मैं सामान्य वित्तीय जानकारी में मदद कर सकता हूँ। कृपया अलग तरह से पूछें।',
        kn: 'ನಾನು ಸಾಮಾನ್ಯ ಆರ್ಥಿಕ ಮಾಹಿತಿ ನೀಡಬಹುದು. ದಯವಿಟ್ಟು ಬೇರೆ ರೀತಿಯಲ್ಲಿ ಕೇಳಿ.'
      }[input.language];
    }
    res.json({
      reply,
      providers: {
        language: languageAnalysis.provider,
        contentSafety: outputModeration.provider,
        translation: translationProvider
      }
    });
  } catch (error) {
    if (error.name === 'ZodError') error.status = 400;
    next(error);
  }
});

module.exports = router;
