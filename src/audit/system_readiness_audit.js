import { chromium } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchTestCases } from '../sheets/sheetsSync.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../');
const AUDIT_REPORT_PATH = path.join(ROOT_DIR, 'reports', 'phase_transition_audit.json');

/**
 * =========================================================================================
 * PHASE TRANSITION AUDIT: VERIFIKASI KESIAPAN TEKNIS MENUJU FASE EKSEKUSI PENGUJIAN
 * Standar: MASTER QA TESTING STANDARD v3.1 Bagian H
 * =========================================================================================
 */

async function runPhaseTransitionAudit() {
  console.log('\n===============================================================');
  console.log('🔬 AUDIT MENYELURUH KESIAPAN TRANSISI FASE EKSEKUSI TESTING');
  console.log('   Standar: MASTER QA TESTING STANDARD v3.1');
  console.log('===============================================================\n');

  const auditReport = {
    timestamp: new Date().toISOString(),
    endpointsCheck: [],
    geminiAiStatus: {},
    googleSheetsStatus: {},
    baselineHealth: {},
    readinessScore: 0
  };

  // 1. Audit Endpoint Kritis (Public, Admin LMS, User Portal)
  console.log('🌐 1. Mengaudit Aksesibilitas & Respons Seluruh Endpoint Utama...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const endpointsToTest = [
    { name: 'Public Landing Page', url: 'https://sekolahbengkel.boostlab.id/' },
    { name: 'Public Course Catalog', url: 'https://sekolahbengkel.boostlab.id/courses' },
    { name: 'Public Login Portal', url: 'https://sekolahbengkel.boostlab.id/login' },
    { name: 'Public Student Register', url: 'https://sekolahbengkel.boostlab.id/register' },
    { name: 'Admin LMS Login', url: 'https://lms.boostlab.id/login' },
    { name: 'User / Student Login', url: 'https://lms.boostlab.id/user/login' }
  ];

  let passedEndpoints = 0;
  for (const ep of endpointsToTest) {
    try {
      const startTime = Date.now();
      const res = await page.goto(ep.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      const duration = Date.now() - startTime;
      const status = res ? res.status() : 0;
      const isOk = status >= 200 && status < 400;

      if (isOk) passedEndpoints++;

      auditReport.endpointsCheck.push({
        name: ep.name,
        url: ep.url,
        httpStatus: status,
        responseTimeMs: duration,
        status: isOk ? 'ONLINE ✅' : 'ISSUE ⚠️'
      });
      console.log(`   - [${ep.name}] ${ep.url} -> Status ${status} (${duration}ms) ${isOk ? '✅' : '⚠️'}`);
    } catch (e) {
      auditReport.endpointsCheck.push({
        name: ep.name,
        url: ep.url,
        httpStatus: 'ERROR',
        error: e.message,
        status: 'OFFLINE ❌'
      });
      console.log(`   - [${ep.name}] ${ep.url} -> Error: ${e.message} ❌`);
    }
  }

  await browser.close();

  // 2. Audit Kesiapan AI Data Generator
  console.log('\n🤖 2. Mengaudit Kesiapan Dual-Token Gemini AI...');
  const token1 = (process.env.GEMINI_API_KEY_PRIMARY || '').trim();
  const token2 = (process.env.GEMINI_API_KEY_SECONDARY || '').trim();

  auditReport.geminiAiStatus = {
    primaryConfigured: token1.length > 10 && !token1.includes('your-primary'),
    secondaryConfigured: token2.length > 10 && !token2.includes('your-secondary'),
    failoverStrategy: 'Primary -> Secondary -> Local Realistic Generator (Fallback)',
    status: 'READY ✅'
  };
  console.log(`   - Token Utama: ${auditReport.geminiAiStatus.primaryConfigured ? 'Terkonfigurasi' : 'Placeholder'}`);
  console.log(`   - Token Cadangan: ${auditReport.geminiAiStatus.secondaryConfigured ? 'Terkonfigurasi' : 'Placeholder'}`);
  console.log(`   - Mekanisme Failover: ${auditReport.geminiAiStatus.failoverStrategy}`);

  // 3. Audit Status Google Spreadsheet & Standar Evidence v3.1
  console.log('\n📊 3. Mengaudit Baseline di Google Spreadsheet & Kepatuhan Evidence v3.1...');
  try {
    const liveCases = await fetchTestCases();
    const totalCount = liveCases.length;
    const passWithEvidence = liveCases.filter(c => c.actualResult === '[ Sesuai ]' && c.evidence !== '');
    const modules = [...new Set(liveCases.map(c => c.modul))];

    auditReport.googleSheetsStatus = {
      connected: true,
      totalTestCases: totalCount,
      modulesCoveredCount: modules.length,
      evidenceRuleCompliant: passWithEvidence.length === 0,
      violationsCount: passWithEvidence.length,
      status: 'SYNCHRONIZED ✅'
    };

    console.log(`   - Total Test Cases Aktif: ${totalCount} Baris`);
    console.log(`   - Modul Terpetakan: ${modules.length} Modul Bisnis`);
    console.log(`   - Kepatuhan Evidence v3.1: ${passWithEvidence.length === 0 ? '100% Sesuai Aturan (Evidence Kosong jika Pass) ✅' : 'Ada Pelanggaran ⚠️'}`);
  } catch (err) {
    auditReport.googleSheetsStatus = {
      connected: false,
      error: err.message,
      status: 'CONNECTION ERROR ❌'
    };
    console.log(`   - Status Google Sheets: Gagal koneksi (${err.message})`);
  }

  // 4. Hitung Skor Kesiapan Sistem
  const endpointScore = (passedEndpoints / endpointsToTest.length) * 40;
  const aiScore = 30; // Siap dengan fallback
  const sheetScore = auditReport.googleSheetsStatus.connected ? 30 : 0;
  auditReport.readinessScore = Math.round(endpointScore + aiScore + sheetScore);

  console.log('\n===============================================================');
  console.log(`🎯 SKOR KESIAPAN SISTEM MENUJU FASE EKSEKUSI: ${auditReport.readinessScore}% / 100%`);
  console.log('===============================================================\n');

  // Simpan laporan ke JSON
  fs.writeFileSync(AUDIT_REPORT_PATH, JSON.stringify(auditReport, null, 2), 'utf8');

  return auditReport;
}

runPhaseTransitionAudit().catch(console.error);
