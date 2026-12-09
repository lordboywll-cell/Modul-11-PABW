# Log langkah agen — Soal 3

Agen: Claude Code (Claude Opus 5.5) di VS Code/terminal laptop, mengikuti
`prompts/soal3-agen.md`. Setiap langkah di bawah benar-benar dijalankan;
keluaran yang dikutip adalah keluaran asli.

## 1. Membaca repo
```
grep -rn "fetch(\|http://\|https://\|VITE_API_URL" frontend/src
frontend/src/App.jsx:11: const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
frontend/src/App.jsx:18:     res = await fetch(`${API_URL}/products`, {
```
Temuan: satu `fetch` dan satu alamat backend, keduanya di `App.jsx` (soal 1).
Backend (`app.js`) sudah memasang `cors()` dengan origin dari `CORS_ORIGIN`.

## 2. Menulis kode
- `src/lib/api.js`: `api(path, { method, body, token, signal })`, JSON atau
  `null` untuk 204, `ApiError` (turunan `Error`) berisi pesan backend untuk
  4xx/5xx, `Authorization: Bearer` hanya bila token ada, pesan khusus untuk
  kegagalan jaringan/CORS dan batas waktu 10 detik.
- `src/AuthContext.jsx`: login, logout, pemulihan sesi, refresh single-flight,
  dan `request()` yang memperbarui token sekali saat `TOKEN_EXPIRED`.
- Katalog soal 1 dipindah ke `src/pages/Katalog.jsx` dan memakai `api('/products')`.
- `src/pages/Login.jsx`, `src/pages/KelolaBarang.jsx`,
  `src/components/FormBarang.jsx`, `src/lib/kategori.js`, rute sederhana di
  `src/App.jsx` (`/`, `/login`, `/barang`).
- Backend: `CORS_ORIGIN` di-trim per alamat (boleh lebih dari satu, dipisah koma).

## 3. Menambah dan menjalankan tes
```
frontend> npx vitest run
 Test Files  2 passed (2)
      Tests  26 passed (26)

proyek-node> npx vitest run
 Test Files  4 passed (4)
      Tests  37 passed (37)
```
- `src/lib/api.test.js` (9 tes): URL, 204 -> null, body JSON, Bearer hanya bila
  ada token, Error berisi pesan backend untuk 4xx dan 5xx, body bukan JSON,
  galat jaringan menyebut CORS_ORIGIN, AbortError diteruskan.
- `src/batasan.test.js`: setiap berkas di `src/` selain `lib/api.js` tidak boleh
  memanggil `fetch` atau menulis alamat backend.
- `tests/jurnal.test.js` (backend, 6 tes): katalog 19 produk / stok 438, kolom
  katalog saja, katalog hanya baca, CORS untuk origin terdaftar, preflight
  mengizinkan Authorization, origin lain tidak mendapat header CORS.

Uji balik tes batasan: komponen sementara `pages/Nakal.jsx` berisi
`fetch('http://localhost:3000/api/products')` membuat 2 tes gagal, lalu berkas
dihapus dan seluruh tes kembali lulus.

## 4. Uji di peramban (DevTools Network)
- Login admin: `OPTIONS /api/auth/login 204` (preflight CORS), `POST /api/auth/login 200`.
- Muat ulang dua kali: tiap kali hanya **satu** `POST /api/auth/refresh 200`,
  tanpa `REFRESH_TOKEN_REUSED`, tabel tetap tampil.
- Token 5 detik: `GET /api/barang 401 TOKEN_EXPIRED` -> `POST /api/auth/refresh 200`
  -> `GET /api/barang 200`.
- Validasi: galat Zod tampil di bawah kolom kode, nama, dan harga.
- Staf: tidak ada tombol tambah, ubah, hapus.
- Logout: `POST /api/auth/logout 200`, refresh token dihapus dari localStorage.
