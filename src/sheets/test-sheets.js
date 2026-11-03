import { reportTestResult, fetchTestCases, fetchErrorReports } from './sheetsSync.js';

async function main() {
  console.log('🔄 ========================================================');
  console.log('📊 Uji Sinkronisasi Dual-Sheet: Admin & User');
  console.log('   (Evidence On Error Only v3.1 & 20 Tipe Uji Standar)');
  console.log('========================================================\n');

  // 1. Skenario Admin: Test Case Berhasil (PASS) -> Masuk ke "Test Case Admin" & Evidence KOSONG
  const sampleAdminTC = {
    mode: 'admin',
    targetSheet: 'Test Case Admin',
    testCaseId: 'TC-ADM-002',
    modul: 'Manajemen Pengguna LMS',
    fitur: 'Kesiapan Akses Admin & Menu Users',
    tipeUji: 'Sanity',
    severity: 'Critical',
    tujuanPengujian: 'Memastikan akun Admin dapat login, membuka dashboard, dan mengakses menu Users dengan aman tanpa menambah data',
    preCondition: 'Kredensial Admin valid di https://lms.boostlab.id/',
    testData: 'Admin LMS',
    testSteps: '1. Akses halaman login LMS\n2. Login dengan akun admin\n3. Buka halaman /users\n4. Verifikasi tombol Tambah User & tabel siap',
    expectedResult: 'Admin berhasil masuk ke menu users dan sistem siap menerima pembuatan data kapan pun',
    actualResult: '[ Sesuai ]',
    status: 'PASS',
    durationMs: 1200,
    evidence: 'Harus diabaikan karena status PASS',
    notes: 'Sanity check sukses tanpa error',
  };

  console.log('1️⃣ Mencatat hasil pengujian Admin PASS ke Sheet "Test Case Admin"...');
  const reportAdmin = await reportTestResult(sampleAdminTC);
  console.log('Hasil pencatatan Admin:', reportAdmin);

  // 2. Skenario User: Test Case Berhasil (PASS) -> Masuk ke "Test Case User" & Evidence KOSONG
  const sampleUserTC = {
    mode: 'user',
    targetSheet: 'Test Case User',
    testCaseId: 'TC-PUB-001',
    modul: 'Portal Siswa / Publik',
    fitur: 'Landing Page & Navigasi Utama',
    tipeUji: 'Smoke',
    severity: 'Medium',
    tujuanPengujian: 'Memastikan landing page publik Sekolah Bengkel dapat diakses normal dengan informasi brand dan navigasi lengkap',
    preCondition: 'Pengunjung umum mengakses https://sekolahbengkel.boostlab.id/',
    testData: 'URL: https://sekolahbengkel.boostlab.id/',
    testSteps: '1. Akses landing page publik\n2. Verifikasi logo brand & navigasi\n3. Verifikasi tombol Course & Masuk',
    expectedResult: 'Landing page berhasil dimuat dengan seluruh komponen navigasi aktif',
    actualResult: '[ Sesuai ]',
    status: 'PASS',
    durationMs: 980,
    evidence: '',
    notes: 'Landing page publik aktif',
  };

  console.log('\n2️⃣ Mencatat hasil pengujian User PASS ke Sheet "Test Case User"...');
  const reportUser = await reportTestResult(sampleUserTC);
  console.log('Hasil pencatatan User:', reportUser);

  // 3. Membaca data Test Case dari kedua sheet
  console.log('\n3️⃣ Membaca daftar Test Case Admin dari Spreadsheet...');
  const adminTestCases = await fetchTestCases({ mode: 'admin' });
  console.log(`Ditemukan ${adminTestCases.length} Test Case di Sheet Admin.`);

  console.log('\n4️⃣ Memeriksa proteksi Sheet "Error Report Admin" & "Error Report User" (READ-ONLY)...');
  const adminErrors = await fetchErrorReports({ mode: 'admin' });
  console.log(`Total data Error Report Admin terbaca: ${adminErrors.length} bug.`);

  const userErrors = await fetchErrorReports({ mode: 'user' });
  console.log(`Total data Error Report User terbaca: ${userErrors.length} bug.`);

  console.log('\n🎉 Verifikasi Dual-Sheet & Standar v3.1 selesai!');
}

main();
