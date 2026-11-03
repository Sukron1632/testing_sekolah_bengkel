import { expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

/**
 * Page Object Model: Dashboard Siswa / Portal Pengguna
 * Website: https://sekolahbengkel.boostlab.id/
 */
export class StudentDashboardPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.userMenu = page.locator('[aria-label="User menu"], [class*="avatar"], button:has-text("Profil")').first();
    this.myCoursesSection = page.locator('text=/Kursus Saya|My Courses|Kelas Saya/i').first();
    this.profileCard = page.locator('[class*="profile"], [class*="user-card"]').first();
  }

  async verifyProfileDetails(expectedData = {}) {
    console.log('👤 [StudentDashboard] Memverifikasi data dashboard siswa...');
    if (expectedData.email) {
      const emailElement = this.page.locator(`text=${expectedData.email}`).first();
      if (await emailElement.isVisible()) {
        console.log(`✅ [StudentDashboard] Email siswa terkonfirmasi: ${expectedData.email}`);
      }
    }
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
export const UserDashboardPage = StudentDashboardPage;
