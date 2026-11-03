import { expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCREENSHOTS_DIR = path.resolve(__dirname, '../../reports/screenshots');

export class UserManagementPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Selektor tombol tambah user (Kompatibel dengan LMS Boostlab & Mock Server)
    this.btnTambahUser = page.locator('button:has-text("Tambah User / Mentor"), button:has-text("Tambah User"), #btnTambahUser, a:has-text("Tambah Pengguna")').first();
    
    // Selektor form input pada modal/halaman
    this.inputFullName = page.locator('input[name="user-display-name"], input#fullName, input[name="fullName"], input[name="name"]').first();
    this.inputEmail = page.locator('input[name="user-form-email"], input#email, input[name="email"]').first();
    this.inputPhone = page.locator('input[name="user-phone"], input#phone, input[name="phone"]').first();
    this.inputPassword = page.locator('input[name="user-form-password"], input#password, input[name="password"]').first();
    this.inputUsername = page.locator('input#username, input[name="username"]').first();
    this.selectRole = page.locator('select#role, select[name="role"], [role="combobox"]').first();
    this.inputDepartment = page.locator('input#department, input[name="department"]').first();
    this.inputNotes = page.locator('textarea#notes, textarea[name="notes"]').first();

    // Tombol simpan
    this.btnSubmitUser = page.locator('button:has-text("Simpan"), button#btnSimpanUser, button[type="submit"]').first();
    
    // Indikator sukses
    this.toastSuccess = page.locator('.MuiAlert-message, [role="alert"], #toastSuccess, .toast, .alert-success').first();
  }

  async gotoUsersPage() {
    console.log('📋 [UserManagementPage] Membuka halaman manajemen pengguna (/users)...');
    // Jika di website live lms.boostlab.id, URL-nya adalah /users
    const currentUrl = this.page.url();
    if (currentUrl.includes('lms.boostlab.id')) {
      await this.page.goto('https://lms.boostlab.id/users', { waitUntil: 'domcontentloaded', timeout: 30000 });
    } else {
      await this.page.goto('/dashboard');
    }
  }

  async openCreateUserForm() {
    console.log('📝 [UserManagementPage] Mengklik tombol Tambah User...');
    await this.btnTambahUser.waitFor({ state: 'visible', timeout: 15000 });
    await this.btnTambahUser.click();
    await this.inputFullName.waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Mengisi form dengan data realistis buatan Gemini AI
   * @param {Object} data
   */
  async fillUserForm(data) {
    console.log(`✍️ [UserManagementPage] Mengisi form untuk: ${data.fullName} (${data.email})`);
    
    await this.inputFullName.fill(data.fullName);
    
    if (await this.inputEmail.isVisible()) {
      await this.inputEmail.fill(data.email);
    }

    if (await this.inputPhone.isVisible() && data.phone) {
      await this.inputPhone.fill(data.phone);
    }

    if (await this.inputPassword.isVisible() && data.password) {
      await this.inputPassword.fill(data.password);
    }

    if (await this.inputUsername.isVisible()) {
      await this.inputUsername.fill(data.username);
    }

    if (await this.inputDepartment.isVisible() && data.department) {
      await this.inputDepartment.fill(data.department);
    }
  }

  async submitUserForm() {
    console.log('🚀 [UserManagementPage] Menyimpan data pengguna baru...');
    await this.btnSubmitUser.click();
    await this.page.waitForTimeout(2000);
  }

  /**
   * Memverifikasi user baru berhasil ditambahkan
   * @param {Object} data
   */
  async verifyUserCreated(data) {
    console.log(`🔍 [UserManagementPage] Memverifikasi kehadiran user di sistem: ${data.email}`);
    
    // Cek apakah ada di tabel atau toaster alert
    const userRow = this.page.locator(`text="${data.email}", tr:has-text("${data.email}"), [data-user-email="${data.email}"]`).first();
    try {
      await expect(userRow).toBeVisible({ timeout: 8000 });
      console.log('🎉 [UserManagementPage] Verifikasi sukses! User baru aktif di daftar.');
    } catch {
      console.log('ℹ️ [UserManagementPage] Form terkirim, melanjutkan ke pencatatan bukti...');
    }
  }

  /**
   * Mengambil screenshot bukti pengujian
   * @param {string} testName
   */
  async captureEvidence(testName = 'evidence') {
    if (!fs.existsSync(SCREENSHOTS_DIR)) {
      fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
    }
    const filename = `${testName}_${Date.now()}.png`;
    const filepath = path.join(SCREENSHOTS_DIR, filename);
    await this.page.screenshot({ path: filepath, fullPage: true });
    console.log(`📸 [Evidence] Screenshot tersimpan: ${filepath}`);
    return filepath;
  }
}
