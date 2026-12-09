function escapeXml(value) {
  return value.replace(/[<>&'"]/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;'
  })[character]);
}

async function synthesizeSpeech({ text, language, fetchImpl = fetch }) {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) {
    const error = new Error('Azure Speech is not configured');
    error.status = 503;
    throw error;
  }
  const voices = {
    en: { locale: 'en-IN', name: 'en-IN-NeerjaNeural' },
    hi: { locale: 'hi-IN', name: 'hi-IN-SwaraNeural' },
    kn: { locale: 'kn-IN', name: 'kn-IN-SapnaNeural' }
  };
  const voice = voices[language] || voices.en;
  const ssml = `<speak version="1.0" xml:lang="${voice.locale}"><voice xml:lang="${voice.locale}" name="${voice.name}">${escapeXml(text)}</voice></speak>`;
  let response;
  try {
    response = await fetchImpl(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3'
      },
      body: ssml,
      signal: AbortSignal.timeout(30000)
    });
  } catch {
    const error = new Error('Azure Speech could not be reached');
    error.status = 502;
    throw error;
  }
  if (!response.ok) {
    const error = new Error('Azure Speech could not synthesize this explanation');
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }
  return Buffer.from(await response.arrayBuffer());
}

module.exports = { synthesizeSpeech };
