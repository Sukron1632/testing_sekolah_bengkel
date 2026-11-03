# 🛠️ Framework Testing Otomatis: Playwright MCP + Dual Gemini AI + Google Sheets
### Arsitektur Dual-Platform & Dual-Sheet (Admin LMS & Portal Siswa)

Framework pengujian otomatis end-to-end (E2E) dengan pemisahan root dan dasar pengujian yang jelas antara dua domain website yang berbeda sesuai **MASTER QA TESTING STANDARD v3.1**:
1. **Admin Platform LMS**: [`https://lms.boostlab.id/`](https://lms.boostlab.id/) ➡️ Lembar kerja: `Test Case (Admin)` & `Error Report (Admin)`
2. **Portal Siswa / Publik**: [`https://sekolahbengkel.boostlab.id/`](https://sekolahbengkel.boostlab.id/) ➡️ Lembar kerja: `Test Case (User)` & `Error Report (User)`

---

## 🌟 Arsitektur Pemisahan Root & Dasar Pengujian

| Domain Platform | URL Target | Lembar Kerja Test Case (Read/Write) | Lembar Kerja Error Report (READ-ONLY) | Folder Root Pengujian | Perintah Menjalankan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin LMS** | `https://lms.boostlab.id/` | `Test Case (Admin)` | `Error Report (Admin)` | [`tests/admin/`](file:///e:/Sekolah%20Bengkel%20Testing/tests/admin/) | `npm run test:admin`<br>`npm run test:sanity` |
| **User / Public** | `https://sekolahbengkel.boostlab.id/` | `Test Case (User)` | `Error Report (User)` | [`tests/user/`](file:///e:/Sekolah%20Bengkel%20Testing/tests/user/) | `npm run test:user`<br>`npm run test:public` |
| **Cross-Mode E2E** | Keduanya | `Test Case (Admin)` | — | [`tests/e2e/`](file:///e:/Sekolah%20Bengkel%20Testing/tests/e2e/) | `npm run test:cross-mode` |

---

## 📁 Struktur Proyek Terisolasi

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

---

## 📋 Kebijakan MASTER QA TESTING STANDARD v3.1

1. **Evidence on Error Only:**
   - Jika status pengujian `Actual Result` = `[ Sesuai ]` (PASS), kolom **Evidence MUTLAK KOSONG** (`""`).
   - Kolom Evidence HANYA diisi jika terjadi kegagalan / defect (`[ Tidak Sesuai ]` atau `Blocked`).
2. **Wajib Sinkronisasi Online Langsung (Real-Time Apps Script Webhook):**
   - Setiap pengujian yang dieksekusi (Playwright, Node.js runner, maupun AI agent) **WAJIB LANGSUNG DI-UPDATE secara otomatis ke Google Spreadsheet online** via Webhook Google Apps Script (`APPS_SCRIPT_WEBHOOK_URL`).
   - Hasil pengujian langsung masuk ke tab yang sesuai (`Test Case (Admin)` atau `Test Case (User)`) dan dilarang hanya tertahan di penyimpanan lokal.
3. **Read-Only Protection:**
   - Lembar kerja `Error Report (Admin)` dan `Error Report (User)` bersifat **READ-ONLY** untuk menjaga integritas investigasi bug tim QA.
4. **20 Tipe Uji Standar:**
   - Mendukung Happy-Path, Negative, Security / Role, UI-UX, Smoke, Exploratory, Functional, API, Data Integrity, E2E, Sanity, Retest, Regression, Performance, Compatibility, dll.

---

## 🚦 5 Tahap Eksekusi Testing (Roadmap)

1. **Tahap 1: Smoke & Sanity Testing (Gatekeeper)** — Pemeriksaan cepat kesiapan kedua server (< 2 menit).
2. **Tahap 2: Functional & UI-UX Testing** — Eksplorasi fitur per modul (Katalog, Silabus, 4-Tab Editor Kursus, Brand Profile, Curriculum Builder).
3. **Tahap 3: Security & Negative Testing** — Proteksi Route Guard, otentikasi login, logout, dan validasi form batas (*Edge-Case*).
4. **Tahap 4: Integration & E2E Cross-Role** — Alur proses bisnis penuh dari Admin LMS hingga pengalaman Siswa di Portal.
5. **Tahap 5: Retest & Full Regression** — Validasi defect fix, retest bug, dan evaluasi kesiapan rilis.

---

## 🎮 Perintah Eksekusi Testing & Baseline

```powershell
# 1. Menjalankan Seeding Baseline Admin (35 Test Cases -> Sheet "Test Case (Admin)")
npm run baseline:admin

# 2. Menjalankan Seeding Baseline User (12 Test Cases -> Sheet "Test Case (User)")
npm run baseline:user

# 3. Menjalankan Seeding Seluruh Baseline (47 Test Cases)
npm run baseline:all

# 4. Menjalankan Uji Kesiapan Admin LMS (Sanity Check tanpa polusi data)
npm run test:sanity

# 5. Menjalankan Uji Kesiapan Portal Publik
npm run test:public

# 6. Menjalankan Uji E2E Cross-Mode
npm run test:cross-mode

# 7. Menjalankan Seluruh Uji Admin LMS
npm run test:admin

# 8. Menjalankan Seluruh Uji Portal Siswa & Publik
npm run test:user

# 9. Menjalankan Seluruh Pengujian Playwright
npm run test:all
```
