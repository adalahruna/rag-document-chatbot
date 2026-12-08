from pathlib import Path
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import uuid
import rag
from db_sql import (
    init_db, ambil_statistik, buat_session, ambil_session, simpan_pesan, 
    ambil_riwayat_chat, perbarui_dokumen_aktif, simpan_dokumen, ambil_semua_dokumen, hapus_dokumen
)

app = FastAPI(
    title="RAG Document Q&A API",
    description="REST API tanya-jawab dokumen PDF berbasis RAG dengan sitasi halaman."
)

# Enable CORS for frontend development and deployment
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Path("storage/data").mkdir(exist_ok=True, parents=True)
init_db()

class TanyaRequest(BaseModel):
    pertanyaan: str = Field(min_length=3, max_length=500, example="Bagaimana prosedur pengajuan cuti?")
    top_k: int = Field(default=4, ge=1, le=10)

class ChatRequest(BaseModel):
    session_id: str = Field(description="Chat session ID")
    pertanyaan: str = Field(min_length=3, max_length=500)
    top_k: int = Field(default=4, ge=1, le=10)
    document_names: list = Field(default=[], description="Optional list of document names to filter")

class SessionRequest(BaseModel):
    active_documents: list = Field(default=[], description="List of document names for this session")

@app.post("/dokumen", status_code=201)
def unggah_dokumen(file: UploadFile = File(...)):
    nama = Path(file.filename or "").name
    if not nama.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Hanya file berformat .pdf yang diperbolehkan.")

    isi = file.file.read(5_000_001)
    if len(isi) > 5_000_000:
        raise HTTPException(status_code=413, detail="Ukuran file maksimal 5 MB.")

    tujuan = Path("storage/data") / nama
    tujuan.write_bytes(isi)

    total_chunk = rag.indeks(tujuan)
    if total_chunk == 0:
        raise HTTPException(status_code=422, detail="Teks tidak dapat diekstrak. Pastikan PDF bukan hasil scan gambar tanpa OCR.")

    # Record document in database
    simpan_dokumen(nama, total_chunk)

    return {"status": "sukses", "file": nama, "total_chunk_diindeks": total_chunk}

@app.post("/tanya")
def tanya_dokumen(req: TanyaRequest):
    return rag.jawab(req.pertanyaan, k=req.top_k)

@app.get("/statistik")
def statistik_penggunaan():
    return ambil_statistik()

# ============ SESSION MANAGEMENT ENDPOINTS ============

@app.post("/sessions", status_code=201)
def buat_session_baru(req: SessionRequest = None):
    """Create a new chat session"""
    session_id = f"session-{uuid.uuid4().hex[:12]}"
    result = buat_session(session_id)
    
    if req and req.active_documents:
        perbarui_dokumen_aktif(session_id, req.active_documents)
    
    return result

@app.get("/sessions/{session_id}")
def ambil_session_detail(session_id: str):
    """Retrieve session details and conversation history"""
    session = ambil_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session tidak ditemukan")
    
    messages = ambil_riwayat_chat(session_id)
    return {
        **session,
        "messages": messages
    }

@app.post("/chat")
def chat_dengan_dokumen(req: ChatRequest):
    """Multi-turn chat endpoint with session support"""
    # Verify session exists
    session = ambil_session(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session tidak ditemukan")
    
    # Save user message
    simpan_pesan(req.session_id, "user", req.pertanyaan)
    
    # Get answer from RAG
    result = rag.jawab(req.pertanyaan, k=req.top_k)
    
    # Save assistant response with metrics
    simpan_pesan(
        req.session_id, 
        "assistant", 
        result.get("jawaban", ""),
        sources=result.get("sumber", []),
        latensi=result.get("latensi_detik"),
        token=result.get("token_terpakai")
    )
    
    return result

# ============ DOCUMENT MANAGEMENT ENDPOINTS ============

@app.get("/documents")
def ambil_daftar_dokumen():
    """List all indexed documents"""
    documents = ambil_semua_dokumen()
    return {"documents": documents}

@app.delete("/documents/{document_name}", status_code=200)
def hapus_dokumen_endpoint(document_name: str):
    """Delete a document and its vectors from ChromaDB"""
    try:
        # Remove from ChromaDB
        rag.hapus_dokumen_dari_index(document_name)
        
        # Remove from database
        hapus_dokumen(document_name)
        
        return {"status": "sukses", "document": document_name, "deleted": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal menghapus dokumen: {str(e)}")
