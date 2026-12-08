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
# Navigate to backend directory
cd backend

# Copy environment template and add your API key
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

**Backend running at:** `http://localhost:8000`

**API Documentation:** `http://localhost:8000/docs` (Swagger UI)

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend running at:** `http://localhost:5173`

### Complete Flow

1. Open `http://localhost:5173` in your browser
2. Go to Admin Dashboard → Upload Documents
3. Upload a PDF file (max 5MB)
4. Wait for indexing to complete (shows chunk count)
5. Go to Chat tab
6. Start asking questions about the document
7. Answers show sources with page numbers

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

### Session Management

**Create New Session**
```bash
POST /sessions
Body: { "active_documents": [] }
Response: { "session_id": "...", "created_at": "..." }
```

**Get Session & History**
```bash
GET /sessions/{session_id}
Response: { "session_id": "...", "messages": [...], "created_at": "..." }
```

### Document Management

**Upload Document**
```bash
POST /dokumen
Content-Type: multipart/form-data
Body: file=<PDF>
Response: { "status": "sukses", "file": "name.pdf", "total_chunk_diindeks": 42 }
```

**List All Documents**
```bash
GET /documents
Response: { "documents": [{ "id": 1, "filename": "...", "chunk_count": 42, "indexed_at": "..." }] }
```

**Delete Document**
```bash
DELETE /documents/{filename}
Response: { "status": "sukses", "document": "...", "deleted": true }
```

### Chat & Q&A

**Multi-turn Chat (Recommended)**
```bash
POST /chat
Body: { 
  "session_id": "session-abc123", 
  "pertanyaan": "What is in this document?",
  "top_k": 4,
  "document_names": []
}
Response: { 
  "jawaban": "...", 
  "sumber": [{ "file": "doc.pdf", "halaman": 2 }],
  "latensi_detik": 2.34,
  "token_terpakai": 1200
}
```

**Single Question (Legacy)**
```bash
POST /tanya
Body: { "pertanyaan": "...", "top_k": 4 }
Response: { "jawaban": "...", "sumber": [...], "latensi_detik": ..., "token_terpakai": ... }
```

### Statistics

**Usage Metrics**
```bash
GET /statistik
Response: { 
  "total_pertanyaan": 15, 
  "rata_rata_latensi_detik": 2.1, 
  "total_token_terpakai": 18000 
}
```

## 🧪 Testing

### Manual Testing Checklist

1. **Upload Flow**
   - [ ] Upload single PDF via Admin Dashboard
   - [ ] Verify chunk count appears
   - [ ] Check document appears in Document List
   - [ ] Delete document and verify removal

2. **Chat Flow**
   - [ ] Upload test PDF
   - [ ] Ask question related to document
   - [ ] Verify answer includes document and page citation
   - [ ] Ask follow-up question (verify context)
   - [ ] Refresh page and verify chat history restored
   - [ ] Clear chat and start new session

3. **Multi-turn Conversation**
   - [ ] Upload 2 different PDFs
   - [ ] Ask questions about first document
   - [ ] Ask questions about second document
   - [ ] Verify correct citations for each
   - [ ] Check metrics update in Admin Dashboard

4. **Error Handling**
   - [ ] Try uploading non-PDF file (should error)
   - [ ] Try uploading file >5MB (should error)
   - [ ] Try asking empty question (should disable button)
   - [ ] Check error messages display correctly

### Automated Testing
```bash
cd backend
python evaluasi.py  # Runs 20 benchmark questions (5-10 min)
```

Expected results:
- **Search Accuracy**: 75-85% (finding correct pages)
- **Rejection Rate**: 85-95% (avoiding hallucination on out-of-domain questions)
- **Avg Latency**: 1.5-3s per query
- **Tokens/Query**: 400-1500 tokens

## 🔧 Troubleshooting

### "Connection refused" on frontend
- **Problem**: Backend not running
- **Solution**: Start backend with `python -m uvicorn app:app --reload`

### "CORS error" in browser console
- **Problem**: Frontend URL not in CORS whitelist
- **Solution**: Check `backend/app.py` CORSMiddleware, add localhost:5173 if missing

### "API key invalid" error
- **Problem**: Gemini API key missing or incorrect
- **Solution**: 
  1. Get key from https://aistudio.google.com
  2. Add to `backend/.env`: `LLM_API_KEY=your-key`
  3. Restart backend

### "No documents indexed" message
- **Problem**: PDFs uploaded but not searchable
- **Solution**:
  1. Verify PDF is text-based (not scan/image)
  2. Check `backend/storage/chroma_db/` exists
  3. Restart backend if Chrome DB corrupted

### "npm ERR! code ERESOLVE"
- **Problem**: Node.js dependency conflict
- **Solution**: 
  ```bash
  rm -rf node_modules package-lock.json
  npm install --legacy-peer-deps
  ```

### Slow response times
- **Problem**: Large documents or slow network
- **Solution**:
  1. Use smaller PDFs for testing (<10 pages)
  2. Reduce `top_k` parameter in /chat endpoint
  3. Check internet connection to Gemini API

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
