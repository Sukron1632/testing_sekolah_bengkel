# QA/QC Project Execution Workspace (`qa-project-workspace`)

Workspace eksekusi QA/QC lokal berbasis Playwright, Jira Cloud REST v3, Google Drive Evidence Archive, dan Dual Gemini AI.

> **Kebijakan Clean GitHub (Zero-Data & Zero-Test-Script):**
> Repositori ini dikonfigurasi agar **tidak pernah** mem-push script test target (`tests/`, `scripts/`), Page Objects (`src/pages/`), discovery/audit (`src/discovery/`, `src/audit/`, `src/baseline/`), kustomisasi engine per proyek (`src/`), data hasil generate (`config/*.json`, `data/*`, `reports/`, `scratch/`), rahasia (`.env`, `credentials.json`, `token.json`), maupun dokumen khusus sistem target ke GitHub. Semua aset tersebut disimpan lokal secara ter-ignore di `.gitignore` agar tetap berjalan normal secara lokal dan tidak mengotori GitHub.

---

## Panduan Eksternal (Di Luar Repo Git)

- **[../ATURAN_DASAR_QA_QC.md](../ATURAN_DASAR_QA_QC.md)** — Aturan dasar kanonik lintas sistem.
- **[../PANDUAN_SETUP_SISTEM_BARU.md](../PANDUAN_SETUP_SISTEM_BARU.md)** — Panduan lengkap membuat folder, struktur, & setup untuk sistem baru.
- **Core Reusable Framework:** Gunakan [`../QA-QC-Tools/`](../QA-QC-Tools/README.md) saat mengkloning atau memperbarui framework netral lintas proyek.

---

## Struktur Tracked vs Gitignored & Fungsinya

### 1. Tracked Skeleton (Aman di GitHub — Tanpa Data/Script Spesifik)
| File / Folder | Fungsi |
| :--- | :--- |
| **`AGENTS.md`** & **`README.md`** | Aturan dasar root workspace dan ringkasan struktur/fungsi proyek. |
| **`.gitignore`** & **`.gitattributes`** | Memblokir `.env`, kredensial, seluruh script test, state runtime, & aset khusus sistem. |
| **`.env.example`** | Template placeholder konfigurasi environment, target URL, Jira, Drive, & Gemini AI. |
| **`config/templates/*.template.json`** | Template skema JSON kosong (`jira_mapping`, `module_mapping`, `defect_triage_manifest`). |
| **`data/testcases_template.csv`** | Header CSV skema kosong tanpa baris data proyek tertentu. |
| **`package.json`**, **`package-lock.json`**, **`playwright.config.js`** | Definisi dependensi dan runner konfigurasi lokal. |

### 2. Gitignored Per-Project Workspace (Tetap Berjalan Lokal, Tidak Ter-Push)
| Folder / File | Fungsi Lokal |
| :--- | :--- |
| **`.env`**, **`credentials.json`**, **`token.json`** | Kredensial, token Jira/Gemini/Drive, dan URL target proyek aktif. |
| **`config/*.json`** *(di luar `templates/`)* | Mapping field Jira, kamus modul, dan manifest klaster defect hasil generate. |
| **`data/*`** *(di luar `.gitkeep` & header CSV)* | Dataset pengujian dan fixture gambar/media lokal. |
| **`tests/`**, **`scripts/`**, **`mock-server/`** | Suite Playwright (Admin/User/E2E), skrip uji fungsional/eksplorasi, & mock lokal. |
| **`src/`** | Page Objects (`src/pages/`), explorer (`src/discovery/`), & modul runner per sistem. |
| **`reports/`**, **`playwright-report/`**, **`test-results/`**, **`scratch/`** | Bukti screenshot, run archive, draft Jira, dan hasil eksekusi lokal. |
| **`.agents/`**, **`docs/`** | Aturan lokal & dokumen konteks sistem target (disimpan di luar repo bila dipindahkan). |

---

## Quick Start Lokal

```bash
npm ci
cp .env.example .env
# Isi .env dengan target sistem Anda, lalu isi file runtime di config/ dari config/templates/
npm run jira:check
npm run test:jira:unit
```
