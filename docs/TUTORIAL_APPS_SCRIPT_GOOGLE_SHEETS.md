# 📘 Panduan Lengkap: Integrasi Google Apps Script Webhook (Dual-Sheet v3.1)
### Selaras dengan: MASTER QA TESTING STANDARD v3.1 & `Sekolah Bengkel Preview.xlsx`

Panduan ini menjelaskan cara menghubungkan automation testing Playwright ke Google Spreadsheet Anda secara langsung dengan arsitektur **Dual-Platform & Dual-Sheet**, memisahkan pelaporan antara **Admin LMS** (`https://lms.boostlab.id/`) dan **Portal Siswa / Publik** (`https://sekolahbengkel.boostlab.id/`), serta menerapkan kebijakan **Evidence on Error Only**.

---

## 🎯 Pembagian 4 Lembar Kerja (Sheets) & Hak Akses

| Nama Sheet | Domain / Target Website | Akses Automation | Aturan Khusus Master Standard v3.1 |
| :--- | :--- | :--- | :--- |
| **`Test Case Admin`** | `https://lms.boostlab.id/` (Admin LMS) | **BACA & TULIS** | • Data dimulai baris ke-4 (Header baris ke-3).<br>• Kolom `Evidence` (Kolom M) **MUTLAK KOSONG** jika status `[ Sesuai ]` (PASS).<br>• Hanya diisi bukti error jika status `[ Tidak Sesuai ]` atau `Blocked`.<br>• In-place update jika Test Case ID sudah ada. |
| **`Error Report Admin`** | `https://lms.boostlab.id/` (Admin LMS) | **READ-ONLY (Hanya Baca)** | • Memproteksi integritas audit bug tracking Admin backoffice.<br>• Automation dilarang menimpa/mengubah baris ini. |
| **`Test Case User`** | `https://sekolahbengkel.boostlab.id/` (Portal Siswa / Publik) | **BACA & TULIS** | • Data dimulai baris ke-4 (Header baris ke-3).<br>• Menguji landing page, katalog kursus, registrasi mandiri, dan login siswa.<br>• Kebijakan Evidence sama: **MUTLAK KOSONG** jika PASS. |
| **`Error Report User`** | `https://sekolahbengkel.boostlab.id/` (Portal Siswa / Publik) | **READ-ONLY (Hanya Baca)** | • Memproteksi integritas audit bug tracking Portal Siswa publik.<br>• Automation dilarang menimpa/mengubah baris ini. |

---

## 🚀 Cara Memperbarui Apps Script ke Versi Dual-Sheet (Hanya 1 Menit)

Karena di Google Spreadsheet Anda sheet `Test Case` dan `Error Report` telah dibagi menjadi 2 (`Admin` dan `User`), Anda cukup menempelkan kode script terbaru:

### Langkah 1: Buka Editor Apps Script
1. Buka Google Spreadsheet Anda di browser (Spreadsheet ID: `1qOsH67hbToEoV_w_D1TfV1-F2XwpW8XogZK1JpeCPSo`).
2. Di menu atas, klik: **Ekstensi (Extensions)** ➡️ **Apps Script**.
3. Tab editor kode Google Apps Script akan terbuka.

### Langkah 2: Salin Kode Terbaru
1. Buka file [`src/sheets/google_apps_script.js`](file:///e:/Sekolah%20Bengkel%20Testing/src/sheets/google_apps_script.js).
2. Salin seluruh isi file (`Ctrl + A` lalu `Ctrl + C`).
3. Pada editor Google Apps Script di browser, pilih semua teks yang ada, hapus, lalu tempelkan (`Ctrl + V`).
4. Klik tombol **Simpan** (ikon disket 💾) atau tekan `Ctrl + S`.

### Langkah 3: Deploy Versi Baru (PENTING!)
Agar Webhook langsung mengenali tab `Test Case Admin` dan `Test Case User` tanpa mengubah URL Webhook:
1. Di pojok kanan atas editor Apps Script, klik tombol biru **Terapkan (Deploy)** ➡️ pilih **Kelola penerapan (Manage deployments)**.
2. Di daftar sebelah kiri, klik penerapan aktif Webhook Anda.
3. Di kanan atas modal, klik ikon pensil ✏️ (**Edit**).
4. Pada dropdown **Versi (Version)**, pilih **Versi baru (New version)**.
5. Klik tombol **Terapkan (Deploy)**.
6. Klik **Selesai (Done)**.

*(💡 URL Webhook tetap sama persis, jadi Anda tidak perlu mengubah `.env` lagi!)*

---

## 🧪 Perintah Pengujian & Baseline Terpisah

Setelah script di-deploy, Anda dapat menjalankan perintah terpisah kapan saja dari terminal:

```powershell
# 1. Seeding Baseline Khusus Admin (Masuk ke sheet "Test Case Admin")
npm run baseline:admin

# 2. Seeding Baseline Khusus User & Publik (Masuk ke sheet "Test Case User")
npm run baseline:user

# 3. Seeding Keduanya Sekaligus
npm run baseline:all

# 4. Menjalankan Uji Kesiapan Admin LMS
npm run test:sanity

# 5. Menjalankan Seluruh Uji Admin
npm run test:admin

# 6. Menjalankan Seluruh Uji Siswa & Publik
npm run test:user
```
