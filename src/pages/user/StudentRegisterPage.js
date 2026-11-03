import { expect } from '@playwright/test';

/**
 * Page Object Model: Pendaftaran Siswa Baru (Self-Registration)
 * Website: https://sekolahbengkel.boostlab.id/register
 */
export class StudentRegisterPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.inputName = page.getByRole('textbox', { name: /Nama Lengkap/i }).or(page.locator('input[name*="name"], input#name')).first();
    this.inputEmail = page.getByRole('textbox', { name: /Email/i }).or(page.locator('input[type="email"], input#email')).first();
    this.inputPassword = page.locator('input[type="password"], input[name="password"], input#password').first();
    this.inputPhone = page.locator('input[name="phone"], input[name="phoneNumber"], input#phone').first();
    this.btnDaftar = page.getByRole('button', { name: /Kirim Verifikasi Email|Daftar|Register/i }).or(page.locator('button[type="submit"]')).first();
  }

  async goto(customUrl) {
    const target = customUrl || 'https://sekolahbengkel.boostlab.id/register';
    console.log(`🌐 [StudentRegisterPage] Navigasi ke halaman pendaftaran siswa: ${target}`);
    await this.page.goto(target, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  async verifyRegisterFormReady() {
    await expect(this.btnDaftar).toBeVisible({ timeout: 15000 });
    console.log('✅ [StudentRegisterPage] Formulir pendaftaran siswa aktif & siap digunakan.');
  }
}
