# Secure Inventaris API + Frontend React

Praktikum Modul 10–11: REST API inventaris (Express 5 + MySQL) yang diamankan
dengan JWT, API Key per mitra, Zod, rate limit, dan Helmet, ditambah frontend
React 19 + Vite 8 di folder `frontend/`. Keduanya dipasang pada satu alamat:
Express melayani hasil build React sekaligus API.

## Menjalankan di komputer sendiri

```
npm install
cp .env.example .env          # isi JWT_ACCESS_SECRET dan JWT_REFRESH_SECRET
npm run db:impor              # buat db_inventaris_l13uji + impor kedua berkas SQL
npm run dev                   # API di http://localhost:3000

npm --prefix frontend install
npm --prefix frontend run dev # frontend di http://localhost:5173
```

## Pengujian

```
npm run db:uji                # buat ulang db_inventaris_test dari nol
npm test                      # 37 tes backend
npm --prefix frontend test    # 26 tes frontend (api.js dan batasan integrasi)
```

GitHub Actions (`.github/workflows/ci.yml`) menjalankan semuanya pada setiap
push ke `main`, dengan MySQL 8.0 di container. Secret yang diperlukan di
repositori: `JWT_ACCESS_SECRET` dan `JWT_REFRESH_SECRET`.

## Deploy satu alamat (Kroombox atau hosting Node.js lain)

- Build command: `npm run build` (memasang dependensi frontend lalu `vite build`)
- Start command: `npm start`
- Node.js 22
- Impor `database/inventaris.sql` lalu `database/modul11.sql`
- Env: `NODE_ENV=production`, `TRUST_PROXY=1`, `CORS_ORIGIN` dan `PUBLIC_URL`
  berisi alamat situs, dua JWT secret baru, `JWT_ACCESS_EXPIRES=15m`,
  `JWT_REFRESH_EXPIRES=7d`. Kredensial basis data (`DB_HOST`, `DB_DATABASE`,
  `DB_USERNAME`, `DB_PASSWORD`) dan `PORT` diisi panel.

## Endpoint utama

| Metode | Alamat | Akses |
|---|---|---|
| GET | `/health`, `/api/health` | publik, cek basis data |
| GET | `/api/products` | publik, katalog |
| POST | `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout` | publik |
| GET | `/api/auth/profil` | JWT |
| GET | `/api/barang`, `/api/barang/:id` | JWT |
| POST/PATCH/DELETE | `/api/barang` | JWT + admin |
| GET | `/api/publik/ringkasan` | header `x-api-key` |

Dokumentasi interaktif: `/api-docs`. API Key mitra dibuat dengan
`npm run api-key -- "Nama Mitra"`; kunci hanya ditampilkan sekali.

Akun uji: `admin@inventaris.test` dan `staf@inventaris.test`, kata sandi
`password123`.
