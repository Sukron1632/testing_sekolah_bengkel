# 🗺️ PANDUAN PENTAHAPAN EKSEKUSI PENGUJIAN (PHASED TESTING ROADMAP v3.1)
### Berdasarkan: MASTER QA TESTING STANDARD v3.1 & 47 Baseline Test Cases
**Lingkup Pengujian:** Platform Admin LMS Multi-Tenant (`https://lms.boostlab.id/`) & Portal Siswa/Publik (`https://sekolahbengkel.boostlab.id/`)

---

## 👥 Matriks 4 Peran Pengguna (User Roles)

Pengujian menguji perilaku sistem secara terisolasi dan terintegrasi dari sudut pandang 4 peran pengguna:

| Role | Lingkup Domain / URL | Target Sheet | Fokus Verifikasi Utama |
| :--- | :--- | :--- | :--- |
| **1. Pengunjung / Guest** | `https://sekolahbengkel.boostlab.id/` | `Test Case (User)` | Eksplorasi katalog kelas publik, melihat detail silabus/biaya FREE, alur registrasi mandiri (`/register`), dan verifikasi proteksi rute login. |
| **2. Siswa / Student** | `https://sekolahbengkel.boostlab.id/login` & Portal Belajar | `Test Case (User)` | Otentikasi siswa, melihat daftar kursus terdaftar (*Enrolled Courses*), pemutar materi ajar (*Classroom Player*), progres belajar, dan alur checkout. |
| **3. Mentor / Instruktur** | `https://lms.boostlab.id/assignments/submissions` | `Test Case (Admin)` | Meninjau submisi tugas siswa (*Review Assignment*), memfilter status tugas (Pending/Graded), dan memeriksa silabus materi kelas yang diampu. |
| **4. Super Admin** | Seluruh Backoffice LMS (`https://lms.boostlab.id/`) | `Test Case (Admin)` | Pengaturan tenant brand multi-tenant, pembuatan kursus 4-tab & kurikulum materi, pendaftaran akun, otorisasi hak belajar (*Grant Access*), dan audit trail log. |

---

## 🚦 Rencana Pentahapan Eksekusi Tipe Uji

```mermaid
graph TD
    T1[TAHAP 1: Smoke & Sanity Testing] --> T2[TAHAP 2: Functional & UI-UX Testing]
    T2 --> T3[TAHAP 3: Security, Role RBAC & Negative Testing]
    T3 --> T4[TAHAP 4: Integration & Cross-Role E2E Testing]
    T4 --> T5[TAHAP 5: Retest, Regression & QA Release Assessment]

    subgraph "Tahap 1 (Gatekeeper)"
        T1 --- S1[Smoke Landing Page & Navigasi Publik]
        T1 --- S2[Smoke Navigasi 9 Modul Backoffice LMS]
        T1 --- S3[Sanity Form & Tabel Pengguna LMS]
        T1 --- S4[Smoke Endpoint Alternatif Siswa /user/login]
        T1 --- S5[Smoke Dashboard Siswa & Kelas Saya]
    end

    subgraph "Tahap 2 (Fitur Inti)"
        T2 --- F1[Public: Katalog, Detail Kursus, Mitra & Registrasi]
        T2 --- F2[Admin: 4-Tab Kursus & 4-Tab Brand Profile]
        T2 --- F3[Curriculum Builder: Chapter & Lesson Form]
        T2 --- F4[Kategori Kursus, Monitoring Submisi & Transaksi]
    end

    subgraph "Tahap 3 (Ketahanan Sistem)"
        T3 --- SEC1[Route Guard URL Terproteksi LMS]
        T3 --- SEC2[Negative Input & Validasi Form Brand Modal]
        T3 --- SEC3[Session Invalidation / Admin Logout]
        T3 --- SEC4[Otorisasi Manual Grant Access Siswa]
        T3 --- SEC5[Empty State Handling Transaksi Orders]
    end

    subgraph "Tahap 4 (Alur Menyeluruh)"
        T4 --- E2E1[Siklus: Admin Buat User -> User Login Mandiri]
        T4 --- E2E2[Audit Trail IP Actor & Timestamp Logging]
        T4 --- E2E3[Enrollment Tracking: Aktif vs Kadaluarsa]
        T4 --- E2E4[Checkout Kursus & Alur Billing Siswa]
    end

    subgraph "Tahap 5 (Stabilitas Akhir)"
        T5 --- R1[Verifikasi Defect & Retest]
        T5 --- R2[Full Regression 47 Test Cases Suite]
        T5 --- R3[Assessment Kesiapan Rilis Produksi]
    end
```

---

### 🟢 TAHAP 1: Smoke & Sanity Testing (Gatekeeper Kesiapan Sistem)
* **Tipe Uji Standar:** `Smoke`, `Sanity`
* **Target Waktu Eksekusi:** < 2 Menit (Automated Fast Run)
* **Tujuan:** Memastikan fondasi kedua platform aktif, seluruh rute merespons status 200 OK, dan sistem layak diuji lebih lanjut tanpa crash fatal.
* **Test Cases Terkait (5 Kasus):**
  * `TC-USR-PUB-001`: Smoke — Landing page publik Sekolah Bengkel dapat diakses dengan navigasi dan brand yang aktif.
  * `TC-ADM-SAN-001`: Smoke — Navigasi seluruh 9 modul inti Admin LMS (Brands, Courses, Categories, Users, Assignments, Orders, Enrollment, Audit Logs, Dashboard).
  * `TC-ADM-USR-001`: Sanity — Kesiapan form pendaftaran dan tabel pengguna LMS tanpa menambah data dummy.
  * `TC-USR-AUTH-002`: Smoke — Kesiapan endpoint alternatif login siswa (`/user/login`) meredirect ke auth terpusat.
  * `TC-USR-DASH-001`: Smoke — Dashboard siswa menampilkan widget profil dan daftar kursus yang sedang dipelajari.

---

### 🔵 TAHAP 2: Functional & UI-UX Testing (Verifikasi Fitur Inti per Modul)
* **Tipe Uji Standar:** `Functional`, `UI-UX`, `Exploratory`, `Compatibility`
* **Tujuan:** Memverifikasi fungsionalitas bisnis dan estetika antarmuka secara mendalam pada setiap modul tanpa modifikasi data permanen.
* **Fokus Pengujian Berdasarkan Domain (26 Kasus):**
  * **Domain Portal Siswa & Publik (`Test Case (User)`):**
    * `TC-USR-PUB-002`: Functional — Katalog kursus publik dan badge biaya FREE.
    * `TC-USR-PUB-004`: Compatibility — Tautan footer mitra resmi PT Radiatorsprings Indonesia (`https://radiatorsprings.id/`).
    * `TC-USR-CRS-001`: Functional — Detail kursus publik (`/courses/[slug]`), silabus, dan tombol Enroll Gratis.
    * `TC-USR-REG-001`: Functional — Form registrasi mandiri calon siswa (`/register`) dan field verifikasi email.
    * `TC-USR-LRN-001`: Functional — Pemutar materi ajar (*Classroom Player*) dan navigasi lesson.
  * **Domain Admin LMS Backoffice (`Test Case (Admin)`):**
    * `TC-ADM-DASH-001`: UI-UX — Kartu metrik operasional dan widget statistik dashboard.
    * `TC-ADM-DASH-002`: UI-UX — Ringkasan pesanan terbaru dan log aktivitas terkini.
    * `TC-ADM-BRD-001`: Functional — Tabel daftar brand Sekolah Bengkel dan status tenant multi-tenant.
    * `TC-ADM-BRD-003`: Functional — Navigasi detail brand dan 4 tab konfigurasi (Brand Profile, General, Certificate, SEO).
    * `TC-ADM-BRD-004`: Functional — Form copywriting Hero Title, Subtitle, CTA Button, dan media sosial brand.
    * `TC-ADM-CRS-001`: Functional — Tabel kursus, relasi kategori, mentor penanggung jawab, dan status publikasi.
    * `TC-ADM-CRS-002`: Functional — Pencarian dinamis kursus via kata kunci judul atau slug.
    * `TC-ADM-CRS-003`: Exploratory — Formulir pembuatan kursus baru (*Modal Buat Kursus*).
    * `TC-ADM-CRS-004`: UI-UX — Editor Kursus Tab 1: Metadata Utama (Judul, Slug, Level, Durasi).
    * `TC-ADM-CRS-005`: UI-UX — Editor Kursus Tab 2: Akses & Media Promosi (Tipe Free/Paid, Harga, Thumbnail).
    * `TC-ADM-CRS-006`: UI-UX — Editor Kursus Tab 3: Kategori & Pengajar (Dropdown Kategori & Mentor).
    * `TC-ADM-CRS-007`: UI-UX — Editor Kursus Tab 4: Hasil Belajar & Syarat (What You Will Learn, Prerequisites).
    * `TC-ADM-CUR-001`: Functional — Curriculum Builder (`/courses/[id]/curriculum`) — Hirarki Chapter & Lesson.
    * `TC-ADM-CUR-002`: UI-UX — Modal dialog tambah Chapter silabus kursus.
    * `TC-ADM-CUR-003`: Functional — Modal dialog tambah Lesson dan pemilihan tipe konten (Video/Text).
    * `TC-ADM-CAT-001`: Functional — Tabel kategori kursus, badge kategori, dan slug url.
    * `TC-ADM-CAT-002`: Exploratory — Form pembuatan kategori materi kursus baru.
    * `TC-ADM-USR-002`: Functional — Filter pencarian cepat pengguna via nama dan alamat email.
    * `TC-ADM-SUB-001`: Functional — Tabel peninjauan submisi tugas siswa (*Assignments Submission*).
    * `TC-ADM-SUB-002`: UI-UX — Filter status penugasan siswa (Pending vs Graded).
    * `TC-ADM-ORD-001`: Functional — Tabel monitoring pesanan, transaksi billing, dan metode bayar.

---

### 🟡 TAHAP 3: Security, Role-Based Access Control (RBAC) & Negative Testing
* **Tipe Uji Standar:** `Security / Role`, `Negative`, `Edge-Case`
* **Tujuan:** Menguji ketahanan aplikasi terhadap manipulasi akses tidak sah, proteksi rute terisolasi, dan validasi form batas.
* **Test Cases Terkait (8 Kasus):**
  * **Platform Admin LMS:**
    * `TC-ADM-AUTH-001`: Security — Otentikasi Administrator dengan kredensial sah.
    * `TC-ADM-AUTH-002`: Security — Proteksi Route Guard LMS: Tamu unauthenticated dicegat dan diarahkan ke `/login`.
    * `TC-ADM-AUTH-003`: Security — Logout sesi Admin dan invalidasi token otentikasi.
    * `TC-ADM-BRD-002`: Edge-Case — Modal tambah brand: validasi field required (*), slug unik, dan color picker palet warna.
    * `TC-ADM-ENR-003`: Security — Dialog otorisasi hak akses belajar manual (*Grant Access*) oleh Admin.
    * `TC-ADM-ORD-002`: Edge-Case — Penanganan *Empty State* pada tabel transaksi tanpa memicu error JavaScript.
    * `TC-ADM-USR-003`: Happy-Path / Role — Pendaftaran akun mentor/instruktur baru melalui Admin backoffice.
  * **Platform Portal Siswa:**
    * `TC-USR-AUTH-001`: Security — Halaman login siswa dan form autentikasi portal pengguna.
    * `TC-USR-CRS-002`: Integration / Security — Interaksi tombol Enroll Gratis: pengunjung guest dialihkan ke login secara aman.

---

### 🟣 TAHAP 4: Integration, Data Integrity & Cross-Role E2E Testing
* **Tipe Uji Standar:** `Integration`, `Data Integrity`, `E2E`
* **Tujuan:** Memverifikasi alur proses bisnis lengkap yang menghubungkan aksi Admin LMS dengan pengalaman langsung Siswa di Portal.
* **Test Cases Terkait (6 Kasus):**
  * `TC-ADM-AUD-001`: Data Integrity — Audit Trail merekam jejak operasional, user actor, modul, dan timestamp di `/audit-logs`.
  * `TC-ADM-AUD-002`: Data Integrity — Riwayat audit mencatat detail IP address actor dan filter rentang tanggal aktivitas.
  * `TC-ADM-ENR-001`: Functional / Integration — Tabel riwayat pendaftaran kursus siswa dan tanggal enroll.
  * `TC-ADM-ENR-002`: Data Integrity — Rekonsiliasi status enrollment aktif vs kedaluwarsa.
  * `TC-USR-PUB-003`: Integration — Tombol Masuk di navbar publik mengarahkan pengunjung ke form otentikasi login.
  * `TC-USR-ORD-001`: E2E — Alur checkout kursus siswa, rincian biaya belajar, dan instruksi gateway pembayaran.
  * `TC-ADM-E2E-001`: E2E Cross-Mode — Siklus Menyeluruh: Admin mendaftarkan pengguna di LMS ➡️ Pengguna login mandiri di portal siswa dan membuka materi.

---

### 🔴 TAHAP 5: Retest, Regression & QA Release Assessment
* **Tipe Uji Standar:** `Retest`, `Regression`, `Performance`, `UAT`, `Recovery`
* **Tujuan:** Memverifikasi kestabilan akhir sistem setelah perbaikan defect dan memberikan rekomendasi kelayakan rilis ke produksi.
* **Aturan Khusus Standar v3.1:**
  * **Wajib Sinkronisasi Online Langsung:** Setiap test case yang selesai dieksekusi **WAJIB LANGSUNG DI-PUSH ke Google Spreadsheet online** melalui endpoint Webhook Google Apps Script (`APPS_SCRIPT_WEBHOOK_URL`) secara real-time ke tab yang sesuai (`Test Case (Admin)` atau `Test Case (User)`).
  * **Pencatatan Defect:** Apabila terjadi kegagalan (`[ Tidak Sesuai ]`), simpan evidence di `reports/[domain]/screenshots/BUG-XXX/`.
  * **Retest Defect:** Jalankan re-pengujian terhadap defect yang dilaporkan setelah status perbaikan dirilis.
  * **Full Regression Suite:** Eksekusi seluruh 47 Canonical Test Cases secara otomatis melalui perintah `npm run baseline:all`.
  * **Kriteria Rilis:** Pass rate 100%, 0 Critical/High Unresolved Bugs, dan kepatuhan mutlak kebijakan Evidence (Kolom M bersih pada status PASS).

---

## 📋 Matriks Alokasi 47 Canonical Baseline Test Cases

| Tahap Pengujian | Tipe Uji Dominan | Target Sheet Admin | Target Sheet User | Total Kasus | Status Kesiapan |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Tahap 1: Smoke & Sanity** | `Smoke`, `Sanity` | 2 Kasus | 3 Kasus | **5 Kasus** | ✅ Siap Eksekusi |
| **Tahap 2: Functional & UI-UX** | `Functional`, `UI-UX`, `Exploratory`, `Compatibility` | 21 Kasus | 5 Kasus | **26 Kasus** | ✅ Siap Eksekusi |
| **Tahap 3: Security & Negative** | `Security / Role`, `Negative`, `Edge-Case` | 7 Kasus | 2 Kasus | **9 Kasus** | ✅ Siap Eksekusi |
| **Tahap 4: Integration & E2E** | `Integration`, `Data Integrity`, `E2E` | 4 Kasus | 2 Kasus | **6 Kasus** | ✅ Siap Eksekusi |
| **Tahap 5: Retest & Regression** | `Retest`, `Regression`, `E2E Cross-Mode` | 1 Kasus | — | **1 Kasus** | ✅ Siap Eksekusi |
| **TOTAL KESELURUHAN** | **20 Tipe Uji Standar v3.1** | **35 Kasus** | **12 Kasus** | **47 Kasus** | 🏆 **100% Terpetakan** |
