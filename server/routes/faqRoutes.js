const express = require('express');
const router = express.Router();
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const { db } = require('../db');
const embeddingService = require('../services/embeddingService');

const upload = multer({ dest: 'uploads/' });

// GET /api/faqs - List all FAQs (with optional search filter)
router.get('/', (req, res) => {
  const { category, search } = req.query;
  let query = 'SELECT id, category, question, answer, created_at, updated_at FROM faqs';
  const params = [];
  const conditions = [];

  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }
  if (search) {
    conditions.push('(question LIKE ? OR answer LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY id DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error fetching FAQs: ' + err.message });
    }
    res.json({ faqs: rows });
  });
});

// POST /api/faqs - Add new FAQ
router.post('/', async (req, res) => {
  const { category, question, answer } = req.body;

  if (!question || !answer || !category) {
    return res.status(400).json({ error: 'Category, question, and answer are required.' });
  }

  try {
    const textToEmbed = `Category: ${category}. Question: ${question} Answer: ${answer}`;
    const vector = await embeddingService.getEmbedding(textToEmbed);
    const vectorJson = JSON.stringify(vector);

    db.run(
      `INSERT INTO faqs (category, question, answer, embedding) VALUES (?, ?, ?, ?)`,
      [category, question, answer, vectorJson],
      function (err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to insert FAQ: ' + err.message });
        }
        res.status(201).json({
          message: 'FAQ created and embedded successfully',
          faq: { id: this.lastID, category, question, answer },
        });
      }
    );
  } catch (err) {
    res.status(500).json({ error: 'Embedding generation failed: ' + err.message });
  }
});

// PUT /api/faqs/:id - Edit existing FAQ
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { category, question, answer } = req.body;

  if (!question || !answer || !category) {
    return res.status(400).json({ error: 'Category, question, and answer are required.' });
  }

  try {
    const textToEmbed = `Category: ${category}. Question: ${question} Answer: ${answer}`;
    const vector = await embeddingService.getEmbedding(textToEmbed);
    const vectorJson = JSON.stringify(vector);

    db.run(
      `UPDATE faqs SET category = ?, question = ?, answer = ?, embedding = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [category, question, answer, vectorJson, id],
      function (err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to update FAQ: ' + err.message });
        }
        if (this.changes === 0) {
          return res.status(404).json({ error: 'FAQ not found.' });
        }
        res.json({ message: 'FAQ updated successfully', faq: { id: Number(id), category, question, answer } });
      }
    );
  } catch (err) {
    res.status(500).json({ error: 'Re-embedding failed: ' + err.message });
  }
});

// DELETE /api/faqs/:id - Delete FAQ
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM faqs WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete FAQ: ' + err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'FAQ not found.' });
    }
    res.json({ message: 'FAQ deleted successfully', id: Number(id) });
  });
});

// POST /api/faqs/bulk-upload - CSV upload
router.post('/bulk-upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No CSV file uploaded.' });
  }

  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      // Clean temporary uploaded file
      fs.unlinkSync(req.file.path);

      let successCount = 0;
      let failCount = 0;

      for (const row of results) {
        const category = row.category || row.Category || 'General';
        const question = row.question || row.Question;
        const answer = row.answer || row.Answer;

        if (question && answer) {
          try {
            const textToEmbed = `Category: ${category}. Question: ${question} Answer: ${answer}`;
            const vector = await embeddingService.getEmbedding(textToEmbed);
            const vectorJson = JSON.stringify(vector);

            await new Promise((resolve, reject) => {
              db.run(
                `INSERT INTO faqs (category, question, answer, embedding) VALUES (?, ?, ?, ?)`,
                [category, question, answer, vectorJson],
                (err) => (err ? reject(err) : resolve())
              );
            });
            successCount++;
          } catch (err) {
            failCount++;
          }
        }
      }

      res.json({
        message: 'Bulk CSV processing completed',
        inserted: successCount,
        failed: failCount,
        total: results.length,
      });
    });
});

// POST /api/faqs/reembed-all - Re-embed all FAQs in database
router.post('/reembed-all', (req, res) => {
  db.all(`SELECT id, category, question, answer FROM faqs`, async (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch FAQs: ' + err.message });
    }

    let count = 0;
    for (const faq of rows) {
      try {
        const textToEmbed = `Category: ${faq.category}. Question: ${faq.question} Answer: ${faq.answer}`;
        const vector = await embeddingService.getEmbedding(textToEmbed);
        const vectorJson = JSON.stringify(vector);

        await new Promise((resolve, reject) => {
          db.run(`UPDATE faqs SET embedding = ? WHERE id = ?`, [vectorJson, faq.id], (err) =>
            err ? reject(err) : resolve()
          );
        });
        count++;
      } catch (err) {
        console.error(`Re-embedding failed for FAQ ID ${faq.id}:`, err);
      }
    }

    res.json({ message: `Successfully re-embedded ${count} FAQs` });
  });
});

module.exports = router;
