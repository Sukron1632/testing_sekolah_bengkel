import { expect } from '@playwright/test';

export class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    // Selektor universal kompatibel dengan Material-UI (LMS Boostlab) & server HTML biasa
    this.emailInput = page.locator('input[type="email"], input#email, input[name="email"], input[name="username"]').first();
    this.passwordInput = page.locator('input[type="password"], input#password, input[name="password"]').first();
    this.submitButton = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Masuk"), button#btnLogin').first();
  }

  /**
   * Navigasi ke URL Login Admin
   * @param {string} [customUrl]
   */
  async goto(customUrl) {
    let target = customUrl || process.env.ADMIN_BASE_URL || '/login';
    console.log(`🌐 [LoginPage] Navigasi ke: ${target}`);
    await this.page.goto(target, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  /**
   * Melakukan proses otentikasi Admin
   * @param {string} [email]
   * @param {string} [password]
   */
  async login(email, password) {
    const adminEmail = email || process.env.ADMIN_EMAIL || process.env.USER_EMAIL || 'admin@bengkel.com';
    const adminPass = password || process.env.ADMIN_PASSWORD || process.env.USER_PASSWORD || 'AdminBengkel2026!';

    console.log(`🔑 [LoginPage] Memasukkan kredensial admin: ${adminEmail}`);
    await this.emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.emailInput.fill(adminEmail);
    await this.passwordInput.fill(adminPass);
    await this.submitButton.click();
  }

  /**
   * Memastikan admin berhasil masuk ke area terproteksi
   */
  async expectLoggedIn() {
    // Tunggu URL berubah bukan lagi di /login, atau tunggu elemen dashboard muncul
    await expect(this.page).not.toHaveURL(/\/login$/, { timeout: 15000 });
    console.log(`✅ [LoginPage] Berhasil login! URL saat ini: ${this.page.url()}`);
  }
}
