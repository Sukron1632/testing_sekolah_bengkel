# ATURAN DASAR TESTING & SINKRONISASI HASIL TESTING (SEKOLAH BENGKEL)
## MASTER QA TESTING STANDARD v3.1

Aturan ini mengikat seluruh pengujian otomatis (Playwright MCP, Jest/Node runner, Dual Gemini AI subagents, dan manual testing) pada repositori **Sekolah Bengkel Testing**.

---

### 1. WAJIB SINKRONISASI LANGSUNG KE GOOGLE SPREADSHEET ONLINE (REAL-TIME APPS SCRIPT SYNC)
- **Kewajiban Mutlak:** Setiap kali sebuah test case selesai dieksekusi (baik berstatus `[ Sesuai ]`, `[ Tidak Sesuai ]`, maupun `Blocked`), hasilnya **WAJIB LANGSUNG DI-UPDATE SECARA REAL-TIME KE GOOGLE SPREADSHEET ONLINE** melalui Webhook Google Apps Script.
- **Dilarang Local-Only:** Hasil pengujian dilarang keras hanya disimpan di komputer lokal (`reports/test_results.csv`) tanpa ter-update di Google Spreadsheet online.
- **Endpoint Webhook:** Menggunakan endpoint yang tercatat pada `.env`:
  `APPS_SCRIPT_WEBHOOK_URL="https://script.google.com/macros/s/AKfycbwCzjRz5ajgWwD-8IWS-CXhpbdX_M3-WZxg_qcP5PHWr4rd9P0jh-hBwphihp0utSRKwg/exec"`
- **Router Domain Otomatis:**
  - Pengujian Admin LMS (`mode: 'admin'`) ➡️ Tab `Test Case (Admin)`
  - Pengujian Portal Siswa & Publik (`mode: 'user'`) ➡️ Tab `Test Case (User)`
- **In-Place Update:** Engine Apps Script secara dinamis memperbarui baris Test Case ID yang sesuai pada lembar kerja target (memperbarui kolom `Actual Result`, `Catatan Pengujian`, `Tanggal Pengujian`, dan `Evidence`) tanpa merusak rumus atau validasi sheet.
- **Implementasi Script:** Seluruh script pengujian di folder `tests/` wajib memanggil `reportTestResult()` dari `src/sheets/sheetsSync.js` di dalam blok `finally` pengujian.

---

### 2. KEBIJAKAN EVIDENCE v3.1 (EVIDENCE ON ERROR ONLY)
- **Status `[ Sesuai ]` (PASS):**
  - Kolom **Evidence MUTLAK KOSONG** (string kosong `""`).
  - Dilarang mengisi URL screenshot, timestamp, durasi eksekusi, atau teks apapun pada kolom Evidence jika pengujian berhasil.
- **Status `[ Tidak Sesuai ]` (FAIL) atau `Blocked`:**
  - Kolom **Evidence WAJIB DIISI** dengan bukti pendukung (link/path screenshot error, stack trace, respons API gagal, atau log kegagalan).
  - Screenshot disimpan di folder `reports/[domain]/screenshots/BUG-XXX/`.

---

### 3. KEBIJAKAN PERLINDUNGAN LEMBAR KERJA ERROR REPORT (READ-ONLY)
- Lembar kerja `Error Report (Admin)` dan `Error Report (User)` bersifat **READ-ONLY**.
- Script automasi DILARANG melakukan penulisan liar atau menimpa isi sheet Error Report. Investigasi bug dan pelaporan di Error Report dikurasi secara ketat oleh QA bersama tim developer.

---

### 4. PRINSIP NON-DESTRUCTIVE TESTING & ANTI-LOOPING
- **Non-Destructive:** Dilarang membuat data dummy permanen atau menghapus data riil pada production / staging aktif tanpa instruksi tegas. Gunakan operasi penelusuran, inspeksi form, validasi modal tanpa submit permanen, atau cleanup instan.
- **Anti-Looping Timeout Guards:**
  - Selector/Locator timeout: Maksimal 8-10 detik (`{ timeout: 8000 }` hingga `{ timeout: 10000 }`).
  - Navigasi halaman: Maksimal 15 detik (`{ timeout: 15000, waitUntil: 'domcontentloaded' }`).
  - Batas waktu test keseluruhan: 45 detik (`test.setTimeout(45000)`).
  - Dual Gemini AI audit call: Maksimal 5 detik dengan fallback terstruktur jika API lambat.
