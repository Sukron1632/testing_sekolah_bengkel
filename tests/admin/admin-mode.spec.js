import { test, expect } from '@playwright/test';
import { AdminLoginPage } from '../../src/pages/admin/AdminLoginPage.js';
import { AdminUserManagementPage } from '../../src/pages/admin/AdminUserManagementPage.js';
import { generateRealisticUserData } from '../../src/data-generator/geminiGenerator.js';
import { reportTestResult } from '../../src/sheets/sheetsSync.js';

test.describe('Root Admin: Manajemen Pengguna Bengkel & Sekolah (https://lms.boostlab.id)', () => {
  let startTime;

  test.beforeEach(() => {
    startTime = Date.now();
  });

  test('TC-ADM-001: Admin Berhasil Membuat User Baru Menggunakan Gemini AI', async ({ page }) => {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
    let status = 'FAIL';
    let notes = '';
    let evidenceFile = '';
    let userData = null;
    let userMgmt;

    try {
      console.log('\n--- [ROOT ADMIN] GENERATE DATA VIA GEMINI AI ---');
      userData = await generateRealisticUserData({
        scenario: 'Perekrutan Mekanik Senior Spesialis Mesin Diesel & Injeksi',
        role: 'Mekanik Senior',
        department: 'Operasional Bengkel',
      });

      console.log('\n--- [ROOT ADMIN] LOGIN KE SISTEM LMS (https://lms.boostlab.id/) ---');
      const loginPage = new AdminLoginPage(page);
      await loginPage.goto();
      await loginPage.login(adminEmail, adminPassword);
      await loginPage.expectLoggedIn();

      console.log('\n--- [ROOT ADMIN] MENDAFTARKAN PENGGUNA BARU ---');
      userMgmt = new AdminUserManagementPage(page);
      await userMgmt.gotoUsersPage();
      await userMgmt.openCreateUserForm();
      await userMgmt.fillUserForm(userData);
      await userMgmt.submitUserForm();

      console.log('\n--- [ROOT ADMIN] VERIFIKASI KEHADIRAN PENGGUNA ---');
      await userMgmt.verifyUserCreated(userData);

      // STANDAR v3.1: Pengujian BERHASIL -> Kolom Evidence KOSONG
      status = 'PASS';
      evidenceFile = '';
      notes = `Sukses membuat user: ${userData.fullName} (${userData.email}) via ${userData.source}`;
    } catch (err) {
      status = 'FAIL';
      notes = `Error: ${err.message}`;

      // STANDAR v3.1: Simpan evidence HANYA ketika ditemukan error
      try {
        if (userMgmt) {
          evidenceFile = await userMgmt.captureEvidence(`ERROR_AdminMode_${userData ? userData.username : 'Unknown'}`);
        } else {
          const errPath = `reports/admin/screenshots/BUG-ADM-001-${Date.now()}.png`;
          await page.screenshot({ path: errPath, fullPage: true });
          evidenceFile = errPath;
        }
      } catch (e) {
        evidenceFile = `Error capturing screenshot: ${e.message}`;
      }

      throw err;
    } finally {
      const durationMs = Date.now() - startTime;

      // Kirim hasil ke Sheet "Test Case Admin"
      await reportTestResult({
        mode: 'admin',
        targetSheet: 'Test Case Admin',
        timestamp: new Date().toLocaleString('id-ID'),
        testCaseId: 'TC-ADM-001',
        modul: 'Manajemen Pengguna LMS',
        fitur: 'Pendaftaran User / Mekanik',
        tipeUji: 'Happy-Path',
        severity: 'Critical',
        scenario: 'Pendaftaran Pengguna Baru oleh Admin dengan Data Realistis Gemini AI',
        tujuanPengujian: 'Memastikan Admin berhasil mendaftarkan pengguna baru dengan data tervalidasi AI',
        preCondition: 'Admin login di https://lms.boostlab.id/ dengan hak akses kelola user',
        testData: userData ? `Email: ${userData.email}, Role: ${userData.role}` : 'Kredensial Gemini AI',
        testSteps: '1. Buka formulir tambah user\n2. Masukkan data profil\n3. Simpan data\n4. Cari & verifikasi user pada tabel',
        expectedResult: 'Pengguna baru berhasil tersimpan dan tampil pada daftar tabel',
        actualResult: status === 'PASS' ? '[ Sesuai ]' : '[ Tidak Sesuai ]',
        status: status,
        evidence: evidenceFile,
        durationMs: durationMs,
        notes: notes,
      });
    }
  });
});
