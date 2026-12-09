// middlewares/rateLimit.js
// OWASP API4 - Unrestricted Resource Consumption.
// Membatasi jumlah permintaan per alamat IP dalam rentang waktu tertentu.
const rateLimit = require('express-rate-limit');
const { gagal } = require('../utils/response');

// Batas umum untuk seluruh endpoint.
const batasUmum = rateLimit({
  windowMs: 60 * 1000, // 1 menit
  limit: 100, // maksimum 100 permintaan per menit per IP
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    gagal(res, 'Terlalu banyak permintaan. Coba lagi dalam satu menit.', 429, 'RATE_LIMIT_EXCEEDED');
  }
});

// Batas lebih ketat untuk endpoint autentikasi, karena endpoint itu sasaran
// percobaan brute force.
const batasLogin = rateLimit({
  windowMs: 60 * 1000,
  limit: 5, // maksimum 5 percobaan login per menit per IP
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    gagal(res, 'Terlalu banyak percobaan masuk. Coba lagi dalam satu menit.', 429, 'LOGIN_RATE_LIMITED');
  }
});

module.exports = { batasUmum, batasLogin };
