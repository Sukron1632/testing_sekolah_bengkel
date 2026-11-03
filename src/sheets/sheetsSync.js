import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../');
const REPORTS_DIR = path.resolve(ROOT_DIR, 'reports');
const REPORTS_ADMIN_DIR = path.resolve(REPORTS_DIR, 'admin');
const REPORTS_USER_DIR = path.resolve(REPORTS_DIR, 'user');

const MASTER_CSV_REPORT = path.join(REPORTS_DIR, 'test_results.csv');
const ADMIN_CSV_REPORT = path.join(REPORTS_ADMIN_DIR, 'test_results_admin.csv');
const USER_CSV_REPORT = path.join(REPORTS_USER_DIR, 'test_results_user.csv');

const TOKEN_PATH = path.join(ROOT_DIR, 'token.json');
const CREDENTIALS_PATH = path.join(ROOT_DIR, 'credentials.json');
const SERVICE_ACCOUNT_FILE = path.join(ROOT_DIR, 'service-account.json');

/**
 * 20 Pilihan Tipe Uji Standar sesuai MASTER QA TESTING STANDARD v3.1
 */
export const STANDARD_TEST_TYPES = [
  'Happy-Path', 'Negative', 'Edge-Case', 'Integration', 'Security / Role', 'UI-UX', 'Smoke',
  'Exploratory', 'Functional', 'API', 'Data Integrity', 'E2E', 'Sanity', 'Retest',
  'Regression', 'Performance', 'Compatibility', 'Accessibility', 'UAT', 'Recovery'
];

/**
 * Deteksi Mode Platform (admin vs user) dari Test Case ID atau Modul
 */
export function detectPlatformMode(record) {
  if (record.mode) {
    const m = record.mode.toLowerCase().trim();
    if (m === 'user' || m === 'public' || m === 'siswa' || m === 'student') return 'user';
    return 'admin';
  }

  const tcId = (record.testCaseId || '').toUpperCase();
  const modul = (record.modul || '').toLowerCase();

  if (tcId.includes('USR') || tcId.includes('PUB') || tcId.includes('STUDENT') || tcId.includes('CAT')) {
    return 'user';
  }
  if (modul.includes('portal publik') || modul.includes('siswa') || modul.includes('katalog') || modul.includes('pendaftaran siswa')) {
    return 'user';
  }

  return 'admin';
}

/**
 * Menyimpan hasil pengujian ke file CSV lokal (Dual-Domain: Admin & User)
 * Aturan v3.1: Evidence HANYA diisi ketika testing GAGAL ([ Tidak Sesuai ] atau Blocked).
 */
function recordLocalCsv(record, mode) {
  const targetDir = mode === 'user' ? REPORTS_USER_DIR : REPORTS_ADMIN_DIR;
  const targetCsv = mode === 'user' ? USER_CSV_REPORT : ADMIN_CSV_REPORT;

  [REPORTS_DIR, REPORTS_ADMIN_DIR, REPORTS_USER_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });

  const headers = [
    'Timestamp',
    'Domain',
    'TestCaseID',
    'Modul',
    'Fitur',
    'TipeUji',
    'Severity',
    'TujuanPengujian',
    'ActualResult',
    'Evidence',
    'DurationMs',
    'Notes'
  ];

  const isPass = record.status === 'PASS' || record.actualResult === '[ Sesuai ]';
  const actualResultFormatted = isPass ? '[ Sesuai ]' : (record.actualResult || '[ Tidak Sesuai ]');
  
  // STANDARD v3.1: Evidence mutlak KOSONG jika PASS
  const evidenceFormatted = isPass 
    ? '' 
    : (record.evidence || record.evidencePath || record.errorMessage || record.notes || '').trim();

  const row = [
    `"${record.timestamp || new Date().toLocaleString('id-ID')}"`,
    `"${mode.toUpperCase()}"`,
    `"${record.testCaseId || 'TC-001'}"`,
    `"${(record.modul || 'Modul Sistem').replace(/"/g, '""')}"`,
    `"${(record.fitur || 'Fitur Sistem').replace(/"/g, '""')}"`,
    `"${record.tipeUji || 'Happy-Path'}"`,
    `"${record.severity || 'Critical'}"`,
    `"${(record.tujuanPengujian || record.scenario || '').replace(/"/g, '""')}"`,
    `"${actualResultFormatted}"`,
    `"${evidenceFormatted.replace(/"/g, '""')}"`,
    `"${record.durationMs || 0}"`,
    `"${(record.notes || '').replace(/"/g, '""')}"`,
  ].join(',');

  // Tulis ke CSV Domain Khusus (Admin atau User)
  if (!fs.existsSync(targetCsv)) {
    fs.writeFileSync(targetCsv, headers.join(',') + '\n', 'utf8');
  }
  fs.appendFileSync(targetCsv, row + '\n', 'utf8');

  // Tulis juga ke Master CSV Laporan Terpadu
  if (!fs.existsSync(MASTER_CSV_REPORT)) {
    fs.writeFileSync(MASTER_CSV_REPORT, headers.join(',') + '\n', 'utf8');
  }
  fs.appendFileSync(MASTER_CSV_REPORT, row + '\n', 'utf8');

  console.log(`📁 [Lokal Backup ${mode.toUpperCase()}] Tersimpan di: ${targetCsv} (Evidence: ${evidenceFormatted ? 'Ada Error Bukti' : 'KOSONG Sesuai v3.1'})`);
}

/**
 * METODE 1: Sinkronisasi via Google Apps Script Webhook (Smart Routing Admin vs User)
 */
async function reportViaWebhook(webhookUrl, record, mode) {
  const targetSheetName = mode === 'user' 
    ? (process.env.GOOGLE_SHEET_TAB_USER || 'Test Case (User)') 
    : (process.env.GOOGLE_SHEET_TAB_ADMIN || 'Test Case (Admin)');
  console.log(`📡 [Google Sheets Webhook] Mengirim hasil uji ke Sheet "${targetSheetName}" (Mode: ${mode})...`);
  
  try {
    const isPass = record.status === 'PASS' || record.actualResult === '[ Sesuai ]';
    
    // Normalisasi payload sebelum dikirim
    const payload = {
      ...record,
      mode: mode,
      targetSheet: record.targetSheet || targetSheetName,
      actualResult: isPass ? '[ Sesuai ]' : (record.actualResult || '[ Tidak Sesuai ]'),
      // STRICT v3.1: Evidence MUTLAK KOSONG jika Pass, terisi jika Fail
      evidence: isPass ? '' : (record.evidence || record.errorMessage || '')
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (result.status === 'success') {
      console.log(`📊 [Google Sheets Sukses] ${result.message}`);
      return { success: true, mode: 'webhook', details: result };
    } else {
      console.warn(`⚠️ [Google Sheets Webhook Respon]:`, result);
      return { success: false, mode: 'webhook', error: result.message };
    }
  } catch (err) {
    console.error(`❌ [Google Sheets Webhook Error]:`, err.message);
    return { success: false, mode: 'webhook', error: err.message };
  }
}

/**
 * Mendapatkan client Google Sheets via OAuth 2.0 atau Service Account
 */
function getGoogleAuthClient() {
  const sheetId = (process.env.GOOGLE_SHEET_ID || '').trim();

  if (fs.existsSync(CREDENTIALS_PATH) && fs.existsSync(TOKEN_PATH)) {
    const keys = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf8'));
    const clientInfo = keys.installed || keys.web;
    const tokens = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));

    const oAuth2Client = new google.auth.OAuth2(
      clientInfo.client_id,
      clientInfo.client_secret,
      'http://localhost:3333/oauth2callback'
    );
    oAuth2Client.setCredentials(tokens);

    return {
      sheets: google.sheets({ version: 'v4', auth: oAuth2Client }),
      spreadsheetId: sheetId,
      mode: 'oauth2',
    };
  }

  if (fs.existsSync(SERVICE_ACCOUNT_FILE)) {
    const auth = new google.auth.GoogleAuth({
      keyFile: SERVICE_ACCOUNT_FILE,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    return {
      sheets: google.sheets({ version: 'v4', auth }),
      spreadsheetId: sheetId,
      mode: 'service-account-file',
    };
  }

  const email = (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '').trim();
  let privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').trim();

  if (email && privateKey && sheetId && !email.includes('your-service-account')) {
    privateKey = privateKey.replace(/\\n/g, '\n');
    const auth = new google.auth.JWT({
      email,
      key: privateKey,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    return {
      sheets: google.sheets({ version: 'v4', auth }),
      spreadsheetId: sheetId,
      mode: 'service-account-env',
    };
  }

  return null;
}

/**
 * Kirim hasil pengujian ke Google Spreadsheet
 * Mendukung Dual-Sheet ("Test Case Admin" vs "Test Case User") & Standard v3.1
 */
export async function reportTestResult(record) {
  const mode = detectPlatformMode(record);
  const isPass = record.status === 'PASS' || record.actualResult === '[ Sesuai ]';
  
  // Pastikan record.evidence kosong jika PASS
  const sanitizedRecord = {
    ...record,
    mode: mode,
    evidence: isPass ? '' : (record.evidence || record.errorMessage || '')
  };

  // 1. Cadangan lokal terpisah untuk Admin dan User
  recordLocalCsv(sanitizedRecord, mode);

  // 2. Prioritas Utama: Webhook Google Apps Script
  const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();
  if (webhookUrl && webhookUrl.startsWith('http')) {
    return await reportViaWebhook(webhookUrl, sanitizedRecord, mode);
  }

  // 3. Alternatif: Google Sheets API Resmi
  const client = getGoogleAuthClient();
  const defaultTab = mode === 'user' ? 'Test Case User' : 'Test Case Admin';
  const tabName = (record.targetSheet || process.env.GOOGLE_SHEET_TAB_NAME || defaultTab).trim();

  if (!client) {
    console.log(`\nℹ️ [Google Sheets] Hasil pengujian mode ${mode.toUpperCase()} tersimpan di reports/${mode}/test_results_${mode}.csv.`);
    return { success: true, mode: 'local-csv' };
  }

  try {
    const actualResultFormatted = isPass ? '[ Sesuai ]' : '[ Tidak Sesuai ]';
    const evidenceFormatted = isPass ? '' : (sanitizedRecord.evidence || '');

    const values = [
      [
        sanitizedRecord.testCaseId || (mode === 'user' ? 'TC-USR-001' : 'TC-ADM-001'),
        sanitizedRecord.modul || (mode === 'user' ? 'Portal Siswa' : 'Manajemen Pengguna'),
        sanitizedRecord.fitur || (mode === 'user' ? 'Akses Kursus' : 'Kelola Akun'),
        sanitizedRecord.tipeUji || 'Happy-Path',
        sanitizedRecord.severity || 'Critical',
        sanitizedRecord.tujuanPengujian || sanitizedRecord.scenario || 'Verifikasi pengujian sistem',
        sanitizedRecord.preCondition || 'Kredensial valid',
        sanitizedRecord.testData || '-',
        sanitizedRecord.testSteps || '1. Akses halaman\n2. Verifikasi fungsi',
        sanitizedRecord.expectedResult || 'Hasil sesuai spesifikasi bisnis',
        actualResultFormatted,
        evidenceFormatted, // Kolom M: Kosong jika Pass, Terisi jika Fail
      ],
    ];

    await client.sheets.spreadsheets.values.append({
      spreadsheetId: client.spreadsheetId,
      range: `${tabName}!B:M`,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values },
    });

    console.log(`📊 [Google Sheets API] Sukses sinkronisasi ke tab "${tabName}"! (Evidence: ${evidenceFormatted ? 'Terisi Bukti' : 'KOSONG Sesuai v3.1'})`);
    return { success: true, mode: client.mode };
  } catch (error) {
    console.error(`⚠️ [Google Sheets Error]:`, error.message);
    return { success: false, mode: 'error', error: error.message };
  }
}

/**
 * Sinkronisasi Kumpulan Test Cases Sekaligus (Batch Sync)
 * Mengirim seluruh data dalam 1 HTTP request ke Webhook untuk kecepatan & efisiensi maksimal
 */
export async function syncBatchTestCases(records, mode) {
  if (!Array.isArray(records) || records.length === 0) return { success: true, count: 0 };

  const targetMode = mode || (records[0] ? detectPlatformMode(records[0]) : 'admin');
  const targetSheetName = targetMode === 'user' 
    ? (process.env.GOOGLE_SHEET_TAB_USER || 'Test Case (User)') 
    : (process.env.GOOGLE_SHEET_TAB_ADMIN || 'Test Case (Admin)');

  console.log(`\n🚀 [Batch Sync] Memproses ${records.length} test cases untuk Mode: ${targetMode.toUpperCase()} (Sheet: "${targetSheetName}")...`);

  // 1. Simpan cadangan lokal ke CSV
  for (const r of records) {
    const isPass = r.status === 'PASS' || r.actualResult === '[ Sesuai ]';
    recordLocalCsv({
      ...r,
      mode: targetMode,
      evidence: isPass ? '' : (r.evidence || '')
    }, targetMode);
  }

  // 2. Kirim via Webhook (Single Batch POST Call)
  const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();
  if (webhookUrl && webhookUrl.startsWith('http')) {
    try {
      const sanitizedRecords = records.map(r => {
        const isPass = r.status === 'PASS' || r.actualResult === '[ Sesuai ]';
        return {
          ...r,
          mode: targetMode,
          targetSheet: r.targetSheet || targetSheetName,
          actualResult: isPass ? '[ Sesuai ]' : (r.actualResult || '[ Tidak Sesuai ]'),
          evidence: isPass ? '' : (r.evidence || r.errorMessage || '')
        };
      });

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'batch_update',
          mode: targetMode,
          targetSheet: targetSheetName,
          records: sanitizedRecords
        })
      });

      const result = await response.json();
      if (result.status === 'success') {
        console.log(`📊 [Batch Sync Sukses] Total: ${result.totalProcessed}, Updated: ${result.totalUpdated}, Created: ${result.totalCreated}`);
        return { success: true, details: result };
      } else {
        console.warn(`⚠️ [Batch Sync Respon]:`, result);
        return { success: false, error: result.message };
      }
    } catch (err) {
      console.error(`❌ [Batch Sync Error]:`, err.message);
      return { success: false, error: err.message };
    }
  }

  return { success: true, mode: 'local-only' };
}

/**
 * Membaca daftar testcase dari Google Spreadsheet
 * Mendukung pembacaan per mode: 'admin', 'user', atau 'all'
 */
export async function fetchTestCases(filters = {}) {
  const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();
  const mode = filters.mode || 'admin';

  if (webhookUrl && webhookUrl.startsWith('http')) {
    try {
      const query = new URLSearchParams({ action: 'get_test_cases', ...filters }).toString();
      const res = await fetch(`${webhookUrl}?${query}`);
      const json = await res.json();
      if (json.status === 'success') {
        const count = json.total || (Array.isArray(json.data) ? json.data.length : 0);
        console.log(`📥 [Google Sheets Webhook] Berhasil menarik ${count} test case (Mode: ${mode}).`);
        return json.data;
      }
    } catch (e) {
      console.warn('Gagal membaca testcase via Webhook:', e.message);
    }
  }

  const client = getGoogleAuthClient();
  const defaultTab = mode === 'user' 
    ? (process.env.GOOGLE_SHEET_TAB_USER || 'Test Case (User)') 
    : (process.env.GOOGLE_SHEET_TAB_ADMIN || 'Test Case (Admin)');
  const tabName = (filters.targetSheet || defaultTab).trim();

  if (client) {
    try {
      const response = await client.sheets.spreadsheets.values.get({
        spreadsheetId: client.spreadsheetId,
        range: `${tabName}!B4:M`,
      });
      const rows = response.data.values || [];
      return rows.map((r, idx) => ({
        domain: mode,
        sheet: tabName,
        row: idx + 4,
        testCaseId: r[0] || '',
        modul: r[1] || '',
        fitur: r[2] || '',
        tipeUji: r[3] || '',
        severity: r[4] || '',
        tujuanPengujian: r[5] || '',
        preCondition: r[6] || '',
        testData: r[7] || '',
        testSteps: r[8] || '',
        expectedResult: r[9] || '',
        actualResult: r[10] || '',
        evidence: r[11] || '',
      }));
    } catch (err) {
      console.warn(`Gagal membaca testcase via API (${tabName}):`, err.message);
    }
  }

  return [];
}

/**
 * Membaca Error Report (READ-ONLY) untuk Admin atau User
 */
export async function fetchErrorReports(filters = {}) {
  const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();
  const mode = filters.mode || 'admin';

  if (webhookUrl && webhookUrl.startsWith('http')) {
    try {
      const query = new URLSearchParams({ action: 'get_error_reports', mode: mode }).toString();
      const res = await fetch(`${webhookUrl}?${query}`);
      const json = await res.json();
      if (json.status === 'success') {
        console.log(`📥 [Error Report (${mode.toUpperCase()}) - READ-ONLY] Berhasil membaca ${json.total} laporan bug.`);
        return json.data;
      }
    } catch (e) {
      console.warn('Gagal membaca Error Report:', e.message);
    }
  }
  return [];
}
