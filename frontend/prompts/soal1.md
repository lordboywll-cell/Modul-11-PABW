# Prompt vibecoding — Soal 1: frontend katalog produk

## Stack
React 19 + Vite 8, JavaScript (bukan TypeScript). Hanya memakai `react` dan
`react-dom`. Data diambil dengan `fetch` di dalam `useEffect`, state memakai
`useState`. Tidak boleh memakai pustaka tambahan (axios, React Query, Redux,
SWR, dan sejenisnya).

## Endpoint
`GET ${import.meta.env.VITE_API_URL}/products`

- Tidak butuh login atau header Authorization.
- `VITE_API_URL` sudah berisi awalan `/api`, contohnya
  `http://localhost:3000/api` saat pengembangan dan `/api` saat frontend dan
  API dipasang di alamat yang sama. Nilai kosong atau relatif harus tetap
  dipakai apa adanya, jangan diganti alamat lain.

## Struktur data
Respons sukses (200):

```json
{
  "success": true,
  "message": "Daftar produk berhasil diambil",
  "data": [
    { "id": 1, "kode": "BRG-001", "nama": "Laptop Lenovo ThinkPad E14",
      "kategori": "Elektronik", "harga": 12500000, "stok": 12, "satuan": "unit" }
  ]
}
```

Respons gagal (4xx/5xx), bisa juga bukan JSON bila yang menjawab proxy:

```json
{ "success": false, "message": "Terjadi kesalahan pada server", "code": "INTERNAL_ERROR" }
```

## Yang ditampilkan
Daftar produk berupa kartu: nama, harga dalam format Rupiah (`Intl.NumberFormat`
id-ID), kategori, dan stok. Ada keadaan memuat, keadaan kosong, dan keadaan
gagal.

## Penanganan error (wajib)
1. Periksa `res.ok`. Status 4xx/5xx dianggap gagal; pesan diambil dari
   `message` pada body bila ada, bila tidak tampilkan kode status.
2. Body yang bukan JSON atau tidak memiliki array `data` dianggap gagal,
   jangan sampai komponen crash.
3. Kegagalan jaringan (`fetch` melempar `TypeError`: server mati, tidak ada
   internet, atau diblokir CORS) diberi pesan yang menyebut alamat API dan
   kemungkinan penyebabnya, bukan hanya "Failed to fetch".
4. Batas waktu 10 detik memakai `AbortSignal.timeout`, dengan pesan sendiri.
5. Batalkan permintaan saat komponen dilepas (`AbortController` di cleanup
   `useEffect`), sehingga React StrictMode tidak memicu setState dari
   permintaan yang sudah tidak dipakai.
6. Sediakan tombol "Coba lagi" pada keadaan gagal.
7. Data dari server ditampilkan sebagai teks biasa lewat JSX, tanpa
   `dangerouslySetInnerHTML`.

## Bentuk keluaran
Satu berkas `src/App.jsx` lengkap dengan default export komponen `App`, siap
dipakai oleh `src/main.jsx` bawaan Vite. Sertakan class CSS seperlunya.
