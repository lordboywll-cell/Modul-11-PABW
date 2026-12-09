// controllers/barangController.js
// Seluruh akses data tabel barang. Setiap nilai dari pengguna dikirim sebagai
// parameter prepared statement, tidak pernah digabung ke teks SQL.
const pool = require('../config/db');
const AppError = require('../utils/AppError');
const { sukses } = require('../utils/response');

const KOLOM = `b.id, b.kode_barang, b.nama_barang, b.kategori_id,
               k.nama AS kategori, b.satuan, b.harga, b.stok`;

// ------------------------------------------------------------------ READ
async function daftar(req, res) {
  const halaman = Math.max(Number(req.query.halaman) || 1, 1);
  const batas = Math.min(Math.max(Number(req.query.batas) || 10, 1), 50);
  const offset = (halaman - 1) * batas;

  let sql = `SELECT ${KOLOM}
             FROM barang b
             LEFT JOIN kategori k ON k.id = b.kategori_id
             WHERE 1=1`;
  let sqlHitung = 'SELECT COUNT(*) AS total FROM barang b WHERE 1=1';
  const nilai = [];

  if (req.query.kategori_id) {
    sql += ' AND b.kategori_id = ?';
    sqlHitung += ' AND b.kategori_id = ?';
    nilai.push(Number(req.query.kategori_id));
  }

  if (req.query.cari) {
    // Karakter %, _, dan \ adalah pengendali pola pada LIKE. Bila dikirim apa
    // adanya, pengguna dapat memakai % untuk membuka seluruh data meskipun
    // parameter pencarian diisi. Karena itu karakter tersebut di-escape lebih
    // dahulu, lalu pola dibungkus tanda persen milik aplikasi sendiri.
    const kataKunci = String(req.query.cari)
      .replace(/\\/g, '\\\\')
      .replace(/%/g, '\\%')
      .replace(/_/g, '\\_');

    sql += " AND b.nama_barang LIKE ? ESCAPE '\\\\'";
    sqlHitung += " AND b.nama_barang LIKE ? ESCAPE '\\\\'";
    nilai.push(`%${kataKunci}%`);
  }

  if (req.query.stok_min) {
    sql += ' AND b.stok >= ?';
    sqlHitung += ' AND b.stok >= ?';
    nilai.push(Number(req.query.stok_min));
  }

  // Nilai batas dan offset juga dikirim sebagai parameter, bukan digabung ke teks SQL.
  // pool.query dipakai di sini karena LIMIT ? pada prepared statement (execute)
  // menolak parameter angka di sebagian versi MySQL; nilainya tetap di-escape mysql2.
  sql += ' ORDER BY b.id LIMIT ? OFFSET ?';

  const [rows] = await pool.query(sql, [...nilai, batas, offset]);
  const [[{ total }]] = await pool.query(sqlHitung, nilai);

  return sukses(res, rows, 'Daftar barang berhasil diambil', 200, {
    halaman,
    batas,
    total,
    total_halaman: Math.ceil(total / batas)
  });
}

async function cariById(id) {
  const [rows] = await pool.execute(
    `SELECT ${KOLOM}
     FROM barang b
     LEFT JOIN kategori k ON k.id = b.kategori_id
     WHERE b.id = ?`,
    [id]
  );
  return rows[0];
}

function ambilId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError('Parameter id harus bilangan bulat positif', 400, 'INVALID_ID');
  }
  return id;
}

async function detail(req, res) {
  const barang = await cariById(ambilId(req));
  if (!barang) {
    throw new AppError('Barang tidak ditemukan', 404, 'NOT_FOUND');
  }
  return sukses(res, barang, 'Detail barang berhasil diambil');
}

// ---------------------------------------------------------------- CREATE
async function tambah(req, res) {
  // req.body sudah berisi hasil parsing skema Zod, sehingga hanya kolom yang
  // diizinkan yang ada di sini. id dan created_at kiriman klien sudah dibuang.
  const { kode_barang, nama_barang, kategori_id, satuan, harga, stok } = req.body;

  const [hasil] = await pool.execute(
    `INSERT INTO barang (kode_barang, nama_barang, kategori_id, satuan, harga, stok, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [kode_barang, nama_barang, kategori_id, satuan, harga, stok]
  );

  return sukses(
    res,
    { id: hasil.insertId, kode_barang, nama_barang, kategori_id, satuan, harga, stok },
    'Barang berhasil ditambahkan',
    201
  );
}

// ---------------------------------------------------------------- UPDATE
async function ubah(req, res) {
  const id = ambilId(req);
  const kolomBoleh = ['kode_barang', 'nama_barang', 'kategori_id', 'satuan', 'harga', 'stok'];
  const kolom = kolomBoleh.filter((k) => req.body[k] !== undefined);

  if (kolom.length === 0) {
    throw new AppError('Tidak ada kolom yang diubah', 400, 'EMPTY_UPDATE');
  }

  // Nama kolom diambil dari daftar putih di atas, bukan dari masukan pengguna.
  const setSql = kolom.map((k) => `${k} = ?`).join(', ');
  const nilai = kolom.map((k) => req.body[k]);

  const [hasil] = await pool.execute(
    `UPDATE barang SET ${setSql}, updated_at = NOW() WHERE id = ?`,
    [...nilai, id]
  );

  if (hasil.affectedRows === 0) {
    throw new AppError('Barang tidak ditemukan', 404, 'NOT_FOUND');
  }

  const barang = await cariById(id);
  return sukses(res, barang, 'Barang berhasil diubah');
}

// ---------------------------------------------------------------- DELETE
async function hapus(req, res) {
  const id = ambilId(req);
  const [hasil] = await pool.execute('DELETE FROM barang WHERE id = ?', [id]);

  if (hasil.affectedRows === 0) {
    throw new AppError('Barang tidak ditemukan', 404, 'NOT_FOUND');
  }

  return sukses(res, { id }, 'Barang berhasil dihapus');
}

module.exports = { daftar, detail, tambah, ubah, hapus };
