// server.js
// Titik masuk aplikasi. Koneksi basis data diperiksa lebih dahulu, baru server
// dinyalakan, agar kesalahan kredensial langsung terlihat saat start.
require('dotenv').config({ quiet: true });
const app = require('./app');
const pool = require('./config/db');

const PORT = Number(process.env.PORT) || 3000;

async function mulai() {
  try {
    const [[{ versi }]] = await pool.query('SELECT VERSION() AS versi');
    const [[{ db }]] = await pool.query('SELECT DATABASE() AS db');
    console.log(`Terhubung ke ${db} (server ${versi})`);
  } catch (err) {
    console.error('Gagal terhubung ke basis data:', err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Secure Inventaris API berjalan di http://localhost:${PORT} (mode ${process.env.NODE_ENV || 'development'})`);
    console.log(`Dokumentasi: http://localhost:${PORT}/api-docs`);
  });
}

mulai();
