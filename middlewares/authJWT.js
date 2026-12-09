// middlewares/authJWT.js
// Memverifikasi Bearer Token pada header Authorization.
// Perbedaan status yang dipakai:
//   401 -> token tidak ada, tidak valid, atau kedaluwarsa (identitas belum pasti)
//   403 -> identitas pasti, tetapi perannya tidak berhak (lihat authorizeRole)
const jwt = require('jsonwebtoken');
const { gagal } = require('../utils/response');

function authJWT(req, res, next) {
  const header = req.headers['authorization'];

  if (!header) {
    return gagal(res, 'Token tidak disediakan', 401, 'TOKEN_MISSING');
  }

  const bagian = header.split(' ');
  if (bagian.length !== 2 || bagian[0] !== 'Bearer') {
    return gagal(res, 'Format header harus "Bearer <token>"', 401, 'TOKEN_MALFORMED');
  }

  const token = bagian[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.pengguna = payload;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return gagal(res, 'Token telah kedaluwarsa', 401, 'TOKEN_EXPIRED');
    }
    return gagal(res, 'Token tidak valid', 401, 'TOKEN_INVALID');
  }
}

module.exports = authJWT;
