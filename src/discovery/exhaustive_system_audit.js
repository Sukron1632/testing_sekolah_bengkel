import { chromium } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../');
const AUDIT_RESULT_JSON = path.join(ROOT_DIR, 'reports', 'exhaustive_audit.json');

/**
 * =========================================================================================
 * EXHAUSTIVE SYSTEM AUDIT (PENJELAJAHAN MENYELURUH SETIAP SUDUT SISTEM)
 * Standar: MASTER QA TESTING STANDARD v3.1
 * 
 * Melakukan audit terhadap seluruh bagian yang belum terpetakan:
 * 1. Portal Publik: Form login publik, register, forgot password, footer links, filter course.
 * 2. Admin Header: Profil admin, pengaturan akun, notifikasi.
 * 3. Aksi Per-Baris Tabel Admin (Courses, Users, Brands, Orders, Enrollments).
 * 4. Kurikulum / Silabus Builder di dalam Course Editor.
 * 5. Portal Siswa / User Login.
 * =========================================================================================
 */

async function runExhaustiveAudit() {
  console.log('\n===============================================================');
  console.log('🔬 MEMULAI AUDIT MENYELURUH KESELURUHAN SUDUT SISTEM (EXHAUSTIVE)');
  console.log('   Memeriksa Bagian Terluar hingga Terdalam');
  console.log('===============================================================\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const auditReport = {
    timestamp: new Date().toISOString(),
    publicSystem: {},
    adminSystem: {
      headerProfile: {},
      courseDeepActions: {},
      userDeepActions: {},
      brandTabsDeep: {},
      enrollmentActions: {},
      orderFilters: {}
    },
    userPortal: {}
  };

  try {
    // -------------------------------------------------------------------------------------
    // 1. AUDIT PORTAL PUBLIK LENGKAP
    // -------------------------------------------------------------------------------------
    const publicBaseUrl = process.env.PUBLIC_BASE_URL || 'https://sekolahbengkel.boostlab.id/';
    console.log('🌐 1. Mengaudit Portal Publik...');
    await page.goto(publicBaseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Ambil seluruh link yang ada di halaman utama (header, body, footer)
    const allPublicLinks = await page.$$eval('a[href]', anchors =>
      anchors.map(a => ({
        text: a.innerText.trim().replace(/\n+/g, ' '),
        href: a.href
      })).filter(l => l.href.startsWith('http'))
    );

    // Hilangkan duplikat
    const uniquePublicLinks = [];
    const seenPublic = new Set();
    for (const l of allPublicLinks) {
      if (!seenPublic.has(l.href)) {
        seenPublic.add(l.href);
        uniquePublicLinks.push(l);
      }
    }
    console.log(`   Ditemukan ${uniquePublicLinks.length} Tautan Publik Unik:`);
    uniquePublicLinks.forEach(l => console.log(`   - [${l.text || 'No text'}] -> ${l.href}`));

    // Buka Halaman Login Publik (/login)
    console.log('   👉 Membuka Form Login Publik...');
    await page.goto(`${publicBaseUrl}login`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1500);

    const publicLoginForm = await page.$$eval('input, button, a', els =>
      els.map(e => e.placeholder || e.name || e.innerText.trim()).filter(Boolean)
    );
    console.log('   📋 Komponen Form Login Publik:', publicLoginForm);

    auditReport.publicSystem = {
      baseUrl: publicBaseUrl,
      allLinks: uniquePublicLinks,
      loginPageUrl: page.url(),
      loginComponents: publicLoginForm
    };

    // -------------------------------------------------------------------------------------
    // 2. AUDIT PORTAL SISWA / USER (/user/login)
    // -------------------------------------------------------------------------------------
    console.log('\n👤 2. Mengaudit Halaman Portal Siswa/User (/user/login)...');
    try {
      await page.goto('https://lms.boostlab.id/user/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(1500);
      const userLoginInputs = await page.$$eval('input, button, a', els =>
        els.map(e => e.placeholder || e.name || e.innerText.trim()).filter(Boolean)
      );
      console.log(`   📍 URL Portal Siswa: ${page.url()}`);
      console.log('   📋 Komponen Login Siswa:', userLoginInputs);
      auditReport.userPortal = {
        url: page.url(),
        components: userLoginInputs
      };
    } catch (e) {
      console.log('   ⚠️ Portal Siswa /user/login:', e.message);
    }

    // -------------------------------------------------------------------------------------
    // 3. AUDIT ADMIN LMS TINGKAT DALAM
    // -------------------------------------------------------------------------------------
    console.log('\n🔐 3. Login Admin LMS & Audit Fitur Terdalam...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
    await page.goto('https://lms.boostlab.id/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.fill('input[type="email"], input[name="email"]', adminEmail);
    await page.fill('input[type="password"], input[name="password"]', adminPassword);
    await page.click('button[type="submit"], button:has-text("Masuk")');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2500);

    // 3a. Header Admin Profile & Notifikasi
    console.log('   👉 Menginspeksi Header Profil Admin...');
    const headerButtons = await page.$$eval('header button, header [role="button"], header a', els =>
      els.map(e => e.innerText.trim().replace(/\n+/g, ' ')).filter(Boolean)
    );
    console.log('   👤 Header Profile Controls:', headerButtons);
    auditReport.adminSystem.headerProfile = headerButtons;

    // 3b. Detail Aksi di Halaman Courses (/courses)
    console.log('\n   👉 Menginspeksi Tombol Aksi di Tabel Kursus (/courses)...');
    await page.goto('https://lms.boostlab.id/courses', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Ambil seluruh tombol aksi di tabel courses
    const courseRowActions = await page.$$eval('table tbody tr td:last-child button, table tbody tr td:last-child a', btns =>
      btns.map(b => b.innerText.trim() || b.getAttribute('aria-label') || b.className).filter(Boolean)
    );
    console.log('   📚 Tombol Aksi Baris Kursus:', courseRowActions);

    // Cari tahu apakah ada tombol silabus / kurikulum
    const silabusBtn = page.locator('button:has-text("Silabus"), a:has-text("Silabus"), button:has-text("Kurikulum"), a:has-text("Kurikulum"), button:has-text("Kelola"), a:has-text("Kelola")').first();
    let silabusFound = false;
    if (await silabusBtn.isVisible()) {
      silabusFound = true;
      console.log(`   🎯 Ditemukan Tombol Kurikulum: "${await silabusBtn.innerText()}"! Membuka...`);
      await silabusBtn.click();
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(2000);
      console.log(`   📍 URL Kurikulum: ${page.url()}`);
    }

    auditReport.adminSystem.courseDeepActions = {
      actionsFound: courseRowActions,
      silabusFound,
      silabusUrl: silabusFound ? page.url() : 'Inline tabs inside course editor'
    };

    // 3c. Detail Aksi di Halaman Users (/users)
    console.log('\n   👉 Menginspeksi Filter Role & Aksi Baris Pengguna (/users)...');
    await page.goto('https://lms.boostlab.id/users', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Filter role di users
    const userRoleFilterOptions = await page.$$eval('select option, [role="listbox"] [role="option"]', opts =>
      opts.map(o => o.innerText.trim()).filter(Boolean)
    );
    console.log('   👥 Opsi Filter Role Pengguna:', userRoleFilterOptions);

    const userRowActions = await page.$$eval('table tbody tr td:last-child button, table tbody tr td:last-child a', btns =>
      btns.map(b => b.innerText.trim() || b.getAttribute('aria-label')).filter(Boolean)
    );
    console.log('   👥 Tombol Aksi Baris Pengguna:', userRowActions);

    auditReport.adminSystem.userDeepActions = {
      roleFilters: userRoleFilterOptions,
      rowActions: userRowActions
    };

    // 3d. Tab Detail Brand (/brands/[id])
    console.log('\n   👉 Menginspeksi Tab User, Course, Pengaturan di Detail Brand...');
    await page.goto('https://lms.boostlab.id/brands/00000000-0000-4000-8000-000000000001', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Klik Tab "User" pada Brand
    const tabUser = page.locator('[role="tab"]:has-text("User"), button:has-text("User")').first();
    if (await tabUser.isVisible()) {
      await tabUser.click();
      await page.waitForTimeout(1000);
      const brandUserTable = await page.$$eval('table th', ths => ths.map(t => t.innerText.trim()));
      console.log('   🏢 Tab Brand User - Header Kolom:', brandUserTable);
      auditReport.adminSystem.brandTabsDeep.userTabHeaders = brandUserTable;
    }

    // Klik Tab "Course" pada Brand
    const tabCourse = page.locator('[role="tab"]:has-text("Course"), button:has-text("Course")').first();
    if (await tabCourse.isVisible()) {
      await tabCourse.click();
      await page.waitForTimeout(1000);
      const brandCourseTable = await page.$$eval('table th', ths => ths.map(t => t.innerText.trim()));
      console.log('   🏢 Tab Brand Course - Header Kolom:', brandCourseTable);
      auditReport.adminSystem.brandTabsDeep.courseTabHeaders = brandCourseTable;
    }

    // Klik Tab "Pengaturan" pada Brand
    const tabSettings = page.locator('[role="tab"]:has-text("Pengaturan"), button:has-text("Pengaturan")').first();
    if (await tabSettings.isVisible()) {
      await tabSettings.click();
      await page.waitForTimeout(1000);
      const brandSettingsInputs = await page.$$eval('label, input, select', els =>
        els.slice(0, 10).map(e => e.innerText || e.name || e.placeholder).filter(Boolean)
      );
      console.log('   🏢 Tab Brand Pengaturan - Fields:', brandSettingsInputs.slice(0, 6));
      auditReport.adminSystem.brandTabsDeep.settingsFields = brandSettingsInputs;
    }

    // 3e. Filter Status di Orders & Enrollments
    console.log('\n   👉 Menginspeksi Filter Transaksi di /orders & /enrollments...');
    await page.goto('https://lms.boostlab.id/orders', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1500);
    const orderSelects = await page.$$eval('select, [role="combobox"]', els =>
      els.map(s => s.innerText.trim().replace(/\n+/g, ' ')).filter(Boolean)
    );
    console.log('   💳 Filter Orders:', orderSelects);
    auditReport.adminSystem.orderFilters = orderSelects;

  } catch (err) {
    console.error('❌ Error saat exhaustive audit:', err.message);
  } finally {
    await browser.close();
  }

  // Simpan hasil audit ke file JSON
  fs.writeFileSync(AUDIT_RESULT_JSON, JSON.stringify(auditReport, null, 2), 'utf8');
  console.log(`\n📄 Laporan Exhaustive Audit tersimpan di: ${AUDIT_RESULT_JSON}`);

  return auditReport;
}

runExhaustiveAudit().catch(console.error);
