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

---

### 5. ATURAN ROOT PENEMPATAN FILE HASIL & ARTIFAK (ZERO REPO POLLUTION)
Untuk menjamin repositori GitHub tetap bersih dan tidak kembali dipenuhi oleh file artefak/log di lokasi yang salah:
1. **Prinsip Mandatory Folder Berstatus `.gitignore`:**
   - Semua file output pengujian, log run, gambar/banner AI, dan file scratch **HANYA BOLEH DITARUH PADA FOLDER YANG SUDAH TERDAFTAR DI `.gitignore`**.
2. **Matriks Penempatan File:**
   - **Screenshot Bug & Failure:** Wajib di `reports/admin/screenshots/` atau `reports/user/screenshots/` (Masuk `.gitignore`).
   - **Log & Laporan Pengujian (CSV/JSON):** Wajib di `reports/admin/` atau `reports/user/` (Masuk `.gitignore`).
   - **Media, Gambar & Banner Hasil AI:** Wajib di `data/images/` (Masuk `.gitignore`).
   - **Script Eksplorasi / Scratch / Debug Sementara:** Wajib di `scratch/` (Masuk `.gitignore`). Dilarang membuat script sementara di `src/` atau root direktori.
   - **Playwright Trace, Video & HTML Reports:** Wajib di `test-results/` atau `playwright-report/` (Masuk `.gitignore`).
3. **Larangan Keras:**
   - **DILARANG** membuat atau menyimpan file hasil output (`.csv`, `.log`, `.png`, `.jpg`, `.json`) di root repositori.
   - **DILARANG** mengotori folder kode sumber (`src/`) dan folder pengujian (`tests/`) dengan file output/artefak testing.
4. **Verifikasi Kebersihan:**
   - Setelah menjalankan pengujian atau membuat script, AI wajib memastikan bahwa `git status -s` bersih dari untracked files (`??`) yang tidak semestinya.

---

### 6. PANDUAN IMPORT & TESTING KODE ASLI SISTEM (LOCAL CONTEXT & ISOLATION)
Untuk mendukung penelusuran kode asli (white-box inspection) tanpa mengotori repositori pengujian atau merusak data produksi:
1. **Zona Impor Kode Asli (`system-source/` atau `app/`):**
   - Repositori kode asli sistem (LMS / Portal Siswa) di-clone ke dalam folder `system-source/` atau `app/`.
   - Folder ini **MUTLAK TER-IGNORE** di `.gitignore` sehingga tidak akan pernah ikut ter-push ke repositori GitHub testing ini.
2. **Sinkronisasi Berkala (`git pull`):**
   - Jalankan `npm run pull:source` untuk melakukan pull berkala otomatis pada seluruh repositori yang ada di `system-source/`.
3. **Pemanfaatan Konteks Penuh oleh AI:**
   - AI Agent diizinkan membaca file schema database, rute API, validasi form, dan komponen UI di dalam `system-source/` untuk menyusun test case yang 100% presisi dan sesuai dengan logika bisnis aplikasi asli.
4. **Isolasi Data Produksi (Target Switch):**
   - Jika kode asli dijalankan di localhost, ubah `TARGET_ENV=local` di file `.env`.
   - Pengujian lokal berjalan terhadap basis data lokal/mock sehingga integritas data produksi di cloud tetap aman 100%.


