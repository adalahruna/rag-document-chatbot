import csv
import time
import requests

API_URL = "http://127.0.0.1:8000/tanya"

# 20 Pertanyaan Uji (15 Dalam Dokumen SOP HR + 5 Luar Dokumen)
dataset_uji = [
    # --- 15 PERTANYAAN DALAM DOKUMEN ---
    {"tanya": "Hari apa saja karyawan wajib bekerja dari kantor (WFO)?", "halaman_target": 1, "dalam_dokumen": True},
    {"tanya": "Jam berapa batas maksimal toleransi keterlambatan masuk kerja?", "halaman_target": 1, "dalam_dokumen": True},
    {"tanya": "Berapa denda pemotongan tunjangan kehadiran jika terlambat 3 kali dalam sebulan?", "halaman_target": 1, "dalam_dokumen": True},
    {"tanya": "Minimal berapa hari sebelum tanggal cuti pengajuan cuti tahunan harus dilakukan?", "halaman_target": 2, "dalam_dokumen": True},
    {"tanya": "Berapa hari kuota cuti tahunan dan maksimal sisa cuti yang bisa dibawa ke tahun berikutnya?", "halaman_target": 2, "dalam_dokumen": True},
    {"tanya": "Berapa hari cuti melahirkan untuk karyawati dan cuti istri melahirkan untuk karyawan pria?", "halaman_target": 2, "dalam_dokumen": True},
    {"tanya": "Berapa plafon klaim rawat jalan dan kacamata untuk jabatan Senior Engineer?", "halaman_target": 2, "dalam_dokumen": True},
    {"tanya": "Tanggal berapa dana reimburse kesehatan ditransfer oleh tim Finance?", "halaman_target": 2, "dalam_dokumen": True},
    {"tanya": "Berapa tarif penggantian biaya transportasi jika dinas luar kota memakai kendaraan pribadi?", "halaman_target": 3, "dalam_dokumen": True},
    {"tanya": "Berapa uang saku perjalanan dinas per hari untuk wilayah luar Pulau Jawa dan Bali?", "halaman_target": 3, "dalam_dokumen": True},
    {"tanya": "Maksimal berapa hari setelah perjalanan dinas laporan pertanggungjawaban harus diserahkan?", "halaman_target": 3, "dalam_dokumen": True},
    {"tanya": "Maksimal berapa jam karyawan harus melapor ke IT Security jika laptop kerja hilang?", "halaman_target": 3, "dalam_dokumen": True},
    {"tanya": "Berapa anggaran pelatihan dan sertifikasi per karyawan setiap tahun?", "halaman_target": 3, "dalam_dokumen": True},
    {"tanya": "Berapa bulan masa ikatan dinas jika karyawan mengikuti pelatihan di atas Rp2.000.000?", "halaman_target": 3, "dalam_dokumen": True},
    {"tanya": "Apa sanksi bagi karyawan yang mengunggah kode sumber perusahaan ke AI publik tanpa izin?", "halaman_target": 3, "dalam_dokumen": True},

    # --- 5 PERTANYAAN LUAR DOKUMEN (UJI ANTI-HALUSINASI / PENOLAKAN) ---
    {"tanya": "Berapa besaran Tunjangan Hari Raya (THR) yang diberikan perusahaan?", "halaman_target": None, "dalam_dokumen": False},
    {"tanya": "Siapa nama Direktur Utama PT Nusantara Digital Kreatif?", "halaman_target": None, "dalam_dokumen": False},
    {"tanya": "Apakah perusahaan menyediakan fasilitas antar-jemput atau jemputan karyawan?", "halaman_target": None, "dalam_dokumen": False},
    {"tanya": "Berapa biaya parkir bulanan di gedung kantor?", "halaman_target": None, "dalam_dokumen": False},
    {"tanya": "Bagaimana prosedur pengajuan pinjaman atau kasbon karyawan?", "halaman_target": None, "dalam_dokumen": False},
]

def jalankan_evaluasi():
    hasil_detail = []
    
    total_dalam_dokumen = 0
    pencarian_tepat = 0
    
    total_luar_dokumen = 0
    penolakan_tepat = 0
    
    total_latensi = 0.0
    total_token = 0

    print("Memulai evaluasi 20 pertanyaan RAG...\n")
    print(f"{'No':<3} | {'Tipe':<8} | {'Target':<6} | {'Ditemukan':<14} | {'Hit/Tolak':<9} | {'Latensi':<7} | {'Token'}")
    print("-" * 75)

    for i, item in enumerate(dataset_uji, 1):
        try:
            resp = requests.post(API_URL, json={"pertanyaan": item["tanya"], "top_k": 4}, timeout=30)
            resp.raise_for_status()
            data = resp.json()
        except Exception as e:
            print(f"Gagal memanggil API pada nomor {i}: {e}")
            return

        jawaban = data.get("jawaban", "")
        sumber = data.get("sumber", [])
        latensi = data.get("latensi_detik", 0.0)
        token = data.get("token_terpakai", 0)

        hal_ditemukan = sorted(list({s["halaman"] for s in sumber if "halaman" in s}))
        
        total_latensi += latensi
        total_token += token

        if item["dalam_dokumen"]:
            total_dalam_dokumen += 1
            is_hit = item["halaman_target"] in hal_ditemukan
            if is_hit:
                pencarian_tepat += 1
            status_uji = "HIT" if is_hit else "MISS"
            tipe = "IN-DOC"
        else:
            total_luar_dokumen += 1
            # Cek apakah model menolak menjawab sesuai aturan sistem
            is_refused = "tidak ditemukan" in jawaban.lower()
            if is_refused:
                penolakan_tepat += 1
            status_uji = "TOLAK" if is_refused else "BOCOR"
            tipe = "OUT-DOC"

        print(f"{i:<3} | {tipe:<8} | {str(item['halaman_target']):<6} | {str(hal_ditemukan):<14} | {status_uji:<9} | {latensi:<7.2f} | {token}")

        hasil_detail.append({
            "no": i,
            "tipe": tipe,
            "pertanyaan": item["tanya"],
            "halaman_target": item["halaman_target"],
            "halaman_ditemukan": str(hal_ditemukan),
            "status_otomatis": status_uji,
            "latensi_detik": latensi,
            "token_terpakai": token,
            "jawaban_sistem": jawaban,
            "penilaian_manual_jawaban": ""  # Isi manual: Benar / Sebagian / Salah
        })

        # Jeda singkat 1 detik agar aman dari rate limit Gemini Free Tier (RPM)
        time.sleep(1)

    # Hitung ringkasan metrik
    akurasi_pencarian = (pencarian_tepat / total_dalam_dokumen) * 100 if total_dalam_dokumen else 0
    tingkat_penolakan = (penolakan_tepat / total_luar_dokumen) * 100 if total_luar_dokumen else 0
    rata_latensi = total_latensi / len(dataset_uji)

    # Simpan detail ke CSV untuk penilaian manual & lampiran portofolio
    nama_csv = "hasil_evaluasi.csv"
    with open(nama_csv, mode="w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=hasil_detail[0].keys())
        writer.writeheader()
        writer.writerows(hasil_detail)

    print("\n" + "=" * 75)
    print("RINGKASAN HASIL EVALUASI (SIAP COPY KE README.MD)")
    print("=" * 75)
    print(f"| Metrik Evaluasi | Hasil Pengukuran |")
    print(f"| :--- | :--- |")
    print(f"| Ketepatan Pencarian (Recall@4) | {akurasi_pencarian:.1f}% ({pencarian_tepat}/{total_dalam_dokumen} pertanyaan tepat halaman) |")
    print(f"| Tingkat Penolakan (Out-of-Domain) | {tingkat_penolakan:.1f}% ({penolakan_tepat}/{total_luar_dokumen} pertanyaan ditolak) |")
    print(f"| Rata-rata Latensi | {rata_latensi:.2f} detik / pertanyaan |")
    print(f"| Total Token Terpakai (20 Tanya) | {total_token:,} token |")
    print("=" * 75)
    print(f"\nDetail lengkap disimpan ke '{nama_csv}'.")
    print("Buka file CSV tersebut untuk mengisi kolom 'penilaian_manual_jawaban' (Benar / Sebagian / Salah).")

if __name__ == "__main__":
    jalankan_evaluasi()
