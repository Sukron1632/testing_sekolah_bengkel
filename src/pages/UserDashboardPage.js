import { expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCREENSHOTS_DIR = path.resolve(__dirname, '../../reports/screenshots');

export class UserDashboardPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.fullNameHeader = page.locator('#userFullName');
    this.emailDisplay = page.locator('#userEmailDisplay');
    this.roleDisplay = page.locator('#userRoleDisplay');
    this.deptDisplay = page.locator('#userDeptDisplay');
    this.btnLogout = page.locator('#btnLogoutUser, a:has-text("Keluar")');
  }

  async verifyProfileDetails(expectedData) {
    console.log(`🔍 [UserDashboardPage] Memverifikasi data profil di portal: ${expectedData.email}`);
    
    if (expectedData.fullName) {
      await expect(this.fullNameHeader).toContainText(expectedData.fullName, { timeout: 8000 });
    }
    
    if (expectedData.email) {
      await expect(this.emailDisplay).toContainText(expectedData.email, { timeout: 8000 });
    }

    if (expectedData.role) {
      await expect(this.roleDisplay).toContainText(expectedData.role, { timeout: 8000 });
    }

    console.log('🎉 [UserDashboardPage] Profil pengguna terverifikasi sesuai!');
  }

  async captureEvidence(testName = 'user_portal_evidence') {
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
