// scripts/impor-db.js
// Membuat basis data DB_NAME bila belum ada, lalu mengimpor database/inventaris.sql
// dan database/modul11.sql.
// Dipakai sekali saat menyiapkan proyek: npm run db:impor
// Perhatian: berkas SQL menghapus lalu membuat ulang tabel barang, kategori, dan users.
require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  const namaDb = process.env.DB_NAME;
  if (!namaDb || !/^[A-Za-z0-9_]+$/.test(namaDb)) {
    throw new Error('DB_NAME di .env kosong atau berisi karakter yang tidak diizinkan');
  }

  const koneksi = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
  });

  try {
    await koneksi.query(
      `CREATE DATABASE IF NOT EXISTS \`${namaDb}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await koneksi.query(`USE \`${namaDb}\``);

    // Modul 11: modul11.sql memakai CREATE TABLE IF NOT EXISTS, sehingga
    // kunci mitra dan catatan token yang sudah ada tidak ikut terhapus.
    for (const berkas of ['inventaris.sql', 'modul11.sql']) {
      const sql = fs.readFileSync(path.join(__dirname, '..', 'database', berkas), 'utf8');
      await koneksi.query(sql);
    }

    const [[barang]] = await koneksi.query(
      'SELECT COUNT(*) AS jumlah, SUM(stok) AS total_stok FROM barang'
    );
    const [[kategori]] = await koneksi.query('SELECT COUNT(*) AS jumlah FROM kategori');
    const [[users]] = await koneksi.query('SELECT COUNT(*) AS jumlah FROM users');

    console.log(`Impor ke ${namaDb} selesai.`);
    console.log(`barang   : ${barang.jumlah} baris, total stok ${barang.total_stok}`);
    console.log(`kategori : ${kategori.jumlah} baris`);
    console.log(`users    : ${users.jumlah} baris`);
  } finally {
    await koneksi.end();
  }
}

main().catch((err) => {
  console.error('Impor gagal:', err.message);
  process.exit(1);
});
