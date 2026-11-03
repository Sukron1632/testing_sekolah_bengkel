import { test, expect } from '@playwright/test';
import { PublicLandingPage } from '../../src/pages/user/PublicLandingPage.js';
import { reportTestResult } from '../../src/sheets/sheetsSync.js';

test.describe('Root User / Public: Portal Pengunjung & Siswa (https://sekolahbengkel.boostlab.id)', () => {
  let startTime;

  test.beforeEach(() => {
    startTime = Date.now();
  });

  test('TC-USR-PUB-001: Verifikasi Akses Landing Page Publik & Elemen Navigasi Sekolah Bengkel', async ({ page }) => {
    let status = 'FAIL';
    let notes = '';
    let evidenceFile = '';
    let publicPage;

    try {
      console.log('\n===============================================================');
      console.log('🌐 [ROOT USER] VERIFIKASI LANDING PAGE SEKOLAH BENGKEL');
      console.log('Target Website: https://sekolahbengkel.boostlab.id/');
      console.log('Target Sheet: Test Case User');
      console.log('===============================================================');

      publicPage = new PublicLandingPage(page);
      await publicPage.goto();
      await publicPage.expectLandingLoaded();
      await publicPage.verifyNavigationLinks();

      const courseCount = await publicPage.getAvailableCourseCount();
      console.log(`📊 [Portal Siswa] Jumlah kelas publik terdeteksi: ${courseCount}`);

      status = 'PASS';
      evidenceFile = ''; // STANDARD v3.1: Kosong jika Pass
      notes = `Landing page aktif, navigasi lengkap, terdeteksi ${courseCount} kelas publik.`;
    } catch (err) {
      status = 'FAIL';
      notes = `Error: ${err.message}`;

      try {
        if (publicPage) {
          evidenceFile = await publicPage.captureEvidence('ERROR_PublicMode');
        } else {
          const errPath = `reports/user/screenshots/BUG-PUB-001-${Date.now()}.png`;
          await page.screenshot({ path: errPath, fullPage: true });
          evidenceFile = errPath;
        }
      } catch (e) {
        evidenceFile = `Error capturing screenshot: ${e.message}`;
      }

      throw err;
    } finally {
      const durationMs = Date.now() - startTime;

      // Kirim hasil spesifik ke Sheet "Test Case User"
      await reportTestResult({
        mode: 'user',
        targetSheet: 'Test Case User',
        timestamp: new Date().toLocaleString('id-ID'),
        testCaseId: 'TC-USR-PUB-001',
        modul: 'Portal Publik & Katalog Kursus',
        fitur: 'Landing Page & Navigasi Utama',
        tipeUji: 'Smoke',
        severity: 'Medium',
        scenario: 'Akses Pengunjung Umum ke Landing Page Sekolah Bengkel',
        tujuanPengujian: 'Memastikan landing page publik dapat diakses normal dengan informasi brand dan navigasi lengkap',
        preCondition: 'Pengunjung umum mengakses URL portal https://sekolahbengkel.boostlab.id/',
        testData: 'URL: https://sekolahbengkel.boostlab.id/',
        testSteps: '1. Akses URL portal\n2. Verifikasi brand logo\n3. Verifikasi ketersediaan link Course & Masuk\n4. Hitung kartu kelas',
        expectedResult: 'Landing page berhasil dimuat dengan komponen UI lengkap',
        actualResult: status === 'PASS' ? '[ Sesuai ]' : '[ Tidak Sesuai ]',
        status: status,
        evidence: evidenceFile,
        durationMs: durationMs,
        notes: notes,
      });
    }
  });
});
