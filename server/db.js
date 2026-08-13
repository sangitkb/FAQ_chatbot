const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const sampleFaqs = require('./seedData');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

function initDatabase(embeddingService) {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // 1. FAQs table
      db.run(`
        CREATE TABLE IF NOT EXISTS faqs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          category TEXT NOT NULL,
          question TEXT NOT NULL,
          answer TEXT NOT NULL,
          embedding TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 2. ChatLogs table
      db.run(`
        CREATE TABLE IF NOT EXISTS chat_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          session_id TEXT NOT NULL,
          user_question TEXT NOT NULL,
          retrieved_faq_ids TEXT,
          bot_answer TEXT NOT NULL,
          confidence_score REAL,
          is_low_confidence INTEGER DEFAULT 0,
          feedback TEXT DEFAULT NULL,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Check if FAQs table is empty and seed
      db.get(`SELECT COUNT(*) AS count FROM faqs`, async (err, row) => {
        if (err) {
          console.error('Error checking FAQ count:', err);
          return reject(err);
        }

        if (row.count === 0 && embeddingService) {
          console.log('Seeding initial FAQ dataset (22 FAQs)...');
          for (const item of sampleFaqs) {
            try {
              // Combined text for embedding
              const textToEmbed = `Category: ${item.category}. Question: ${item.question} Answer: ${item.answer}`;
              const vector = await embeddingService.getEmbedding(textToEmbed);
              const vectorJson = JSON.stringify(vector);

              db.run(
                `INSERT INTO faqs (category, question, answer, embedding) VALUES (?, ?, ?, ?)`,
                [item.category, item.question, item.answer, vectorJson]
              );
            } catch (embedErr) {
              console.error(`Failed to embed sample FAQ "${item.question}":`, embedErr);
            }
          }
          console.log('Seeding completed successfully!');
        }
        resolve();
      });
    });
  });
}

module.exports = { db, initDatabase };
