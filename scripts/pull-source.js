import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../');

const CANDIDATE_DIRS = ['system-source', 'app', 'source-code', 'upstream'];

console.log('\n===============================================================');
console.log('🔄 SINKRONISASI KODE ASLI SISTEM (PERIODIC GIT PULL)');
console.log('===============================================================');

let foundAny = false;

for (const dirName of CANDIDATE_DIRS) {
  const targetPath = path.join(ROOT_DIR, dirName);

  if (fs.existsSync(targetPath)) {
    // Cek apakah targetPath itu sendiri adalah git repo
    const gitDir = path.join(targetPath, '.git');
    if (fs.existsSync(gitDir)) {
      foundAny = true;
      console.log(`\n📦 Ditemukan repositori kode asli di: ${dirName}/`);
      try {
        console.log(`⏳ Menjalankan git pull pada ${dirName}...`);
        const output = execSync('git pull', { cwd: targetPath, encoding: 'utf-8' });
        console.log(`✅ [${dirName}] Hasil Pull:\n${output.trim()}`);

        const logOutput = execSync('git log -1 --oneline', { cwd: targetPath, encoding: 'utf-8' });
        console.log(`📌 Commit Terakhir: ${logOutput.trim()}`);
      } catch (err) {
        console.error(`❌ Gagal melakukan git pull di ${dirName}:`, err.message);
      }
    } else {
      // Cek apakah ada sub-folder di dalamnya yang merupakan git repo (misal: system-source/frontend, system-source/backend)
      const subItems = fs.readdirSync(targetPath, { withFileTypes: true });
      for (const item of subItems) {
        if (item.isDirectory()) {
          const subGit = path.join(targetPath, item.name, '.git');
          if (fs.existsSync(subGit)) {
            foundAny = true;
            const subName = `${dirName}/${item.name}`;
            console.log(`\n📦 Ditemukan sub-repositori: ${subName}`);
            try {
              console.log(`⏳ Menjalankan git pull pada ${subName}...`);
              const output = execSync('git pull', { cwd: path.join(targetPath, item.name), encoding: 'utf-8' });
              console.log(`✅ [${subName}] Hasil Pull:\n${output.trim()}`);
              const logOutput = execSync('git log -1 --oneline', { cwd: path.join(targetPath, item.name), encoding: 'utf-8' });
              console.log(`📌 Commit Terakhir: ${logOutput.trim()}`);
            } catch (err) {
              console.error(`❌ Gagal pull pada ${subName}:`, err.message);
            }
          }
        }
      }
    }
  }
}

if (!foundAny) {
  console.log('\n💡 [PANDUAN SETUP AWAL IMPORT KODE ASLI SISTEM]');
  console.log('---------------------------------------------------------------');
  console.log('Folder kode asli belum ditemukan. Folder berikut telah terdaftar di .gitignore:');
  console.log('   - system-source/');
  console.log('   - app/');
  console.log('   - source-code/');
  console.log('\n👉 Cara mengimpor kode asli sistem Anda ke environment ini:');
  console.log('   1. Buka terminal di direktori proyek ini.');
  console.log('   2. Jalankan perintah clone:');
  console.log('      git clone <URL_REPOSITORI_KODE_ASLI> system-source');
  console.log('   3. (Opsional) Jika sistem terpisah (Frontend & Backend):');
  console.log('      git clone <URL_FRONTEND> system-source/frontend');
  console.log('      git clone <URL_BACKEND> system-source/backend');
  console.log('\n🛡️ Keamanan Repositori Testing:');
  console.log('   Folder "system-source/" 100% TER-IGNORE oleh .gitignore.');
  console.log('   Saat Anda melakukan git push di repo testing ini, kode aplikasi TIDAK AKAN PERNAH ikut ter-push!');
  console.log('   AI dan Playwright dapat membaca kode lokal tersebut untuk mendapatkan konteks penuh.');
  console.log('===============================================================\n');
} else {
  console.log('\n🎉 Seluruh repositori kode asli telah tersinkronisasi dengan versi terbaru.');
  console.log('===============================================================\n');
}

