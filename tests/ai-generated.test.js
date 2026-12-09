// tests/ai-generated.test.js
// Pengujian yang dihasilkan dari prompt AI (bagian 1.4.8).
//
// Berkas ini SENGAJA ditulis terpisah dari tests/api.test.js agar dapat
// dibandingkan: api.test.js ditulis manual oleh mahasiswa, sedangkan berkas ini
// dihasilkan dari prompt yang meminta AI menyusun skenario yang belum tercakup.
//
// Dua skenario di bawah ditemukan AI dan TIDAK ada pada pengujian manual:
//   1. rotasi refresh token
//   2. wildcard pada parameter pencarian
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import 'dotenv/config';

import app from '../app.js';
import pool from '../config/db.js';

let tokenAdmin;
let refreshToken;

beforeAll(async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@inventaris.test', password: 'password123' });

  tokenAdmin = res.body.data.access_token;
  refreshToken = res.body.data.refresh_token;
});

afterAll(async () => {
  await pool.execute("DELETE FROM barang WHERE kode_barang LIKE 'AI-%'");
  await pool.end();
});

describe('AI-1: rotasi refresh token', () => {
  it('refresh token lama tidak dapat dipakai dua kali', async () => {
    const pertama = await request(app)
      .post('/api/auth/refresh')
      .send({ refresh_token: refreshToken });

    expect(pertama.status).toBe(200);

    const kedua = await request(app)
      .post('/api/auth/refresh')
      .send({ refresh_token: refreshToken });

    // Setelah dipakai, token lama seharusnya ditolak.
    expect(kedua.status).toBe(401);
  });
});

describe('AI-2: wildcard pada pencarian', () => {
  it('tanda persen tidak boleh membuka seluruh data', async () => {
    const semua = await request(app)
      .get('/api/barang')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    const total = semua.body.meta.total;

    const wildcard = await request(app)
      .get('/api/barang?cari=%25')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    // Pencarian tanda persen bukan pencarian sah, sehingga hasilnya harus 0,
    // bukan seluruh baris.
    expect(wildcard.body.meta.total).toBe(0);
    expect(wildcard.body.meta.total).not.toBe(total);
  });

  it('garis bawah tidak boleh membuka seluruh data', async () => {
    const wildcard = await request(app)
      .get('/api/barang?cari=_')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(wildcard.body.meta.total).toBe(0);
  });
});
