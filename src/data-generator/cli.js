import { generateRealisticUserData, generateRealisticCourseData } from './geminiGenerator.js';

async function run() {
  console.log('🤖 [Gemini AI Test] Menguji Generator Teks Kontekstual Sekolah Bengkel...');
  
  console.log('\n--- 1. GENERATE USER PROFILE ---');
  const user = await generateRealisticUserData({
    scenario: 'Mekanik spesialis mesin injeksi dan kelistrikan',
    role: 'Mekanik Senior'
  });
  console.log(JSON.stringify(user, null, 2));

  console.log('\n--- 2. GENERATE COURSE & CURRICULUM ---');
  const course = await generateRealisticCourseData({
    topic: 'Diagnosis Cepat Sistem Injeksi Sepeda Motor Modern',
    category: 'Kelistrikan & Injeksi',
    level: 'Menengah'
  });
  console.log(JSON.stringify(course, null, 2));
}

run();
