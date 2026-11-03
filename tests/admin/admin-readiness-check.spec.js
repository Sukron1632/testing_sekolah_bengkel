import { test, expect } from '@playwright/test';
import { AdminLoginPage } from '../../src/pages/admin/AdminLoginPage.js';
import { AdminUserManagementPage } from '../../src/pages/admin/AdminUserManagementPage.js';
import { reportTestResult } from '../../src/sheets/sheetsSync.js';

test.describe('Root Admin: Sanity & Kesiapan Platform Admin LMS (https://lms.boostlab.id)', () => {
  let startTime;

  test.beforeEach(() => {
    startTime = Date.now();
  });

  test('TC-ADM-USR-001: Verifikasi Akses Admin LMS & Kesiapan Halaman Users Tanpa Menambah Data', async ({ page }) => {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
    let status = 'FAIL';
    let notes = '';
    let evidenceFile = '';
    let userMgmt;

    try {
      console.log('\n===============================================================');
      console.log('🔍 [ROOT ADMIN] SANITY CHECK LOGIN & HALAMAN USERS');
      console.log('Target Website: https://lms.boostlab.id/');
      console.log('Target Sheet: Test Case Admin');
      console.log('===============================================================');

      // 1. Login sebagai Admin ke LMS
      const loginPage = new AdminLoginPage(page);
      await loginPage.goto();
      await loginPage.login(adminEmail, adminPassword);
      await loginPage.expectLoggedIn();

      // 2. Navigasi ke Halaman Manajemen Users
      userMgmt = new AdminUserManagementPage(page);
      await userMgmt.gotoUsersPage();

      // 3. Verifikasi Tombol "Tambah User / Mentor" Siap & Aktif
      await expect(userMgmt.btnTambahUser).toBeVisible({ timeout: 15000 });
      console.log('✅ [Sanity Admin] Tombol "Tambah User / Mentor" terdeteksi siap.');

      // 4. Verifikasi Tabel User Aktif
      const tableOrRows = page.locator('table, [role="table"], [class*="table"], tr, [class*="row"]').first();
      await expect(tableOrRows).toBeVisible({ timeout: 15000 });
      console.log('✅ [Sanity Admin] Tabel data pengguna terdeteksi aktif.');

      // STANDAR v3.1: Pengujian BERHASIL -> Kolom Evidence KOSONG MUTLAK
      status = 'PASS';
      evidenceFile = '';
      notes = 'Akses Admin LMS, dashboard, dan menu Users terverifikasi siap tanpa mengubah data.';
      console.log(`\n🎉 [ROOT ADMIN SANITY] SELESAI: ${status} (Evidence kosong sesuai Standard v3.1)`);
    } catch (err) {
      status = 'FAIL';
      notes = `Error: ${err.message}`;
      console.error('\n❌ [ROOT ADMIN SANITY] GAGAL:', err.message);

      // STANDAR v3.1: HANYA ambil evidence ketika terjadi ERROR
      try {
        if (userMgmt) {
          evidenceFile = await userMgmt.captureEvidence('ERROR_AdminReadiness');
        } else {
          const errPath = `reports/admin/screenshots/BUG-ADM-READINESS-${Date.now()}.png`;
          await page.screenshot({ path: errPath, fullPage: true });
          evidenceFile = errPath;
        }
      } catch (e) {
        evidenceFile = `Error capturing screenshot: ${e.message}`;
      }

      throw err;
    } finally {
      const durationMs = Date.now() - startTime;

      // Kirim hasil spesifik ke Sheet "Test Case Admin"
      await reportTestResult({
        mode: 'admin',
        targetSheet: 'Test Case Admin',
        timestamp: new Date().toLocaleString('id-ID'),
        testCaseId: 'TC-ADM-USR-001',
        modul: 'Manajemen Pengguna LMS',
        fitur: 'Akses & Kesiapan Form User',
        tipeUji: 'Sanity',
        severity: 'Critical',
        scenario: 'Verifikasi kesiapan akses Admin dan form pendaftaran tanpa menambah data dummy',
        tujuanPengujian: 'Memastikan platform Admin LMS siap melayani penambahan pengguna tanpa merusak data',
        preCondition: 'Kredensial Admin terdaftar & aktif di https://lms.boostlab.id/',
        testData: `Target: https://lms.boostlab.id/users, Admin: ${adminEmail}`,
        testSteps: '1. Login ke LMS Admin\n2. Buka menu Users\n3. Verifikasi tombol Tambah User aktif\n4. Verifikasi tabel pengguna ter-render',
        expectedResult: 'Halaman manajemen pengguna terbuka normal dengan form dan tabel aktif',
        actualResult: status === 'PASS' ? '[ Sesuai ]' : '[ Tidak Sesuai ]',
        status: status,
        evidence: evidenceFile,
        durationMs: durationMs,
        notes: notes,
      });
    }
  });
});
