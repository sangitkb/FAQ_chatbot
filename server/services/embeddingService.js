const { GoogleGenerativeAI } = require('@google/generative-ai');

let pipeline = null;
let useLocalEmbeddings = process.env.USE_LOCAL_EMBEDDINGS !== 'false';
let ai = null;

if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// Lazy loading xenova pipeline for local embedding if needed
async function getLocalPipeline() {
  if (!pipeline) {
    console.log('Initializing local HuggingFace feature extractor (all-MiniLM-L6-v2)...');
    const { pipeline: transformersPipeline } = await import('@xenova/transformers');
    pipeline = await transformersPipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    console.log('Local embedding model initialized!');
  }
  return pipeline;
}

/**
 * Computes embedding vector for given text string
 */
async function getEmbedding(text) {
  const cleanText = text.replace(/\n/g, ' ').trim();

  // Try Gemini API if API key exists and local mode not forced
  if (process.env.GEMINI_API_KEY && !useLocalEmbeddings) {
    try {
      const model = ai.getGenerativeModel({ model: 'text-embedding-004' });
      const response = await model.embedContent(cleanText);
      if (response.embedding && response.embedding.values) {
        return response.embedding.values;
      }
    } catch (err) {
      console.warn('Gemini embedding failed, falling back to local model:', err.message);
    }
  }

  // Fallback / default to local Xenova MiniLM model
  try {
    const extractor = await getLocalPipeline();
    const output = await extractor(cleanText, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
  } catch (err) {
    console.error('Local embedding generation error:', err);
    throw err;
  }
}

/**
 * Calculates Cosine Similarity between two numerical arrays of the same length
 */
function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

module.exports = {
  getEmbedding,
  cosineSimilarity,
};
