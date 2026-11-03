import { expect } from '@playwright/test';

/**
 * Page Object Model: Admin Login (LMS Boostlab)
 * Website: https://lms.boostlab.id/login
 */
export class AdminLoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.emailInput = page.locator('input[type="email"], input#email, input[name="email"], input[name="username"]').first();
    this.passwordInput = page.locator('input[type="password"], input#password, input[name="password"]').first();
    this.submitButton = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Masuk"), button#btnLogin').first();
  }

  /**
   * Navigasi ke URL Login Admin LMS
   * @param {string} [customUrl]
   */
  async goto(customUrl) {
    let target = customUrl || process.env.ADMIN_BASE_URL || 'https://lms.boostlab.id/login';
    console.log(`🌐 [AdminLoginPage] Navigasi ke Admin LMS: ${target}`);
    await this.page.goto(target, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  /**
   * Melakukan proses otentikasi Admin
   * @param {string} [email]
   * @param {string} [password]
   */
  async login(email, password) {
    const adminEmail = email || process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPass = password || process.env.ADMIN_PASSWORD || 'ChangeMe123!';

    console.log(`🔑 [AdminLoginPage] Memasukkan kredensial admin: ${adminEmail}`);
    await this.emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.emailInput.fill(adminEmail);
    await this.passwordInput.fill(adminPass);
    await this.submitButton.click();
  }

  /**
   * Memastikan admin berhasil masuk ke dashboard LMS
   */
  async expectLoggedIn() {
    await expect(this.page).not.toHaveURL(/\/login$/, { timeout: 15000 });
    console.log(`✅ [AdminLoginPage] Berhasil login Admin! URL: ${this.page.url()}`);
  }
}

// Alias untuk backwards compatibility
export const LoginPage = AdminLoginPage;
