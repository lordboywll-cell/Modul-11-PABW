// utils/asyncHandler.js
// Pembungkus handler async. Setiap error dari await diteruskan ke next(),
// sehingga seluruh kesalahan berakhir di penangan error terpusat.
function asyncHandler(fn) {
  return function (req, res, next) {
    return Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
