// config/db.js
// Pool koneksi MySQL. Seluruh controller memakai pool yang sama.
//
// Modul 11: basis data uji dipisahkan. Ketika NODE_ENV bernilai test (Vitest
// mengisinya otomatis), pool memakai DB_NAME_TEST sehingga pengujian tidak
// pernah menulis ke basis data aplikasi.
require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');

const modeUji = process.env.NODE_ENV === 'test';
// Panel hosting seperti Kroombox mengisi .env dengan DB_DATABASE dan DB_USERNAME,
// sehingga kedua penamaan diterima.
const namaDbAplikasi = process.env.DB_NAME || process.env.DB_DATABASE;
const namaDb = modeUji ? process.env.DB_NAME_TEST : namaDbAplikasi;

if (modeUji && (!namaDb || namaDb === namaDbAplikasi)) {
  throw new Error('DB_NAME_TEST wajib diisi dan harus berbeda dari DB_NAME');
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: namaDb,
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;
