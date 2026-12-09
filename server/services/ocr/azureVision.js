const fs = require('fs/promises');

async function analyzeImage(filePath, fetchImpl = fetch) {
  const endpoint = process.env.AZURE_VISION_ENDPOINT?.replace(/\/+$/, '');
  const key = process.env.AZURE_VISION_KEY;
  if (!endpoint || !key) {
    const error = new Error('Azure Vision is not configured');
    error.status = 503;
    error.code = 'AZURE_VISION_NOT_CONFIGURED';
    throw error;
  }

  let response;
  try {
    response = await fetchImpl(
      `${endpoint}/computervision/imageanalysis:analyze?api-version=2024-02-01&features=read`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': key,
          'Content-Type': 'application/octet-stream'
        },
        body: await fs.readFile(filePath),
        signal: AbortSignal.timeout(30000)
      }
    );
  } catch {
    const error = new Error('Azure Vision could not be reached');
    error.status = 502;
    throw error;
  }

  if (!response.ok) {
    const error = new Error('Azure Vision could not process this image');
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }

  const data = await response.json();
  const blocks = data.readResult?.blocks || [];
  const lines = blocks.flatMap((block) => (block.lines || []).map((line) => ({
    text: line.text || '',
    boundingPolygon: line.boundingPolygon || [],
    confidence: Number.isFinite(line.confidence) ? line.confidence : null
  })));
  const confidences = lines.map((line) => line.confidence).filter(Number.isFinite);
  return {
    provider: 'azure-ai-vision',
    text: lines.map((line) => line.text).join('\n'),
    lines,
    confidence: confidences.length
      ? confidences.reduce((sum, value) => sum + value, 0) / confidences.length
      : null
  };
}

module.exports = { analyzeImage };
