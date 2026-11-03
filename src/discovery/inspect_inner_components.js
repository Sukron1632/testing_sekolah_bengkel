import { chromium } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../');

async function inspectInnerComponents() {
  console.log('\n===============================================================');
  console.log('🔍 INSPEKSI KOMPONEN FORM DAFTAR PUBLIK & AKSI TOMBOL KURSUS');
  console.log('===============================================================\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const report = {};

  try {
    // 1. Cek Link "Daftar" di Halaman Login Publik
    console.log('🌐 1. Memeriksa Alur Registrasi Siswa di Form Login Publik...');
    await page.goto('https://sekolahbengkel.boostlab.id/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const btnDaftar = page.locator('button:has-text("Daftar"), a:has-text("Daftar")').first();
    if (await btnDaftar.isVisible()) {
      console.log('   👉 Tombol "Daftar" ditemukan, mengklik...');
      await btnDaftar.click();
      await page.waitForTimeout(2000);
      console.log(`   📍 URL setelah klik Daftar: ${page.url()}`);

      const registerFields = await page.$$eval('input, label, form', els =>
        els.map(e => e.innerText || e.placeholder || e.name).filter(Boolean)
      );
      console.log('   📋 Elemen Form Pendaftaran:', [...new Set(registerFields)]);
      report.studentRegistration = {
        url: page.url(),
        fields: [...new Set(registerFields)]
      };
    }

    // 2. Login Admin & Cek Menu Header Profil & Aksi Baris Kursus
    console.log('\n🔐 2. Login Admin & Inspeksi Menu Dropdown Profil Super Admin...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
    await page.goto('https://lms.boostlab.id/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.fill('input[type="email"], input[name="email"]', adminEmail);
    await page.fill('input[type="password"], input[name="password"]', adminPassword);
    await page.click('button[type="submit"], button:has-text("Masuk")');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2500);

    // Klik Avatar Profil Admin
    const avatarBtn = page.locator('header button:has-text("Super Admin"), header button:has-text("S")').first();
    if (await avatarBtn.isVisible()) {
      console.log('   👉 Mengklik Avatar Super Admin...');
      await avatarBtn.click();
      await page.waitForTimeout(1000);

      const profileMenuItems = await page.$$eval('[role="menu"] [role="menuitem"], .MuiPopover-root li, .dropdown-menu li', items =>
        items.map(i => i.innerText.trim()).filter(Boolean)
      );
      console.log('   👤 Menu Dropdown Profil Admin:', profileMenuItems);
      report.adminProfileMenu = profileMenuItems;
      await page.keyboard.press('Escape');
    }

    // 3. Inspeksi Aksi Baris Kursus
    console.log('\n📚 3. Membuka Halaman Courses & Menguji Icon Button Aksi...');
    await page.goto('https://lms.boostlab.id/courses', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Ambil baris pertama tabel kursus
    const firstRowButtons = page.locator('table tbody tr').first().locator('button');
    const btnCount = await firstRowButtons.count();
    console.log(`   Baris pertama memiliki ${btnCount} tombol aksi.`);

    const buttonsInfo = [];
    for (let i = 0; i < btnCount; i++) {
      const btn = firstRowButtons.nth(i);
      const ariaLabel = await btn.getAttribute('aria-label').catch(() => '');
      const titleAttr = await btn.getAttribute('title').catch(() => '');
      const className = await btn.getAttribute('class').catch(() => '');
      buttonsInfo.push({ index: i, ariaLabel, titleAttr, className });
    }
    console.log('   📋 Rincian Tombol Aksi Kursus:', buttonsInfo);
    report.courseActionButtons = buttonsInfo;

  } catch (err) {
    console.error('Error saat inspeksi inner:', err.message);
  } finally {
    await browser.close();
  }

  const outPath = path.join(ROOT_DIR, 'reports', 'inner_components_map.json');
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n📄 Hasil Inspeksi Komponen Terdalam tersimpan di: ${outPath}`);
}

inspectInnerComponents().catch(console.error);
