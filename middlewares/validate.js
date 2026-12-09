// middlewares/validate.js
// Menjalankan skema Zod terhadap req.body. Bila gagal, seluruh kesalahan
// dikirim sekaligus dalam bentuk yang mudah dibaca klien.
//
// Middleware ini juga menutup celah mass assignment: hanya kolom yang
// dideklarasikan pada skema yang diteruskan ke controller, sehingga kolom lain
// yang diselipkan klien (misalnya id atau created_at) dibuang.
function validate(skema) {
  return function (req, res, next) {
    const hasil = skema.safeParse(req.body ?? {});

    if (!hasil.success) {
      const errors = hasil.error.issues.map((i) => ({
        field: i.path.join('.') || '(body)',
        message: i.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Validasi input gagal',
        code: 'VALIDATION_ERROR',
        errors
      });
    }

    // Hanya hasil parsing yang dipakai. Kolom di luar skema sudah dibuang Zod.
    req.body = hasil.data;
    next();
  };
}

module.exports = validate;
