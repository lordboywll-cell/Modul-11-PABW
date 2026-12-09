// routes/products.js
// Katalog produk untuk frontend (Jurnal Modul 11, soal 1).
//
// Endpoint ini publik dan hanya membaca: katalog memang ditujukan untuk
// pengunjung yang belum login. Kolom yang dikirim dipilih sendiri (bukan
// SELECT *), sehingga kolom internal tabel barang tidak ikut terbuka.
// Penambahan, pengubahan, dan penghapusan tetap lewat /api/barang yang
// dilindungi JWT dan peran admin.
const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const pool = require('../config/db');
const { sukses } = require('../utils/response');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const [rows] = await pool.query(
      `SELECT b.id, b.kode_barang AS kode, b.nama_barang AS nama, k.nama AS kategori,
              b.harga, b.stok, b.satuan
       FROM barang b
       LEFT JOIN kategori k ON k.id = b.kategori_id
       ORDER BY b.id
       LIMIT 100`
    );

    // harga bertipe DECIMAL dikirim mysql2 sebagai string; frontend menerima angka.
    const produk = rows.map((r) => ({ ...r, harga: Number(r.harga) }));
    return sukses(res, produk, 'Daftar produk berhasil diambil');
  })
);

module.exports = router;
