import { test, expect } from '@playwright/test';
import { StudentRegisterPage } from '../../src/pages/user/StudentRegisterPage.js';
import { reportTestResult } from '../../src/sheets/sheetsSync.js';

test.describe('Root User: Pendaftaran Siswa Mandiri (https://sekolahbengkel.boostlab.id/register)', () => {
  let startTime;

  test.beforeEach(() => {
    startTime = Date.now();
  });

  test('TC-USR-REG-001: Verifikasi Ketersediaan & Validitas Form Pendaftaran Siswa Mandiri', async ({ page }) => {
    let status = 'FAIL';
    let notes = '';
    let evidenceFile = '';
    let registerPage;

    try {
      console.log('\n===============================================================');
      console.log('📝 [ROOT USER] VERIFIKASI FORM REGISTRASI SISWA BARU');
      console.log('Target Website: https://sekolahbengkel.boostlab.id/register');
      console.log('Target Sheet: Test Case User');
      console.log('===============================================================');

      registerPage = new StudentRegisterPage(page);
      await registerPage.goto();
      await registerPage.verifyRegisterFormReady();

      status = 'PASS';
      evidenceFile = ''; // STANDARD v3.1: Kosong jika Pass
      notes = 'Formulir pendaftaran siswa mandiri aktif dan siap menerima pendaftaran baru.';
    } catch (err) {
      status = 'FAIL';
      notes = `Error: ${err.message}`;

      const errPath = `reports/user/screenshots/BUG-USR-REG-${Date.now()}.png`;
      await page.screenshot({ path: errPath, fullPage: true }).catch(() => {});
      evidenceFile = errPath;
      throw err;
    } finally {
      await reportTestResult({
        mode: 'user',
        targetSheet: 'Test Case User',
        timestamp: new Date().toLocaleString('id-ID'),
        testCaseId: 'TC-USR-REG-001',
        modul: 'Portal Siswa - Autentikasi & Pendaftaran',
        fitur: 'Form Registrasi Mandiri Siswa (/register)',
        tipeUji: 'Functional',
        severity: 'High',
        scenario: 'Pemeriksaan kesiapan formulir registrasi calon siswa baru di portal publik',
        tujuanPengujian: 'Memastikan calon siswa dapat mengakses halaman register tanpa kendala teknis',
        preCondition: 'Pengunjung umum mengakses halaman /register',
        testData: 'URL: https://sekolahbengkel.boostlab.id/register',
        testSteps: '1. Buka halaman /register\n2. Verifikasi tombol Daftar aktif\n3. Verifikasi input form nama, email, password siap',
        expectedResult: 'Formulir registrasi siswa terbuka dan seluruh input interaktif',
        actualResult: status === 'PASS' ? '[ Sesuai ]' : '[ Tidak Sesuai ]',
        status: status,
        evidence: evidenceFile,
        durationMs: Date.now() - startTime,
        notes: notes,
      });
    }
  });
});
