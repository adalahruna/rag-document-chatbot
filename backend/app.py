from pathlib import Path
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import rag
from db_sql import init_db, ambil_statistik

app = FastAPI(
    title="RAG Document Q&A API",
    description="REST API tanya-jawab dokumen PDF berbasis RAG dengan sitasi halaman."
)

# Enable CORS for frontend development and deployment
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Path("storage/data").mkdir(exist_ok=True, parents=True)
init_db()

class TanyaRequest(BaseModel):
    pertanyaan: str = Field(min_length=3, max_length=500, example="Bagaimana prosedur pengajuan cuti?")
    top_k: int = Field(default=4, ge=1, le=10)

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

    return {"status": "sukses", "file": nama, "total_chunk_diindeks": total_chunk}

@app.post("/tanya")
def tanya_dokumen(req: TanyaRequest):
    return rag.jawab(req.pertanyaan, k=req.top_k)

@app.get("/statistik")
def statistik_penggunaan():
    return ambil_statistik()
