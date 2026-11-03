import { expect } from '@playwright/test';

/**
 * Page Object Model: Admin LMS Navigation & Module Discovery
 * Website: https://lms.boostlab.id/
 * 
 * Meliputi 9 Menu Utama Admin LMS:
 * 1. Dashboard
 * 2. Brands
 * 3. Audit Log
 * 4. Courses (plus Curriculum Builder)
 * 5. Kategori
 * 6. Users
 * 7. Review Assignment
 * 8. Orders
 * 9. Enrollment
 */
export class AdminNavigationPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.baseUrl = process.env.ADMIN_BASE_URL ? process.env.ADMIN_BASE_URL.replace(/\/login.*$/, '') : 'https://lms.boostlab.id';

    // Sidebar navigation locators
    this.navDashboard = page.locator('a[href="/"], a[href="/dashboard"], [role="menuitem"]:has-text("Dashboard")').first();
    this.navBrands = page.locator('a[href*="/brands"], [role="menuitem"]:has-text("Brand")').first();
    this.navAuditLog = page.locator('a[href*="/audit"], [role="menuitem"]:has-text("Audit Log")').first();
    this.navCourses = page.locator('a[href*="/courses"], [role="menuitem"]:has-text("Courses")').first();
    this.navCategories = page.locator('a[href*="/categories"], [role="menuitem"]:has-text("Kategori")').first();
    this.navUsers = page.locator('a[href*="/users"], [role="menuitem"]:has-text("Users")').first();
    this.navAssignments = page.locator('a[href*="/assignments"], a[href*="/review"], [role="menuitem"]:has-text("Review Assignment")').first();
    this.navOrders = page.locator('a[href*="/orders"], [role="menuitem"]:has-text("Orders")').first();
    this.navEnrollment = page.locator('a[href*="/enrollment"], [role="menuitem"]:has-text("Enrollment")').first();
  }

  async navigateTo(menuName) {
    const targetPath = {
      dashboard: '/',
      brands: '/brands',
      audit: '/audit-logs',
      courses: '/courses',
      categories: '/categories',
      users: '/users',
      assignments: '/assignments',
      orders: '/orders',
      enrollment: '/enrollments'
    }[menuName.toLowerCase()] || `/${menuName.toLowerCase()}`;

    console.log(`🧭 [AdminNav] Membuka modul Admin LMS: ${menuName} (${this.baseUrl}${targetPath})`);
    await this.page.goto(`${this.baseUrl}${targetPath}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  async verifyModuleHeader(expectedKeyword) {
    const heading = this.page.locator(`h1, h2, h3, [class*="header"], [class*="title"]:has-text("${expectedKeyword}")`).first();
    await expect(heading).toBeVisible({ timeout: 15000 });
    console.log(`✅ [AdminNav] Modul ${expectedKeyword} terkonfirmasi aktif!`);
  }
}
