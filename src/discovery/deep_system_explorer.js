import { chromium } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../');
const DEEP_DISCOVERY_REPORT = path.join(ROOT_DIR, 'reports', 'deep_discovery_map.json');

/**
 * =========================================================================================
 * DEEP SYSTEM EXPLORER (PENJELAJAHAN TINGKAT MENDALAM)
 * Standar: MASTER QA TESTING STANDARD v3.1
 * 
 * Fokus Bagian Terdalam:
 * 1. Public Portal: Detail Halaman Kursus, Silabus/Kurikulum, Profil Mentor, CTA Belajar.
 * 2. Admin LMS:
 *    - Detail & Kurikulum Kursus (/courses/[id])
 *    - Detail Brand & Konfigurasi Multi-Tenant (/brands/[id])
 *    - Filter & Detail Transaksi Orders (/orders)
 *    - Submisi Tugas & Workflow Review Assignment (/assignments/submissions)
 *    - Detail Hak Akses Siswa & Grant Access (/enrollments)
 * =========================================================================================
 */

async function exploreDeepSystem() {
  console.log('\n===============================================================');
  console.log('🔬 MEMULAI PENJELAJAHAN BAGIAN TERDALAM SISTEM (DEEP DISCOVERY)');
  console.log('   Standar: MASTER QA TESTING STANDARD v3.1');
  console.log('   Metode: Navigasi Hierarki Terdalam (Read-Only)');
  console.log('===============================================================\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const deepMap = {
    timestamp: new Date().toISOString(),
    publicCourseDetail: {},
    adminCourseCurriculum: {},
    adminBrandDetail: {},
    adminOrdersDetail: {},
    adminAssignmentsDetail: {},
    adminEnrollmentModal: {}
  };

  try {
    // -------------------------------------------------------------------------------------
    // 1. PUBLIC: DETAIL KURSUS & SILABUS TERDALAM
    // -------------------------------------------------------------------------------------
    console.log('🌐 [1/5] Menjelajahi Bagian Terdalam Kursus Publik...');
    const publicUrl = process.env.PUBLIC_BASE_URL || 'https://sekolahbengkel.boostlab.id/';
    await page.goto(`${publicUrl}courses`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Cari kartu kursus pertama dan klik untuk masuk ke halaman detail
    const firstCourseLink = page.locator('a[href*="/course/"], a[href*="/courses/"], [class*="card"] a').first();
    let courseDetailUrl = '';
    if (await firstCourseLink.isVisible()) {
      courseDetailUrl = await firstCourseLink.getAttribute('href');
      console.log(`   👉 Menemukan tautan detail kursus: ${courseDetailUrl}`);
      await firstCourseLink.click();
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(2000);

      const detailTitle = await page.title();
      const courseHeading = await page.$eval('h1, h2', el => el.innerText.trim()).catch(() => '');
      
      // Deteksi elemen silabus / kurikulum publik
      const curriculumTopics = await page.$$eval('[class*="curriculum"] li, [class*="syllabus"] li, [class*="accordion"], [class*="module"], [class*="lesson"]', els =>
        els.map(e => e.innerText.trim().replace(/\n+/g, ' - ')).filter(Boolean)
      );

      // Deteksi tombol pendaftaran / enroll
      const ctaButtons = await page.$$eval('button, a.btn, [class*="btn"]', btns =>
        btns.map(b => b.innerText.trim()).filter(t => t.match(/mulai|daftar|enroll|masuk|beli/i))
      );

      // Deteksi info mentor
      const mentorInfo = await page.$$eval('[class*="mentor"], [class*="instructor"], [class*="author"]', els =>
        els.map(e => e.innerText.trim()).filter(Boolean)
      );

      deepMap.publicCourseDetail = {
        url: page.url(),
        title: detailTitle,
        heading: courseHeading,
        curriculumTopicsCount: curriculumTopics.length,
        curriculumTopicsSample: curriculumTopics.slice(0, 5),
        ctaButtons: [...new Set(ctaButtons)],
        mentorInfo: mentorInfo.slice(0, 2)
      };

      console.log(`   ✅ Detail Kursus Publik Terpetakan: "${courseHeading}" (${curriculumTopics.length} topik materi terdeteksi)`);
    } else {
      console.log('   ⚠️ Kartu kursus tidak memiliki link href langsung di /courses.');
    }

    // -------------------------------------------------------------------------------------
    // 2. ADMIN LMS: LOGIN
    // -------------------------------------------------------------------------------------
    const adminLoginUrl = process.env.ADMIN_BASE_URL || 'https://lms.boostlab.id/login';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

    console.log('\n🔐 [2/5] Otentikasi Admin ke LMS...');
    await page.goto(adminLoginUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.fill('input[type="email"], input[name="email"], input[name="username"]', adminEmail);
    await page.fill('input[type="password"], input[name="password"]', adminPassword);
    await page.click('button[type="submit"], input[type="submit"], button:has-text("Masuk")');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2500);

    // -------------------------------------------------------------------------------------
    // 3. ADMIN LMS: DETAIL KURIKULUM & EDITOR KURSUS (/courses)
    // -------------------------------------------------------------------------------------
    console.log('\n📚 [3/5] Menjelajahi Kurikulum & Struktur Pembelajaran Kursus Terdalam...');
    await page.goto('https://lms.boostlab.id/courses', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Klik tombol Detail / Kelola pada baris kursus pertama
    const btnDetailCourse = page.locator('table tbody tr a, table tbody tr button:has-text("Detail"), table tbody tr a:has-text("Detail"), table tbody tr button').first();
    if (await btnDetailCourse.isVisible()) {
      const btnText = await btnDetailCourse.innerText().catch(() => 'Aksi');
      console.log(`   👉 Membuka editor/detail kursus via: "${btnText}"...`);
      await btnDetailCourse.click();
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(2500);

      const courseEditorUrl = page.url();
      const courseTabs = await page.$$eval('[role="tablist"] [role="tab"], nav[class*="tabs"] a, [class*="tab"] button', tabs =>
        tabs.map(t => t.innerText.trim()).filter(Boolean)
      );

      // Cari modul, sesi, atau daftar pelajaran
      const sessionModules = await page.$$eval('[class*="section"], [class*="module"], [class*="accordion"], table tr', rows =>
        rows.slice(0, 10).map(r => r.innerText.trim().replace(/\n+/g, ' | ')).filter(Boolean)
      );

      deepMap.adminCourseCurriculum = {
        url: courseEditorUrl,
        title: await page.title(),
        detectedTabs: [...new Set(courseTabs)],
        sessionModulesCount: sessionModules.length,
        sessionModulesSample: sessionModules.slice(0, 4)
      };

      console.log(`   ✅ Kurikulum Kursus Terpetakan: URL: ${courseEditorUrl}`);
      console.log(`      Tabs:`, courseTabs);
      console.log(`      Sampel Sesi:`, sessionModules.slice(0, 2));
    }

    // -------------------------------------------------------------------------------------
    // 4. ADMIN LMS: DETAIL BRAND & PENGATURAN MULTI-TENANT (/brands)
    // -------------------------------------------------------------------------------------
    console.log('\n🏢 [4/5] Menjelajahi Konfigurasi Detail Brand / Tenant...');
    await page.goto('https://lms.boostlab.id/brands', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const btnDetailBrand = page.locator('table tbody tr button:has-text("Detail"), table tbody tr a:has-text("Detail")').first();
    if (await btnDetailBrand.isVisible()) {
      console.log('   👉 Membuka Detail Brand pertama...');
      await btnDetailBrand.click();
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(2000);

      const brandDetailUrl = page.url();
      const brandTabs = await page.$$eval('[role="tablist"] [role="tab"], [class*="tab"]', tabs =>
        tabs.map(t => t.innerText.trim()).filter(Boolean)
      );

      const brandFormInputs = await page.$$eval('input, select, textarea', inputs =>
        inputs.slice(0, 15).map(i => i.placeholder || i.name || i.id || i.type)
      );

      deepMap.adminBrandDetail = {
        url: brandDetailUrl,
        title: await page.title(),
        tabs: [...new Set(brandTabs)],
        inputControls: [...new Set(brandFormInputs)].filter(Boolean)
      };
      console.log(`   ✅ Detail Brand Terpetakan: ${brandDetailUrl} (${brandFormInputs.length} kontrol input)`);
    }

    // -------------------------------------------------------------------------------------
    // 5. ADMIN LMS: DIALOG GRANT ACCESS PADA ENROLLMENT (/enrollments)
    // -------------------------------------------------------------------------------------
    console.log('\n🎓 [5/5] Menjelajahi Fitur Akses Siswa & Modal Grant Access...');
    await page.goto('https://lms.boostlab.id/enrollments', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const btnGrantAccess = page.locator('button:has-text("Grant Access")').first();
    if (await btnGrantAccess.isVisible()) {
      console.log('   👉 Membuka Dialog Grant Access...');
      await btnGrantAccess.click();
      await page.waitForTimeout(1500);

      const grantFields = await page.$$eval('[role="dialog"] label, .modal label, [role="dialog"] input, [role="dialog"] select', els =>
        els.map(e => (e.innerText || e.placeholder || e.name || '').trim()).filter(Boolean)
      );

      deepMap.adminEnrollmentModal = {
        buttonFound: true,
        dialogFields: [...new Set(grantFields)]
      };
      console.log(`   📋 Field Form Grant Access (${grantFields.length} field):`, grantFields.slice(0, 6));

      // Tutup dialog secara aman (TANPA SUBMIT DATA)
      const btnBatalGrant = page.locator('button:has-text("Batal"), button:has-text("Cancel"), [aria-label="Close"], button:has-text("Tutup")').first();
      if (await btnBatalGrant.isVisible()) {
        await btnBatalGrant.click();
      } else {
        await page.keyboard.press('Escape');
      }
      await page.waitForTimeout(500);
      console.log('   🛡️ Dialog Grant Access ditutup aman tanpa submit.');
    }

  } catch (err) {
    console.error('❌ Terjadi kendala saat deep exploration:', err.message);
  } finally {
    await browser.close();
  }

  // Simpan hasil ke file JSON
  if (!fs.existsSync(path.dirname(DEEP_DISCOVERY_REPORT))) {
    fs.mkdirSync(path.dirname(DEEP_DISCOVERY_REPORT), { recursive: true });
  }
  fs.writeFileSync(DEEP_DISCOVERY_REPORT, JSON.stringify(deepMap, null, 2), 'utf8');
  console.log(`\n📄 Hasil Deep Discovery tersimpan di: ${DEEP_DISCOVERY_REPORT}`);

  return deepMap;
}

exploreDeepSystem().catch(err => {
  console.error('Fatal Deep Discovery Error:', err);
});
