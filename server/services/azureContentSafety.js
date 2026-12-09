async function assessText({ text, fetchImpl = fetch }) {
  const endpoint = process.env.AZURE_CONTENT_SAFETY_ENDPOINT?.replace(/\/+$/, '');
  const key = process.env.AZURE_CONTENT_SAFETY_KEY;
  if (!endpoint || !key) return { configured: false, blocked: false, provider: 'not-configured', categories: [] };

  let response;
  try {
    response = await fetchImpl(`${endpoint}/contentsafety/text:analyze?api-version=2024-09-01`, {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, categories: ['Hate', 'Sexual', 'Violence', 'SelfHarm'], outputType: 'EightSeverityLevels' }),
      signal: AbortSignal.timeout(15000)
    });
  } catch {
    const error = new Error('Azure Content Safety could not be reached');
    error.status = 502;
    throw error;
  }
  if (!response.ok) {
    const error = new Error('Azure Content Safety could not analyze this message');
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }
  const data = await response.json();
  const categories = (data.categoriesAnalysis || []).map((item) => ({
    category: item.category,
    severity: item.severity
  }));
  return {
    configured: true,
    blocked: categories.some((item) => Number.isFinite(item.severity) && item.severity >= 4),
    provider: 'azure-content-safety',
    categories
  };
}

module.exports = { assessText };
