async function translateText({ text, targetLanguage, fetchImpl = fetch }) {
  const key = process.env.AZURE_TRANSLATOR_KEY;
  const region = process.env.AZURE_TRANSLATOR_REGION;
  if (!key || !region) return null;
  const endpoint = (process.env.AZURE_TRANSLATOR_ENDPOINT || 'https://api.cognitive.microsofttranslator.com').replace(/\/+$/, '');
  const target = { en: 'en', hi: 'hi', kn: 'kn' }[targetLanguage];
  if (!target) throw new Error('Unsupported translation language');

  let response;
  try {
    response = await fetchImpl(`${endpoint}/translate?api-version=3.0&to=${target}`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Ocp-Apim-Subscription-Region': region,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify([{ text }]),
      signal: AbortSignal.timeout(15000)
    });
  } catch {
    const error = new Error('Azure Translator could not be reached');
    error.status = 502;
    throw error;
  }
  if (!response.ok) {
    const error = new Error('Azure Translator could not translate this explanation');
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }
  const data = await response.json();
  const translated = data[0]?.translations?.find((item) => item.to === target)?.text;
  if (typeof translated !== 'string' || !translated.trim()) {
    const error = new Error('Azure Translator returned an empty result');
    error.status = 502;
    throw error;
  }
  return translated;
}

module.exports = { translateText };
