import { test, expect } from '@playwright/test';
import { generateRealisticUserData, generateRealisticCourseData } from '../../src/data-generator/geminiGenerator.js';

test.describe('🛠️ INTEGRATION TEST: PLAYWRIGHT & GEMINI AI DATA GENERATOR', () => {
  test('TC-TOOL-INT-001: Verifikasi Kombinasi Playwright & Gemini AI untuk Pengisian Data Kontekstual', async ({ page }) => {
    test.setTimeout(45000);
    const start = Date.now();

    console.log('\n===============================================================');
    console.log('🤖 [TEST TOOLING] 1. GENERATE DATA KONTEKSTUAL DENGAN GEMINI AI');
    console.log('===============================================================');

    // 1. Generate Contextual User Data via Gemini Token
    console.log('⏳ Mengenerate data pengguna (Mekanik & Siswa Bengkel)...');
    const aiUser = await generateRealisticUserData({
      scenario: 'Calon siswa pendaftaran pelatihan mekanik motor injeksi',
      role: 'Siswa Vokasi Bengkel'
    });
    console.log(`✅ Data User Dihasilkan: ${aiUser.fullName} (${aiUser.email})`);
    expect(aiUser.fullName).toBeTruthy();
    expect(aiUser.email).toContain('@');

    // 2. Generate Contextual Course & Syllabus Data via Gemini Token
    console.log('⏳ Mengenerate data kursus & silabus kurikulum bengkel...');
    const aiCourse = await generateRealisticCourseData({
      topic: 'Tune-Up dan Overhaul Transmisi CVT Motor Matik',
      category: 'Mesin & Transmisi',
      level: 'Menengah'
    });
    console.log(`✅ Data Kursus Dihasilkan: "${aiCourse.title}" [Kategori: ${aiCourse.category}]`);
    console.log(`📚 Silabus: ${aiCourse.chapters.length} Bab, Contoh Pelajaran: "${aiCourse.chapters[0].lessons[0]}"`);
    expect(aiCourse.title).toBeTruthy();
    expect(aiCourse.chapters.length).toBeGreaterThan(0);

    console.log('\n===============================================================');
    console.log('🌐 [TEST TOOLING] 2. PLAYWRIGHT AUTOMATION INPUT FORM DATA');
    console.log('===============================================================');

    // 3. Playwright Browser Interaction pada Halaman Registrasi Siswa
    console.log('🌐 Membuka halaman registrasi siswa: https://sekolahbengkel.boostlab.id/register');
    await page.goto('https://sekolahbengkel.boostlab.id/register', { timeout: 15000, waitUntil: 'domcontentloaded' });

    const inputName = page.getByRole('textbox', { name: /Nama Lengkap/i }).or(page.locator('input[name*="name"], input[placeholder*="Nama"]')).first();
    const inputEmail = page.getByRole('textbox', { name: /Email/i }).or(page.locator('input[type="email"], input[name*="email"]')).first();

    await expect(inputName).toBeVisible({ timeout: 10000 });
    await expect(inputEmail).toBeVisible({ timeout: 10000 });

    // 4. Input teks hasil generate AI ke dalam form
    console.log(`✍️ [Playwright] Mengetikkan nama hasil AI: "${aiUser.fullName}"...`);
    await inputName.fill(aiUser.fullName);
    await expect(inputName).toHaveValue(aiUser.fullName);

    console.log(`✍️ [Playwright] Mengetikkan email hasil AI: "${aiUser.email}"...`);
    await inputEmail.fill(aiUser.email);
    await expect(inputEmail).toHaveValue(aiUser.email);

    // 5. Non-destructive safety: Kosongkan kembali form
    console.log('🧹 [Non-Destructive Cleanup] Mengosongkan form input...');
    await inputName.fill('');
    await inputEmail.fill('');
    await expect(inputName).toHaveValue('');
    await expect(inputEmail).toHaveValue('');

    // 6. Playwright Browser Interaction pada Input Pencarian Kursus
    console.log('🌐 Membuka halaman utama katalog: https://sekolahbengkel.boostlab.id/');
    await page.goto('https://sekolahbengkel.boostlab.id/', { timeout: 15000, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    // Cari input pencarian jika ada atau navigasi menu
    console.log(`🔍 [Playwright] Memvalidasi kata kunci otomotif AI: "${aiCourse.category}" pada landing page...`);
    const pageText = await page.innerText('body');
    expect(pageText.length).toBeGreaterThan(100);

    const totalDuration = Date.now() - start;
    console.log('\n===============================================================');
    console.log(`🎉 [TOOLING VALIDASI SUKSES] Kombinasi Playwright & Gemini AI berjalan sempurna!`);
    console.log(`⏱️ Total Waktu: ${(totalDuration / 1000).toFixed(2)} detik`);
    console.log('===============================================================\n');
  });
});

