// tests/modul11.test.js
// Pengujian untuk pekerjaan Modul 11 bagian 1.4.4: basis data uji terpisah,
// API Key per mitra dalam bentuk hash, pencabutan token di basis data, logout,
// dan health check.
import crypto from 'node:crypto';
import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import 'dotenv/config';

import app from '../app.js';
import pool from '../config/db.js';

const MITRA_UJI = 'UJI modul11.test.js';

function sha256(teks) {
  return crypto.createHash('sha256').update(teks).digest('hex');
}

async function login() {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'staf@inventaris.test', password: 'password123' });
  return res.body.data.refresh_token;
}

afterAll(async () => {
  await pool.execute('DELETE FROM api_keys WHERE nama_mitra = ?', [MITRA_UJI]);
  await pool.end();
});

describe('Finalisasi API', () => {
  it('pengujian berjalan pada basis data uji, bukan basis data aplikasi', async () => {
    const [[{ db }]] = await pool.query('SELECT DATABASE() AS db');

    expect(db).toBe(process.env.DB_NAME_TEST);
    expect(db).not.toBe(process.env.DB_NAME);
  });

  it('API Key disimpan sebagai hash dan dicocokkan dari tabel', async () => {
    const kunci = 'inv_' + crypto.randomBytes(24).toString('base64url');
    await pool.execute(
      'INSERT INTO api_keys (nama_mitra, prefix, key_hash) VALUES (?, ?, ?)',
      [MITRA_UJI, kunci.slice(0, 12), sha256(kunci)]
    );

    // Tabel tidak pernah menyimpan kunci asli.
    const [rows] = await pool.execute('SELECT key_hash FROM api_keys WHERE nama_mitra = ?', [MITRA_UJI]);
    expect(rows[0].key_hash).toHaveLength(64);
    expect(rows[0].key_hash).not.toBe(kunci);

    const sah = await request(app).get('/api/publik/ringkasan').set('x-api-key', kunci);
    expect(sah.status).toBe(200);
    expect(sah.body.data.jumlah_barang).toBe(19);
    expect(Number(sah.body.data.total_stok)).toBe(438);

    // Kunci tunggal Modul 10 tidak ada di tabel, sehingga ditolak.
    const lama = await request(app)
      .get('/api/publik/ringkasan')
      .set('x-api-key', 'key-inventaris-modul10-rahasia');
    expect(lama.status).toBe(401);
    expect(lama.body.code).toBe('API_KEY_INVALID');
  });

  it('API Key yang dinonaktifkan ditolak 401', async () => {
    const kunci = 'inv_' + crypto.randomBytes(24).toString('base64url');
    await pool.execute(
      'INSERT INTO api_keys (nama_mitra, prefix, key_hash, aktif) VALUES (?, ?, ?, 0)',
      [MITRA_UJI, kunci.slice(0, 12), sha256(kunci)]
    );

    const res = await request(app).get('/api/publik/ringkasan').set('x-api-key', kunci);
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('API_KEY_INVALID');
  });

  it('refresh token yang sudah dirotasi tercatat di tabel token_dicabut', async () => {
    const refreshToken = await login();
    const { jti } = jwt.decode(refreshToken);
    expect(jti).toMatch(/^[0-9a-f-]{36}$/);

    const pertama = await request(app).post('/api/auth/refresh').send({ refresh_token: refreshToken });
    expect(pertama.status).toBe(200);

    const [rows] = await pool.execute('SELECT alasan FROM token_dicabut WHERE jti = ?', [jti]);
    expect(rows).toHaveLength(1);
    expect(rows[0].alasan).toBe('rotasi');

    const kedua = await request(app).post('/api/auth/refresh').send({ refresh_token: refreshToken });
    expect(kedua.status).toBe(401);
    expect(kedua.body.code).toBe('REFRESH_TOKEN_REUSED');
  });

  it('logout mencabut refresh token sehingga tidak dapat dipakai lagi', async () => {
    const refreshToken = await login();
    const { jti } = jwt.decode(refreshToken);

    const keluar = await request(app).post('/api/auth/logout').send({ refresh_token: refreshToken });
    expect(keluar.status).toBe(200);
    expect(keluar.body.success).toBe(true);

    const [rows] = await pool.execute('SELECT alasan FROM token_dicabut WHERE jti = ?', [jti]);
    expect(rows[0].alasan).toBe('logout');

    const res = await request(app).post('/api/auth/refresh').send({ refresh_token: refreshToken });
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('REFRESH_TOKEN_REUSED');
  });

  it('GET /health melaporkan server dan basis data sehat', async () => {
    for (const alamat of ['/health', '/api/health']) {
      const res = await request(app).get(alamat);
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('ok');
      expect(res.body.data.db).toBe(true);
    }
  });
});
