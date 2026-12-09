# Instruksi untuk agen — Soal 3: integrasi frontend dengan backend REST

Konteks: repositori ini berisi backend Express 5 (`app.js`, rute di `routes/`)
dan frontend React 19 + Vite 8 di `frontend/` hasil soal 1. Baca dulu
struktur repo, rute backend, dan pemakaian `fetch` di frontend sebelum menulis
kode. Jalankan tes setelah setiap perubahan dan laporkan hasilnya.

Langkah:
1. Buat `src/lib/api.js` sebagai satu-satunya jalur HTTP ke backend.
2. Ganti semua `fetch` di komponen agar memakai `api()`.
3. Aktifkan CORS di backend untuk origin frontend dari env `CORS_ORIGIN`.
4. Tambahkan tes untuk `api.js`, untuk batasan "tidak ada URL backend dan
   fetch di komponen", dan untuk CORS di backend.

Spesifikasi `api.js`:
- Fungsi `api(path, { method, body, token })` mengembalikan JSON, atau `null`
  untuk status 204.
- Status 4xx/5xx melempar `Error` berisi pesan dari backend (`message`).
- Header `Authorization: Bearer <token>` hanya dikirim jika token tersedia.
- Alamat dasar dibaca dari `import.meta.env.VITE_API_URL` (sudah berisi `/api`).

Batasan: dilarang menaruh URL backend langsung di komponen; semua lewat modul
`api.js`.

Integrasi yang diharapkan:
- Katalog produk (soal 1) memakai `api('/products')`.
- Login (`POST /auth/login`), logout (`POST /auth/logout`), dan pemulihan sesi
  lewat refresh token (`POST /auth/refresh`, token hanya boleh dipakai sekali).
  Access token di memori, refresh token di localStorage. Refresh dibuat
  single-flight agar dua pemanggilan bersamaan tidak memakai token yang sama.
- Halaman kelola barang (`/api/barang`, butuh token): tabel, cari, filter
  kategori, pagination; tambah/ubah/hapus hanya untuk admin; galat validasi
  Zod tampil per kolom.
- Tanpa pustaka tambahan selain react dan react-dom (vitest hanya untuk tes).
