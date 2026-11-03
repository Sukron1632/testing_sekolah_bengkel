import { expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCREENSHOTS_DIR = path.resolve(__dirname, '../../reports/screenshots');

export class PublicPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Selektor Header / Navbar Publik
    this.brandLogo = page.locator('header, nav, a:has-text("Sekolah Bengkel"), :text("Sekolah Bengkel")').first();
    this.navCourse = page.locator('nav a:has-text("Course"), header a:has-text("Course"), a[href*="course"]').first();
    this.btnMasuk = page.locator('nav a:has-text("Masuk"), header a:has-text("Masuk"), button:has-text("Masuk")').first();

    // Selektor Hero Section
    this.heroSection = page.locator('main, section, :text("Mulai Belajar")').first();
    this.btnMulaiBelajar = page.locator('a:has-text("Mulai Belajar"), button:has-text("Mulai Belajar")').first();

    // Selektor Course Cards Publik
    this.courseCards = page.locator(':text("FREE"), a:has-text("Course"), [class*="card"]');

    // Selektor Footer
    this.footer = page.locator('footer, :text("Radiatorsprings")').first();
  }

  /**
   * Membuka halaman utama publik
   * @param {string} [customUrl]
   */
  async gotoLanding(customUrl) {
    const targetUrl = customUrl || process.env.PUBLIC_BASE_URL || 'https://sekolahbengkel.boostlab.id/';
    console.log(`🌐 [PublicPage] Mengakses Landing Page Publik: ${targetUrl}`);
    await this.page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await this.page.waitForTimeout(2000);
  }

  /**
   * Verifikasi elemen-elemen utama landing page publik
   */
  async verifyLandingElements() {
    console.log('🔍 [PublicPage] Memverifikasi elemen antarmuka landing page publik...');
    
    // Verifikasi Title Halaman
    const title = await this.page.title();
    console.log(`   - Page Title: "${title}"`);
    expect(title.length).toBeGreaterThan(0);

    // Verifikasi Brand
    await expect(this.brandLogo).toBeVisible({ timeout: 10000 });
    console.log('   - Brand "Sekolah Bengkel" tampil aktif');

    // Verifikasi Tombol Navigasi Course & Masuk
    if (await this.navCourse.isVisible()) {
      console.log('   - Menu "Course" tampil di navigasi');
    }
    if (await this.btnMasuk.isVisible()) {
      console.log('   - Tombol "Masuk" tampil di navigasi');
    }
  }

  /**
   * Memverifikasi katalog kursus publik yang tersedia
   */
  async verifyCoursesAvailable() {
    console.log('📚 [PublicPage] Memverifikasi ketersediaan kartu kursus publik...');
    const count = await this.courseCards.count();
    console.log(`   - Ditemukan ${count} elemen kursus / kelas publik.`);
    expect(count).toBeGreaterThan(0);
  }

  /**
   * Menguji klik tombol navigasi Masuk dari halaman publik
   */
  async clickMasuk() {
    console.log('🔑 [PublicPage] Mengklik tombol "Masuk" menuju portal otentikasi...');
    await this.btnMasuk.click();
    await this.page.waitForTimeout(2000);
    console.log(`   - URL setelah klik Masuk: ${this.page.url()}`);
  }

  /**
   * Mengambil screenshot bukti pengujian
   * @param {string} testName
   */
  async captureEvidence(testName = 'public_evidence') {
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
