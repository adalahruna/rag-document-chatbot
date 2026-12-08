import sqlite3
import json
from datetime import datetime
from pathlib import Path

Path("storage").mkdir(exist_ok=True)
DB_PATH = "storage/monitoring.db"

def init_db():
    """Initialize all database tables for logging, sessions, and messages"""
    with sqlite3.connect(DB_PATH) as conn:
        # Existing logging table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS log_tanya (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pertanyaan TEXT NOT NULL,
                jawaban TEXT NOT NULL,
                latensi_detik REAL NOT NULL,
                total_token INTEGER NOT NULL,
                waktu TEXT NOT NULL
            )
        """)
        
        # New table for chat sessions
        conn.execute("""
            CREATE TABLE IF NOT EXISTS chat_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT UNIQUE NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                active_documents TEXT DEFAULT '[]'
            )
        """)
        
        # New table for chat messages
        conn.execute("""
            CREATE TABLE IF NOT EXISTS chat_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                sources TEXT DEFAULT '[]',
                latensi_detik REAL,
                total_token INTEGER,
                created_at TEXT NOT NULL,
                FOREIGN KEY (session_id) REFERENCES chat_sessions(session_id)
            )
        """)
        
        # New table for document tracking
        conn.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT UNIQUE NOT NULL,
                indexed_at TEXT NOT NULL,
                chunk_count INTEGER NOT NULL,
                file_hash TEXT
            )
        """)
        
        conn.commit()

def simpan_log(pertanyaan: str, jawaban: str, latensi: float, token: int):
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            "INSERT INTO log_tanya (pertanyaan, jawaban, latensi_detik, total_token, waktu) VALUES (?, ?, ?, ?, ?)",
            (pertanyaan, jawaban, round(latensi, 3), token, datetime.now().isoformat())
        )

def ambil_statistik():
    with sqlite3.connect(DB_PATH) as conn:
        cur = conn.execute("SELECT COUNT(*), AVG(latensi_detik), SUM(total_token) FROM log_tanya")
        total_tanya, avg_latensi, total_token = cur.fetchone()
        return {
            "total_pertanyaan": total_tanya or 0,
            "rata_rata_latensi_detik": round(avg_latensi or 0, 3),
            "total_token_terpakai": total_token or 0
        }


# ============ SESSION MANAGEMENT FUNCTIONS ============

def buat_session(session_id: str) -> dict:
    """Create a new chat session"""
    now = datetime.now().isoformat()
    try:
        with sqlite3.connect(DB_PATH) as conn:
            conn.execute(
                "INSERT INTO chat_sessions (session_id, created_at, updated_at, active_documents) VALUES (?, ?, ?, ?)",
                (session_id, now, now, json.dumps([]))
            )
            conn.commit()
        return {"session_id": session_id, "created_at": now}
    except sqlite3.IntegrityError:
        # Session already exists
        return ambil_session(session_id)

def ambil_session(session_id: str) -> dict:
    """Retrieve session details"""
    with sqlite3.connect(DB_PATH) as conn:
        cur = conn.execute(
            "SELECT session_id, created_at, updated_at, active_documents FROM chat_sessions WHERE session_id = ?",
            (session_id,)
        )
        row = cur.fetchone()
        if row:
            return {
                "session_id": row[0],
                "created_at": row[1],
                "updated_at": row[2],
                "active_documents": json.loads(row[3])
            }
        return None

def simpan_pesan(session_id: str, role: str, content: str, sources: list = None, 
                 latensi: float = None, token: int = None) -> dict:
    """Save a message to chat history"""
    now = datetime.now().isoformat()
    sources_json = json.dumps(sources or [])
    
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """INSERT INTO chat_messages 
               (session_id, role, content, sources, latensi_detik, total_token, created_at) 
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (session_id, role, content, sources_json, latensi, token, now)
        )
        # Update session's updated_at timestamp
        conn.execute(
            "UPDATE chat_sessions SET updated_at = ? WHERE session_id = ?",
            (now, session_id)
        )
        conn.commit()
    
    return {
        "session_id": session_id,
        "role": role,
        "created_at": now
    }

def ambil_riwayat_chat(session_id: str, limit: int = 50) -> list:
    """Retrieve conversation history for a session"""
    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row
        cur = conn.execute(
            """SELECT role, content, sources, latensi_detik, total_token, created_at 
               FROM chat_messages 
               WHERE session_id = ? 
               ORDER BY created_at ASC 
               LIMIT ?""",
            (session_id, limit)
        )
        messages = []
        for row in cur.fetchall():
            messages.append({
                "role": row["role"],
                "content": row["content"],
                "sources": json.loads(row["sources"]),
                "latensi_detik": row["latensi_detik"],
                "total_token": row["total_token"],
                "created_at": row["created_at"]
            })
    return messages

def perbarui_dokumen_aktif(session_id: str, document_names: list):
    """Update active documents for a session"""
    now = datetime.now().isoformat()
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            "UPDATE chat_sessions SET active_documents = ?, updated_at = ? WHERE session_id = ?",
            (json.dumps(document_names), now, session_id)
        )
        conn.commit()

# ============ DOCUMENT MANAGEMENT FUNCTIONS ============

def simpan_dokumen(filename: str, chunk_count: int, file_hash: str = None):
    """Record a newly indexed document"""
    now = datetime.now().isoformat()
    try:
        with sqlite3.connect(DB_PATH) as conn:
            conn.execute(
                "INSERT INTO documents (filename, indexed_at, chunk_count, file_hash) VALUES (?, ?, ?, ?)",
                (filename, now, chunk_count, file_hash)
            )
            conn.commit()
        return {"filename": filename, "indexed_at": now, "chunk_count": chunk_count}
    except sqlite3.IntegrityError:
        # Document already exists, update it
        with sqlite3.connect(DB_PATH) as conn:
            conn.execute(
                "UPDATE documents SET indexed_at = ?, chunk_count = ?, file_hash = ? WHERE filename = ?",
                (now, chunk_count, file_hash, filename)
            )
            conn.commit()
        return {"filename": filename, "indexed_at": now, "chunk_count": chunk_count, "updated": True}

def ambil_semua_dokumen() -> list:
    """Retrieve all indexed documents"""
    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row
        cur = conn.execute(
            "SELECT id, filename, indexed_at, chunk_count FROM documents ORDER BY indexed_at DESC"
        )
        documents = []
        for row in cur.fetchall():
            documents.append({
                "id": row["id"],
                "filename": row["filename"],
                "indexed_at": row["indexed_at"],
                "chunk_count": row["chunk_count"]
            })
    return documents

def hapus_dokumen(filename: str):
    """Delete a document record"""
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute("DELETE FROM documents WHERE filename = ?", (filename,))
        conn.commit()
    return {"filename": filename, "deleted": True}
