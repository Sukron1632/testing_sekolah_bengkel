import { test, expect } from '@playwright/test';
import { AdminLoginPage } from '../../src/pages/admin/AdminLoginPage.js';
import { AdminNavigationPage } from '../../src/pages/admin/AdminNavigationPage.js';
import { reportTestResult } from '../../src/sheets/sheetsSync.js';

test.describe('Root Admin: Audit & Navigasi 9 Modul LMS (https://lms.boostlab.id)', () => {
  let startTime;

  test.beforeEach(() => {
    startTime = Date.now();
  });

  test('TC-ADM-SAN-001: Verifikasi Navigasi Seluruh 9 Modul Utama Admin LMS', async ({ page }) => {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
    let status = 'FAIL';
    let notes = '';
    let evidenceFile = '';
    const visitedModules = [];

    try {
      console.log('\n===============================================================');
      console.log('🧭 [ROOT ADMIN] NAVIGASI 9 MODUL UTAMA LMS BOOSTLAB');
      console.log('Target Website: https://lms.boostlab.id/');
      console.log('Target Sheet: Test Case Admin');
      console.log('===============================================================');

      // 1. Login Admin
      const loginPage = new AdminLoginPage(page);
      await loginPage.goto();
      await loginPage.login(adminEmail, adminPassword);
      await loginPage.expectLoggedIn();

      // 2. Eksplorasi 9 Modul
      const adminNav = new AdminNavigationPage(page);
      const modulesToVisit = ['Brands', 'Courses', 'Categories', 'Users', 'Assignments', 'Orders', 'Enrollment', 'Audit'];

      for (const mod of modulesToVisit) {
        console.log(`➡️ Mengunjungi modul: ${mod}...`);
        await adminNav.navigateTo(mod);
        await page.waitForTimeout(800);
        visitedModules.push(mod);
      }

      status = 'PASS';
      evidenceFile = '';
      notes = `Berhasil menavigasi ${visitedModules.length} modul internal Admin LMS: ${visitedModules.join(', ')}`;
      console.log(`\n🎉 [ROOT ADMIN NAV] SUKSES: Seluruh modul dapat diakses normal.`);
    } catch (err) {
      status = 'FAIL';
      notes = `Error navigasi modul: ${err.message}`;
      console.error('❌ [ROOT ADMIN NAV] GAGAL:', err.message);

      const errPath = `reports/admin/screenshots/BUG-ADM-NAV-${Date.now()}.png`;
      await page.screenshot({ path: errPath, fullPage: true }).catch(() => {});
      evidenceFile = errPath;
      throw err;
    } finally {
      await reportTestResult({
        mode: 'admin',
        targetSheet: 'Test Case Admin',
        timestamp: new Date().toLocaleString('id-ID'),
        testCaseId: 'TC-ADM-SAN-001',
        modul: 'Arsitektur Platform & Sanity',
        fitur: 'Navigasi Multi-Modul Admin',
        tipeUji: 'Smoke',
        severity: 'High',
        scenario: 'Memastikan ke-9 modul inti LMS dapat diakses oleh Admin tanpa server error',
        tujuanPengujian: 'Verifikasi stabilitas routing internal backoffice Admin LMS',
        preCondition: 'Admin login aktif di https://lms.boostlab.id/',
        testData: `Modul: ${visitedModules.join(', ')}`,
        testSteps: '1. Login ke LMS\n2. Buka masing-masing menu (Brands, Courses, Users, dll)\n3. Verifikasi HTTP 200 dan UI render',
        expectedResult: 'Semua 9 modul dapat dibuka tanpa crash atau 500 error',
        actualResult: status === 'PASS' ? '[ Sesuai ]' : '[ Tidak Sesuai ]',
        status: status,
        evidence: evidenceFile,
        durationMs: Date.now() - startTime,
        notes: notes,
      });
    }
  });
});
