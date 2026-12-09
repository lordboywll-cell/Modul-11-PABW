// schemas/barangSchema.js
// Skema validasi sekaligus whitelist kolom (OWASP API3 - Mass Assignment).
// Kolom yang tidak tercantum di sini tidak akan pernah sampai ke query.
const { z } = require('zod');

// Pesan bawaan Zod berbahasa Inggris. errorMap ini mengganti pesan yang paling
// sering muncul agar naskah dan keluaran aplikasi tetap berbahasa Indonesia.
const petaError = (issue) => {
  if (issue.code === 'invalid_type') {
    const jenis = {
      number: 'angka',
      string: 'teks',
      integer: 'bilangan bulat'
    }[issue.expected] || issue.expected;
    return { message: `Kolom ${issue.path.join('.')} harus berupa ${jenis}` };
  }
  return { message: issue.message };
};

z.setErrorMap(petaError);

const skemaBuat = z.object({
  kode_barang: z
    .string({ required_error: 'Kode barang wajib diisi' })
    .min(3, 'Kode barang minimal 3 karakter')
    .max(30, 'Kode barang maksimal 30 karakter')
    .regex(/^[A-Z0-9-]+$/, 'Kode barang hanya boleh huruf kapital, angka, dan tanda hubung'),
  nama_barang: z
    .string({ required_error: 'Nama barang wajib diisi' })
    .min(3, 'Nama barang minimal 3 karakter')
    .max(150, 'Nama barang maksimal 150 karakter'),
  kategori_id: z
    .number({ invalid_type_error: 'Kategori harus berupa angka' })
    .int('Kategori harus bilangan bulat')
    .positive('Kategori harus bernilai positif'),
  satuan: z.string().max(30).default('unit'),
  harga: z
    .number({ invalid_type_error: 'Harga harus berupa angka' })
    .int('Harga harus bilangan bulat')
    .min(0, 'Harga tidak boleh negatif'),
  stok: z
    .number({ invalid_type_error: 'Stok harus berupa angka' })
    .int('Stok harus bilangan bulat')
    .min(0, 'Stok tidak boleh negatif')
});

// Untuk PATCH, seluruh kolom opsional tetapi aturan nilainya sama.
// satuan ditulis ulang tanpa .default(): pada Zod 4, default tetap terisi walaupun
// kolomnya dibuat opsional, sehingga PATCH { stok: 42 } akan ikut menimpa satuan
// menjadi 'unit'. Temuan ini dibuktikan saat pengujian skema.
const skemaUbah = skemaBuat.extend({ satuan: z.string().max(30) }).partial();

module.exports = { skemaBuat, skemaUbah };
