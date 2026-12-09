-- database/inventaris.sql
-- Skema dan data awal db_inventaris_l13uji untuk proyek-node (Modul 10).
--
-- CATATAN: berkas skema resmi (skema-inventaris.sql dari LMS) tidak ditemukan di
-- laptop ini, jadi isi tabel disusun ulang mengikuti angka pembanding modul:
--   barang 19 baris dengan total stok 438, kategori 3 baris, users 4 baris.
-- Baris BRG-001 dan BRG-002 mengikuti contoh keluaran Modul 10 (Gambar 10.6 dan 10.7).
-- Kalau berkas resmi dari LMS sudah ada, impor berkas resmi itu saja.
--
-- Berkas ini tidak memuat CREATE DATABASE/USE, sehingga bisa diimpor ke basis data
-- mana pun. Contoh: mysql -u root db_inventaris_l13uji < database/inventaris.sql
-- Kata sandi seluruh akun: password123 (hash bcrypt).

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS barang;
DROP TABLE IF EXISTS kategori;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE kategori (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NULL DEFAULT NULL,
  updated_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY kategori_nama_unique (nama)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE barang (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  kode_barang VARCHAR(30) NOT NULL,
  nama_barang VARCHAR(150) NOT NULL,
  kategori_id INT UNSIGNED NOT NULL,
  satuan VARCHAR(30) NOT NULL DEFAULT 'unit',
  harga INT UNSIGNED NOT NULL DEFAULT 0,
  stok INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL DEFAULT NULL,
  updated_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY barang_kode_barang_unique (kode_barang),
  KEY barang_kategori_id_index (kategori_id),
  CONSTRAINT barang_kategori_id_foreign FOREIGN KEY (kategori_id) REFERENCES kategori (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'staf') NOT NULL DEFAULT 'staf',
  created_at TIMESTAMP NULL DEFAULT NULL,
  updated_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY users_email_unique (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO kategori (id, nama, created_at, updated_at) VALUES
  (1, 'Elektronik',   NOW(), NOW()),
  (2, 'Alat Tulis',   NOW(), NOW()),
  (3, 'Rumah Tangga', NOW(), NOW());

INSERT INTO barang (id, kode_barang, nama_barang, kategori_id, satuan, harga, stok, created_at, updated_at) VALUES
  ( 1, 'BRG-001', 'Laptop Lenovo ThinkPad E14',  1, 'unit',   12500000, 12, NOW(), NOW()),
  ( 2, 'BRG-002', 'Monitor LG 24 inci',          1, 'unit',    1850000, 20, NOW(), NOW()),
  ( 3, 'BRG-003', 'Printer Epson L3210',         1, 'unit',    2650000,  6, NOW(), NOW()),
  ( 4, 'BRG-004', 'Mouse Wireless Logitech M185', 1, 'unit',     165000, 35, NOW(), NOW()),
  ( 5, 'BRG-005', 'Keyboard USB Logitech K120',  1, 'unit',     125000, 30, NOW(), NOW()),
  ( 6, 'BRG-006', 'Flashdisk SanDisk 32GB',      1, 'unit',      75000, 40, NOW(), NOW()),
  ( 7, 'BRG-007', 'Proyektor Epson EB-X500',     1, 'unit',    6750000,  3, NOW(), NOW()),
  ( 8, 'BRG-008', 'Kabel HDMI 2 Meter',          1, 'unit',      45000, 25, NOW(), NOW()),
  ( 9, 'BRG-009', 'Kertas HVS A4 70gsm',         2, 'rim',       52000, 45, NOW(), NOW()),
  (10, 'BRG-010', 'Pulpen Gel Hitam',            2, 'kotak',     38000, 60, NOW(), NOW()),
  (11, 'BRG-011', 'Map Plastik Snelhecter',      2, 'pcs',        3500, 69, NOW(), NOW()),
  (12, 'BRG-012', 'Spidol Whiteboard',           2, 'kotak',     65000, 15, NOW(), NOW()),
  (13, 'BRG-013', 'Buku Tulis 58 Lembar',        2, 'pak',       42000, 25, NOW(), NOW()),
  (14, 'BRG-014', 'Stapler Kenko HD-10',         2, 'unit',      18000, 12, NOW(), NOW()),
  (15, 'BRG-015', 'Sapu Ijuk',                   3, 'unit',      25000, 10, NOW(), NOW()),
  (16, 'BRG-016', 'Galon Air Mineral 19L',       3, 'unit',      20000,  8, NOW(), NOW()),
  (17, 'BRG-017', 'Tisu Gulung Isi 10',          3, 'pak',       35000, 12, NOW(), NOW()),
  (18, 'BRG-018', 'Sabun Cuci Tangan 500ml',     3, 'botol',     22000,  9, NOW(), NOW()),
  (19, 'BRG-019', 'Dispenser Air Miyako',        3, 'unit',     275000,  2, NOW(), NOW());

INSERT INTO users (id, name, email, password, role, created_at, updated_at) VALUES
  (1, 'Admin Inventaris', 'admin@inventaris.test', '$2b$10$Ix6xi7rZxkV7YN0V6NljkeeH44P3Iydozk4p3rQabmbS2YcQsDpFW', 'admin', NOW(), NOW()),
  (2, 'Staf Gudang',      'staf@inventaris.test',  '$2b$10$Ix6xi7rZxkV7YN0V6NljkeeH44P3Iydozk4p3rQabmbS2YcQsDpFW', 'staf',  NOW(), NOW()),
  (3, 'Budi Santoso',     'budi@inventaris.test',  '$2b$10$Ix6xi7rZxkV7YN0V6NljkeeH44P3Iydozk4p3rQabmbS2YcQsDpFW', 'staf',  NOW(), NOW()),
  (4, 'Siti Rahmawati',   'siti@inventaris.test',  '$2b$10$Ix6xi7rZxkV7YN0V6NljkeeH44P3Iydozk4p3rQabmbS2YcQsDpFW', 'admin', NOW(), NOW());

ALTER TABLE kategori AUTO_INCREMENT = 4;
ALTER TABLE barang AUTO_INCREMENT = 20;
ALTER TABLE users AUTO_INCREMENT = 5;
