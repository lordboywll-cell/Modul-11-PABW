// middlewares/logger.js
// Mencatat metode, alamat, status, dan durasi setiap permintaan.
// Catatan ditulis setelah respons selesai (event finish), sehingga status
// yang tercatat adalah status akhir. Saat pengujian (NODE_ENV=test) logger
// diam agar laporan Vitest tetap bersih.
function logger(req, res, next) {
  if (process.env.NODE_ENV === 'test') return next();

  const mulai = process.hrtime.bigint();
  res.on('finish', () => {
    const durasiMs = Number(process.hrtime.bigint() - mulai) / 1e6;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${durasiMs.toFixed(1)}ms`
    );
  });
  next();
}

module.exports = logger;
