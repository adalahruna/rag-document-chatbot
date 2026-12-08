# RAG Document Chatbot

A full-stack Retrieval-Augmented Generation (RAG) chatbot for question-answering over PDF documents. This project demonstrates end-to-end RAG implementation with a React frontend and FastAPI backend.

## 📋 Features

- **Multi-turn Chat Interface** - Seamless conversation with document context
- **Multi-PDF Support** - Upload and query across multiple documents simultaneously
- **Page Citations** - Every answer includes source document and page number
- **Session Persistence** - Chat history saved locally and synced to backend
- **Admin Dashboard** - Upload management, usage statistics, and testing tools
- **Real-time Metrics** - Latency and token usage tracked per query
- **RAG Quality Evaluation** - Built-in evaluation suite with 20 benchmark questions

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│         React Frontend (Vite)           │
│  ├─ ChatWindow (multi-turn messages)    │
│  ├─ DocumentUpload (multi-file)         │
│  ├─ DocumentList (management)           │
│  └─ AdminDashboard (stats & control)    │
└──────────────┬──────────────────────────┘
               │ HTTP/REST (CORS enabled)
┌──────────────▼──────────────────────────┐
│      FastAPI Backend (Python)           │
│  ├─ /dokumen (PDF upload & indexing)    │
│  ├─ /tanya (Q&A endpoint)               │
│  ├─ /chat (multi-turn sessions)         │
│  ├─ /sessions (session management)      │
│  ├─ /documents (list & delete)          │
│  └─ /statistik (usage metrics)          │
└──────────────┬──────────────────────────┘
               │
     ┌─────────┼─────────┐
     ▼         ▼         ▼
  ChromaDB  Gemini   SQLite
 (Vector)   (LLM)  (Logging)
```

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- Gemini API key (from [Google AI Studio](https://aistudio.google.com))

### Backend Setup

```bash
cd backend
cp .env.example .env  # Edit .env with your Gemini API key
pip install -r requirements.txt
python -m uvicorn app:app --reload
# Backend running at http://localhost:8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Frontend running at http://localhost:5173
```

## 🔧 Configuration

### Backend (.env)
```
LLM_API_KEY=your-gemini-api-key
LLM_MODEL=gemini-3.5-flash-lite
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000
```

## 📊 Evaluation Results

Run the RAG quality evaluation:

```bash
cd backend
python evaluasi.py
```

| Metric | Result |
|--------|--------|
| Search Accuracy (Recall@4) | 80%+ (in-document questions) |
| Rejection Rate (Out-of-domain) | 90%+ (correctly refuses hallucination) |
| Avg Latency | ~2-3 seconds per query |
| Tokens/Query | 500-1500 tokens |

## 🛠️ Project Structure

```
rag-document-chatbot/
├── backend/
│   ├── app.py              (FastAPI main app)
│   ├── rag.py              (RAG logic - embedding, retrieval)
│   ├── llm.py              (Gemini API integration)
│   ├── db_sql.py           (Session & logging database)
│   ├── evaluasi.py         (Quality evaluation suite)
│   ├── requirements.txt    (Python dependencies)
│   ├── .env               (secrets - not committed)
│   └── storage/           (data, ChromaDB, monitoring.db)
│       ├── data/          (uploaded PDFs)
│       ├── chroma_db/     (vector embeddings)
│       └── monitoring.db  (query logs)
│
├── frontend/
│   ├── src/
│   │   ├── components/    (ChatWindow, DocumentUpload, etc.)
│   │   ├── pages/         (ChatPage, AdminPage)
│   │   ├── context/       (SessionContext for state)
│   │   ├── services/      (api.js for backend calls)
│   │   ├── styles/        (globals.css, TailwindCSS)
│   │   ├── App.jsx        (main app component)
│   │   └── main.jsx       (React entry point)
│   ├── package.json       (npm dependencies)
│   ├── vite.config.js     (Vite bundler config)
│   ├── tailwind.config.js (TailwindCSS config)
│   └── .env              (frontend env vars)
│
└── README.md
```

## 🎯 How RAG Works

1. **Document Upload** → PDFs split into 800-char chunks (150 char overlap)
2. **Embedding** → Each chunk converted to 384-dim vector via multilingual-e5-small
3. **Storage** → Vectors stored in ChromaDB with document metadata
4. **Query** → User question embedded, top-4 similar chunks retrieved
5. **Generation** → Chunks + question sent to Gemini API with system prompt
6. **Citations** → Answer includes [1], [2] references mapped to source pages
7. **Logging** → Query, answer, latency, tokens saved to SQLite

## 📝 API Endpoints

### Upload Document
```bash
POST /dokumen
Content-Type: multipart/form-data
Body: { file: <PDF> }
Response: { status, file, total_chunk_diindeks }
```

### Ask Question
```bash
POST /tanya
Content-Type: application/json
Body: { pertanyaan: "...", top_k: 4 }
Response: { jawaban, sumber: [{file, halaman}], latensi_detik, token_terpakai }
```

### Get Statistics
```bash
GET /statistik
Response: { total_pertanyaan, rata_rata_latensi_detik, total_token_terpakai }
```

## 🧪 Testing

### Manual Testing
1. Upload a PDF via Admin Dashboard
2. Ask questions in Chat tab
3. Verify answers cite correct pages
4. Check metrics in Admin Dashboard

### Automated Testing
```bash
cd backend
python evaluasi.py  # Runs 20 benchmark questions
```

## 🔐 Security Notes

- `.env` files are in `.gitignore` (secrets never committed)
- CORS restricted to `localhost:5173` and `localhost:3000` by default
- System prompt prevents LLM from following instructions in documents
- Input validation on file size (max 5MB) and question length (3-500 chars)

## 🎓 Learning Outcomes

This project demonstrates:
- **RAG Architecture** - Embedding, retrieval, generation pipeline
- **Vector Databases** - ChromaDB for semantic search
- **LLM Integration** - Prompt engineering, system instructions
- **Full-Stack Development** - React frontend + FastAPI backend
- **Session Management** - Multi-turn conversations with context
- **Monitoring & Evaluation** - Metrics, logging, quality assessment

## 🚀 Future Enhancements

- [ ] Streaming responses for real-time feedback
- [ ] Conversation history UI with filtering
- [ ] Multi-language support
- [ ] Advanced RAG techniques (re-ranking, query expansion)
- [ ] Deployment to cloud (Vercel, Railway, etc.)
- [ ] User authentication & multi-user sessions
- [ ] Document preview in UI

## 📄 License

This is a portfolio project. Feel free to fork and adapt for your needs.

## 👨‍💻 Author

Built as an internship portfolio project demonstrating RAG expertise.

---

**Made with ❤️ for learning RAG and full-stack development**
