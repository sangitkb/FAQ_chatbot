# 🎓 CampusQuery - Retrieval-Based RAG FAQ Chatbot

**CampusQuery** is a full-stack Retrieval-Augmented Generation (RAG) FAQ Chatbot designed for educational institutions. It combines **Semantic Vector Search** with **LLM Context-Grounded Answer Synthesis** to answer student inquiries about Admissions, Course Fees, Hostel Regulations, Exam Schedules, Library Services, and Placement Drives accurately without hallucination.

---

## 🌟 Features Implemented

### 1. 🔑 Google Institutional Login & Role-Based Access
- **Designated Admin Accounts**:
  - `sangitkb.cs24@bitsathy.ac.in`
  - `hemavarshanar.cs24@bitsathy.ac.in`
  - `harinems.cs24@bitsathy.ac.in`
- **Role Permissions**:
  - **Admins**: Granted full access to the **Student Assistant**, **FAQ Admin Panel** (CRUD, CSV Import, Threshold Tuning), and **Analytics Dashboard**.
  - **Students**: Automatically restricted to the **Student Assistant** chat interface only.

### 2. 🤖 Student Chat Assistant
- **Semantic Vector Search**: Computes cosine similarity between user queries and stored FAQ vector embeddings.
- **RAG Grounded Generation**: Context-restricted prompt ensures the LLM answers **only** using verified campus records.
- **Transparent Source Citations**: Expandable source citations under bot responses displaying matching FAQ entries and similarity percentage (e.g. `Score: 81.2%`).
- **Low Confidence Thresholding**: Automatically flags queries below a configurable similarity threshold (default `0.35`) as "Low Confidence" and provides a friendly administrative help desk contact suggestion.
- **Quick Suggestion Chips**: One-tap sample questions for instant demoing.
- **User Feedback**: Interactive Thumbs Up / Thumbs Down buttons to rate answer helpfulness.

### 2. 🛡️ Admin FAQ Knowledge Base Manager
- **Complete CRUD Operations**: Add, Edit, Delete, and List campus FAQ entries with automatic real-time vector re-embedding.
- **Bulk CSV Import**: Import hundreds of FAQs at once via `.csv` file upload.
- **Interactive Similarity Threshold Slider**: Dynamically adjust the confidence cut-off (`0.10` to `0.80`) on the fly.
- **Vector Re-indexing**: One-click button to recalculate embeddings for the entire FAQ database.

### 3. 📊 Analytics Dashboard
- **Total Queries & Low Confidence Counter**: Track usage metrics and queries needing attention.
- **Most Frequently Asked Questions**: Identifies trending student questions.
- **Unanswered Query Review**: Log of low-confidence questions for college administration to expand the knowledge base.
- **Feedback Summary**: Metrics on positive vs. negative user ratings.

---

## 🏗️ Project Architecture & Tech Stack

```
chatbot/
├── server/                    # Node.js Express Backend
│   ├── services/
│   │   ├── embeddingService.js # Vector embeddings (all-MiniLM-L6-v2 / Gemini) & Cosine Similarity
│   │   └── ragService.js       # Gemini 1.5 Flash LLM context-grounded prompt generator
│   ├── routes/
│   │   ├── faqRoutes.js        # Admin FAQ CRUD, CSV Upload, Re-embed routes
│   │   └── queryRoutes.js      # Public RAG Search, Feedback & Analytics routes
│   ├── db.js                   # SQLite database initialization & seeding
│   ├── seedData.js             # 22 pre-seeded sample college FAQs
│   ├── server.js               # Main Express app entry point
│   └── package.json
│
└── client/                    # Vite + React Frontend
    ├── src/
    │   ├── components/
    │   │   ├── LoginScreen.jsx     # Google institutional login with role routing
    │   │   ├── ChatInterface.jsx   # Interactive chat interface & source accordions
    │   │   ├── AdminDashboard.jsx  # FAQ management table, CSV import & slider
    │   │   └── AnalyticsView.jsx   # Usage stats & unanswered logs
    │   ├── App.jsx                 # Tabbed main layout
    │   └── index.css               # Tailwind CSS v4 & custom glassmorphism styles
    └── package.json
```

### Stack Overview
- **Backend**: Node.js, Express.js, SQLite (`sqlite3`)
- **Embeddings**: `@xenova/transformers` (`Xenova/all-MiniLM-L6-v2`) for local zero-config offline execution + optional Google Gemini (`text-embedding-004`)
- **LLM Engine**: Google Gemini (`@google/generative-ai` `gemini-1.5-flash`)
- **Frontend**: React (Vite), Tailwind CSS v4, Lucide React Icons, Axios

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/query` | Submit user question for semantic vector search + RAG answer generation |
| `GET` | `/api/faqs` | List all FAQs with optional category filter (`?category=Hostel`) or search query |
| `POST` | `/api/faqs` | Create new FAQ entry and generate its vector embedding |
| `PUT` | `/api/faqs/:id` | Update an existing FAQ and recalculate embedding |
| `DELETE` | `/api/faqs/:id` | Delete an FAQ entry from database |
| `POST` | `/api/faqs/bulk-upload` | Bulk import FAQs via CSV upload |
| `POST` | `/api/faqs/reembed-all` | Recalculate vector embeddings for all database FAQs |
| `POST` | `/api/feedback` | Record user feedback (`positive` / `negative`) for a query log |
| `GET` | `/api/analytics` | Fetch analytics summary (query counts, top questions, low confidence log) |

---

## 🚀 How to Run the Project

### Prerequisites
- Node.js (v18 or higher recommended)
- npm

### 1. Backend Setup
```bash
cd server
npm install
npm start
```
> The backend server will launch at **`http://localhost:5000`**. On first boot, it automatically initializes SQLite and seeds 22 initial college FAQs with vector embeddings.

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
> Open your browser and navigate to **`http://localhost:5173`**.

---

## 🔑 Environment Variables Configuration

Create a `.env` file in the `server/` directory:

```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
SIMILARITY_THRESHOLD=0.35
USE_LOCAL_EMBEDDINGS=true
```

*(Note: If `GEMINI_API_KEY` is not provided, the application gracefully operates using local HuggingFace feature extraction embeddings and a structured offline synthesis engine).*
