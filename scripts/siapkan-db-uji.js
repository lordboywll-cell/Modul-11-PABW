// scripts/siapkan-db-uji.js
// Membuat basis data uji dari nol: DROP, CREATE, lalu impor kedua berkas SQL.
// Dipakai sebelum npm test, baik di komputer sendiri maupun di GitHub Actions.
//   npm run db:uji
require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const BERKAS_SQL = ['database/inventaris.sql', 'database/modul11.sql'];

async function main() {
  const namaDbUji = process.env.DB_NAME_TEST;
  const namaDbAplikasi = process.env.DB_NAME || process.env.DB_DATABASE;

  if (!namaDbUji || !/^[A-Za-z0-9_]+$/.test(namaDbUji)) {
    throw new Error('DB_NAME_TEST kosong atau berisi karakter yang tidak diizinkan');
  }
  // Pengaman: skrip ini menghapus basis data, jadi jangan sampai menyentuh
  // basis data aplikasi.
  if (namaDbUji === namaDbAplikasi) {
    throw new Error('DB_NAME_TEST tidak boleh sama dengan DB_NAME');
  }

  const koneksi = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  try {
    await koneksi.query(`DROP DATABASE IF EXISTS \`${namaDbUji}\``);
    await koneksi.query(
      `CREATE DATABASE \`${namaDbUji}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await koneksi.query(`USE \`${namaDbUji}\``);

    for (const berkas of BERKAS_SQL) {
      const sql = fs.readFileSync(path.join(__dirname, '..', berkas), 'utf8');
      await koneksi.query(sql);
      console.log(`Diimpor: ${berkas}`);
    }

    const [[barang]] = await koneksi.query(
      'SELECT COUNT(*) AS jumlah, SUM(stok) AS total_stok FROM barang'
    );
    console.log(
      `Basis data uji ${namaDbUji} siap: ${barang.jumlah} barang, total stok ${barang.total_stok}`
    );
  } finally {
    await koneksi.end();
  }
}

main().catch((err) => {
  console.error('Gagal menyiapkan basis data uji:', err.message);
  process.exit(1);
});
