import { expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

/**
 * Page Object Model: Admin User Management (LMS Boostlab)
 * Website: https://lms.boostlab.id/users
 */
export class AdminUserManagementPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Navigasi & Aksi
    this.menuUsers = page.locator('a[href*="/users"], button:has-text("Users"), [role="menuitem"]:has-text("Users")').first();
    this.btnTambahUser = page.locator('button:has-text("Tambah User"), button:has-text("Tambah User / Mentor"), button:has-text("Add User"), button#btnAddUser').first();

    // Form Tambah Pengguna
    this.inputFullName = page.locator('input[name="fullName"], input[name="name"], input#name').first();
    this.inputEmail = page.locator('input[name="email"], input#email').first();
    this.inputUsername = page.locator('input[name="username"], input#username').first();
    this.inputPassword = page.locator('input[name="password"], input#password').first();
    this.selectRole = page.locator('select[name="role"], [role="combobox"][name*="role"], div[aria-haspopup="listbox"]').first();
    this.inputPhone = page.locator('input[name="phone"], input[name="phoneNumber"], input#phone').first();
    this.btnSimpan = page.locator('button[type="submit"], button:has-text("Simpan"), button:has-text("Save"), button:has-text("Create")').first();

    // Notifikasi & Feedback
    this.toastSuccess = page.locator('.toast-success, [role="alert"]:has-text("berhasil"), [role="status"]:has-text("success")').first();
    this.userTable = page.locator('table, [role="table"]').first();
  }

  async gotoUsersPage() {
    console.log('📍 [AdminUserManagement] Mengakses halaman Users...');
    if (await this.menuUsers.isVisible()) {
      await this.menuUsers.click();
    } else {
      const baseUrl = process.env.ADMIN_BASE_URL ? process.env.ADMIN_BASE_URL.replace(/\/login.*$/, '') : 'https://lms.boostlab.id';
      await this.page.goto(`${baseUrl}/users`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    }
  }

  async openCreateUserForm() {
    console.log('➕ [AdminUserManagement] Membuka modal/form tambah user...');
    await this.btnTambahUser.waitFor({ state: 'visible', timeout: 15000 });
    await this.btnTambahUser.click();
  }

  async fillUserForm(userData) {
    console.log(`📝 [AdminUserManagement] Mengisi formulir dengan data pengguna: ${userData.fullName}`);

    if (await this.inputFullName.isVisible()) {
      await this.inputFullName.fill(userData.fullName);
    }
    if (await this.inputEmail.isVisible()) {
      await this.inputEmail.fill(userData.email);
    }
    if (await this.inputUsername.isVisible() && userData.username) {
      await this.inputUsername.fill(userData.username);
    }
    if (await this.inputPassword.isVisible() && userData.password) {
      await this.inputPassword.fill(userData.password);
    }
    if (await this.inputPhone.isVisible() && userData.phone) {
      await this.inputPhone.fill(userData.phone);
    }

    if (await this.selectRole.isVisible() && userData.role) {
      try {
        const tagName = await this.selectRole.evaluate(el => el.tagName.toLowerCase());
        if (tagName === 'select') {
          await this.selectRole.selectOption({ label: userData.role }).catch(async () => {
            await this.selectRole.selectOption({ value: userData.role.toLowerCase() });
          });
        } else {
          await this.selectRole.click();
          const option = this.page.locator(`[role="option"]:has-text("${userData.role}"), li:has-text("${userData.role}")`).first();
          await option.click();
        }
      } catch (e) {
        console.warn('Dropdown role tidak spesifik, lanjut tanpa memilih role:', e.message);
      }
    }
  }

  async submitUserForm() {
    console.log('💾 [AdminUserManagement] Menyimpan data user...');
    await this.btnSimpan.click();
  }

  async verifyUserCreated(userData) {
    console.log(`🔍 [AdminUserManagement] Memverifikasi apakah ${userData.email} terdaftar...`);
    const searchInput = this.page.locator('input[placeholder*="Cari"], input[type="search"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill(userData.email);
      await this.page.keyboard.press('Enter');
      await this.page.waitForTimeout(1000);
    }

    const userCell = this.page.locator(`text=${userData.email}`).first();
    await expect(userCell).toBeVisible({ timeout: 15000 });
    console.log(`✅ [AdminUserManagement] Pengguna ${userData.fullName} (${userData.email}) berhasil ditemukan!`);
  }

  async captureEvidence(filenamePrefix) {
    const reportsDir = path.resolve(process.cwd(), 'reports', 'admin', 'screenshots');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }
    const screenshotPath = path.join(reportsDir, `${filenamePrefix}_${Date.now()}.png`);
    await this.page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`📸 [Evidence Admin] Screenshot disimpan: ${screenshotPath}`);
    return screenshotPath;
  }
}

// Alias untuk backwards compatibility
export const UserManagementPage = AdminUserManagementPage;
