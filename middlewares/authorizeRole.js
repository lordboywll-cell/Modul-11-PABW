// middlewares/authorizeRole.js
// Otorisasi berbasis peran (RBAC). Dipakai setelah authJWT, karena middleware
// ini membaca req.pengguna yang disisipkan authJWT.
const { gagal } = require('../utils/response');

function authorizeRole(...peranDiizinkan) {
  return function (req, res, next) {
    if (!req.pengguna) {
      return gagal(res, 'Identitas pengguna tidak ditemukan', 401, 'TOKEN_MISSING');
    }

    if (!peranDiizinkan.includes(req.pengguna.role)) {
      return gagal(
        res,
        `Akses ditolak. Peran ${req.pengguna.role} tidak berhak pada sumber daya ini`,
        403,
        'FORBIDDEN_ROLE'
      );
    }

    next();
  };
}

module.exports = authorizeRole;
