import { expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

/**
 * Page Object Model: Portal Publik & Landing Page Siswa
 * Website: https://sekolahbengkel.boostlab.id/
 */
export class PublicLandingPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Header & Navigasi
    this.brandLogo = page.locator('header img, a[href="/"] img, header').first();
    this.navCourses = page.locator('header a[href*="/course"], header a:has-text("Course"), header a:has-text("Kursus")').first();
    this.btnMasuk = page.locator('header a[href*="/login"], header button:has-text("Masuk"), header a:has-text("Masuk")').first();
    this.btnDaftar = page.locator('header a[href*="/register"], header button:has-text("Daftar"), header a:has-text("Daftar")').first();

    // Elemen Hero & Katalog
    this.heroHeading = page.locator('h1, h2, [class*="hero"]').first();
    this.courseCards = page.locator('[class*="card"], [class*="course-item"], a[href*="/course/"]');
    this.badgesFree = page.locator('text=/FREE|Gratis/i');
  }

  async goto(customUrl) {
    const target = customUrl || process.env.PUBLIC_BASE_URL || 'https://sekolahbengkel.boostlab.id/';
    console.log(`🌐 [PublicLandingPage] Navigasi ke Landing Page Siswa/Publik: ${target}`);
    await this.page.goto(target, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  async expectLandingLoaded() {
    await expect(this.brandLogo).toBeVisible({ timeout: 15000 });
    console.log(`✅ [PublicLandingPage] Header & Brand terdeteksi aktif.`);
  }

  async verifyNavigationLinks() {
    console.log('🔍 [PublicLandingPage] Memeriksa link navigasi publik...');
    if (await this.navCourses.isVisible()) {
      console.log('  -> Link "Course" terlihat.');
    }
    if (await this.btnMasuk.isVisible()) {
      console.log('  -> Tombol "Masuk" terlihat.');
    }
    if (await this.btnDaftar.isVisible()) {
      console.log('  -> Tombol "Daftar" terlihat.');
    }
  }

  async getAvailableCourseCount() {
    const count = await this.courseCards.count();
    console.log(`📚 [PublicLandingPage] Ditemukan ${count} kartu kursus di portal publik.`);
    return count;
  }

  async captureEvidence(filenamePrefix) {
    const reportsDir = path.resolve(process.cwd(), 'reports', 'user', 'screenshots');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }
    const screenshotPath = path.join(reportsDir, `${filenamePrefix}_${Date.now()}.png`);
    await this.page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`📸 [Evidence User] Screenshot disimpan: ${screenshotPath}`);
    return screenshotPath;
  }
}

// Alias untuk backwards compatibility
export const PublicPage = PublicLandingPage;
