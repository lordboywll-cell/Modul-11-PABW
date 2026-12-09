// utils/AppError.js
// Kelas error dengan status HTTP dan kode kesalahan. Error jenis ini dianggap
// "sudah diketahui", sehingga pesannya aman dikirim ke klien.
class AppError extends Error {
  constructor(message, status = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
  }
}

module.exports = AppError;
