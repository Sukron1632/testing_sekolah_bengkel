import { expect } from '@playwright/test';

/**
 * Page Object Model: Portal Siswa / Pengguna Login
 * Website: https://sekolahbengkel.boostlab.id/login
 */
export class StudentLoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.emailInput = page.locator('input[type="email"], input#userEmail, input[name="email"], input[name="username"]').first();
    this.passwordInput = page.locator('input[type="password"], input#userPassword, input[name="password"]').first();
    this.submitButton = page.locator('button[type="submit"], button#btnUserLogin, button:has-text("Login"), button:has-text("Masuk")').first();
    this.linkRegister = page.locator('a[href*="/register"], a:has-text("Daftar"), a:has-text("Register")').first();
  }

  async goto(customUrl) {
    let target = customUrl || process.env.USER_BASE_URL || 'https://sekolahbengkel.boostlab.id/login';
    if (!target.includes('/login')) target = `${target.replace(/\/$/, '')}/login`;
    console.log(`🌐 [StudentLoginPage] Navigasi ke login siswa: ${target}`);
    await this.page.goto(target, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  async login(email, password) {
    const userEmail = email || process.env.USER_EMAIL || 'siswa@example.com';
    const userPass = password || process.env.USER_PASSWORD || 'Password123!';

    console.log(`👤 [StudentLoginPage] Mencoba login siswa: ${userEmail}`);
    await this.emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.emailInput.fill(userEmail);
    await this.passwordInput.fill(userPass);
    await this.submitButton.click();
  }

  async expectLoggedIn() {
    await expect(this.page).not.toHaveURL(/\/login$/, { timeout: 15000 });
    console.log(`✅ [StudentLoginPage] Sukses masuk ke Portal Siswa! URL: ${this.page.url()}`);
  }
}

// Alias untuk backwards compatibility
export const UserLoginPage = StudentLoginPage;
