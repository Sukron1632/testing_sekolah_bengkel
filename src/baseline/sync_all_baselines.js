import { seedAdminBaseline } from './seed_admin_baseline.js';
import { seedUserBaseline } from './seed_user_baseline.js';

/**
 * =========================================================================================
 * MASTER BASELINE SYNCHRONIZER (DUAL PLATFORM: ADMIN LMS & PORTAL SISWA)
 * Menjalankan seeding ke kedua sheet:
 * 1. "Test Case Admin" (https://lms.boostlab.id/)
 * 2. "Test Case User"  (https://sekolahbengkel.boostlab.id/)
 * =========================================================================================
 */
async function syncAllBaselines() {
  console.log('\n🚀 =================================================================');
  console.log('🚀 MULAI SINKRONISASI BASELINE LENGKAP: ADMIN & USER PLATFORM');
  console.log('🚀 MASTER QA TESTING STANDARD v3.1');
  console.log('🚀 =================================================================\n');

  try {
    // 1. Jalankan Seeding Admin LMS
    const adminCount = await seedAdminBaseline();

    console.log('\n-----------------------------------------------------------------');

    // 2. Jalankan Seeding Portal Siswa & Publik
    const userCount = await seedUserBaseline();

    console.log('\n=================================================================');
    console.log('🎉 REKAPITULASI BASELINE TESTING BERHASIL:');
    console.log(`🏛️ Platform Admin LMS:   ${adminCount} Test Cases -> Sheet "Test Case Admin"`);
    console.log(`🎓 Platform Siswa/User:  ${userCount} Test Cases -> Sheet "Test Case User"`);
    console.log(`📊 Total Keseluruhan:    ${adminCount + userCount} Test Cases Terpetakan`);
    console.log('✨ Kebijakan Evidence:   MUTLAK KOSONG untuk semua status [ Sesuai ] (v3.1)');
    console.log('=================================================================\n');
  } catch (error) {
    console.error('❌ Gagal menyinkronkan seluruh baseline:', error);
    process.exit(1);
  }
}

syncAllBaselines();
