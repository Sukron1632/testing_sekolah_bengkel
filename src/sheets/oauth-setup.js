import { google } from 'googleapis';
import http from 'http';
import url from 'url';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CREDENTIALS_PATH = path.resolve(__dirname, '../../credentials.json');
const TOKEN_PATH = path.resolve(__dirname, '../../token.json');

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

async function setupOAuth() {
  console.log('🔐 [Google Sheets OAuth 2.0 Setup]');

  if (!fs.existsSync(CREDENTIALS_PATH)) {
    console.error('\n❌ File credentials.json tidak ditemukan di root project.');
    console.log('👉 Cara mendapatkan credentials.json:');
    console.log('   1. Masuk ke Google Cloud Console > APIs & Services > Credentials.');
    console.log('   2. Klik "Create Credentials" > "OAuth client ID".');
    console.log('   3. Application Type pilih "Desktop App", lalu klik Create.');
    console.log('   4. Download JSON dan simpan dengan nama: credentials.json di folder project ini.');
    return;
  }

  const keys = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf8'));
  const clientInfo = keys.installed || keys.web;

  const oAuth2Client = new google.auth.OAuth2(
    clientInfo.client_id,
    clientInfo.client_secret,
    'http://localhost:3333/oauth2callback'
  );

  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES,
  });

  console.log('\n🌐 Silakan buka URL berikut di browser untuk memberikan izin akses Google Sheets:');
  console.log('---------------------------------------------------------------------------------');
  console.log(authUrl);
  console.log('---------------------------------------------------------------------------------\n');
  console.log('Menunggu otorisasi di browser (port 3333)...');

  // Buka web server mini untuk menangani callback
  const server = http.createServer(async (req, res) => {
    try {
      if (req.url.indexOf('/oauth2callback') > -1) {
        const qs = new url.URL(req.url, 'http://localhost:3333').searchParams;
        const code = qs.get('code');
        res.end('<h1>Otorisasi Berhasil!</h1><p>Anda dapat menutup tab browser ini dan kembali ke terminal.</p>');
        server.destroy();

        const { tokens } = await oAuth2Client.getToken(code);
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
        console.log(`\n🎉 [Sukses] Token otorisasi berhasil disimpan di: ${TOKEN_PATH}`);
        console.log('Sekarang Playwright dapat membaca & menulis ke Google Sheets Anda secara otomatis tanpa Service Account!');
      }
    } catch (e) {
      console.error('Error saat callback:', e);
      res.end('Gagal otorisasi.');
    }
  });

  server.listen(3333, () => {
    // Jalankan server
  });

  // Helper destroy server
  const sockets = new Set();
  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.once('close', () => sockets.delete(socket));
  });
  server.destroy = () => {
    for (const s of sockets) s.destroy();
    server.close();
  };
}

setupOAuth();
