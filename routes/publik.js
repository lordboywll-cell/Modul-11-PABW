// routes/publik.js
// Rute untuk integrasi antar server. Pemanggilnya aplikasi mitra, bukan
// pengguna, sehingga pengamannya API Key, bukan JWT.
const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const apiKey = require('../middlewares/apiKey');
const pool = require('../config/db');
const { sukses } = require('../utils/response');

const router = express.Router();

router.use(apiKey);

router.get(
  '/ringkasan',
  asyncHandler(async (req, res) => {
    const [[barang]] = await pool.query(
      'SELECT COUNT(*) AS jumlah_barang, SUM(stok) AS total_stok FROM barang'
    );
    const [[kategori]] = await pool.query('SELECT COUNT(*) AS jumlah_kategori FROM kategori');

    return sukses(res, {
      jumlah_barang: barang.jumlah_barang,
      total_stok: barang.total_stok,
      jumlah_kategori: kategori.jumlah_kategori
    }, 'Ringkasan inventaris berhasil diambil');
  })
);

module.exports = router;
