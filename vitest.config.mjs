// vitest.config.mjs
// Modul 11: pengujian berjalan pada basis data uji (DB_NAME_TEST). Ketiga berkas
// tetap memakai basis data uji yang sama, sehingga paralelisme antar berkas
// dimatikan agar berkas yang menulis ke tabel yang sama tidak saling mengganggu.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    fileParallelism: false,
    testTimeout: 20000
  }
});
