import { test, expect } from '@playwright/test';
import { StudentLoginPage } from '../../src/pages/user/StudentLoginPage.js';
import { StudentDashboardPage } from '../../src/pages/user/StudentDashboardPage.js';
import { reportTestResult } from '../../src/sheets/sheetsSync.js';

test.describe('Root User: Portal Akses Siswa / Mekanik (https://sekolahbengkel.boostlab.id)', () => {
  let startTime;

  test.beforeEach(() => {
    startTime = Date.now();
  });

  test('TC-USR-AUTH-001: Verifikasi Akses Login & Dashboard Portal Siswa', async ({ page }) => {
    const userEmail = process.env.USER_EMAIL || 'siswa@example.com';
    const userPassword = process.env.USER_PASSWORD || 'Password123!';
    let status = 'FAIL';
    let notes = '';
    let evidenceFile = '';
    let studentDashboard;

    try {
      console.log('\n===============================================================');
      console.log('👤 [ROOT USER] VERIFIKASI LOGIN PORTAL SISWA');
      console.log('Target Website: https://sekolahbengkel.boostlab.id/login');
      console.log('Target Sheet: Test Case User');
      console.log('===============================================================');

      const studentLogin = new StudentLoginPage(page);
      await studentLogin.goto();

      // Verifikasi form login siswa muncul
      await expect(studentLogin.emailInput).toBeVisible({ timeout: 15000 });
      await expect(studentLogin.submitButton).toBeVisible({ timeout: 15000 });
      console.log('✅ [Portal Siswa] Halaman login siswa berhasil dimuat.');

      if (process.env.USER_EMAIL && process.env.USER_PASSWORD) {
        await studentLogin.login(userEmail, userPassword);
        await studentLogin.expectLoggedIn();

        studentDashboard = new StudentDashboardPage(page);
        await studentDashboard.verifyProfileDetails({ email: userEmail });
      } else {
        console.log('ℹ️ [Portal Siswa] Kredensial siswa live belum diisi di .env, verifikasi form login berhasil.');
      }

      status = 'PASS';
      evidenceFile = ''; // STANDARD v3.1: Kosong jika Pass
      notes = `Halaman login siswa siap dan terverifikasi di ${studentLogin.page.url()}`;
    } catch (err) {
      status = 'FAIL';
      notes = `Error: ${err.message}`;

      try {
        if (studentDashboard) {
          evidenceFile = await studentDashboard.captureEvidence(`ERROR_UserMode_${userEmail.replace(/[^a-zA-Z0-9]/g, '_')}`);
        } else {
          const errPath = `reports/user/screenshots/BUG-USR-001-${Date.now()}.png`;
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
        testCaseId: 'TC-USR-AUTH-001',
        modul: 'Portal Siswa - Autentikasi & Pendaftaran',
        fitur: 'Login Siswa ke Portal (/login)',
        tipeUji: 'Sanity',
        severity: 'Critical',
        scenario: 'Akses Siswa ke Halaman Login Portal Sekolah Bengkel',
        tujuanPengujian: 'Memastikan siswa dapat mengakses halaman login dan elemen form autentikasi tersedia',
        preCondition: 'Akses internet stabil ke https://sekolahbengkel.boostlab.id/login',
        testData: `User Email: ${userEmail}`,
        testSteps: '1. Buka halaman login siswa\n2. Verifikasi form email dan password\n3. Verifikasi tombol Masuk aktif',
        expectedResult: 'Form login siswa tampil lengkap dan dapat diisi',
        actualResult: status === 'PASS' ? '[ Sesuai ]' : '[ Tidak Sesuai ]',
        status: status,
        evidence: evidenceFile,
        durationMs: durationMs,
        notes: notes,
      });
    }
  });
});
