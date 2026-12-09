const { classifyLocally, analyzeFinancialQuestion } = require('../services/azureLanguage');
const { translateText } = require('../services/azureTranslator');
const { assessText } = require('../services/azureContentSafety');

const names = [
  'AZURE_LANGUAGE_ENDPOINT', 'AZURE_LANGUAGE_KEY',
  'AZURE_TRANSLATOR_KEY', 'AZURE_TRANSLATOR_REGION', 'AZURE_TRANSLATOR_ENDPOINT',
  'AZURE_CONTENT_SAFETY_ENDPOINT', 'AZURE_CONTENT_SAFETY_KEY'
];
const saved = Object.fromEntries(names.map((name) => [name, process.env[name]]));

afterEach(() => {
  for (const name of names) {
    if (saved[name] === undefined) delete process.env[name];
    else process.env[name] = saved[name];
  }
});

describe('optional Azure assistant services', () => {
  it('classifies finance questions locally when Azure Language is not configured', async () => {
    delete process.env.AZURE_LANGUAGE_ENDPOINT;
    delete process.env.AZURE_LANGUAGE_KEY;
    expect(classifyLocally('How much did I spend on fuel?').intent).toBe('expenses');
    await expect(analyzeFinancialQuestion({ text: 'My payout was INR 1,200 on 2026-12-01' }))
      .resolves.toMatchObject({ provider: 'local-rules', entities: { amounts: ['1,200'], dates: ['2026-12-01'] } });
  });

  it('uses Azure Language entity results when configured', async () => {
    process.env.AZURE_LANGUAGE_ENDPOINT = 'https://language.example.test';
    process.env.AZURE_LANGUAGE_KEY = 'synthetic-key';
    const fetchImpl = async () => ({
      ok: true,
      json: async () => ({
        results: {
          documents: [{ entities: [{ text: 'delivery', category: 'Product' }] }]
        }
      })
    });
    await expect(analyzeFinancialQuestion({ text: 'income from delivery', fetchImpl }))
      .resolves.toMatchObject({
        intent: 'income',
        provider: 'azure-ai-language',
        entities: { azureRecognized: [{ text: 'delivery', category: 'Product' }] }
      });
  });

  it('reports the translator as unavailable when it is not configured', async () => {
    delete process.env.AZURE_TRANSLATOR_KEY;
    delete process.env.AZURE_TRANSLATOR_REGION;
    await expect(translateText({ text: 'Payout summary', targetLanguage: 'hi' })).resolves.toBeNull();
  });

  it('translates assistant replies through Azure Translator when configured', async () => {
    process.env.AZURE_TRANSLATOR_KEY = 'synthetic-key';
    process.env.AZURE_TRANSLATOR_REGION = 'synthetic-region';
    const fetchImpl = async (url) => {
      expect(url).toContain('to=hi');
      return {
        ok: true,
        json: async () => [{ translations: [{ to: 'hi', text: 'भुगतान सारांश' }] }]
      };
    };
    await expect(translateText({ text: 'Payout summary', targetLanguage: 'hi', fetchImpl }))
      .resolves.toBe('भुगतान सारांश');
  });

  it('reports Content Safety as unconfigured instead of claiming moderation', async () => {
    delete process.env.AZURE_CONTENT_SAFETY_ENDPOINT;
    delete process.env.AZURE_CONTENT_SAFETY_KEY;
    await expect(assessText({ text: 'How do I budget?' }))
      .resolves.toMatchObject({ configured: false, provider: 'not-configured', blocked: false });
  });

  it('blocks an output above the configured review severity threshold', async () => {
    process.env.AZURE_CONTENT_SAFETY_ENDPOINT = 'https://safety.example.test';
    process.env.AZURE_CONTENT_SAFETY_KEY = 'synthetic-key';
    const fetchImpl = async () => ({
      ok: true,
      json: async () => ({ categoriesAnalysis: [{ category: 'Violence', severity: 4 }] })
    });
    await expect(assessText({ text: 'synthetic text', fetchImpl }))
      .resolves.toMatchObject({ configured: true, blocked: true, provider: 'azure-content-safety' });
  });

  it('surfaces Content Safety service errors instead of bypassing moderation', async () => {
    process.env.AZURE_CONTENT_SAFETY_ENDPOINT = 'https://safety.example.test';
    process.env.AZURE_CONTENT_SAFETY_KEY = 'synthetic-key';
    const fetchImpl = async () => ({ ok: false, status: 503 });
    await expect(assessText({ text: 'synthetic text', fetchImpl }))
      .rejects.toMatchObject({ status: 502 });
  });
});
