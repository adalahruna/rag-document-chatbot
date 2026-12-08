import sqlite3
from datetime import datetime
from pathlib import Path

Path("storage").mkdir(exist_ok=True)
DB_PATH = "storage/monitoring.db"

def init_db():
    with sqlite3.connect(DB_PATH) as conn:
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
