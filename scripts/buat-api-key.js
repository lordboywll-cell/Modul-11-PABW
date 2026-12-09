// scripts/buat-api-key.js
// Membuat API Key untuk satu mitra.
//   npm run api-key -- "Nama Mitra"
//
// Kunci asli hanya ditampilkan sekali di terminal. Yang disimpan di tabel
// api_keys hanya hash SHA-256 dan 12 karakter awalnya (prefix), sehingga
// kebocoran basis data tidak langsung memberikan kunci yang dapat dipakai.
require('dotenv').config({ quiet: true });
const crypto = require('crypto');
const pool = require('../config/db');

async function main() {
  const namaMitra = (process.argv[2] || '').trim();
  if (!namaMitra) {
    throw new Error('Nama mitra wajib diisi, contoh: npm run api-key -- "Toko Mitra Katalog"');
  }
  if (namaMitra.length > 100) {
    throw new Error('Nama mitra maksimal 100 karakter');
  }

  const kunci = 'inv_' + crypto.randomBytes(24).toString('base64url');
  const hash = crypto.createHash('sha256').update(kunci).digest('hex');
  const prefix = kunci.slice(0, 12);

  await pool.execute(
    'INSERT INTO api_keys (nama_mitra, prefix, key_hash) VALUES (?, ?, ?)',
    [namaMitra, prefix, hash]
  );

  console.log(`Mitra   : ${namaMitra}`);
  console.log(`API Key : ${kunci}`);
  console.log('Simpan kunci di atas sekarang. Kunci ini tidak dapat ditampilkan lagi.');
}

main()
  .catch((err) => {
    console.error('Gagal membuat API Key:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
