# Review kode AI — Soal 1

Pembanding: kode yang dihasilkan dari prompt contoh pada soal
("Buat komponen React App.jsx yang mengambil GET ${VITE_API_URL}/products,
menampilkan nama dan harga, serta menampilkan pesan error jika gagal.
Gunakan useEffect, useState, tanpa library tambahan.").
Kode itu berjalan normal selama API sehat, tetapi gagal pada keadaan berikut.

| No | Temuan pada kode AI | Cara menemukan | Akibat | Perbaikan di `src/App.jsx` |
|---|---|---|---|---|
| 1 | `res.ok` tidak diperiksa, body galat langsung dipakai `json.data` | basis data diputus, API menjawab 500 | `products.map` melempar `TypeError: Cannot read properties of undefined (reading 'map')`, halaman putih kosong | cek `res.ok`, ambil `message` dari body; data yang bukan array ditolak |
| 2 | pesan galat hanya `Failed to fetch` | backend dimatikan | pengguna tidak tahu penyebabnya, tidak ada tombol coba lagi | `TypeError` dari fetch diganti pesan yang menyebut alamat API dan `CORS_ORIGIN`, plus tombol "Coba lagi" |
| 3 | permintaan tidak dibatalkan dan tanpa batas waktu | tab Network: dua GET karena StrictMode | setState dari permintaan yang sudah tidak dipakai; permintaan menggantung bila server diam | `AbortController` di cleanup `useEffect` dan `AbortSignal.timeout(10000)` |
| 4 | `VITE_API_URL` dipakai mentah | membaca kode | bila variabel tidak diisi, URL menjadi `undefined/products` | dibaca dengan `??` sehingga `/api` (deploy satu alamat) tetap dipakai, dan ada nilai cadangan untuk lokal |
| 5 | harga ditampilkan `Rp 12500000` | tampilan | sulit dibaca | `Intl.NumberFormat('id-ID')` menjadi `Rp 12.500.000` |

Aspek keamanan yang diperiksa dan sudah aman: data server ditampilkan lewat
JSX (otomatis di-escape, tanpa `dangerouslySetInnerHTML`), endpoint katalog
hanya baca dan tidak memerlukan token, serta tidak ada rahasia di kode
frontend (nilai `VITE_` ikut ke berkas JavaScript yang dapat dibaca siapa pun).

Hasil uji versi akhir:

| Keadaan | Tampilan |
|---|---|
| API normal | 19 kartu produk, harga format Rupiah |
| API menjawab 500 | "Terjadi kesalahan pada server" + tombol Coba lagi |
| API mati | "Tidak dapat menghubungi API di http://localhost:3000/api. Pastikan server berjalan dan alamat http://localhost:5173 terdaftar di CORS_ORIGIN backend." |
