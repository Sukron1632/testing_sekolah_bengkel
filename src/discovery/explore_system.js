import { chromium } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../');
const DISCOVERY_REPORT_JSON = path.join(ROOT_DIR, 'reports', 'discovery_map.json');
const DISCOVERY_CSV_REPORT = path.join(ROOT_DIR, 'reports', 'baseline_discovery.csv');

/**
 * =========================================================================================
 * AI DISCOVERY & SYSTEM CRAWLER (NON-DESTRUCTIVE / READ-ONLY)
 * Memetakan seluruh modul, fitur, navigasi, dan elemen form tanpa membuat/mengubah data.
 * Mengikuti: MASTER QA TESTING STANDARD v3.1 Bagian B (Discovery Tanpa PRD)
 * =========================================================================================
 */

async function runDiscovery() {
  console.log('\n===============================================================');
  console.log('🕵️‍♂️ MEMULAI PENJELAJAHAN SISTEM (DISCOVERY-DRIVEN READ-ONLY)');
  console.log('   Standar: MASTER QA TESTING STANDARD v3.1');
  console.log('   Batasan: Dilarang Submit / Dilarang Membuat Data!');
  console.log('===============================================================\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 }
  });
  const page = await context.newPage();

  const discoveryMap = {
    timestamp: new Date().toISOString(),
    publicPortal: {},
    adminPortal: {
      menus: [],
      pages: []
    }
  };

  try {
    // -------------------------------------------------------------------------------------
    // 1. EKSPLORASI PORTAL PUBLIK (https://sekolahbengkel.boostlab.id/)
    // -------------------------------------------------------------------------------------
    const publicBaseUrl = process.env.PUBLIC_BASE_URL || 'https://sekolahbengkel.boostlab.id/';
    console.log(`🌐 [1/2] Menjelajahi Portal Publik: ${publicBaseUrl}`);
    await page.goto(publicBaseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const publicTitle = await page.title();
    console.log(`   - Title: "${publicTitle}"`);

    // Ambil tautan di header & navbar
    const navLinks = await page.$$eval('header a, nav a', anchors => 
      anchors.map(a => ({ text: a.innerText.trim(), href: a.href }))
    );
    console.log(`   - Navigasi Header (${navLinks.length} tautan):`, navLinks.map(n => n.text).filter(Boolean));

    // Ambil section-section di landing page
    const sections = await page.$$eval('section, main > div, footer', els => 
      els.map(el => {
        const h = el.querySelector('h1, h2, h3, h4');
        return h ? h.innerText.trim() : null;
      }).filter(Boolean)
    );
    console.log(`   - Section Utama (${sections.length} section):`, sections);

    // Ambil kursus yang tampil
    const courseCards = await page.$$eval('[class*="card"], [class*="course"], a[href*="course"]', cards => 
      cards.slice(0, 10).map(c => {
        const titleEl = c.querySelector('h2, h3, h4, h5, [class*="title"], p');
        const priceEl = c.querySelector('[class*="price"], [class*="badge"], span');
        return {
          title: titleEl ? titleEl.innerText.trim() : '',
          badge: priceEl ? priceEl.innerText.trim() : ''
        };
      }).filter(c => c.title)
    );
    console.log(`   - Kursus Publik Terdeteksi (${courseCards.length} sampel):`, courseCards.map(c => c.title).slice(0, 4));

    // Cek tombol Masuk / Login dari Publik
    const loginLink = navLinks.find(l => l.text.toLowerCase().includes('masuk') || l.text.toLowerCase().includes('login'));
    console.log(`   - Tautan Masuk/Login:`, loginLink ? loginLink.href : 'Tidak terdeteksi di nav langsung');

    discoveryMap.publicPortal = {
      baseUrl: publicBaseUrl,
      title: publicTitle,
      navLinks,
      sections,
      courseCards
    };

    // -------------------------------------------------------------------------------------
    // 2. EKSPLORASI PORTAL ADMIN LMS (https://lms.boostlab.id/login)
    // -------------------------------------------------------------------------------------
    const adminLoginUrl = process.env.ADMIN_BASE_URL || 'https://lms.boostlab.id/login';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

    console.log(`\n🔐 [2/2] Mengotentikasi ke Portal Admin LMS: ${adminLoginUrl}`);
    await page.goto(adminLoginUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1500);

    // Login sebagai Admin
    await page.fill('input[type="email"], input[name="email"], input[name="username"]', adminEmail);
    await page.fill('input[type="password"], input[name="password"]', adminPassword);
    await page.click('button[type="submit"], input[type="submit"], button:has-text("Masuk"), button:has-text("Login")');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);

    const loggedInUrl = page.url();
    console.log(`   ✅ Berhasil Login! URL Saat Ini: ${loggedInUrl}`);

    // Inspeksi Menu Navigasi / Sidebar Admin
    console.log('\n🧭 Menginspeksi Sidebar & Menu Admin LMS...');
    const adminMenus = await page.$$eval('aside a, nav a, [class*="sidebar"] a, [role="navigation"] a', anchors => 
      anchors.map(a => {
        const text = a.innerText.trim().replace(/\n+/g, ' ');
        const href = a.href;
        return { text, href };
      }).filter(m => m.text && !m.href.includes('logout') && !m.href.endsWith('#'))
    );

    // Hilangkan duplikat menu berdasarkan href
    const uniqueMenus = [];
    const seenHrefs = new Set();
    for (const m of adminMenus) {
      if (!seenHrefs.has(m.href)) {
        seenHrefs.add(m.href);
        uniqueMenus.push(m);
      }
    }
    console.log(`   Ditemukan ${uniqueMenus.length} Menu Unik di Admin LMS:`);
    uniqueMenus.forEach((m, idx) => console.log(`   ${idx + 1}. [${m.text}] -> ${m.href}`));

    discoveryMap.adminPortal.menus = uniqueMenus;

    // -------------------------------------------------------------------------------------
    // 3. JELAJAHI SETIAP HALAMAN MENU (READ-ONLY)
    // -------------------------------------------------------------------------------------
    console.log('\n🔍 Menelusuri Detail Setiap Halaman Menu (Read-Only Inspection)...');
    for (const menu of uniqueMenus) {
      try {
        console.log(`\n➡️ Membuka Menu: [${menu.text}] (${menu.href})`);
        await page.goto(menu.href, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(1500);

        const pageTitle = await page.title();
        const currentUrl = page.url();

        // Cari heading halaman
        const headings = await page.$$eval('h1, h2, h3', els => 
          els.map(e => e.innerText.trim()).filter(Boolean)
        );

        // Cari tombol aksi di halaman (misal: Tambah, Export, Filter, dll.)
        const actionButtons = await page.$$eval('button, a.btn, [class*="btn"], [role="button"]', btns => 
          btns.slice(0, 15).map(b => b.innerText.trim()).filter(b => b && b.length < 40)
        );

        // Cari header kolom tabel jika ada tabel di halaman
        const tableHeaders = await page.$$eval('table th, [role="columnheader"]', ths => 
          ths.map(th => th.innerText.trim()).filter(Boolean)
        );

        // Cari filter atau form pencarian
        const inputControls = await page.$$eval('input:not([type="hidden"]), select', inputs => 
          inputs.slice(0, 10).map(inp => inp.placeholder || inp.name || inp.id || inp.type)
        );

        // Cek jika ada tombol modal tambah (misal: "Tambah User", "Tambah Kursus", "Tambah")
        let modalFields = [];
        const btnTambah = page.locator('button:has-text("Tambah"), a:has-text("Tambah")').first();
        if (await btnTambah.isVisible()) {
          console.log(`   🔍 Terdeteksi tombol Tambah: "${await btnTambah.innerText()}" - Membuka form modal...`);
          await btnTambah.click();
          await page.waitForTimeout(1500);

          // Inspeksi form fields di dalam modal
          modalFields = await page.$$eval('[role="dialog"] label, .modal label, form label, [role="dialog"] input, .modal input, [role="dialog"] select, .modal select', els => 
            els.map(el => (el.innerText || el.placeholder || el.name || '').trim()).filter(Boolean)
          );
          console.log(`   📋 Field Form Modal Terdeteksi (${modalFields.length} field):`, modalFields.slice(0, 8));

          // BATASAN KETAT: KLIK BATAL / TUTUP, DILARANG SUBMIT!
          const btnBatal = page.locator('button:has-text("Batal"), button:has-text("Cancel"), [aria-label="Close"], button:has-text("Tutup"), .close').first();
          if (await btnBatal.isVisible()) {
            await btnBatal.click();
            await page.waitForTimeout(500);
            console.log(`   🛡️ Form modal ditutup dengan aman (TANPA SUBMIT DATA).`);
          } else {
            // Tekan Escape jika tombol close tidak terdeteksi
            await page.keyboard.press('Escape');
            await page.waitForTimeout(500);
          }
        }

        const pageDetail = {
          menuText: menu.text,
          url: currentUrl,
          title: pageTitle,
          headings: headings.slice(0, 3),
          actionButtons: [...new Set(actionButtons)].slice(0, 8),
          tableHeaders: [...new Set(tableHeaders)],
          inputControls: [...new Set(inputControls)].slice(0, 8),
          modalFields: [...new Set(modalFields)]
        };

        discoveryMap.adminPortal.pages.push(pageDetail);
        console.log(`   ✅ Halaman [${menu.text}] selesai dipetakan: ${tableHeaders.length} kolom tabel, ${actionButtons.length} tombol aksi.`);

      } catch (err) {
        console.warn(`   ⚠️ Kendala saat inspeksi menu [${menu.text}]: ${err.message}`);
      }
    }

  } catch (err) {
    console.error('❌ Terjadi error utama saat discovery:', err.message);
  } finally {
    await browser.close();
  }

  // Simpan hasil discovery ke JSON
  if (!fs.existsSync(path.dirname(DISCOVERY_REPORT_JSON))) {
    fs.mkdirSync(path.dirname(DISCOVERY_REPORT_JSON), { recursive: true });
  }
  fs.writeFileSync(DISCOVERY_REPORT_JSON, JSON.stringify(discoveryMap, null, 2), 'utf8');
  console.log(`\n📄 Hasil pemetaan sistem tersimpan di: ${DISCOVERY_REPORT_JSON}`);

  return discoveryMap;
}

runDiscovery().catch(err => {
  console.error('Fatal Discovery Error:', err);
});
