// middlewares/apiKey.js
// Memvalidasi API Key yang dikirim pada header x-api-key.
//
// Modul 11: kunci tidak lagi dibandingkan dengan satu nilai di .env, tetapi
// dicocokkan dengan tabel api_keys. Yang disimpan di tabel adalah hash SHA-256,
// sehingga kebocoran basis data tidak langsung memberikan kunci yang dapat
// dipakai. Setiap mitra memiliki kunci sendiri yang dapat dinonaktifkan.
const crypto = require('crypto');
const pool = require('../config/db');
const { gagal } = require('../utils/response');

async function apiKey(req, res, next) {
  const kunciDikirim = req.headers['x-api-key'];

  if (!kunciDikirim) {
    return gagal(res, 'API Key tidak disediakan pada header x-api-key', 401, 'API_KEY_MISSING');
  }

  if (typeof kunciDikirim !== 'string' || kunciDikirim.length > 200) {
    return gagal(res, 'Format API Key tidak valid', 400, 'API_KEY_INVALID');
  }

  // Kunci kiriman di-hash dengan cara yang sama, lalu hash-nya yang dicari.
  // Pencocokan memakai hash, sehingga waktu pencarian tidak membocorkan
  // karakter kunci asli seperti pada pembandingan teks biasa.
  const hash = crypto.createHash('sha256').update(kunciDikirim).digest('hex');

  try {
    const [rows] = await pool.execute(
      'SELECT id, nama_mitra FROM api_keys WHERE key_hash = ? AND aktif = 1',
      [hash]
    );

    if (rows.length === 0) {
      return gagal(res, 'API Key tidak valid', 401, 'API_KEY_INVALID');
    }

    await pool.execute('UPDATE api_keys SET dipakai_terakhir = NOW() WHERE id = ?', [rows[0].id]);
    req.mitra = rows[0];
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = apiKey;
