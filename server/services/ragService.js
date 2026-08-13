const { GoogleGenerativeAI } = require('@google/generative-ai');

let ai = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

/**
 * Generates RAG answer using Gemini LLM given user question and matching FAQ contexts
 */
async function generateAnswer(userQuestion, contextFaqs, isLowConfidence = false) {
  // If Gemini API Key is missing, generate smart structured offline synthesis fallback
  if (!process.env.GEMINI_API_KEY || !ai) {
    console.warn('GEMINI_API_KEY not set. Using offline template generator.');
    if (isLowConfidence || !contextFaqs || contextFaqs.length === 0) {
      return `I couldn't find a high-confidence answer in our official college handbook regarding "${userQuestion}".\n\nPlease reach out directly to the Admissions Office or Student Help Desk at **admissions@campusquery.edu** or visit the Administrative Block (Room 102).`;
    }

    const topFaq = contextFaqs[0];
    let answer = `Based on official CampusQuery records:\n\n**${topFaq.question}**\n${topFaq.answer}`;
    if (contextFaqs.length > 1) {
      answer += `\n\n*Related Info (${contextFaqs[1].category})*: ${contextFaqs[1].answer}`;
    }
    return answer;
  }

  // Handle low confidence score with LLM
  if (isLowConfidence || !contextFaqs || contextFaqs.length === 0) {
    const prompt = `
System Instruction: You are CampusQuery, a friendly and helpful AI assistant for CampusQuery College.
The user asked: "${userQuestion}".
Our vector search returned NO high-confidence FAQ matching this question in our knowledge base.

Guidelines:
1. Politely state that you do not have specific official documentation on this exact question in your knowledge base.
2. Keep the tone warm, concise, and professional.
3. Suggest the user contact the college helpdesk at helpdesk@campusquery.edu or visit the student welfare desk.
`;
    try {
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const response = await model.generateContent(prompt);
      return response.response.text();
    } catch (err) {
      console.error('Gemini generation error (low confidence):', err);
      return `I couldn't find official records matching your question. Please contact the CampusQuery Help Desk at helpdesk@campusquery.edu.`;
    }
  }

  // High confidence RAG prompt
  const contextString = contextFaqs
    .map((faq, index) => `[Source ${index + 1} - ${faq.category}]\nQuestion: ${faq.question}\nAnswer: ${faq.answer}`)
    .join('\n\n');

  const prompt = `
System Instruction: You are CampusQuery, an intelligent college FAQ assistant for CampusQuery College.
Answer the user's question using ONLY the provided official FAQ Context below.
- Do NOT make up information, guess policies, or reference outside universities.
- If the answer cannot be inferred from the context, clearly admit you do not know and advise contacting the campus administration office.
- Keep the answer friendly, accurate, well-formatted (use bullet points or bold text where appropriate), and clear.

CONTEXT:
${contextString}

USER QUESTION: ${userQuestion}

ANSWER:
`;

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const response = await model.generateContent(prompt);
    return response.response.text();
  } catch (err) {
    console.error('Gemini generation error:', err);
    // Fallback if LLM API call fails
    return `Based on our college records for ${contextFaqs[0].category}:\n\n${contextFaqs[0].answer}`;
  }
}

module.exports = { generateAnswer };
