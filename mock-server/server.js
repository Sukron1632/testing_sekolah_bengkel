import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// In-memory Database
let users = [
  {
    id: 1,
    fullName: 'Hendro Kusuma',
    username: 'hendro.k',
    email: 'hendro@bengkel.com',
    password: 'Password123!',
    phone: '081234567890',
    role: 'Admin Utama',
    department: 'Manajemen',
    createdAt: new Date().toLocaleDateString('id-ID'),
  },
  {
    id: 2,
    fullName: 'Budi Santoso (Default User)',
    username: 'user.bengkel',
    email: process.env.USER_EMAIL || 'user@bengkel.com',
    password: process.env.USER_PASSWORD || 'UserBengkel2026!',
    phone: '081298765432',
    role: 'Mekanik Senior',
    department: 'Operasional Bengkel',
    createdAt: new Date().toLocaleDateString('id-ID'),
  },
];

let activeAdminSession = null;
let activeUserSession = null;

// ==========================================
// 1. MODE ADMIN ROUTES
// ==========================================

app.get('/login', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Portal Admin - Sistem Bengkel & Vokasi</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
    .card { background: #1e293b; padding: 2.5rem; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); width: 100%; max-width: 420px; border: 1px solid #334155; }
    .badge-mode { display: inline-block; background: #e11d48; color: white; padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; margin-bottom: 1rem; }
    h2 { margin: 0 0 0.5rem 0; color: #38bdf8; font-size: 1.5rem; }
    p.sub { color: #94a3b8; font-size: 0.875rem; margin-bottom: 2rem; }
    .form-group { margin-bottom: 1.25rem; }
    label { display: block; margin-bottom: 0.5rem; font-size: 0.875rem; color: #cbd5e1; }
    input { width: 100%; padding: 0.75rem; border-radius: 6px; border: 1px solid #475569; background: #0f172a; color: #fff; box-sizing: border-box; }
    input:focus { border-color: #38bdf8; outline: none; }
    button { width: 100%; padding: 0.75rem; background: #0284c7; color: white; border: none; border-radius: 6px; font-size: 1rem; font-weight: 600; cursor: pointer; margin-top: 1rem; }
    button:hover { background: #0369a1; }
    .switch-link { text-align: center; margin-top: 1.5rem; font-size: 0.875rem; color: #94a3b8; }
    .switch-link a { color: #38bdf8; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge-mode">MODE ADMIN</span>
    <h2>Portal Administrator</h2>
    <p class="sub">Kelola pengguna, siswa, teknisi, dan konfigurasi sistem</p>
    <form action="/login" method="POST" id="loginForm">
      <div class="form-group">
        <label for="email">Email Admin</label>
        <input type="text" id="email" name="email" value="${process.env.ADMIN_EMAIL || 'admin@bengkel.com'}" required />
      </div>
      <div class="form-group">
        <label for="password">Kata Sandi</label>
        <input type="password" id="password" name="password" value="${process.env.ADMIN_PASSWORD || 'AdminBengkel2026!'}" required />
      </div>
      <button type="submit" id="btnLogin">Masuk sebagai Admin</button>
    </form>
    <div class="switch-link">
      Bukan admin? <a href="/user/login">Beralih ke Portal Pengguna / Siswa &rarr;</a>
    </div>
  </div>
</body>
</html>
  `);
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@bengkel.com';
  const adminPass = process.env.ADMIN_PASSWORD || 'AdminBengkel2026!';

  if ((email === adminEmail || email === 'admin') && password === adminPass) {
    activeAdminSession = { email: adminEmail, role: 'Admin' };
    return res.redirect('/dashboard');
  }

  res.status(401).send(`<script>alert('Login Admin Gagal: Email atau Password salah!'); window.location.href='/login';</script>`);
});

app.get('/dashboard', (req, res) => {
  if (!activeAdminSession) return res.redirect('/login');
  const message = req.query.msg || '';

  res.send(`
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Dashboard Admin - Manajemen Pengguna</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 2rem; }
    .container { max-width: 1100px; margin: 0 auto; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; padding-bottom: 1rem; margin-bottom: 2rem; }
    h1 { color: #38bdf8; margin: 0; font-size: 1.75rem; }
    .btn-create { background: #10b981; color: white; padding: 0.65rem 1.25rem; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 0.9rem; }
    .btn-create:hover { background: #059669; }
    .toast { background: #064e3b; border: 1px solid #059669; color: #a7f3d0; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; display: ${message ? 'block' : 'none'}; }
    table { width: 100%; border-collapse: collapse; background: #1e293b; border-radius: 8px; overflow: hidden; border: 1px solid #334155; }
    th, td { padding: 1rem; text-align: left; border-bottom: 1px solid #334155; font-size: 0.9rem; }
    th { background: #1e293b; color: #94a3b8; font-weight: 600; text-transform: uppercase; font-size: 0.75rem; }
    tr:hover { background: #243248; }
    .badge { background: #0284c7; color: white; padding: 0.25rem 0.6rem; border-radius: 12px; font-size: 0.75rem; }
    .logout { color: #f87171; text-decoration: none; font-size: 0.875rem; margin-left: 1rem; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <span style="background: #e11d48; color: #fff; font-size: 0.7rem; padding: 2px 8px; border-radius: 4px; font-weight: bold;">ADMIN MODE</span>
        <h1 style="margin-top: 0.25rem;">Manajemen Pengguna Bengkel & Vokasi</h1>
      </div>
      <div>
        <a href="/users/create" id="btnTambahUser" class="btn-create">+ Tambah Pengguna Baru</a>
        <a href="/logout" class="logout">Logout</a>
      </div>
    </header>

    ${message ? `<div id="toastSuccess" class="toast">✅ <strong>Sukses:</strong> ${message}</div>` : ''}

    <table id="userTable">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nama Lengkap</th>
          <th>Username</th>
          <th>Email Login</th>
          <th>Role / Jabatan</th>
          <th>Divisi</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${users.map(u => `
          <tr data-user-email="${u.email}">
            <td>#${u.id}</td>
            <td style="font-weight: 600;">${u.fullName}</td>
            <td><code>${u.username}</code></td>
            <td>${u.email}</td>
            <td><span class="badge">${u.role}</span></td>
            <td>${u.department || 'Umum'}</td>
            <td><span style="color: #34d399;">● Aktif</span></td>
          </tr>
        `).reverse().join('')}
      </tbody>
    </table>
  </div>
</body>
</html>
  `);
});

app.get('/users/create', (req, res) => {
  if (!activeAdminSession) return res.redirect('/login');
  res.send(`
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Tambah Pengguna Baru - Admin</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f172a; color: #f8fafc; padding: 2rem; margin: 0; }
    .container { max-width: 650px; margin: 0 auto; background: #1e293b; padding: 2rem; border-radius: 12px; border: 1px solid #334155; }
    h2 { margin-top: 0; color: #38bdf8; }
    .form-group { margin-bottom: 1.25rem; }
    label { display: block; margin-bottom: 0.5rem; font-size: 0.875rem; color: #cbd5e1; }
    input, select, textarea { width: 100%; padding: 0.75rem; border-radius: 6px; border: 1px solid #475569; background: #0f172a; color: #fff; box-sizing: border-box; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .btn-submit { background: #10b981; color: white; padding: 0.85rem; border: none; border-radius: 6px; font-size: 1rem; font-weight: 600; cursor: pointer; width: 100%; margin-top: 1rem; }
    .btn-submit:hover { background: #059669; }
    .btn-back { display: inline-block; margin-bottom: 1.5rem; color: #94a3b8; text-decoration: none; font-size: 0.875rem; }
  </style>
</head>
<body>
  <div class="container">
    <a href="/dashboard" class="btn-back">&larr; Kembali ke Dashboard</a>
    <h2>Formulir Pendaftaran Pengguna Baru</h2>
    <form action="/users/create" method="POST" id="formCreateUser">
      <div class="form-group">
        <label for="fullName">Nama Lengkap</label>
        <input type="text" id="fullName" name="fullName" required placeholder="Contoh: Rian Pratama" />
      </div>
      <div class="grid">
        <div class="form-group">
          <label for="username">Username</label>
          <input type="text" id="username" name="username" required placeholder="rian.pratama" />
        </div>
        <div class="form-group">
          <label for="email">Alamat Email</label>
          <input type="email" id="email" name="email" required placeholder="rian@bengkel.id" />
        </div>
      </div>
      <div class="grid">
        <div class="form-group">
          <label for="phone">Nomor Telepon</label>
          <input type="text" id="phone" name="phone" required placeholder="081234567890" />
        </div>
        <div class="form-group">
          <label for="role">Role / Peran</label>
          <select id="role" name="role" required>
            <option value="Mekanik Senior">Mekanik Senior</option>
            <option value="Staff Bengkel">Staff Bengkel</option>
            <option value="Kasir & Keuangan">Kasir & Keuangan</option>
            <option value="Staff Gudang">Staff Gudang</option>
            <option value="Supervisor Bengkel">Supervisor Bengkel</option>
            <option value="Instruktur Vokasi">Instruktur Vokasi</option>
            <option value="Siswa Magang">Siswa Magang</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label for="department">Divisi / Unit Kerja</label>
        <input type="text" id="department" name="department" placeholder="Operasional Bengkel" />
      </div>
      <div class="form-group">
        <label for="password">Kata Sandi (Password Akun)</label>
        <input type="password" id="password" name="password" required />
      </div>
      <div class="form-group">
        <label for="notes">Catatan / Sertifikasi</label>
        <textarea id="notes" name="notes" rows="2" placeholder="Catatan keahlian khusus..."></textarea>
      </div>
      <button type="submit" id="btnSimpanUser" class="btn-submit">Simpan Pengguna Baru</button>
    </form>
  </div>
</body>
</html>
  `);
});

app.post('/users/create', (req, res) => {
  const { fullName, username, email, phone, role, department, password } = req.body;
  const newUser = {
    id: users.length + 1,
    fullName,
    username,
    email,
    password: password || 'DefaultPass123!',
    phone,
    role,
    department: department || 'Umum',
    createdAt: new Date().toLocaleDateString('id-ID'),
  };

  users.push(newUser);
  res.redirect(`/dashboard?msg=${encodeURIComponent(`Pengguna ${fullName} (${email}) berhasil ditambahkan dan siap digunakan untuk login!`)}`);
});

// ==========================================
// 2. MODE USER ROUTES (PORTAL USER / SISWA / MEKANIK)
// ==========================================

app.get('/user/login', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Portal Pengguna - Sistem Bengkel & Vokasi</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
    .card { background: #1e293b; padding: 2.5rem; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); width: 100%; max-width: 420px; border: 1px solid #334155; }
    .badge-mode { display: inline-block; background: #0ea5e9; color: white; padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; margin-bottom: 1rem; }
    h2 { margin: 0 0 0.5rem 0; color: #38bdf8; font-size: 1.5rem; }
    p.sub { color: #94a3b8; font-size: 0.875rem; margin-bottom: 2rem; }
    .form-group { margin-bottom: 1.25rem; }
    label { display: block; margin-bottom: 0.5rem; font-size: 0.875rem; color: #cbd5e1; }
    input { width: 100%; padding: 0.75rem; border-radius: 6px; border: 1px solid #475569; background: #0f172a; color: #fff; box-sizing: border-box; }
    button { width: 100%; padding: 0.75rem; background: #0ea5e9; color: white; border: none; border-radius: 6px; font-size: 1rem; font-weight: 600; cursor: pointer; margin-top: 1rem; }
    button:hover { background: #0284c7; }
    .switch-link { text-align: center; margin-top: 1.5rem; font-size: 0.875rem; color: #94a3b8; }
    .switch-link a { color: #f43f5e; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge-mode">MODE USER / MEKANIK / SISWA</span>
    <h2>Portal Pengguna</h2>
    <p class="sub">Masuk untuk melihat tugas servis, absensi, dan jadwal kerja</p>
    <form action="/user/login" method="POST" id="userLoginForm">
      <div class="form-group">
        <label for="userEmail">Email / Username Anda</label>
        <input type="text" id="userEmail" name="email" value="${process.env.USER_EMAIL || 'user@bengkel.com'}" required />
      </div>
      <div class="form-group">
        <label for="userPassword">Kata Sandi</label>
        <input type="password" id="userPassword" name="password" value="${process.env.USER_PASSWORD || 'UserBengkel2026!'}" required />
      </div>
      <button type="submit" id="btnUserLogin">Masuk ke Portal Pengguna</button>
    </form>
    <div class="switch-link">
      Akun Admin? <a href="/login">&larr; Beralih ke Portal Admin</a>
    </div>
  </div>
</body>
</html>
  `);
});

app.post('/user/login', (req, res) => {
  const { email, password } = req.body;
  
  // Cari di database user (termasuk user yang baru dibuat oleh Admin via Gemini AI!)
  const foundUser = users.find(u => (u.email === email || u.username === email) && u.password === password);

  if (foundUser) {
    activeUserSession = foundUser;
    return res.redirect('/user/dashboard');
  }

  res.status(401).send(`<script>alert('Login Pengguna Gagal: Email atau Password salah!'); window.location.href='/user/login';</script>`);
});

app.get('/user/dashboard', (req, res) => {
  if (!activeUserSession) return res.redirect('/user/login');

  res.send(`
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Portal Pengguna - ${activeUserSession.fullName}</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 2rem; }
    .container { max-width: 900px; margin: 0 auto; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; padding-bottom: 1rem; margin-bottom: 2rem; }
    .card-profile { background: #1e293b; padding: 2rem; border-radius: 12px; border: 1px solid #334155; margin-bottom: 1.5rem; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 1.5rem; }
    .stat-card { background: #0f172a; padding: 1.25rem; border-radius: 8px; border: 1px solid #334155; }
    .stat-title { font-size: 0.75rem; color: #94a3b8; text-transform: uppercase; font-weight: bold; }
    .stat-value { font-size: 1.25rem; font-weight: bold; color: #38bdf8; margin-top: 0.5rem; }
    .logout { color: #f87171; text-decoration: none; font-size: 0.875rem; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <span style="background: #0ea5e9; color: #fff; font-size: 0.7rem; padding: 2px 8px; border-radius: 4px; font-weight: bold;">USER PORTAL</span>
        <h1 style="margin: 0.25rem 0 0 0; color: #38bdf8;">Selamat Datang, <span id="userFullName">${activeUserSession.fullName}</span>!</h1>
      </div>
      <div>
        <a href="/user/logout" class="logout" id="btnLogoutUser">Keluar Portal</a>
      </div>
    </header>

    <div class="card-profile">
      <h3>Informasi Akun Anda</h3>
      <p><strong>Email Login:</strong> <code id="userEmailDisplay">${activeUserSession.email}</code></p>
      <p><strong>Jabatan / Role:</strong> <span id="userRoleDisplay" style="color: #38bdf8; font-weight: bold;">${activeUserSession.role}</span></p>
      <p><strong>Divisi:</strong> <span id="userDeptDisplay">${activeUserSession.department}</span></p>
      <p><strong>Status Akun:</strong> <span style="color: #34d399; font-weight: bold;">● Terverifikasi & Aktif</span></p>

      <div class="grid">
        <div class="stat-card">
          <div class="stat-title">Status Kehadiran</div>
          <div class="stat-value">Hadir (On-Duty)</div>
        </div>
        <div class="stat-card">
          <div class="stat-title">Tugas Servis Hari Ini</div>
          <div class="stat-value">3 Unit Kendaraan</div>
        </div>
        <div class="stat-card">
          <div class="stat-title">Sertifikasi Kompetensi</div>
          <div class="stat-value">Lulus Terverifikasi</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
  `);
});

app.get('/logout', (req, res) => {
  activeAdminSession = null;
  res.redirect('/login');
});

app.get('/user/logout', (req, res) => {
  activeUserSession = null;
  res.redirect('/user/login');
});

// Root route
app.get('/', (req, res) => {
  res.redirect('/login');
});

app.listen(PORT, () => {
  console.log(`🚀 [Server] Website Bengkel & Vokasi Siap!`);
  console.log(`   - Mode Admin: http://localhost:${PORT}/login`);
  console.log(`   - Mode User:  http://localhost:${PORT}/user/login`);
});
