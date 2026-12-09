const { createAssistantReply } = require('../services/aiService');

const originalApiKey = process.env.AI_API_KEY;

afterEach(() => {
  if (originalApiKey === undefined) delete process.env.AI_API_KEY;
  else process.env.AI_API_KEY = originalApiKey;
});

describe('AI assistant service', () => {
  it('returns a clear configuration error when no provider key exists', async () => {
    delete process.env.AI_API_KEY;
    await expect(createAssistantReply({
      message: 'How do I budget?',
      history: [],
      language: 'en'
    })).rejects.toMatchObject({ status: 503 });
  });

  it('sends a consented message to the configured provider and returns its reply', async () => {
    process.env.AI_API_KEY = 'test-key';
    let requestBody;
    const fetchImpl = async (url, options) => {
      expect(url).toBe('https://api.openai.com/v1/chat/completions');
      expect(options.headers.Authorization).toBe('Bearer test-key');
      requestBody = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({ choices: [{ message: { content: 'Track essentials first.' } }] })
      };
    };

    await expect(createAssistantReply({
      message: 'How do I budget?',
      history: [],
      language: 'en',
      fetchImpl
    })).resolves.toBe('Track essentials first.');
    expect(requestBody.messages[0].role).toBe('system');
    expect(requestBody.messages[2].content).toBe('How do I budget?');
  });
});
