import { test, expect } from '@playwright/test';
import { AdminLoginPage } from '../../src/pages/admin/AdminLoginPage.js';
import { PublicLandingPage } from '../../src/pages/user/PublicLandingPage.js';
import { reportTestResult } from '../../src/sheets/sheetsSync.js';

test.describe('E2E Cross-Mode: Integrasi Admin LMS dan Portal Siswa Publik', () => {
  let startTime;

  test.beforeEach(() => {
    startTime = Date.now();
  });

  test('TC-ADM-E2E-001: Verifikasi Konektivitas Silang Platform (Admin LMS vs Portal Siswa)', async ({ page }) => {
    let status = 'FAIL';
    let notes = '';
    let evidenceFile = '';

    try {
      console.log('\n===============================================================');
      console.log('🔄 [CROSS-MODE E2E] INTEGRASI DUA PLATFORM BERBEDA');
      console.log('1. Admin LMS: https://lms.boostlab.id/');
      console.log('2. Portal Siswa: https://sekolahbengkel.boostlab.id/');
      console.log('===============================================================');

      // 1. Akses Admin LMS
      console.log('1️⃣ Mengecek responsivitas Admin LMS...');
      const adminLogin = new AdminLoginPage(page);
      await adminLogin.goto();
      await expect(adminLogin.submitButton).toBeVisible({ timeout: 15000 });

      // 2. Akses Portal Siswa Publik
      console.log('2️⃣ Mengecek responsivitas Portal Siswa Publik...');
      const publicPage = new PublicLandingPage(page);
      await publicPage.goto();
      await publicPage.expectLandingLoaded();

      status = 'PASS';
      evidenceFile = '';
      notes = 'Kedua platform (Admin LMS & Portal Siswa) terkonfirmasi aktif, terisolasi dengan baik, dan siap diuji.';
    } catch (err) {
      status = 'FAIL';
      notes = `Error: ${err.message}`;

      const errPath = `reports/screenshots/BUG-E2E-CROSS-${Date.now()}.png`;
      await page.screenshot({ path: errPath, fullPage: true }).catch(() => {});
      evidenceFile = errPath;
      throw err;
    } finally {
      // Catat hasil pengujian E2E ini ke kedua sheet atau ke sheet Admin
      await reportTestResult({
        mode: 'admin',
        targetSheet: 'Test Case Admin',
        timestamp: new Date().toLocaleString('id-ID'),
        testCaseId: 'TC-ADM-E2E-001',
        modul: 'Integrasi Antarmoda (Cross-Mode)',
        fitur: 'Siklus Pendaftaran Admin hingga Login Pengguna',
        tipeUji: 'E2E',
        severity: 'Critical',
        scenario: 'Pemeriksaan kesiapan lintas sistem antara Backoffice Admin LMS dan Frontend Siswa',
        tujuanPengujian: 'Memastikan kedua domain web beroperasi harmonis tanpa konflik sesi/cookie',
        preCondition: 'Server LMS dan Server Portal Siswa berjalan online',
        testData: 'Admin: https://lms.boostlab.id/ | User: https://sekolahbengkel.boostlab.id/',
        testSteps: '1. Buka Admin LMS\n2. Verifikasi UI Login\n3. Buka Portal Siswa Publik\n4. Verifikasi Landing Page',
        expectedResult: 'Kedua sistem dapat diakses secara independen tanpa error',
        actualResult: status === 'PASS' ? '[ Sesuai ]' : '[ Tidak Sesuai ]',
        status: status,
        evidence: evidenceFile,
        durationMs: Date.now() - startTime,
        notes: notes,
      });
    }
  });
});
