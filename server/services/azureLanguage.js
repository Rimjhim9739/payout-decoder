function classifyLocally(text) {
  const value = text.toLowerCase();
  const groups = [
    ['income', /\b(earn|earned|income|payout|earning)\b|कमाई|आय|ಗಳಿಕೆ|ಆದಾಯ/],
    ['expenses', /\b(expense|spent|spend|fuel|cost)\b|खर्च|ईंधन|ವೆಚ್ಚ|ಇಂಧನ/],
    ['deductions', /\b(deduction|penalty|withheld|cut)\b|कटौती|दंड|ಕಡಿತ|ದಂಡ/],
    ['savings', /\b(save|saving|goal|budget)\b|बचत|बजट|ಉಳಿತಾಯ|ಗುರಿ/]
  ];
  const intent = groups.find(([, pattern]) => pattern.test(value))?.[0] || 'general';
  const amounts = [...text.matchAll(/(?:₹|INR)\s*([\d,]+(?:\.\d{1,2})?)/gi)].map((match) => match[1]);
  const dates = [...text.matchAll(/\b20\d{2}-\d{2}-\d{2}\b/g)].map((match) => match[0]);
  return { intent, entities: { amounts, dates }, provider: 'local-rules' };
}

async function analyzeFinancialQuestion({ text, language = 'en', fetchImpl = fetch }) {
  const endpoint = process.env.AZURE_LANGUAGE_ENDPOINT?.replace(/\/+$/, '');
  const key = process.env.AZURE_LANGUAGE_KEY;
  const local = classifyLocally(text);
  if (!endpoint || !key) return local;

  try {
    const response = await fetchImpl(`${endpoint}/language/:analyze-text?api-version=2023-04-01`, {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'EntityRecognition',
        analysisInput: { documents: [{ id: '1', language, text }] },
        parameters: { modelVersion: 'latest' }
      }),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) return { ...local, provider: 'local-rules', fallbackReason: 'Azure AI Language unavailable' };
    const data = await response.json();
    const entities = data.results?.documents?.[0]?.entities || [];
    return {
      intent: local.intent,
      entities: {
        amounts: local.entities.amounts,
        dates: local.entities.dates,
        azureRecognized: entities.map(({ text: entityText, category }) => ({ text: entityText, category }))
      },
      provider: 'azure-ai-language'
    };
  } catch {
    return { ...local, provider: 'local-rules', fallbackReason: 'Azure AI Language unavailable' };
  }
}

module.exports = { classifyLocally, analyzeFinancialQuestion };
