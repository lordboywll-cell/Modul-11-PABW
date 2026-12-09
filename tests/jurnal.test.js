// tests/jurnal.test.js
// Pengujian backend untuk Jurnal Modul 11: katalog produk (soal 1) dan CORS
// yang dibaca dari env CORS_ORIGIN (soal 3).
import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import 'dotenv/config';

import app from '../app.js';
import pool from '../config/db.js';

const ORIGIN_SAH = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',')[0].trim();

afterAll(async () => {
  await pool.end();
});

describe('Katalog produk', () => {
  it('GET /api/products mengembalikan 19 produk tanpa login', async () => {
    const res = await request(app).get('/api/products');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(19);

    const total = res.body.data.reduce((n, p) => n + p.stok, 0);
    expect(total).toBe(438);
  });

  it('setiap produk hanya membawa kolom katalog, harga berupa angka', async () => {
    const res = await request(app).get('/api/products');
    const produk = res.body.data[0];

    expect(Object.keys(produk).sort()).toEqual(['harga', 'id', 'kategori', 'kode', 'nama', 'satuan', 'stok']);
    expect(typeof produk.harga).toBe('number');
  });

  it('katalog hanya baca: POST /api/products tidak tersedia', async () => {
    const res = await request(app).post('/api/products').send({ nama: 'Produk Liar' });
    expect(res.status).toBe(404);
  });
});

describe('CORS dari env CORS_ORIGIN', () => {
  it('origin yang terdaftar mendapat header Access-Control-Allow-Origin', async () => {
    const res = await request(app).get('/api/products').set('Origin', ORIGIN_SAH);
    expect(res.headers['access-control-allow-origin']).toBe(ORIGIN_SAH);
  });

  it('preflight dari origin terdaftar mengizinkan header Authorization', async () => {
    const res = await request(app)
      .options('/api/barang')
      .set('Origin', ORIGIN_SAH)
      .set('Access-Control-Request-Method', 'GET')
      .set('Access-Control-Request-Headers', 'authorization');

    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe(ORIGIN_SAH);
    expect(res.headers['access-control-allow-headers']).toMatch(/Authorization/i);
  });

  it('origin yang tidak terdaftar tidak mendapat header CORS', async () => {
    const res = await request(app).get('/api/products').set('Origin', 'https://situs-lain.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
