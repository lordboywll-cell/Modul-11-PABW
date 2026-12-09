// middlewares/errorHandler.js
// Penangan error terpusat. Seluruh error dari controller berakhir di sini.
//
// OWASP API8: pesan error internal disamarkan. Rincian seperti pesan MySQL,
// nama tabel, atau stack trace tidak pernah dikirim ke klien, kecuali stack
// trace pada mode development untuk membantu pengembang.
const AppError = require('../utils/AppError');

// Galat MySQL yang penyebabnya ada pada permintaan klien dipetakan ke status 4xx
// dengan pesan umum, tanpa menyebut nama tabel atau constraint.
const PETA_GALAT_MYSQL = {
  ER_DUP_ENTRY: { status: 409, code: 'DUPLICATE_ENTRY', message: 'Data dengan nilai unik yang sama sudah ada' },
  ER_NO_REFERENCED_ROW_2: { status: 422, code: 'REFERENCE_NOT_FOUND', message: 'Data rujukan tidak ditemukan' },
  ER_ROW_IS_REFERENCED_2: { status: 409, code: 'REFERENCE_IN_USE', message: 'Data masih dipakai data lain' }
};

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const mode = process.env.NODE_ENV || 'development';

  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'Terjadi kesalahan pada server';

  if (err instanceof AppError) {
    status = err.status;
    code = err.code;
    message = err.message;
  } else if (err && PETA_GALAT_MYSQL[err.code]) {
    ({ status, code, message } = PETA_GALAT_MYSQL[err.code]);
  }

  if (status >= 500) {
    console.error('[errorHandler]', err);
  }

  const body = { success: false, message, code };
  if (mode === 'development' && status >= 500 && err && err.stack) {
    body.stack = err.stack;
  }

  res.status(status).json(body);
}

module.exports = errorHandler;
