// routes/barang.js
// Kelompok rute untuk sumber daya barang.
//
// Pembagian hak akses:
//   GET    -> cukup JWT (admin dan staf boleh membaca)
//   POST   -> JWT + peran admin
//   PATCH  -> JWT + peran admin
//   DELETE -> JWT + peran admin
const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const authJWT = require('../middlewares/authJWT');
const authorizeRole = require('../middlewares/authorizeRole');
const validate = require('../middlewares/validate');
const { skemaBuat, skemaUbah } = require('../schemas/barangSchema');
const c = require('../controllers/barangController');

const router = express.Router();

// Seluruh rute pada berkas ini memerlukan token yang sah.
router.use(authJWT);

router.get('/', asyncHandler(c.daftar));
router.get('/:id', asyncHandler(c.detail));

router.post('/', authorizeRole('admin'), validate(skemaBuat), asyncHandler(c.tambah));
router.patch('/:id', authorizeRole('admin'), validate(skemaUbah), asyncHandler(c.ubah));
router.delete('/:id', authorizeRole('admin'), asyncHandler(c.hapus));

module.exports = router;
