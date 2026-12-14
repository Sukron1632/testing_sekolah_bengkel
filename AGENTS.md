# AGENTS.md — Base Root Governance Rules (`qa-project-workspace`)

Semua AI Assistant dan QA runner yang bekerja pada workspace ini **WAJIB** mematuhi aturan dasar root berikut (lihat aturan lengkap lintas sistem di [../ATURAN_DASAR_QA_QC.md](../ATURAN_DASAR_QA_QC.md)):

---

## 1. Aturan Zero-Push Data, Script Test, & Artefak Spesifik
1. **Dilarang keras** melacak atau mem-push ke GitHub:
   - Script test target (`tests/`, `scripts/`), mock server (`mock-server/`), Page Objects (`src/pages/`), crawler/audit/baseline (`src/discovery/`, `src/audit/`, `src/baseline/`), maupun kustomisasi modul per proyek (`src/`).
   - Data hasil generate (`config/*.json` selain `config/templates/*.template.json`, isi `data/` selain `.gitkeep` & header CSV `data/testcases_template.csv`, `reports/`, `playwright-report/`, `test-results/`, `scratch/`, `*.xlsx`, media bukti).
   - Rahasia & kredensial (`.env`, `credentials.json`, `token.json`, `service-account.json`, API token, JWT, password, path lokal mesin).
   - Dokumen handoff/arsip/konteks khusus 1 sistem tertentu (`docs/`, `HANDOFF.md`, `PROGRESS.md`, `CLEANUP_*`).
2. Pertahankan framework netral lintas proyek secara terpisah di `../QA-QC-Tools/`.

---

## 2. Safety Defaults & Human Approval Gates
- Pertahankan `TARGET_ENV=local`, `HEADLESS=true`, `QA_STORAGE_MODE=JIRA_DRIVE`, `JIRA_DRY_RUN=true`, `JIRA_AUTO_CREATE_ON_FAIL=false`, `JIRA_ALLOW_DIRECT_IMAGE_ATTACHMENTS=false`, `JIRA_ALLOW_DELETE=false`, dan `QA_FORBID_SYNTHETIC_VISUALIZATIONS=true`.
- **Dilarang tanpa persetujuan eksplisit user:** `git commit`, `git push`, mutasi live (`--live`), transisi Bug ke `Done`, penghapusan permanen, atau modifikasi repositori kode aplikasi target.
- Gunakan hard timeout eksplisit (`5–30s`) dan uji single-pass fail-fast tanpa loop polling tak terbatas.

---

## 3. Kebijakan Outcome, Bukti Drive, & Perlindungan Data Jira
- **6 Status Eksklusif:** `Passed`, `Failed`, `Blocked`, `Skipped`, `Error`, `Not Run` (`QUARANTINE_INVALID_STATUS` untuk input tidak valid).
- **Evidence on Error Only:** `Passed` wajib memiliki `evidence: ""`. `Failed`/`Blocked`/`Error` wajib menyertakan bukti nyata ter-sanitasi.
- **Zero Direct PNG on Jira + Drive Multi-Gambar:** Jangan mengunggah file gambar langsung ke panel Attachment Jira; unggah screenshot nyata sistem (multi-gambar diperbolehkan), video, trace, dan log ke Google Drive (`Viewer Only`) via Remote Web Link ter-deduplikasi SHA-256, tanpa URL Drive di Description ADF. Mockup `.html` interaktif `<= 500 KB` diperbolehkan untuk `QA Recommendation` UI/UX.
- **Real Capture Only:** Dilarang membuat gambar kartu visualisasi API sintetik (`*_api_proof.png`).
- **HumanFieldGuard:** Dilarang menimpa `assignee`, `priority`, status `Done`, atau deskripsi kurasi manusia maupun menimpa hasil run lebih baru.
