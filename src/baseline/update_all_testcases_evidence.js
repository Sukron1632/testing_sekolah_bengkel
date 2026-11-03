import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../');
const REPORTS_DIR = path.resolve(ROOT_DIR, 'reports');
const LOCAL_CSV_REPORT = path.join(REPORTS_DIR, 'test_results.csv');

async function updateAllTestCasesEvidence() {
  console.log('\n===============================================================');
  console.log('🔄 PEMBARUAN MASSAL: ATURAN EVIDENCE ON ERROR ONLY (v3.1)');
  console.log('   Evidence HANYA diisi jika Actual Result BUKAN [ Sesuai ].');
  console.log('   Jika Actual Result = [ Sesuai ], kolom Evidence DIKOSONGKAN!');
  console.log('===============================================================\n');

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error('❌ GOOGLE_SHEETS_WEBHOOK_URL tidak ditemukan di .env');
    return;
  }

  // 1. Ambil seluruh test case yang ada di Google Sheets
  console.log('📥 1. Membaca seluruh Test Case aktif dari Google Spreadsheet...');
  const resGet = await fetch(`${webhookUrl}?action=get_test_cases`);
  const jsonGet = await resGet.json();
  const testCases = jsonGet.data || [];
  console.log(`   Ditemukan ${testCases.length} Test Case di Spreadsheet.\n`);

  // 2. Loop dan perbarui setiap test case yang ada
  console.log('📝 2. Memperbarui nilai kolom Evidence pada Google Spreadsheet...');
  let updatedCount = 0;

  for (const tc of testCases) {
    const isPass = (tc.actualResult === '[ Sesuai ]' || tc.actualResult.toUpperCase().includes('SESUAI'));
    
    // ATURAN MUTLAK: Jika [ Sesuai ], Evidence WAJIB KOSONG.
    // Jika BUKAN [ Sesuai ], baru Evidence dipertahankan/diisi.
    const newEvidence = isPass ? ' ' : (tc.evidence || 'Issue recorded');

    console.log(`   👉 [${tc.testCaseId}] Actual: "${tc.actualResult}" | Evidence lama: "${tc.evidence.slice(0, 35)}..." => Evidence baru: ${isPass ? '[KOSONG]' : '[TERISI]'}`);

    const resPost = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_result',
        testCaseId: tc.testCaseId,
        actualResult: tc.actualResult,
        evidence: newEvidence
      })
    });

    const resJson = await resPost.json();
    if (resJson.status === 'success') {
      updatedCount++;
    }
  }

  console.log(`\n✅ Berhasil memperbarui ${updatedCount}/${testCases.length} Test Case di Google Sheets!\n`);

  // 3. Verifikasi ulang hasil di Google Spreadsheet
  console.log('🔍 3. Verifikasi ulang status Evidence di Google Spreadsheet...');
  const resVerify = await fetch(`${webhookUrl}?action=get_test_cases`);
  const jsonVerify = await resVerify.json();
  const verifiedList = jsonVerify.data || [];

  console.table(verifiedList.map(r => ({
    Row: r.row,
    ID: r.testCaseId,
    Modul: r.modul,
    Fitur: r.fitur,
    ActualResult: r.actualResult,
    Evidence: r.evidence === '' ? 'BERSIH / KOSONG ✅' : `⚠️ Terisi: ${r.evidence.slice(0, 25)}...`
  })));

  // 4. Update file CSV lokal (reports/test_results.csv)
  if (fs.existsSync(LOCAL_CSV_REPORT)) {
    console.log('\n📁 4. Membersihkan kolom Evidence pada laporan CSV lokal...');
    const csvContent = fs.readFileSync(LOCAL_CSV_REPORT, 'utf8');
    const lines = csvContent.trim().split('\n');
    const headers = lines[0];

    const updatedLines = [headers];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      // Parse baris CSV sederhana
      // Jika kolom ActualResult adalah [ Sesuai ], pastikan kolom Evidence dikosongkan
      if (line.includes('"[ Sesuai ]"')) {
        // Ganti pattern: "[ Sesuai ]","...", dengan "[ Sesuai ]","",
        const replacedLine = line.replace(
          /("\[ Sesuai \]",)(".*?")(,)/g,
          '$1""$3'
        );
        updatedLines.push(replacedLine);
      } else {
        updatedLines.push(line);
      }
    }

    fs.writeFileSync(LOCAL_CSV_REPORT, updatedLines.join('\n') + '\n', 'utf8');
    console.log(`   Laporan CSV lokal (${LOCAL_CSV_REPORT}) berhasil diperbarui dan diselaraskan.`);
  }

  console.log('\n🎉 SELURUH TEST CASE TELAH SELESAI DIUPDATE SESUAI ATURAN BARU!');
}

updateAllTestCasesEvidence().catch(err => {
  console.error('❌ Terjadi kesalahan:', err.message);
});
