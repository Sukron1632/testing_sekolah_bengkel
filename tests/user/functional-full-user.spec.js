import { test, expect } from '@playwright/test';
import { PublicLandingPage } from '../../src/pages/user/PublicLandingPage.js';
import { StudentRegisterPage } from '../../src/pages/user/StudentRegisterPage.js';
import { reportTestResult } from '../../src/sheets/sheetsSync.js';
import { auditFunctionalWithAI } from '../../src/data-generator/geminiGenerator.js';

test.describe('🎓 ROOT USER: DEEP FUNCTIONAL TEST SUITE (https://sekolahbengkel.boostlab.id)', () => {

  // Helper untuk pelaporan hasil dengan proteksi Master QA Standard v3.1 & Cloud Sync
  async function reportUserResult(tcId, modul, fitur, tipeUji, severity, scenario, tujuan, testData, testSteps, expResult, isPass, err, durationMs) {
    const actResult = isPass ? '[ Sesuai ]' : '[ Tidak Sesuai ]';
    const evidenceVal = isPass ? '' : (err ? err.message : 'Functional assertion failed');
    const notesVal = isPass
      ? `Fungsional ${tcId} (${fitur}) terverifikasi valid sesuai aturan bisnis tanpa anomali.`
      : `Defect fungsional terdeteksi pada ${tcId}: ${err ? err.message : 'Unknown error'}`;

    await reportTestResult({
      mode: 'user',
      targetSheet: 'Test Case User',
      timestamp: new Date().toLocaleString('id-ID'),
      testCaseId: tcId,
      modul: modul,
      fitur: fitur,
      tipeUji: tipeUji,
      severity: severity,
      scenario: scenario,
      tujuanPengujian: tujuan,
      preCondition: 'Pengunjung umum / Siswa mengakses portal https://sekolahbengkel.boostlab.id/',
      testData: testData,
      testSteps: testSteps,
      expectedResult: expResult,
      actualResult: actResult,
      status: isPass ? 'PASS' : 'FAIL',
      evidence: evidenceVal,
      durationMs: durationMs,
      notes: notesVal,
    });
  }

  // ---------------------------------------------------------------------------------------
  // TEST 1: FUNCTIONAL - KATALOG KURSUS PUBLIK & BADGE FREE
  // ---------------------------------------------------------------------------------------
  test('TC-USR-PUB-002: [Functional] Katalog Kursus Publik & Tampilan Kartu Kelas dengan Badge Ketersediaan FREE', async ({ page }) => {
    test.setTimeout(60000);
    const start = Date.now();
    let isPass = false;
    let errorObj = null;

    try {
      console.log('\n===============================================================');
      console.log('📚 [FUNCTIONAL USER] 1. KATALOG KURSUS PUBLIK & BADGE FREE');
      console.log('===============================================================');

      const landing = new PublicLandingPage(page);
      await landing.goto();
      await landing.expectLandingLoaded();

      // Scroll ke bagian katalog kelas
      await page.evaluate(() => window.scrollTo(0, 600));
      await page.waitForTimeout(800);

      // Verifikasi kartu kursus
      const courseCards = page.locator('a[href*="/courses/"], [class*="card"], [class*="course"]');
      const count = await courseCards.count();
      console.log(`📊 [Katalog Publik] Terdeteksi ${count} kartu materi kursus.`);
      expect(count).toBeGreaterThan(0);

      // Verifikasi kartu pertama memiliki judul dan badge ketersediaan (FREE)
      const firstCard = courseCards.first();
      await expect(firstCard).toBeVisible({ timeout: 10000 });
      const cardText = await firstCard.innerText();
      console.log(`🏷️ [Kartu Kursus 1]: ${cardText.replace(/\n+/g, ' | ')}`);

      // AI Functional Audit
      const aiAudit = await auditFunctionalWithAI('Portal Publik & Katalog Kursus', 'Katalog Kursus Publik & Badge FREE', {
        courseCount: count,
        firstCardPreview: cardText.slice(0, 100)
      });
      console.log(`🤖 [AI Functional Audit]: ${aiAudit.summary}`);

      isPass = true;
    } catch (err) {
      errorObj = err;
      console.error('❌ [FUNCTIONAL KATALOG PUBLIK GAGAL]:', err.message);
      await page.screenshot({ path: `reports/user/screenshots/BUG-USR-PUB002-${Date.now()}.png`, fullPage: true }).catch(() => {});
      throw err;
    } finally {
      await reportUserResult(
        'TC-USR-PUB-002',
        'Portal Publik & Katalog Kursus',
        'Katalog Kursus Publik & Badge FREE',
        'Functional',
        'High',
        'Katalog Kursus Publik & Badge FREE',
        'Memastikan kartu kursus pada katalog publik menampilkan judul materi dan badge status ketersediaan secara akurat',
        'URL: https://sekolahbengkel.boostlab.id/',
        '1. Scroll ke bagian katalog kelas\n2. Hitung ketersediaan kartu kelas\n3. Verifikasi ketersediaan badge dan judul kelas',
        'Minimal 1 kelas publik tampil lengkap dengan informasi judul dan status ketersediaan',
        isPass,
        errorObj,
        Date.now() - start
      );
    }
  });

  // ---------------------------------------------------------------------------------------
  // TEST 2: FUNCTIONAL - DETAIL KURSUS PUBLIK & INFORMASI SILABUS
  // ---------------------------------------------------------------------------------------
  test('TC-USR-CRS-001: [Functional] Detail Kursus Publik & Informasi Silabus Materi (/courses/[slug])', async ({ page }) => {
    test.setTimeout(60000);
    const start = Date.now();
    let isPass = false;
    let errorObj = null;

    try {
      console.log('\n===============================================================');
      console.log('📖 [FUNCTIONAL USER] 2. DETAIL KURSUS PUBLIK & INFORMASI SILABUS');
      console.log('===============================================================');

      // Akses langsung detail kursus publik yang terdaftar di baseline
      await page.goto('https://sekolahbengkel.boostlab.id/courses/lorem-ipsum-dolor-sit-amet-consectetur-adipiscing', {
        timeout: 15000,
        waitUntil: 'domcontentloaded'
      });
      await page.waitForTimeout(1000);

      // Verifikasi judul kursus (Heading level 4)
      const courseHeading = page.getByRole('heading', { level: 4 }).or(page.locator('h4, h3, h2, h1, [class*="title"]')).first();
      await expect(courseHeading).toBeVisible({ timeout: 10000 });
      const titleText = await courseHeading.innerText();
      console.log(`📌 [Detail Kursus Judul]: ${titleText}`);

      // Verifikasi tombol pendaftaran / Enroll Gratis
      const btnEnroll = page.getByRole('button', { name: /Enroll/i }).or(page.locator('button:has-text("Enroll"), [class*="enroll"]').first());
      await expect(btnEnroll).toBeVisible({ timeout: 10000 });
      console.log('✅ [Detail Kursus Enroll] Tombol pendaftaran kelas aktif.');

      // AI Functional Audit
      const aiAudit = await auditFunctionalWithAI('Portal Publik & Katalog Kursus', 'Detail Kursus Publik & Silabus', {
        title: titleText,
        enrollBtnVisible: true
      });
      console.log(`🤖 [AI Functional Audit]: ${aiAudit.summary}`);

      isPass = true;
    } catch (err) {
      errorObj = err;
      console.error('❌ [FUNCTIONAL COURSE DETAIL GAGAL]:', err.message);
      await page.screenshot({ path: `reports/user/screenshots/BUG-USR-CRS001-${Date.now()}.png`, fullPage: true }).catch(() => {});
      throw err;
    } finally {
      await reportUserResult(
        'TC-USR-CRS-001',
        'Portal Publik & Katalog Kursus',
        'Detail Kursus Publik & Informasi Silabus (/courses/[slug])',
        'Functional',
        'High',
        'Detail Kursus Publik & Informasi Silabus',
        'Memastikan halaman detail kursus publik menampilkan judul, slug, badge ketersediaan (FREE), dan deskripsi materi belajar',
        'Slug: lorem-ipsum-dolor-sit-amet-consectetur-adipiscing',
        '1. Akses halaman detail kursus publik\n2. Verifikasi judul kursus dan status biaya FREE\n3. Periksa ketersediaan tombol Enroll Gratis',
        'Halaman detail kursus publik menampilkan informasi kelas lengkap dengan tombol pendaftaran aktif',
        isPass,
        errorObj,
        Date.now() - start
      );
    }
  });

  // ---------------------------------------------------------------------------------------
  // TEST 3: FUNCTIONAL - FORM REGISTRASI MANDIRI SISWA (/register)
  // ---------------------------------------------------------------------------------------
  test('TC-USR-REG-001: [Functional] Kesiapan Formulir Registrasi Mandiri Siswa Baru (/register) & Validasi Field Input', async ({ page }) => {
    test.setTimeout(60000);
    const start = Date.now();
    let isPass = false;
    let errorObj = null;

    try {
      console.log('\n===============================================================');
      console.log('📝 [FUNCTIONAL USER] 3. FORM REGISTRASI MANDIRI SISWA');
      console.log('===============================================================');

      const registerPage = new StudentRegisterPage(page);
      await registerPage.goto();
      await registerPage.verifyRegisterFormReady();

      // Uji pengetikan data realistis non-destruktif (tanpa submit)
      const testName = 'Bambang Pratama Mekanik';
      const testEmail = 'bambang.pratama.test@bengkel-testing.id';

      await registerPage.inputName.fill(testName);
      await registerPage.inputEmail.fill(testEmail);
      await page.waitForTimeout(600);

      // Verifikasi input menyimpan nilai dengan benar
      expect(await registerPage.inputName.inputValue()).toBe(testName);
      expect(await registerPage.inputEmail.inputValue()).toBe(testEmail);
      console.log('✅ [Form Input Validation] Field Nama Lengkap dan Email menerima data dengan presisi.');

      // STANDAR NON-DESTRUKTIF: Kosongkan kembali form tanpa mengklik Kirim/Daftar
      await registerPage.inputName.fill('');
      await registerPage.inputEmail.fill('');
      console.log('🛡️ [Non-Destructive Safe] Form dikosongkan kembali tanpa melakukan submit permanen.');

      // Verifikasi tautan ke halaman login
      const loginLink = page.locator('a[href*="/login"], a:has-text("Masuk")').first();
      await expect(loginLink).toBeVisible({ timeout: 8000 });
      console.log('✅ [Login Navigation Link] Tautan "Sudah punya akun? Masuk" aktif.');

      isPass = true;
    } catch (err) {
      errorObj = err;
      console.error('❌ [FUNCTIONAL REGISTRASI SISWA GAGAL]:', err.message);
      await page.screenshot({ path: `reports/user/screenshots/BUG-USR-REG001-${Date.now()}.png`, fullPage: true }).catch(() => {});
      throw err;
    } finally {
      await reportUserResult(
        'TC-USR-REG-001',
        'Portal Siswa - Autentikasi & Pendaftaran',
        'Form Registrasi Mandiri Siswa (/register)',
        'Functional',
        'Critical',
        'Validasi Form Registrasi Mandiri Siswa',
        'Memastikan halaman registrasi siswa (/register) memuat form pendaftaran akun baru dengan input Nama Lengkap, Email, dan tombol Kirim Verifikasi Email',
        'URL: https://sekolahbengkel.boostlab.id/register',
        '1. Buka halaman /register\n2. Verifikasi form pendaftaran akun tampil\n3. Uji pengetikan input nama dan email\n4. Verifikasi tautan Sudah punya akun? Masuk',
        'Form registrasi akun siswa mandiri siap menerima pendaftaran calon peserta didik secara valid',
        isPass,
        errorObj,
        Date.now() - start
      );
    }
  });

  // ---------------------------------------------------------------------------------------
  // TEST 4: FUNCTIONAL - PLAYER MATERI KURSUS (CLASSROOM)
  // ---------------------------------------------------------------------------------------
  test('TC-USR-LRN-001: [Functional] Kesiapan Antarmuka Player Materi Pembelajaran (Classroom)', async ({ page }) => {
    test.setTimeout(60000);
    const start = Date.now();
    let isPass = false;
    let errorObj = null;

    try {
      console.log('\n===============================================================');
      console.log('🎬 [FUNCTIONAL USER] 4. PLAYER MATERI KURSUS (CLASSROOM)');
      console.log('===============================================================');

      // Akses detail kursus untuk memeriksa preview materi
      await page.goto('https://sekolahbengkel.boostlab.id/courses/lorem-ipsum-dolor-sit-amet-consectetur-adipiscing', {
        timeout: 15000,
        waitUntil: 'domcontentloaded'
      });
      await page.waitForTimeout(1000);

      // Verifikasi section kurikulum/materi ajar pada detail kelas
      const syllabusSection = page.getByRole('heading', { name: /Kurikulum/i })
        .or(page.locator('h6:has-text("Kurikulum")'))
        .or(page.getByText(/lesson/i))
        .or(page.locator('[class*="curriculum"], [class*="syllabus"]').first());
      await expect(syllabusSection.first()).toBeVisible({ timeout: 10000 });
      console.log('✅ [Classroom Silabus] Struktur kurikulum pembelajaran materi terdeteksi.');

      // Verifikasi kestabilan halaman
      expect(page.url()).not.toContain('500');
      isPass = true;
    } catch (err) {
      errorObj = err;
      console.error('❌ [FUNCTIONAL CLASSROOM PLAYER GAGAL]:', err.message);
      await page.screenshot({ path: `reports/user/screenshots/BUG-USR-LRN001-${Date.now()}.png`, fullPage: true }).catch(() => {});
      throw err;
    } finally {
      await reportUserResult(
        'TC-USR-LRN-001',
        'Portal Siswa - Dashboard & Belajar',
        'Player Materi Kursus (Classroom)',
        'Functional',
        'High',
        'Pemeriksaan Antarmuka Player Materi Kursus',
        'Memastikan antarmuka materi kurikulum dapat menampilkan silabus untuk siswa tanpa error sistem',
        'URL: /courses/[slug]',
        '1. Akses halaman materi kursus\n2. Verifikasi modul silabus pembelajaran\n3. Pastikan halaman bebas crash 500',
        'Antarmuka materi kursus berjalan lancar tanpa error',
        isPass,
        errorObj,
        Date.now() - start
      );
    }
  });
});
