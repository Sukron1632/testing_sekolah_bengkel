import { chromium } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../');

async function exploreInteractions() {
  console.log('\n===============================================================');
  console.log('🔬 EKSPLORASI INTERAKSI LEVEL TERDALAM (READ-ONLY)');
  console.log('===============================================================\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const interactionsMap = {};

  try {
    // 1. Interaksi Enroll Gratis di Publik
    console.log('🌐 1. Menguji interaksi tombol "Enroll Gratis" di halaman detail kursus...');
    await page.goto('https://sekolahbengkel.boostlab.id/courses/lorem-ipsum-dolor-sit-amet-consectetur-adipiscing', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const btnEnroll = page.locator('button:has-text("Enroll Gratis"), a:has-text("Enroll Gratis")').first();
    if (await btnEnroll.isVisible()) {
      console.log('   👉 Tombol "Enroll Gratis" terdeteksi, menguji respon navigasi saat belum login...');
      await btnEnroll.click();
      await page.waitForTimeout(2500);
      const postEnrollUrl = page.url();
      console.log(`   📍 URL setelah klik Enroll Gratis: ${postEnrollUrl}`);
      interactionsMap.enrollGratisAction = {
        buttonText: 'Enroll Gratis',
        redirectUrl: postEnrollUrl,
        requiresLogin: postEnrollUrl.includes('login') || postEnrollUrl.includes('auth')
      };
    }

    // 2. Login Admin & Masuk ke Detail Orders
    console.log('\n🔐 2. Login Admin & Inspeksi Aksi Orders...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
    await page.goto('https://lms.boostlab.id/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.fill('input[type="email"], input[name="email"]', adminEmail);
    await page.fill('input[type="password"], input[name="password"]', adminPassword);
    await page.click('button[type="submit"], button:has-text("Masuk")');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2000);

    // Buka Orders
    await page.goto('https://lms.boostlab.id/orders', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const orderRowAction = page.locator('table tbody tr button, table tbody tr a').first();
    if (await orderRowAction.isVisible()) {
      const actText = await orderRowAction.innerText().catch(() => 'Aksi');
      console.log(`   👉 Tombol aksi baris order: "${actText}"`);
      await orderRowAction.click();
      await page.waitForTimeout(2000);

      // Cek modal atau URL
      const modalHeader = await page.$eval('[role="dialog"] h2, .modal h2, [role="dialog"] h3, .modal h3', el => el.innerText.trim()).catch(() => '');
      console.log(`   📋 Modal Detail Order Terbuka: "${modalHeader}" (URL: ${page.url()})`);

      interactionsMap.orderDetail = {
        actionText: actText,
        currentUrl: page.url(),
        modalHeader: modalHeader
      };

      // Tutup modal
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    } else {
      console.log('   ℹ️ Belum ada baris transaksi order untuk di-klik.');
    }

    // 3. Inspeksi Review Assignments
    console.log('\n📝 3. Inspeksi Aksi Review Assignment Submissions...');
    await page.goto('https://lms.boostlab.id/assignments/submissions', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const submissionAction = page.locator('table tbody tr button, table tbody tr a').first();
    if (await submissionAction.isVisible()) {
      const subActText = await submissionAction.innerText().catch(() => 'Aksi');
      console.log(`   👉 Tombol aksi tugas: "${subActText}"`);
      interactionsMap.assignmentSubmissionAction = {
        actionText: subActText
      };
    } else {
      console.log('   ℹ️ Belum ada submisi tugas yang masuk.');
    }

  } catch (e) {
    console.error('Error saat interaksi:', e.message);
  } finally {
    await browser.close();
  }

  const resultPath = path.join(ROOT_DIR, 'reports', 'deep_interactions_map.json');
  fs.writeFileSync(resultPath, JSON.stringify(interactionsMap, null, 2), 'utf8');
  console.log(`\n📄 Hasil Deep Interactions tersimpan di: ${resultPath}`);
}

exploreInteractions().catch(console.error);
