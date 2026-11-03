import { chromium } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

async function inspectCurriculumBuilder() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  await page.goto('https://lms.boostlab.id/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.fill('input[type="email"], input[name="email"]', adminEmail);
  await page.fill('input[type="password"], input[name="password"]', adminPassword);
  await page.click('button[type="submit"], button:has-text("Masuk")');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(2000);

  // Buka Courses
  await page.goto('https://lms.boostlab.id/courses', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Klik tombol dengan title 'Kurikulum'
  const btnKurikulum = page.locator('button[title="Kurikulum"]').first();
  if (await btnKurikulum.isVisible()) {
    console.log('🎯 Mengklik tombol title="Kurikulum"...');
    await btnKurikulum.click();
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2500);

    console.log(`📍 URL Kurikulum Builder: ${page.url()}`);
    console.log(`📄 Title Halaman: ${await page.title()}`);

    // Inspeksi elemen yang ada di dalam Kurikulum Builder
    const kurikulumButtons = await page.$$eval('button, a.btn, [role="button"]', btns =>
      btns.map(b => b.innerText.trim()).filter(Boolean)
    );
    console.log('📋 Tombol di Kurikulum Builder:', [...new Set(kurikulumButtons)]);

    const kurikulumHeadings = await page.$$eval('h1, h2, h3, h4, h5, h6, [class*="title"]', hs =>
      hs.map(h => h.innerText.trim()).filter(Boolean)
    );
    console.log('📋 Headings di Kurikulum Builder:', kurikulumHeadings.slice(0, 8));

    const listSections = await page.$$eval('[class*="section"], [class*="module"], [class*="chapter"], [class*="lesson"], [class*="item"]', els =>
      els.slice(0, 10).map(e => e.innerText.trim().replace(/\n+/g, ' | ')).filter(Boolean)
    );
    console.log('📋 Elemen Bab / Sesi Kurikulum:', listSections.slice(0, 4));
  } else {
    console.log('Tombol title="Kurikulum" tidak ditemukan');
  }

  await browser.close();
}

inspectCurriculumBuilder().catch(console.error);
