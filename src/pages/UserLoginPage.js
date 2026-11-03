import { expect } from '@playwright/test';

export class UserLoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.emailInput = page.locator('input[type="email"], input#userEmail, input[name="email"], input[name="username"]').first();
    this.passwordInput = page.locator('input[type="password"], input#userPassword, input[name="password"]').first();
    this.submitButton = page.locator('button[type="submit"], button#btnUserLogin, button:has-text("Login"), button:has-text("Masuk")').first();
  }

  async goto(customUrl) {
    let target = customUrl || process.env.USER_BASE_URL || '/user/login';
    console.log(`🌐 [UserLoginPage] Navigasi ke portal user: ${target}`);
    await this.page.goto(target, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  async login(email, password) {
    const userEmail = email || process.env.USER_EMAIL || 'user@bengkel.com';
    const userPass = password || process.env.USER_PASSWORD || 'UserBengkel2026!';

    console.log(`👤 [UserLoginPage] Mencoba login pengguna: ${userEmail}`);
    await this.emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.emailInput.fill(userEmail);
    await this.passwordInput.fill(userPass);
    await this.submitButton.click();
  }

  async expectLoggedIn() {
    await expect(this.page).not.toHaveURL(/\/login$/, { timeout: 15000 });
    console.log(`✅ [UserLoginPage] Sukses masuk ke Portal Pengguna! URL: ${this.page.url()}`);
  }
}
