# MASTER QA TESTING STANDARD v3.1
## Excel-Aligned • Discovery-Driven • Evidence on Error Only

**Status:** Pedoman utama pengujian aplikasi

**Berlaku untuk:** Manual Testing, AI Agent, Playwright MCP, Automated Testing, dan Excel QA Management.

**Dokumen acuan:** Sekolah Bengkel Preview.xlsx

---

## A. Prinsip Utama

1. Setiap pengujian wajib berdasarkan kondisi aplikasi aktual dan aturan yang dapat dipertanggungjawabkan.
2. Jika PRD tidak tersedia, AI wajib melakukan penelusuran fitur dan verifikasi aturan bisnis.
3. Jangan menganggap perilaku aplikasi otomatis merupakan perilaku bisnis yang benar.
4. Gunakan penamaan modul dan fitur yang konsisten.
5. Jangan membuat test case duplikat.
6. Gunakan tipe uji yang sesuai dengan fokus skenario.
7. Jangan menyatakan PASS atau FAIL tanpa pengujian dan dasar yang memadai.
8. Simpan evidence **hanya ketika ditemukan error atau ketidaksesuaian**.
9. Jangan mengubah struktur Excel tanpa persetujuan.
10. Pertahankan histori hasil pengujian dan laporan bug.
11. **Wajib Sinkronisasi Online Langsung (Real-Time Apps Script Update):** Setiap hasil pengujian (baik `[ Sesuai ]`, `[ Tidak Sesuai ]`, maupun `Blocked`) **WAJIB LANGSUNG DI-UPDATE secara otomatis ke Google Spreadsheet online** melalui endpoint Webhook Google Apps Script yang telah dibuat (ke tab `Test Case (Admin)` atau `Test Case (User)` sesuai domainnya). Dilarang menunda sinkronisasi atau membiarkan hasil hanya tersimpan di lokal tanpa ter-update di Google Spreadsheet online.

---

## B. Discovery Tanpa PRD

Sebelum menyusun test case, AI harus:

1. Mengidentifikasi tujuan aplikasi, environment, dan role pengguna.
2. Menelusuri menu, submenu, halaman, dan fungsi yang dapat diakses.
3. Mengelompokkan fungsi menjadi modul dan fitur.
4. Mengidentifikasi input, validasi, aksi, status, dan hasil.
5. Memetakan alur bisnis dan ketergantungan antarmodul.
6. Memeriksa perilaku melalui akun dan kondisi yang relevan.
7. Menelusuri dokumentasi, kebijakan, API, atau source code apabila tersedia.
8. Membedakan aturan terverifikasi dengan observasi dan hipotesis.
9. Menentukan risiko pengujian.
10. Membuat skenario berdasarkan temuan yang dapat dipertanggungjawabkan.

Jika aturan bisnis belum dapat dipastikan, jangan mengarang expected result.

Catat ketidakpastian pada dokumentasi discovery atau catatan pengujian. Jangan memaksakan hasil PASS/FAIL.

---

## C. Konsistensi Modul dan Fitur

Gunakan nama resmi yang konsisten pada seluruh test case dan laporan error.

Ketentuan:

- Modul merepresentasikan kelompok fungsi bisnis.
- Fitur merepresentasikan kemampuan atau aktivitas spesifik dalam modul.
- Perubahan label menu tidak otomatis berarti perubahan nama modul.
- Periksa nama yang sudah digunakan sebelum membuat nama baru.
- Jangan membuat dua modul hanya karena sinonim.
- Gunakan nama yang sama pada Test Case dan Error Report.
- Simpan hubungan nama lama apabila terjadi revisi resmi.
- Test Case ID dan Bug ID harus unik serta tidak digunakan ulang.

Contoh:

**Modul:** Manajemen Pengguna  
**Fitur:** Pendaftaran Pengguna  
**Test Case:** TC-ADM-001  

Seluruh skenario terkait menggunakan identitas yang konsisten.

---

## D. Tipe Uji — Standar Dropdown Excel

Kolom `Tipe Uji` menggunakan satu pilihan utama per test case.

### Pilihan yang sudah ada — Dipertahankan

1. `Happy-Path`
2. `Negative`
3. `Edge-Case`
4. `Integration`
5. `Security / Role`
6. `UI-UX`
7. `Smoke`

### Pilihan tambahan — Baru

8. `Exploratory`
9. `Functional`
10. `API`
11. `Data Integrity`
12. `E2E`
13. `Sanity`
14. `Retest`
15. `Regression`
16. `Performance`
17. `Compatibility`
18. `Accessibility`
19. `UAT`
20. `Recovery`

### Aturan pemilihan tipe

AI wajib memilih berdasarkan tujuan utama pengujian:

- **Happy-Path:** Menguji keberhasilan jalur normal dengan input valid.
- **Negative:** Menguji penolakan input atau tindakan yang tidak diperbolehkan.
- **Edge-Case:** Menguji kondisi batas atau kejadian tidak biasa.
- **Exploratory:** Menelusuri perilaku sistem untuk menemukan fitur, masalah, atau aturan yang belum diketahui.
- **Functional:** Memverifikasi fungsi dan aturan bisnis tertentu secara mendalam.
- **Smoke:** Memeriksa kesiapan fungsi utama secara cepat.
- **Sanity:** Memeriksa area tertentu setelah perubahan.
- **Retest:** Memverifikasi ulang bug spesifik setelah perbaikan.
- **Regression:** Memastikan perubahan tidak merusak fungsi yang sebelumnya berjalan.
- **Integration:** Memeriksa hubungan antarmodul atau layanan.
- **API:** Memeriksa endpoint, kontrak request/response, dan perilaku API.
- **E2E:** Memeriksa proses bisnis lengkap dari awal hingga hasil akhir.
- **Security / Role:** Memeriksa autentikasi, otorisasi, hak akses, dan risiko keamanan.
- **Data Integrity:** Memeriksa konsistensi, keutuhan, relasi, dan duplikasi data.
- **UI-UX:** Memeriksa tampilan, interaksi, navigasi, dan feedback.
- **Compatibility:** Memeriksa fungsi pada browser, perangkat, dan resolusi berbeda.
- **Accessibility:** Memeriksa dukungan keyboard, focus, label, serta aksesibilitas.
- **Performance:** Memeriksa waktu respons, kapasitas, dan kestabilan performa.
- **Recovery:** Memeriksa pemulihan sistem setelah gangguan atau kegagalan.
- **UAT:** Memeriksa penerimaan fitur terhadap kebutuhan nyata pengguna.

### Ketentuan khusus

1. Jangan memilih tipe berdasarkan nama halaman saja.
2. Jangan selalu menggunakan Happy-Path untuk semua skenario yang berhasil.
3. Gunakan Negative untuk skenario yang bertujuan memastikan tindakan tidak sah ditolak.
4. Gunakan Smoke hanya untuk pemeriksaan kesiapan fungsi utama.
5. Gunakan Regression ketika fokus utamanya adalah dampak perubahan.
6. Gunakan Retest untuk memverifikasi perbaikan defect tertentu.
7. Gunakan E2E apabila beberapa langkah membentuk satu proses bisnis lengkap.
8. Gunakan Exploratory ketika belum ada skenario pasti dan tujuan utamanya menemukan perilaku aplikasi.
9. Jangan menduplikasi skenario hanya untuk mengganti tipe uji.
10. Tipe uji yang dipilih tidak membatasi pemeriksaan tambahan yang relevan.

Karena hanya tersedia satu kolom, pilihan ini menggunakan klasifikasi operasional gabungan. AI wajib memahami bahwa Happy-Path, Negative, dan Edge-Case merupakan teknik/kondisi skenario, sedangkan Smoke, Regression, dan lainnya dapat merepresentasikan tujuan atau suite pengujian.

Apabila beberapa pilihan sama-sama relevan, gunakan yang paling menggambarkan tujuan utama. Konteks tambahan dijelaskan pada Tujuan Pengujian atau Test Steps.

---

## E. Standar Pengisian Test Case

### Test Case ID

- Unik dan permanen.
- Mengikuti format yang sudah digunakan.
- Tidak membuat ID baru untuk skenario yang sebenarnya sama.

### Modul dan Fitur

- Gunakan penamaan resmi.
- Hindari sinonim yang menciptakan duplikasi.
- Pastikan identitas sama dengan Error Report.

### Tipe Uji

- Pilih salah satu dari 20 opsi standar.
- Gunakan kategori paling relevan.

### Severity

- Ditentukan berdasarkan dampak apabila skenario gagal.
- Jangan otomatis memberi severity tertinggi pada seluruh skenario.

### Tujuan Pengujian

Jelaskan secara spesifik apa yang diverifikasi.

Contoh:

"Memastikan Admin dapat mendaftarkan pengguna baru menggunakan data valid sehingga akun tersimpan dan tampil dalam daftar pengguna."

Hindari menjadikan alat seperti Playwright atau Gemini sebagai tujuan bisnis pengujian.

### Pre-Condition

Cantumkan kondisi awal, role, environment, data, atau status yang diperlukan.

### Test Data

Gunakan data yang relevan, spesifik, dan aman.

### Test Steps

- Berurutan.
- Mudah diulang.
- Tidak ambigu.
- Tidak memasukkan langkah screenshot wajib pada pengujian normal.
- Fokus pada aksi dan verifikasi fungsi.

### Expected Result

Harus spesifik dan terukur.

Hindari kalimat seperti:

- "Berjalan normal."
- "Tampil sempurna."
- "Sukses 100%."

Gunakan hasil yang dapat diperiksa melalui UI, API, database, atau metode relevan lainnya.

### Actual Result

Gunakan dropdown yang tersedia.

- `[ Sesuai ]` apabila semua kriteria yang diuji terpenuhi.
- `[ Tidak Sesuai ]` apabila terbukti terdapat ketidaksesuaian.
- `Blocked` apabila eksekusi benar-benar terhalang.
- `N/A` apabila skenario tidak berlaku.

Jika belum diuji atau oracle belum cukup, jangan mengisi hasil seolah-olah eksekusi sudah selesai. Catat keterbatasannya melalui mekanisme dokumentasi yang tersedia.

---

## F. Aturan Evidence — Hanya Ketika Error / Ketidaksesuaian

> **ATURAN MUTLAK EVIDENCE:**  
> **Kolom Evidence HANYA DIISI jika ada masalah pada testcase, yaitu ketika `Actual Result` BUKAN `[ Sesuai ]` (misalnya `[ Tidak Sesuai ]`, Error, atau Defect).**  
> **Jika `Actual Result` = `[ Sesuai ]`, maka Kolom Evidence WAJIB BERSIH & KOSONG TANPA BUKTI APA PUN.**

### 1. Pengujian berhasil (PASS)

Jika `Actual Result = [ Sesuai ]`:

- Kolom Evidence **MUTLAK DIKOSONGKAN**.
- Tidak perlu screenshot.
- Tidak perlu video.
- Tidak perlu Playwright trace untuk dilampirkan.
- Tidak perlu menyimpan screenshot setiap langkah.
- Dilarang menuliskan klaim keberhasilan, durasi, maupun timestamp di kolom Evidence.

Pengujian tetap wajib benar-benar dieksekusi dan memiliki assertion atau verifikasi yang memadai.

Log atau hasil runner otomatis dapat disimpan sebagai catatan eksekusi internal, tetapi bukan lampiran Evidence pada baris PASS.

### 2. Pengujian menemukan error

Jika `Actual Result = [ Tidak Sesuai ]`:

AI wajib:

1. Mengidentifikasi perilaku yang tidak sesuai.
2. Memeriksa expected result dan sumber aturannya.
3. Mengumpulkan bukti yang relevan.
4. Menyimpan screenshot, video, trace, log, atau respons error sesuai kebutuhan.
5. Mencatat konteks error.
6. Menghubungkan error dengan laporan bug apabila diperlukan.

**Gunakan bukti seminimal mungkin, tetapi cukup untuk menjelaskan dan memverifikasi masalah.**

Contoh:

- UI rusak: screenshot area bermasalah.
- Tombol tidak bekerja: screenshot dan/atau trace yang menunjukkan kegagalan.
- API gagal: response status dan body yang relevan.
- Error JavaScript: log console terkait.
- Data salah: hasil pembandingan data yang dapat diverifikasi.
- Error proses E2E: trace atau log pada langkah kegagalan.

Tidak semua error memerlukan video atau screenshot sekaligus.

### 3. Pengujian terhalang

Jika `Blocked`, Evidence tetap boleh kosong.

Jika penyebab hambatan merupakan masalah aplikasi yang layak dilaporkan, buat Error Report dengan bukti yang mendukung masalah tersebut.

### 4. Error Report

Setiap defect terkonfirmasi harus memiliki evidence yang memadai.

Evidence boleh berupa:

- Link screenshot.
- Video.
- Playwright trace.
- Potongan log relevan.
- Respons API.
- Bukti kondisi data yang telah disamarkan.

Jangan menyimpan password, token, private key, atau data sensitif pengguna dalam evidence.

### 5. Lokasi penyimpanan

Simpan evidence hanya untuk error pada lokasi terstruktur.

Contoh:

`reports/errors/BUG-ADM-001/`

Nama file harus dapat dihubungkan dengan identitas bug atau test case.

Pastikan file dapat diakses oleh pihak yang meninjau laporan.

### 6. Ketentuan penghapusan

- Jangan menghapus evidence bug sebelum masa retensi yang disepakati berakhir.
- Evidence dari hasil PASS pada histori lama tidak perlu langsung dihapus.
- Mulai penerapan standar ini, bukti baru hanya dikumpulkan jika ada error.
- Jika bug sudah diperbaiki, simpan bukti kegagalan awal untuk keperluan histori dan audit.

---

## G. Standar Error Report

Laporan bug harus mempunyai:

1. Bug ID unik.
2. Judul yang spesifik.
3. Modul dan fitur yang konsisten.
4. Severity dan Priority.
5. Environment.
6. Langkah reproduksi.
7. Expected Result.
8. Actual Result.
9. Evidence.
10. Status penanganan.
11. Pre-condition.

Sebelum melaporkan bug, AI wajib memeriksa kemungkinan:

- Kesalahan aplikasi.
- Kesalahan automation.
- Data uji yang tidak sesuai.
- Environment yang bermasalah.
- Aturan bisnis yang belum diverifikasi.
- Bug yang sudah pernah dilaporkan.

Jangan menganggap error pada script Playwright sebagai bug aplikasi tanpa analisis.

Status `Fixed` tidak otomatis berarti bug sudah lolos QA. Jalankan Retest untuk memverifikasi.

---

## H. Prosedur Eksekusi Testing

Urutan kerja:

1. Application Discovery.
2. Module & Feature Mapping.
3. Business Rule Verification.
4. Test Case Design.
5. Test Case Review.
6. Smoke Testing.
7. Functional & Relevant Test Suites.
8. E2E & Non-Functional Testing sesuai risiko.
9. Bug Investigation.
10. Retest.
11. Regression.
12. **Real-Time Online Synchronization (Wajib Update ke Google Spreadsheet via Apps Script).**
13. QA Review & Curation.
14. UAT dan Release Assessment bila relevan.

Tahapan dapat berlangsung paralel atau diulang apabila diperlukan.

**Aturan Evidence berlaku pada seluruh tahap:** Jangan mengambil atau melampirkan bukti secara rutin ketika pengujian berhasil. Kumpulkan evidence ketika terjadi error yang memerlukan investigasi atau pelaporan.

**Aturan Sinkronisasi Online Langsung:** Setiap kali skrip pengujian (baik Smoke, Sanity, Functional, maupun E2E) selesai mengeksekusi sebuah test case, hasil pengujian (`Actual Result`, `Catatan Pengujian`, `Tanggal Pengujian`, dan `Evidence`) **WAJIB LANGSUNG DI-PUSH ke Google Spreadsheet online** melalui endpoint Webhook Google Apps Script. Dilarang menunda atau membiarkan hasil hanya tersimpan di file lokal (`reports/test_results.csv`).

---

## I. Kurasi dan Kontrol Kualitas AI

Sebelum membuat test case baru:

1. Periksa skenario yang sudah tersedia.
2. Gunakan nama modul dan fitur yang sama.
3. Pilih tipe uji yang benar.
4. Pastikan expected result dapat dibuktikan.
5. Hindari duplikasi.
6. Periksa relevansi dan severity.
7. Gunakan langkah yang sederhana dan dapat diulang.
8. Identifikasi ketidakpastian aturan.
9. Tidak mewajibkan screenshot untuk hasil berhasil.
10. Simpan evidence hanya jika ditemukan error.

Setelah testing:

- Tinjau hasil yang tidak sesuai.
- Pastikan bug dapat dijelaskan.
- Jangan memanipulasi status agar terlihat berhasil.
- Tambahkan regression scenario jika bug berisiko muncul kembali.
- Kurasi test case yang ambigu, duplikat, atau tidak relevan.
- Pertahankan histori pengujian.

---

## J. Larangan dan Instruksi Permanen AI

AI dilarang:

1. Mengarang PRD atau aturan bisnis.
2. Menetapkan PASS tanpa eksekusi nyata.
3. Menetapkan FAIL definitif tanpa dasar yang valid.
4. Menggunakan nama modul berbeda untuk fungsi yang sama.
5. Menggunakan Tipe Uji secara sembarangan.
6. Membuat skenario duplikat tanpa cakupan baru.
7. Menganggap error automation sebagai bug aplikasi tanpa verifikasi.
8. Menghapus histori tanpa izin.
9. Mengubah expected result untuk memaksakan PASS.
10. Mengambil screenshot setiap langkah tanpa kebutuhan error.
11. Mewajibkan evidence pada pengujian berhasil.
12. Mengisi Evidence dengan klaim keberhasilan tanpa bukti.
13. Menyembunyikan bug yang ditemukan.
14. Mengklaim pengujian menyeluruh jika cakupan masih terbatas.
15. Mengubah struktur atau pilihan lain pada Excel tanpa persetujuan.
16. **Menunda, melewati, atau mengabaikan sinkronisasi hasil testing ke Google Spreadsheet online via Google Apps Script Webhook (seluruh hasil eksekusi wajib langsung ter-update di cloud secara real-time).**

### Prinsip keputusan

- Jika sudah diuji dan sesuai, laporkan sesuai tanpa Evidence.
- Jika sudah diuji dan terbukti tidak sesuai, laporkan error beserta Evidence.
- Jika belum diketahui, jangan mengarang hasil.
- Jika aturan bisnis meragukan, nyatakan ketidakpastian.
- Jika perbaikan tersedia, jalankan Retest.
- Jika perubahan memengaruhi fitur lain, jalankan Regression.
- Jika fitur baru ditemukan, perbarui inventaris secara konsisten.
- **Setiap pengujian yang selesai dieksekusi WAJIB LANGSUNG mengirimkan pembaruan status ke Google Spreadsheet online secara otomatis melalui Apps Script.**

---

## K. Arsitektur Pengujian Dua Platform (Admin vs User) & Dual-Sheet Google Spreadsheet / Excel

Sesuai arahan manajemen dan hasil pemisahan arsitektur sistem, seluruh rangkaian pengujian, pelaporan, dan sinkronisasi dipisahkan secara tegas menjadi 2 domain platform independen karena menargetkan dua aplikasi web yang berbeda fungsi, peran, dan arsitekturnya:

### 1. Pemetaan Website & Lembar Kerja (Dual-Sheet)

| Domain Platform | Target Website | Lembar Kerja Test Case (Read/Write) | Lembar Kerja Error Report (READ-ONLY) | Lingkup & Role Pengguna | Baseline Aktif |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **Admin LMS** | `https://lms.boostlab.id/` | `Test Case (Admin)` *(Alt: Test Case Admin)* | `Error Report (Admin)` *(Protected R8)* | Administrator, Super Admin, Pengelola Bengkel (9 Modul LMS: Brands, Courses, Kategori, Users, Assignments, Orders, Enrollment, Audit Log, Dashboard, Curriculum Builder) | **35 Kasus** (`TC-ADM-...`) |
| **User / Public** | `https://sekolahbengkel.boostlab.id/` | `Test Case (User)` *(Alt: Test Case User)* | `Error Report (User)` *(Protected R8)* | Calon Siswa, Siswa Aktif, Mekanik Peserta (Landing Page, Katalog Kursus, Detail Materi, Pendaftaran Mandiri `/register`, Login Siswa `/login`, Dashboard Siswa, Classroom Player, Checkout) | **12 Kasus** (`TC-USR-...`) |
| **TOTAL** | **Dual Platform** | **2 Sheet Terpisah** | **2 Sheet Terlindungi** | **4 Peran Pengguna (Guest, Siswa, Mentor, Admin)** | **47 Kasus Lengkap** |

### 2. Standar Nomenklatur Test Case ID
- **Admin LMS:** Format `TC-ADM-[MODUL]-[NO]`. Contoh:
  - `TC-ADM-AUTH-001`: Login Administrator LMS
  - `TC-ADM-BRD-001`: Manajemen Brand / Multi-Tenant
  - `TC-ADM-CRS-001`: Manajemen Kursus & Silabus
  - `TC-ADM-CUR-001`: Kurikulum & Curriculum Builder
  - `TC-ADM-USR-001`: Manajemen Pengguna LMS
  - `TC-ADM-SAN-001`: Sanity Multi-Modul
  - `TC-ADM-E2E-001`: E2E Integrasi Antarmoda
- **Portal Siswa / Publik:** Format `TC-USR-[MODUL]-[NO]`. Contoh:
  - `TC-USR-PUB-001`: Landing Page & Navigasi Utama
  - `TC-USR-CRS-001`: Detail Kursus Publik & Silabus
  - `TC-USR-REG-001`: Registrasi Siswa Mandiri
  - `TC-USR-AUTH-001`: Login Siswa Portal
  - `TC-USR-DASH-001`: Dashboard Siswa & Kelas Saya
  - `TC-USR-LRN-001`: Classroom Player Materi
  - `TC-USR-ORD-001`: Checkout Kursus Siswa

### 3. Pemisahan Root & Struktur Direktori Pengujian

Untuk menjaga isolasi, kebersihan kode, dan kemudahan pemahaman bagi tim QA dan automasi:

```
e:\Sekolah Bengkel Testing\
├── tests\
│   ├── admin\                     # Pengujian khusus platform Admin LMS (https://lms.boostlab.id/)
│   ├── user\                      # Pengujian khusus platform Portal Siswa & Publik (https://sekolahbengkel.boostlab.id/)
│   └── e2e\                       # Pengujian lintas sistem (Cross-Mode E2E)
├── src\
│   ├── pages\
│   │   ├── admin\                 # Page Objects Admin (AdminLoginPage, AdminUserManagementPage, AdminNavPage)
│   │   └── user\                  # Page Objects User (PublicLandingPage, StudentLoginPage, StudentRegisterPage, StudentDashboardPage)
│   ├── baseline\
│   │   ├── seed_admin_baseline.js # Seeder 35 Test Cases -> Sheet "Test Case (Admin)"
│   │   ├── seed_user_baseline.js  # Seeder 12 Test Cases -> Sheet "Test Case (User)"
│   │   └── sync_all_baselines.js  # Master Seeder untuk kedua sheet (Batch Sync)
│   └── sheets\
│       ├── google_apps_script.js  # Pure Dynamic QA Engine (Auto Header Detect & Dual-Domain Router)
│       └── sheetsSync.js          # Dual-Domain Sync Client (Single & Batch Sync)
├── data\
│   ├── admin\                     # baseline_testcases_admin.csv (35 Canonical Test Cases)
│   └── user\                      # baseline_testcases_user.csv (12 Canonical Test Cases)
└── reports\
    ├── admin\                     # test_results_admin.csv & error screenshots
    ├── user\                      # test_results_user.csv & error screenshots
    └── test_results.csv           # Master Unified Log
```

### 4. Kebijakan Keamanan Lembar Kerja Error Report
Kedua sheet `Error Report (Admin)` dan `Error Report (User)` berstatus **READ-ONLY**. Script automasi dilarang keras melakukan overwrite otomatis pada sheet Error Report untuk melindungi integritas audit pelacakan bug yang diverifikasi manual oleh QA dan tim pengembang.

### 5. Kebijakan Evidence v3.1 (EVIDENCE ON ERROR ONLY)
- **Status Lulus `[ Sesuai ]` (PASS):** Kolom **Evidence MUTLAK KOSONG** (string kosong `""`). Tidak diperkenankan menyertakan URL, path screenshot, klaim teks, durasi, maupun timestamp di kolom Evidence.
- **Status Gagal / Terhalang (`[ Tidak Sesuai ]` atau `Blocked`):** Kolom Evidence **WAJIB DIISI** dengan bukti yang relevan (path screenshot, stack trace error, respons API, atau log kegagalan).
- Engine Google Apps Script secara otomatis mengosongkan sel Evidence saat status di-update menjadi `[ Sesuai ]`.

### 6. Engine Google Apps Script (Auto-Sync & Macro Tools)
Spreadsheet dilengkapi dengan Engine Google Apps Script yang menyediakan menu khusus `🛠️ QA Automation`:
1. **📊 Hitung Ringkasan Metrik:** Menghitung total test case, pass rate per tab, dan pass rate total secara instan.
2. **🧹 Bersihkan Evidence Baris PASS (v3.1):** Melakukan audit pembersihan seluruh kolom Evidence pada baris yang berstatus `[ Sesuai ]`.
3. **🗑️ Bersihkan 40 Baris Lama yang Tercampur (Row 4-43):** Menghapus data histori lama agar data baru berada di baris ke-4.
4. **📋 Format Ulang Validasi Dropdown:** Mengaplikasikan aturan dropdown validasi untuk 20 Tipe Uji Standar dan 4 Pilihan Actual Result.

### 7. Mekanisme Sinkronisasi Real-Time Otomatis (Live Cloud Sync via Apps Script Webhook)
Untuk memastikan transparansi dan pelaporan instan bagi stakeholder dan tim QA:
1. **Pemicu Otomatis (Auto-Trigger on Test Completion):**
   - Setiap test script (Playwright, Node.js runner, AI agent) **WAJIB** memanggil fungsi `reportTestResult()` dari modul `src/sheets/sheetsSync.js` di dalam blok `finally` atau reporter testing.
   - Panggilan ini mengirimkan HTTP POST payload secara langsung ke endpoint Webhook Google Apps Script (`APPS_SCRIPT_WEBHOOK_URL`).
2. **Penentuan Target Tab Otomatis:**
   - Parameter `mode: 'admin'` secara otomatis mengarahkan pembaruan data ke lembar kerja `Test Case (Admin)`.
   - Parameter `mode: 'user'` secara otomatis mengarahkan pembaruan data ke lembar kerja `Test Case (User)`.
3. **Pembaruan In-Place Cerdas (In-Place Row Update):**
   - Engine Apps Script mendeteksi posisi baris header secara dinamis (Row 3).
   - Engine mencari baris yang cocok berdasarkan kolom `Test Case ID` (misal: `TC-ADM-AUTH-001` atau `TC-USR-PUB-001`).
   - Engine memperbarui kolom `Actual Result`, `Catatan Pengujian`, `Tanggal Pengujian`, dan `Evidence` secara in-place tanpa merusak format sel, formula, atau validasi dropdown yang ada.
   - Jika Test Case ID belum ada di lembar kerja, Engine secara otomatis menambahkan (*append*) baris baru dengan struktur lengkap.
4. **Kebijakan Sinkronisasi Wajib (No Local-Only Results):**
   - Hasil pengujian **DILARANG HANYA BERHENTI DI PENYIMPANAN LOKAL** (`reports/test_results.csv`).
   - Setiap kali running testing dijalankan di terminal atau CI/CD, status di Google Spreadsheet online **wajib langsung ter-update secara real-time**.

### 8. Aturan Root & Standar Penempatan File Output (Zero Workspace Pollution)
Untuk menjaga kebersihan repositori GitHub dan mencegah folder proyek dipenuhi oleh file artefak hasil automasi di tempat yang salah:
1. **Kewajiban Menaruh File Hanya di Folder yang Masuk `.gitignore`:**
   - Seluruh artefak hasil eksekusi pengujian, file dump, media generasi AI, screenshot, dan script sementara **WAJIB HANYA DITARUH DI FOLDER YANG TELAH MASUK DAFTAR `.gitignore`**.
2. **Pemetaan Lokasi Penyimpanan Wajib:**
   - **Screenshot Bukti Bug / Kegagalan:** Wajib di `reports/admin/screenshots/` atau `reports/user/screenshots/` (Masuk `.gitignore`).
   - **File Laporan CSV / JSON Pengujian:** Wajib di `reports/admin/` atau `reports/user/` (Masuk `.gitignore`).
   - **Gambar / Banner / Media Hasil Generasi AI:** Wajib di `data/images/` (Masuk `.gitignore`).
   - **Script Eksplorasi & Debugging Sementara:** Wajib di `scratch/` (Masuk `.gitignore`). Dilarang membuat script sekali pakai di `src/` atau root.
   - **Playwright Trace, Video, & Laporan HTML:** Wajib di `test-results/` atau `playwright-report/` (Masuk `.gitignore`).
3. **Larangan Keras (Strict Prohibitions):**
   - **DILARANG** menaruh file hasil pengujian (`.csv`, `.log`, `.png`, `.jpg`, `.json`) di root direktori proyek.
   - **DILARANG** mengotori folder kode sumber (`src/`) dan folder test suite (`tests/`) dengan file artefak/log hasil run. Kedua folder ini murni untuk kode sumber yang terawat dan permanen.
4. **Audit Kebersihan Repositori:**
   - Setiap AI Agent atau Automation Tester wajib memastikan `git status -s` tetap bersih dan tidak memunculkan untracked files (`??`) akibat penempatan file hasil yang salah.

### 9. Standar Impor Kode Asli Sistem & Isolasi Lingkungan Lokal (Upstream Code Inspection)
Untuk memungkinkan inspeksi mendalam (white-box discovery) terhadap logika bisnis aplikasi tanpa mengotori repositori testing atau membahayakan data produksi:
1. **Zona Impor Kode Asli Terisolasi (`system-source/` & `app/`):**
   - Pengembang/QA dapat meng-clone kode aplikasi asli ke dalam folder `system-source/` atau `app/`.
   - Folder ini berstatus **MUTLAK DI-IGNORE** oleh `.gitignore`, sehingga saat pengguna melakukan `git push` pada repositori testing, kode aplikasi asli **TIDAK AKAN IKUT TER-PUSH**.
2. **Sinkronisasi Berkala (`pull:source`):**
   - Disediakan script automasi `npm run pull:source` untuk memudahkan update berkala (`git pull`) kode asli sistem secara instan.
3. **Pemberian Konteks Penuh kepada AI:**
   - AI Agent dapat membaca skema validasi form, middleware otentikasi, rute API, dan model database langsung dari kode asli di `system-source/` untuk merancang skenario uji fungsional yang 100% akurat.
4. **Isolasi Lingkungan (Non-Destructive Local Testing):**
   - Dilengkapi toggle `TARGET_ENV=remote` vs `TARGET_ENV=local` pada file `.env`. Saat pengujian dijalankan ke `local`, target URL mengarah ke server development lokal (`http://localhost:3000` / `http://localhost:3001`), menjaga data produksi di cloud tetap bersih dan terlindungi.

---

**Version 3.1 — Revisi arsitektur Dual-Platform (Admin LMS vs Portal Siswa), pemisahan sheet (Test Case Admin & User), 47 Canonical Baseline Test Cases, kebijakan Evidence on Error Only, kewajiban Real-Time Online Apps Script Sync, Aturan Root Penempatan File Output (Zero Workspace Pollution), dan Standar Impor Kode Asli Sistem Terisolasi (Upstream Source Inspection).**
