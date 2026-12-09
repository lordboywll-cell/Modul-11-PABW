# proyek-node — Secure Inventaris API (Modul 10)

API inventaris barang dengan Express 5 dan MySQL: CRUD modular, API Key, JWT dan RBAC,
validasi Zod, rate limit, Helmet, CORS, Swagger UI, serta 25 pengujian Vitest.

## Menjalankan pertama kali

1. Nyalakan MySQL di XAMPP Control Panel.
2. Di folder proyek, jalankan:

   ```
   npm install
   npm run db:impor
   npm test
   ```

   `npm run db:impor` membuat `db_inventaris_l13uji` bila belum ada, lalu mengimpor
   `database/inventaris.sql` (19 barang, total stok 438, 3 kategori, 4 users).
   **Tabel barang, kategori, dan users akan dibuat ulang.**

3. Jalankan server: `npm start`, lalu buka http://localhost:3000/api-docs

## Akun uji

| Peran | Email | Kata sandi |
|---|---|---|
| admin | admin@inventaris.test | password123 |
| staf | staf@inventaris.test | password123 |

API Key: `key-inventaris-modul10-rahasia` (header `x-api-key`).

## Endpoint

| Metode | Alamat | Pengaman |
|---|---|---|
| POST | /api/auth/login | rate limit 5/menit |
| POST | /api/auth/refresh | refresh token (sekali pakai) |
| GET | /api/auth/profil | JWT |
| GET | /api/barang | JWT |
| GET | /api/barang/:id | JWT |
| POST | /api/barang | JWT + admin + validasi |
| PATCH | /api/barang/:id | JWT + admin + validasi |
| DELETE | /api/barang/:id | JWT + admin |
| GET | /api/publik/ringkasan | API Key |

## Catatan

- Isi `database/inventaris.sql` disusun ulang mengikuti angka pembanding modul karena
  berkas skema resmi dari LMS tidak ada di laptop. Kalau berkas resmi sudah didapat,
  impor berkas resmi itu.
- `vitest.config.mjs` memakai ekstensi `.mjs` (modul menulis `.js`) supaya Vite tidak
  memberi peringatan sintaks ESM pada proyek CommonJS.
- `skemaUbah` tidak memakai `.default('unit')` pada kolom satuan, karena pada Zod 4
  default tetap terisi walaupun kolomnya opsional dan PATCH akan ikut menimpa satuan.
