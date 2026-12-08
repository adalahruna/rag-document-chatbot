from pathlib import Path
from fastapi import FastAPI, HTTPException, UploadFile, File
from pydantic import BaseModel, Field
import rag
from db_sql import init_db, ambil_statistik

app = FastAPI(
    title="RAG Document Q&A API",
    description="REST API tanya-jawab dokumen PDF berbasis RAG dengan sitasi halaman."
)

Path("data").mkdir(exist_ok=True)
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

    tujuan = Path("data") / nama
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