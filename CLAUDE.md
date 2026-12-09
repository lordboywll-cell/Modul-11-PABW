# CLAUDE.md — proyek-node (Praktikum Modul 10 → Modul 11)

Catatan serah terima buat Claude Code. Dibaca dulu sebelum ngerjain apa pun di folder ini.

## Aturan kerja

- Ngobrol pakai bahasa Indonesia santai, nggak baku.
- Database **wajib MySQL** (di laptop ini MySQL-nya MariaDB bawaan XAMPP). Jangan pakai SQLite.
- Jangan ngarang sintaks, versi, atau referensi. Cek dokumentasi resmi atau jalankan langsung dulu.
- Bukti buat laprak harus dari eksekusi nyata (output terminal, screenshot), bukan angka karangan.
- Tulisan laprak harus natural dan nggak kedengeran kayak tulisan AI.
- Jangan pernah commit `.env`, token, atau secret ke repo.

## Lingkungan laptop

| Komponen | Versi / lokasi |
|---|---|
| OS | Windows (laptop-pl1ejlv2) |
| Node.js | v26.14.0 (modul minta v24; CI & Kroombox pakai v22) |
| npm | 11.21.3 |
| MySQL | XAMPP, **MariaDB 10.4.32**, `root` tanpa password, port 3306 |
| Git | 2.54.0 |
| Editor | VS Code |
| Folder proyek | `C:\Users\VICTUS\proyek-node` (modul nulis `C:\proyek-node`) |
| PDF modul | `C:\Users\VICTUS\Downloads\Modul 10 - MATERI API LANJUT DENGAN NODEJS.pdf` dan `...\Modul 11 - Fullstack Deployment Integration NodeJS API dan React menggunakan AI.pdf` |

Catatan MariaDB: kalau ada SQL yang pakai collation `utf8mb4_0900_ai_ci` (khusus MySQL 8), ganti jadi `utf8mb4_unicode_ci`.

## Status Modul 10

Proyek Modul 10 dibangun ulang dari PDF modulnya, karena proyek aslinya nggak ada di laptop ini. Kemungkinan dulu dikerjain di PC lab.

- Sudah diverifikasi di laptop (9 Des 2026): 25 passed sebelum kode Modul 11 masuk.

## Status Modul 11 + Jurnal (9 Des 2026)

Yang dikumpulkan adalah **Laporan Jurnal Praktikum di web** (3 soal), bukan Latihan Jurnal di PDF:
1. Frontend katalog produk vibecoding (`GET ${VITE_API_URL}/products`, useEffect + fetch, review hasil AI).
2. Deploy hasil soal ke Kroombox.
3. Integrasi frontend-backend pakai agentic AI: `src/lib/api.js` satu-satunya jalur HTTP, CORS dari `CORS_ORIGIN`, tes.

Sudah selesai:
- Backend Modul 11 (DB uji, API key hash, token_dicabut, logout, health, trust proxy) + `GET /api/products` publik.
- Frontend: soal 1 (`frontend/prompts/soal1*.md`), soal 3 (`frontend/prompts/soal3-*.md`). `VITE_API_URL` berisi awalan `/api` (dev `http://localhost:3000/api`, produksi `/api`).
- Tes: backend 37, frontend 26. Repo `lordboywll-cell/Modul-11-PABW` (identitas commit noreply), CI run gagal (secret kosong) lalu lulus.
- Bukti dan draft jawaban jurnal di folder `bukti/` (di-ignore git), termasuk `bukti/JAWABAN-JURNAL.md`.

- Soal 2: deploy Kroombox (akun praktikum5, ZIP, bentuk "Bersama di satu alamat") di https://inventaris-lordboy.kii.lat. Katalog, /api, /api/health, /api/products (19 produk, stok 438) jalan. Jurnal sudah disubmit 9 Des 2026.

Sisa (opsional):
- Login di situs produksi masih 500 karena JWT_ACCESS_SECRET/JWT_REFRESH_SECRET belum diisi di tab Env bagian API. Nilai siap tempel ada di `bukti/soal2/env-tempel.txt`.
- Bentuk "Bersama" hanya meneruskan /api ke Node, jadi /health dan /api-docs dijawab React. Health check pakai /api/health.
- Setelah dinilai: ganti password akun uji atau matikan situs (repo publik memuat password123).

### Struktur

```
config/db.js                pool mysql2
middlewares/                logger, apiKey, authJWT, authorizeRole, validate, rateLimit, errorHandler
routes/                     auth.js, barang.js, publik.js
controllers/                authController.js, barangController.js
schemas/barangSchema.js     Zod 4 + peta error bahasa Indonesia
utils/                      AppError.js, asyncHandler.js, response.js
docs/openapi.js             spesifikasi OpenAPI 3.0 → /api-docs
database/inventaris.sql     skema + data (tanpa CREATE DATABASE/USE)
scripts/impor-db.js         npm run db:impor → bikin DB kalau belum ada + impor SQL
tests/api.test.js           22 test (7 positive, 5 negative, 5 auth/RBAC, 5 OWASP)
tests/ai-generated.test.js  3 test (rotasi refresh token, wildcard % dan _)
app.js / server.js          app tanpa listen (buat Supertest) / titik masuk
vitest.config.mjs           fileParallelism: false
```

### Hal yang beda dari modul (sengaja)

- **Data `database/inventaris.sql` hasil susun ulang.** File resmi `skema-inventaris.sql` dari LMS nggak ada. Angka pembandingnya sudah sesuai modul: 19 barang, total stok 438, 3 kategori (Elektronik 8, Alat Tulis 6, Rumah Tangga 5), dan 4 users. BRG-001 (Laptop Lenovo ThinkPad E14, 12.500.000, stok 12) dan BRG-002 (Monitor LG 24 inci, 1.850.000, stok 20) mengikuti Gambar 10.6/10.7. Nama barang lain dikarang. Kalau file resmi sudah ada, pakai yang resmi.
- Kolom mengikuti Modul 10: `barang.kategori_id`, `kategori.nama`, `users.name/email/password/role`, dan hapus permanen (bukan soft delete). Modul 09 sempat pakai `id_kategori` + `deleted_at`. Itu memang beda antar modul.
- `vitest.config.mjs`, bukan `.js`, supaya Vite nggak kasih warning ESM di proyek CommonJS.
- `skemaUbah = skemaBuat.extend({ satuan: z.string().max(30) }).partial()`. Kalau pakai kode modul (`skemaBuat.partial()`), PATCH `{stok: 42}` ikut ngisi `satuan: 'unit'`, karena di Zod 4 default tetap jalan walaupun kolomnya opsional. Sudah dibuktiin pakai test.
- `logger` diam saat `NODE_ENV=test`.
- Data uji di test pakai awalan `UJI-` dan `AI-`, lalu dihapus di `afterAll`.

### Akun & kunci uji

- admin@inventaris.test / password123 (admin)
- staf@inventaris.test / password123 (staf)
- API Key Modul 10: lihat `.env` (header `x-api-key`)

## Modul 11 — yang harus dikerjain

Ringkasan dari PDF Modul 11. Detailnya ada di PDF, terutama bagian 1.4.2–1.4.6 dan 1.5.

### Tugas 1 — Repo + CI (1.4.2)
- `.gitignore`: `node_modules/`, `.env`, `*.log`. Buktiin pakai `git check-ignore -v .env frontend/.env node_modules`.
- `git init -b main`, repo publik `Modul-11-PABW` (tanpa README), lalu `git push -u origin main`.
- `.github/workflows/ci.yml`: trigger push/PR ke main, `ubuntu-latest`, service `mysql:8.0` (root password `rahasia_ci`, health-cmd mysqladmin ping), env DB + `DB_NAME_TEST=db_inventaris_test`, dan secret `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET` dari `${{ secrets.* }}`. Step-nya: `actions/checkout@v6`, `actions/setup-node@v6` (node 22, cache npm), `npm ci`, `npm run db:uji`, `npm test`.
- Bukti: run pertama **gagal** (`secretOrPrivateKey must have a value`), lalu isi 2 GitHub Secrets dan run berikutnya **lulus 31 test**.

### Tugas 2 — Dev vs production (1.4.3)
- Tabel 3 lingkungan (development/testing/production).
- Matikan MySQL, terus bandingin respons: development ada stack trace, production cuma `INTERNAL_ERROR`. `/health` jadi 503 dengan `db: false`.
- `npm run build` di frontend menghasilkan `dist/`. Variabel `VITE_` dibaca saat build.

### Tugas 3 — DB uji terpisah + API key hash (1.4.4 a–c)
- `.env`: tambah `DB_NAME_TEST=db_inventaris_test`, `CORS_ORIGIN`, `TRUST_PROXY=0`, `PUBLIC_URL`. **Hapus `API_KEY`.**
- `config/db.js`: pakai `DB_NAME_TEST` kalau `NODE_ENV=test`. Stop dengan error kalau `DB_NAME_TEST` kosong atau sama dengan `DB_NAME`. Terima juga `DB_DATABASE`/`DB_USERNAME` (nama variabel bawaan Kroombox).
- `scripts/siapkan-db-uji.js` + `npm run db:uji`: drop dan create DB uji, lalu impor `database/inventaris.sql` dan `database/modul11.sql`.
- Bukti: AUTO_INCREMENT tabel barang di DB aplikasi tetap 20 setelah `npm test` (sebelum dipisah, naik 20 → 24).
- `database/modul11.sql`: tabel `api_keys` (hash SHA-256 64 karakter, prefix 12 karakter, kolom `aktif`) dan `token_dicabut` (`jti` sebagai PRIMARY KEY, pemilik, alasan, waktu kedaluwarsa).
- Middleware `apiKey`: hash kunci kiriman, cari di tabel dengan `aktif = 1` (timingSafeEqual nggak dipakai lagi). Script `npm run api-key` nampilin kunci sekali dan cuma nyimpen hash-nya.
- Bukti: kunci mitra 200 (19 barang, stok 438), kunci lama Modul 10 401 `API_KEY_INVALID`, kunci yang dinonaktifkan 401.

### Tugas 4 — Pencabutan token, logout, health, trust proxy (1.4.4 d–g)
- Refresh token dikasih `jti` (`crypto.randomUUID`). `cabutToken` INSERT ke `token_dicabut`. Kalau `ER_DUP_ENTRY`, berarti `REFRESH_TOKEN_REUSED`.
- Bukti: restart server di antara dua pemakaian token yang sama. Di Modul 10 dapat 200, di Modul 11 dapat 401.
- `POST /api/auth/logout`: cabut refresh token dengan alasan logout, sekalian hapus baris yang sudah kedaluwarsa.
- `GET /health` dan `GET /api/health`: jalanin `SELECT 1`, balas 200 atau 503. Dipasang **sebelum** rate limiter.
- `app.set('trust proxy', …)` dari `TRUST_PROXY`. Bukti: dengan 0, dua klien berbagi kuota (99, 98, 97). Dengan 1, tiap klien dapat kuota sendiri lewat X-Forwarded-For.
- `tests/modul11.test.js`: 6 test baru. API key di test lama disisipkan ke tabel di `beforeAll` dan dihapus di `afterAll`. Total **31 lulus**.

### Tugas 5 — Frontend React vibecoding (1.4.5)
- `npm create vite@latest frontend -- --template react`. Versi: react/react-dom 19.3.1, vite 8.4.1, @vitejs/plugin-react 6.3.0.
- Prompt disimpan di `frontend/PROMPT.md`. Isinya konteks, kontrak lengkap endpoint + kode galat, fitur, aturan teknis (tanpa pustaka tambahan, access token di memori, refresh token di localStorage), dan bentuk keluaran.
- File yang dihasilkan: `src/api.js`, `src/AuthContext.jsx`, halaman Login & Barang, `FormBarang`, `App.jsx`. Fiturnya: tabel 5 baris per halaman, cari, filter kategori, pagination, tambah/ubah/hapus (tombol disembunyiin buat staf).
- 3 bug yang harus ditemukan lewat DevTools lalu diperbaiki:
  1. Refresh ganda akibat StrictMode. Salah satunya kena 401 `REFRESH_TOKEN_REUSED`. Perbaikannya **single-flight refresh** (satu promise dipakai bareng).
  2. `Failed to fetch` waktu ditolak CORS (dari port 4173 `vite preview`). Perbaikannya pesan error yang nyebut alamat API dan `CORS_ORIGIN`.
  3. `VITE_API_URL || 'http://localhost:3000'` ganti jadi `??`, supaya nilai kosong tetap kepakai.
- Bukti juga: error Zod tampil per kolom, dan tampilan staf nggak punya tombol tambah/ubah/hapus.

### Tugas 6 — Siap deploy ke Kroombox (1.4.6)
- `app.js`: kalau `frontend/dist` ada, layani sebagai static. Info API pindah ke `GET /api`. Rute selain `/api`, `/api-docs`, `/health` dikembalikan ke `index.html`. Kalau `dist` nggak ada, `/` tetap info API (31 test aman).
- `package.json`: script `build` = install frontend + `vite build`. `frontend/.env.production` mengosongkan `VITE_API_URL`.
- Uji lokal di mode production: `/` dan `/barang` balas HTML, `/api` dan `/health` balas JSON, dan nggak ada preflight OPTIONS.
- Env produksi: `NODE_ENV=production`, `TRUST_PROXY=1`, `CORS_ORIGIN` dan `PUBLIC_URL` = alamat situs, 2 JWT secret baru, `15m`/`7d`. DB dan PORT diisi panel.
- Panel: Deploy → Subdomain → Source GitHub (branch main) → Only the app → MySQL → env → build `npm run build`, start `npm start`, Node 22 → Publish → impor `inventaris.sql` lalu `modul11.sql` di menu Databases.
- Opsional: webhook "Run on every push", dan dry run `kroombox_deploy_new_site` lewat MCP.

## Yang harus dikerjain Marcel sendiri (bukan Claude)

- Login GitHub (popup waktu push pertama), bikin repo kosong, isi 2 GitHub Secrets.
- Login dan publish di panel.kroombox.com, isi JWT secret produksi di tab Env.
- Kalau pakai MCP Kroombox: bikin token `kp_live_...` dan pasang di config sendiri. Token jangan ditempel ke chat atau repo.
- Ambil screenshot buat laprak: DevTools Network/Console, GitHub Actions merah/hijau, panel Kroombox.
- Baca dan pahami hasilnya sebelum asistensi.

## Catatan

File ini ikut ke-commit kalau nggak di-ignore. Isinya aman (nggak ada secret). Kalau nggak mau file ini ada di repo publik, tambahkan `CLAUDE.md` ke `.gitignore`.
