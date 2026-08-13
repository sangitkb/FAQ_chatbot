const express = require('express');
const router = express.Router();
const { db } = require('../db');
const embeddingService = require('../services/embeddingService');
const ragService = require('../services/ragService');

// Default threshold if not supplied in query body
const DEFAULT_THRESHOLD = parseFloat(process.env.SIMILARITY_THRESHOLD) || 0.35;

// POST /api/query - Semantic Search + RAG Generation
router.post('/query', async (req, res) => {
  const { question, session_id = 'default_session', threshold = DEFAULT_THRESHOLD } = req.body;

  if (!question || typeof question !== 'string' || !question.trim()) {
    return res.status(400).json({ error: 'Valid user question is required.' });
  }

  try {
    // 1. Embed user query
    const queryVector = await embeddingService.getEmbedding(question);

    // 2. Fetch all FAQs from DB to compute cosine similarity
    db.all(`SELECT id, category, question, answer, embedding FROM faqs`, async (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error fetching vectors: ' + err.message });
      }

      if (!rows || rows.length === 0) {
        const botAnswer = "No FAQ records available in the knowledge database. Please contact the campus admin desk.";
        return res.json({
          answer: botAnswer,
          sources: [],
          confidence_score: 0,
          is_low_confidence: true,
        });
      }

      // 3. Score FAQs using cosine similarity
      const scoredFaqs = rows
        .map((faq) => {
          let faqVector = null;
          try {
            faqVector = JSON.parse(faq.embedding);
          } catch (e) {
            faqVector = null;
          }
          const similarity = faqVector ? embeddingService.cosineSimilarity(queryVector, faqVector) : 0;
          return {
            id: faq.id,
            category: faq.category,
            question: faq.question,
            answer: faq.answer,
            score: similarity,
          };
        })
        .sort((a, b) => b.score - a.score);

      const top5Matches = scoredFaqs.slice(0, 5);
      const topScore = top5Matches.length > 0 ? top5Matches[0].score : 0;
      const isLowConfidence = topScore < threshold;

      // Filter matches that pass threshold for context (or top 3 if close)
      const top3Context = top5Matches.filter((item) => item.score >= threshold).slice(0, 3);

      // 4. Synthesize RAG Answer using LLM service
      const botAnswer = await ragService.generateAnswer(question, top3Context, isLowConfidence);

      // Format sources for transparency
      const sources = isLowConfidence
        ? []
        : top3Context.map((item) => ({
            id: item.id,
            category: item.category,
            question: item.question,
            answer: item.answer,
            score: parseFloat(item.score.toFixed(4)),
          }));

      const retrievedIds = JSON.stringify(top3Context.map((s) => s.id));

      // 5. Store Chat Log for analytics
      db.run(
        `INSERT INTO chat_logs (session_id, user_question, retrieved_faq_ids, bot_answer, confidence_score, is_low_confidence) VALUES (?, ?, ?, ?, ?, ?)`,
        [session_id, question, retrievedIds, botAnswer, topScore, isLowConfidence ? 1 : 0],
        function (logErr) {
          if (logErr) {
            console.error('Failed to write chat log:', logErr);
          }
          res.json({
            log_id: this ? this.lastID : null,
            answer: botAnswer,
            sources,
            top_matches: top5Matches.map((m) => ({
              id: m.id,
              category: m.category,
              question: m.question,
              score: parseFloat(m.score.toFixed(4)),
            })),
            confidence_score: parseFloat(topScore.toFixed(4)),
            is_low_confidence: isLowConfidence,
            threshold_used: threshold,
          });
        }
      );
    });
  } catch (err) {
    console.error('Query endpoint error:', err);
    res.status(500).json({ error: 'Failed to process query: ' + err.message });
  }
});

// POST /api/feedback - Feedback button (thumbs up/down)
router.post('/feedback', (req, res) => {
  const { log_id, feedback } = req.body; // feedback: 'positive' | 'negative'
  if (!log_id || !['positive', 'negative'].includes(feedback)) {
    return res.status(400).json({ error: 'Valid log_id and feedback ("positive"|"negative") are required.' });
  }

  db.run(`UPDATE chat_logs SET feedback = ? WHERE id = ?`, [feedback, log_id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Database error updating feedback: ' + err.message });
    }
    res.json({ message: 'Feedback recorded', log_id, feedback });
  });
});

// GET /api/analytics - Analytics dashboard statistics
router.get('/analytics', (req, res) => {
  const stats = {};

  db.serialize(() => {
    // Total query count
    db.get(`SELECT COUNT(*) as total_queries FROM chat_logs`, (err, row) => {
      stats.total_queries = row ? row.total_queries : 0;
    });

    // Low confidence count
    db.get(`SELECT COUNT(*) as low_conf_queries FROM chat_logs WHERE is_low_confidence = 1`, (err, row) => {
      stats.low_conf_queries = row ? row.low_conf_queries : 0;
    });

    // Feedback summary
    db.all(`SELECT feedback, COUNT(*) as count FROM chat_logs WHERE feedback IS NOT NULL GROUP BY feedback`, (err, rows) => {
      stats.feedback_summary = rows || [];
    });

    // Recent low confidence / unanswered queries for admin review
    db.all(
      `SELECT id, user_question, confidence_score, timestamp FROM chat_logs WHERE is_low_confidence = 1 ORDER BY id DESC LIMIT 10`,
      (err, rows) => {
        stats.unanswered_queries = rows || [];
      }
    );

    // Most frequently asked questions (or common query patterns)
    db.all(
      `SELECT user_question, COUNT(*) as frequency, AVG(confidence_score) as avg_confidence FROM chat_logs GROUP BY LOWER(user_question) ORDER BY frequency DESC LIMIT 10`,
      (err, rows) => {
        stats.top_questions = rows || [];
        res.json(stats);
      }
    );
  });
});

module.exports = router;
