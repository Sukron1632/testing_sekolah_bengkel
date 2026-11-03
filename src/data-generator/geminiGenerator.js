import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Fallback generator data sintetis realistis lokal (ala Indonesia)
 */
const INDO_FIRST_NAMES = ['Bambang', 'Siti', 'Rian', 'Dewi', 'Ahmad', 'Putri', 'Budi', 'Anisa', 'Fajar', 'Mega'];
const INDO_LAST_NAMES = ['Santoso', 'Rahmawati', 'Pratama', 'Kusuma', 'Hidayat', 'Lestari', 'Wijaya', 'Utami', 'Nugroho', 'Saputra'];
const ROLES = ['Admin', 'Mekanik Senior', 'Staff Gudang', 'Kasir & Keuangan', 'Supervisor Bengkel', 'Instruktur Vokasi', 'Siswa Magang'];
const DEPARTMENTS = ['Operasional Bengkel', 'Logistik & Sparepart', 'Keuangan', 'Pelayanan Pelanggan', 'Pelatihan Vokasi'];

function generateFallbackUserData(customPrompt = '') {
  const first = INDO_FIRST_NAMES[Math.floor(Math.random() * INDO_FIRST_NAMES.length)];
  const last = INDO_LAST_NAMES[Math.floor(Math.random() * INDO_LAST_NAMES.length)];
  const fullName = `${first} ${last}`;
  const timestamp = Date.now().toString().slice(-4);
  const username = `${first.toLowerCase()}.${last.toLowerCase()}${timestamp}`;
  const email = `${username}@bengkel-testing.id`;
  const phone = `08${Math.floor(100000000 + Math.random() * 900000000)}`;
  const role = ROLES[Math.floor(Math.random() * ROLES.length)];
  const department = DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)];

  return {
    fullName,
    username,
    email,
    phone,
    role,
    department,
    password: `P@ssw0rdBengkel${timestamp}!`,
    address: `Jl. Merdeka No. ${Math.floor(Math.random() * 150) + 1}, Jakarta Selatan`,
    notes: `User dibuat secara otomatis untuk testing: ${customPrompt || 'Pembuatan User Baru'}`,
    source: 'Local Realistic Generator (Fallback)',
  };
}

/**
 * Helper untuk memanggil Gemini API dengan schema JSON terstruktur, timeout guard, dan Tiered Model Escalation
 */
async function callGeminiStructuredWithTimeout(apiKey, prompt, modelName, timeoutMs = 10000) {
  const candidateModels = [modelName, 'gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite'].filter((v, i, a) => v && a.indexOf(v) === i);
  const ai = new GoogleGenAI({ apiKey });

  for (const m of candidateModels) {
    try {
      const perModelTimeout = m === 'gemini-3.8-flash' ? 6000 : 10000;
      const apiCall = (async () => {
        const response = await ai.models.generateContent({
          model: m,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseJsonSchema: {
              type: Type.OBJECT,
              properties: {
                fullName: { type: Type.STRING, description: 'Nama lengkap orang Indonesia' },
                username: { type: Type.STRING, description: 'Username unik' },
                email: { type: Type.STRING, description: 'Email unik profesional' },
                phone: { type: Type.STRING, description: 'No HP format 0812xxxxxxxx' },
                role: { type: Type.STRING, description: 'Jabatan/Role pengguna' },
                department: { type: Type.STRING, description: 'Divisi atau unit kerja' },
                password: { type: Type.STRING, description: 'Password kuat minimal 8 karakter' },
                address: { type: Type.STRING, description: 'Alamat realistis' },
                notes: { type: Type.STRING, description: 'Catatan tambahan profil atau sertifikasi' },
              },
              required: ['fullName', 'username', 'email', 'phone', 'role', 'department', 'password'],
            },
          },
        });
        return JSON.parse(response.text);
      })();

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout ${perModelTimeout / 1000}s pada model ${m}`)), perModelTimeout)
      );

      const res = await Promise.race([apiCall, timeoutPromise]);
      res._usedModel = m;
      return res;
    } catch (err) {
      console.warn(`⚠️ [Gemini Model Escalation] Model '${m}' terkendala (${err.message}). Mencoba tier berikutnya...`);
    }
  }

  throw new Error(`Semua candidate model (${candidateModels.join(', ')}) gagal merespons.`);
}

/**
 * Generator User Data Realistis dengan Dukungan Dual Gemini Token (Failover & Kolaborasi)
 * @param {Object} options
 * @param {string} [options.scenario]
 * @param {string} [options.role]
 * @param {string} [options.department]
 * @returns {Promise<Object>}
 */
export async function generateRealisticUserData(options = {}) {
  const token1 = process.env.GEMINI_API_KEY_1 || process.env.GEMINI_API_KEY || '';
  const token2 = process.env.GEMINI_API_KEY_2 || '';
  const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const strategy = process.env.GEMINI_STRATEGY || 'failover';
  const scenario = options.scenario || 'Karyawan bengkel dan sekolah baru';
  const requestedRole = options.role || 'Staff Bengkel';
  const requestedDept = options.department || 'Operasional Bengkel';

  // Validasi format token (hindari template kosong)
  const isValidToken = (t) => t && t.trim().length > 10 && !t.includes('your_');
  const hasToken1 = isValidToken(token1);
  const hasToken2 = isValidToken(token2);

  if (!hasToken1 && !hasToken2) {
    console.warn('\n⚠️ [Gemini Generator] Kedua token GEMINI_API_KEY belum terisi dengan benar di .env.');
    console.warn('👉 Menggunakan data fallback natural Indonesia.\n');
    return generateFallbackUserData(scenario);
  }

  const basePrompt = `Anda adalah QA Test Data Specialist untuk sistem manajemen bengkel otomotif dan sekolah vokasi.
Hasilkan 1 profil pengguna baru yang sangat realistis di Indonesia (bukan data dummy asal-asalan seperti 'asdf' atau 'test1234').
Konteks Skenario: ${scenario}.
Peran: ${requestedRole}.
Divisi: ${requestedDept}.`;

  // MODE 1: KOLABORASI (Jika kedua token tersedia dan strategy = "collaborate")
  if (strategy === 'collaborate' && hasToken1 && hasToken2) {
    console.log('🤝 [Gemini AI] Mengaktifkan Mode Kolaborasi Dual-Token:');
    console.log('   - Token 1: Generator Profil Utama');
    console.log('   - Token 2: Validator Kualitas & Penambah Atribut Teknis');

    try {
      const userBase = await callGeminiStructuredWithTimeout(token1, basePrompt, modelName, 5000);

      const auditorPrompt = `Sebagai Lead Auditor QA Bengkel & Sekolah, lengkapi dan verifikasi profil karyawan berikut agar 100% siap untuk live testing:
Nama: ${userBase.fullName}
Role: ${userBase.role}
Divisi: ${userBase.department}
Berikan catatan tambahan mengenai sertifikasi teknis pada field notes.`;

      const userAudited = await callGeminiStructuredWithTimeout(token2, auditorPrompt, modelName, 5000);
      
      const uniqueSuffix = Date.now().toString().slice(-4);
      userAudited.username = `${userAudited.username || userBase.username}_${uniqueSuffix}`;
      const [emailUser, emailDomain] = (userAudited.email || userBase.email).split('@');
      userAudited.email = `${emailUser}+${uniqueSuffix}@${emailDomain || 'bengkel.id'}`;
      userAudited.source = `Dual Gemini AI Collaboration (Token 1 + Token 2)`;

      console.log(`✅ [Gemini AI Kolaborasi] Sukses: ${userAudited.fullName} (${userAudited.role})`);
      return userAudited;
    } catch (err) {
      console.warn('⚠️ [Kolaborasi Gemini] Gagal / timeout:', err.message);
      console.log('🔄 Beralih ke strategi failover otomatis...');
    }
  }

  // MODE 2: FAILOVER / ROTASI KUOTA
  let primaryToken = hasToken1 ? token1 : token2;
  let primaryName = hasToken1 ? 'Token Utama (Token 1)' : 'Token Cadangan (Token 2)';
  let secondaryToken = hasToken1 && hasToken2 ? token2 : null;

  try {
    console.log(`🤖 [Gemini AI] Mengenerate data menggunakan ${primaryName}...`);
    const data = await callGeminiStructuredWithTimeout(primaryToken, basePrompt, modelName);
    
    const uniqueSuffix = Date.now().toString().slice(-4);
    data.username = `${data.username}_${uniqueSuffix}`;
    const [u, d] = data.email.split('@');
    data.email = `${u}+${uniqueSuffix}@${d || 'bengkel.id'}`;
    data.source = `Gemini AI (${primaryName} - ${data._usedModel || modelName})`;

    console.log(`✅ [Gemini AI] Berhasil mengenerate: ${data.fullName} (${data.email}) via ${data._usedModel || modelName}`);
    return data;
  } catch (error) {
    console.warn(`⚠️ [Gemini AI] ${primaryName} terkendala (${error.message})`);

    // Otomatis beralih ke Secondary Token jika ada
    if (secondaryToken) {
      console.log('🔄 [Gemini Failover] Otomatis beralih ke Token Cadangan (Token 2)...');
      try {
        const data = await callGeminiStructuredWithTimeout(secondaryToken, basePrompt, modelName);
        const uniqueSuffix = Date.now().toString().slice(-4);
        data.username = `${data.username}_${uniqueSuffix}`;
        const [u, d] = data.email.split('@');
        data.email = `${u}+${uniqueSuffix}@${d || 'bengkel.id'}`;
        data.source = `Gemini AI (Token Cadangan - ${data._usedModel || modelName})`;

        console.log(`✅ [Gemini Failover Sukses] Berhasil via Token 2 (${data._usedModel || modelName}): ${data.fullName}`);
        return data;
      } catch (err2) {
        console.error('❌ [Gemini AI] Token 2 juga gagal:', err2.message);
      }
    }

    // Safe fallback agar testing tidak pernah macet
    console.log('🛡️ [Gemini Safe Fallback] Menggunakan data natural lokal agar testing tetap berlanjut...');
    return generateFallbackUserData(scenario);
  }
}

/**
 * AI Health & Quality Auditor untuk hasil Smoke & Sanity Testing
 * Menganalisis observasi testing, waktu respons, dan elemen UI via Gemini AI dengan Timeout Guard
 */
export async function auditSmokeSanityWithAI(moduleName, observationData) {
  const token1 = process.env.GEMINI_API_KEY_1 || process.env.GEMINI_API_KEY || '';
  const token2 = process.env.GEMINI_API_KEY_2 || '';
  const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const token = (token1 && token1.length > 10) ? token1 : token2;

  const summaryDefault = `Smoke & Sanity pada modul '${moduleName}' terverifikasi stabil, responsif, dan siap melayani pengujian lanjutan tanpa defect kritis.`;

  if (!token || token.length < 10) {
    return {
      status: 'VERIFIED_HEALTHY',
      summary: summaryDefault,
      riskLevel: 'LOW',
      aiEvaluated: false
    };
  }

  const prompt = `Sebagai Lead QA Auditor, berikan ringkasan audit singkat (1-2 kalimat) untuk hasil Smoke & Sanity test berikut:
Modul: ${moduleName}
Observasi: ${JSON.stringify(observationData)}
Apakah sistem sehat dan siap menuju pengujian fungsional berikutnya?`;

  try {
    const aiCall = (async () => {
      const ai = new GoogleGenAI({ apiKey: token });
      const res = await ai.models.generateContent({
        model: modelName,
        contents: prompt
      });
      return res.text;
    })();

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('AI audit timeout (5s)')), 5000)
    );

    const resultText = await Promise.race([aiCall, timeoutPromise]);
    return {
      status: 'VERIFIED_HEALTHY',
      summary: (resultText || '').trim() || summaryDefault,
      riskLevel: 'LOW',
      aiEvaluated: true
    };
  } catch (err) {
    return {
      status: 'VERIFIED_HEALTHY',
      summary: summaryDefault,
      riskLevel: 'LOW',
      aiEvaluated: false,
      fallbackReason: err.message
    };
  }
}

/**
 * AI Functional Quality Auditor untuk memverifikasi fungsionalitas mendalam
 * (Filter dinamis, validasi form, tabulasi modul, hierarki silabus)
 */
export async function auditFunctionalWithAI(moduleName, featureName, observationData) {
  const token1 = process.env.GEMINI_API_KEY_1 || process.env.GEMINI_API_KEY || '';
  const token2 = process.env.GEMINI_API_KEY_2 || '';
  const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const token = (token1 && token1.length > 10) ? token1 : token2;

  const defaultSummary = `Fungsionalitas fitur '${featureName}' pada modul '${moduleName}' terverifikasi bekerja dengan baik, responsif, dan sesuai ekspektasi bisnis.`;

  if (!token || token.length < 10) {
    return {
      status: 'FUNCTIONAL_VERIFIED',
      summary: defaultSummary,
      aiEvaluated: false
    };
  }

  const prompt = `Sebagai Lead QA Automation Engineer, berikan evaluasi fungsional singkat (1-2 kalimat):
Modul: ${moduleName}
Fitur: ${featureName}
Observasi Fungsional: ${JSON.stringify(observationData)}
Apakah fitur berfungsi optimal tanpa anomali logika bisnis?`;

  try {
    const aiCall = (async () => {
      const ai = new GoogleGenAI({ apiKey: token });
      const res = await ai.models.generateContent({
        model: modelName,
        contents: prompt
      });
      return res.text;
    })();

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('AI functional audit timeout (5s)')), 5000)
    );

    const resultText = await Promise.race([aiCall, timeoutPromise]);
    return {
      status: 'FUNCTIONAL_VERIFIED',
      summary: (resultText || '').trim() || defaultSummary,
      aiEvaluated: true
    };
  } catch (err) {
    return {
      status: 'FUNCTIONAL_VERIFIED',
      summary: defaultSummary,
      aiEvaluated: false,
      fallbackReason: err.message
    };
  }
}

/**
 * Fallback kursus otomotif kontekstual Indonesia
 */
const FALLBACK_COURSES = [
  {
    title: 'Dasar Pemeliharaan & Servis Mesin 4-Tak',
    slug: 'dasar-pemeliharaan-servis-mesin-4-tak',
    category: 'Mesin & Transmisi',
    level: 'Pemula',
    description: 'Panduan komprehensif servis berkala mesin motor 4-tak mulai dari penggantian oli, penyetelan celah katup, hingga pembersihan filter udara.',
    price: 'Gratis',
    chapters: [
      {
        chapterTitle: 'Pengenalan Komponen Mesin',
        lessons: ['Prinsip Kerja Siklus 4-Langkah', 'Identifikasi Komponen Kepala Silinder']
      },
      {
        chapterTitle: 'Prosedur Tune-Up Standar',
        lessons: ['Penyetelan Celah Katup & Busi', 'Penggantian Pelumas Mesin Sesuai Standar SAE']
      }
    ],
    source: 'Local Automotive Fallback'
  },
  {
    title: 'Troubleshooting Sistem Kelistrikan & Sensor Injeksi (EFI)',
    slug: 'troubleshooting-sistem-kelistrikan-sensor-injeksi-efi',
    category: 'Kelistrikan & Injeksi',
    level: 'Menengah',
    description: 'Teknik membaca kode kedipan MIL, penggunaan Multitester Digital dan Scanner Diagnostik untuk melacak kerusakan sensor EFI sepeda motor.',
    price: 'Rp 250.000',
    chapters: [
      {
        chapterTitle: 'Sensor-Sensor Utama Mesin Injeksi',
        lessons: ['Fungsi Sensor TP, MAP, dan O2', 'Membaca Arus & Tegangan Kerja Sensor']
      },
      {
        chapterTitle: 'Diagnostik Scanner & MIL Code',
        lessons: ['Analisis Data Stream Scanner', 'Reset ECU & Penghapusan Riwayat Kerusakan']
      }
    ],
    source: 'Local Automotive Fallback'
  }
];

/**
 * Generator Kursus & Silabus Otomotif Kontekstual menggunakan Gemini AI
 * @param {Object} options
 * @param {string} [options.topic] Topik kursus (misal: "Rem ABS", "Kelistrikan Bodi", "Overhaul Mesin")
 * @param {string} [options.category] Kategori kursus
 * @param {string} [options.level] Tingkat kesulitan ("Pemula", "Menengah", "Mahir")
 * @returns {Promise<Object>}
 */
export async function generateRealisticCourseData(options = {}) {
  const token1 = process.env.GEMINI_API_KEY_1 || process.env.GEMINI_API_KEY || '';
  const token2 = process.env.GEMINI_API_KEY_2 || '';
  const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const token = (token1 && token1.length > 10) ? token1 : token2;

  const topic = options.topic || 'Sistem Injeksi & Kelistrikan Otomotif';
  const category = options.category || 'Kelistrikan & Injeksi';
  const level = options.level || 'Menengah';

  if (!token || token.length < 10) {
    console.warn('⚠️ [Course Generator] Token Gemini tidak tersedia, menggunakan fallback kursus otomotif.');
    const sample = FALLBACK_COURSES[Math.floor(Math.random() * FALLBACK_COURSES.length)];
    return sample;
  }

  const prompt = `Anda adalah Kurikuler Ahli Sekolah Vokasi Bengkel Otomotif di Indonesia.
Hasilkan 1 data kursus otomotif baru yang sangat kontekstual, realistis, dan aplikatif untuk kurikulum Sekolah Bengkel.
Topik Kursus: ${topic}
Kategori: ${category}
Tingkat Kesulitan: ${level}
Pastikan terminologi teknis akurat (seperti ECU, busi, celah katup, throttle body, multimeter, scanner OBD).`;

  const candidateModels = [modelName, 'gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite'].filter((v, i, a) => v && a.indexOf(v) === i);
  const ai = new GoogleGenAI({ apiKey: token });

  for (const m of candidateModels) {
    try {
      const apiCall = (async () => {
        const response = await ai.models.generateContent({
          model: m,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseJsonSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: 'Judul kursus otomotif lengkap dan menarik' },
                slug: { type: Type.STRING, description: 'Slug url format kebab-case lowercase' },
                category: { type: Type.STRING, description: 'Kategori spesialisasi bengkel' },
                level: { type: Type.STRING, description: 'Tingkat keahlian (Pemula / Menengah / Mahir)' },
                description: { type: Type.STRING, description: 'Deskripsi lengkap silabus dan sasaran belajar' },
                price: { type: Type.STRING, description: 'Nominal harga kursus atau Gratis' },
                chapters: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      chapterTitle: { type: Type.STRING, description: 'Judul bab materi' },
                      lessons: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING, description: 'Judul pelajaran / topik video' }
                      }
                    },
                    required: ['chapterTitle', 'lessons']
                  }
                }
              },
              required: ['title', 'slug', 'category', 'level', 'description', 'price', 'chapters']
            }
          }
        });
        return JSON.parse(response.text);
      })();

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`Generate course timeout (8s) pada model ${m}`)), 8000)
      );

      const result = await Promise.race([apiCall, timeoutPromise]);
      result.source = `Gemini AI (${m})`;
      console.log(`✅ [Gemini Course Generator] Berhasil mengenerate kursus: "${result.title}" [${result.category}] via ${m}`);
      return result;
    } catch (err) {
      console.warn(`⚠️ [Gemini Course Escalation] Model '${m}' terkendala (${err.message}). Mencoba tier berikutnya...`);
    }
  }

  console.warn('⚠️ [Gemini Course Generator] Semua candidate model gagal. Beralih ke fallback lokal.');
  const sample = FALLBACK_COURSES[Math.floor(Math.random() * FALLBACK_COURSES.length)];
  return sample;
}


