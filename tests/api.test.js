// tests/api.test.js
// Pengujian otomatis yang ditulis manual, dikelompokkan menjadi empat kategori:
// Positive, Negative, Auth & RBAC, dan OWASP Security.
//
// Modul 11: pengujian berjalan pada basis data uji (DB_NAME_TEST), bukan basis
// data aplikasi. Data uji tetap memakai awalan kode UJI- dan dibersihkan di
// afterAll. API_KEY tidak lagi ada di .env, sehingga satu kunci uji disisipkan
// ke tabel api_keys pada beforeAll dan dihapus pada afterAll.
import crypto from 'node:crypto';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import 'dotenv/config';

import app from '../app.js';
import pool from '../config/db.js';

let tokenAdmin;
let tokenStaf;
let refreshAdmin;
let idUji;
const apiKeyUji = 'uji_' + crypto.randomBytes(24).toString('base64url');

beforeAll(async () => {
  await pool.execute(
    'INSERT INTO api_keys (nama_mitra, prefix, key_hash) VALUES (?, ?, ?)',
    ['UJI api.test.js', apiKeyUji.slice(0, 12), crypto.createHash('sha256').update(apiKeyUji).digest('hex')]
  );

  const admin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@inventaris.test', password: 'password123' });
  tokenAdmin = admin.body.data.access_token;
  refreshAdmin = admin.body.data.refresh_token;

  const staf = await request(app)
    .post('/api/auth/login')
    .send({ email: 'staf@inventaris.test', password: 'password123' });
  tokenStaf = staf.body.data.access_token;
});

afterAll(async () => {
  await pool.execute("DELETE FROM barang WHERE kode_barang LIKE 'UJI-%'");
  await pool.execute("DELETE FROM api_keys WHERE nama_mitra = 'UJI api.test.js'");
  await pool.end();
});

describe('Positive Test', () => {
  it('POST /api/auth/login mengembalikan access token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@inventaris.test', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('access_token');
    expect(res.body.data.token_type).toBe('Bearer');
  });

  it('GET /api/barang mengembalikan daftar dan metadata pagination', async () => {
    const res = await request(app)
      .get('/api/barang?batas=5')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeLessThanOrEqual(5);
    expect(res.body.meta).toHaveProperty('total');
  });

  it('GET /api/barang/:id mengembalikan satu barang', async () => {
    const res = await request(app)
      .get('/api/barang/1')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(1);
    expect(res.body.data).toHaveProperty('kode_barang');
  });

  it('POST /api/barang menambah barang sebagai admin', async () => {
    const res = await request(app)
      .post('/api/barang')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        kode_barang: 'UJI-001',
        nama_barang: 'Barang Uji Otomatis',
        kategori_id: 1,
        satuan: 'buah',
        harga: 50000,
        stok: 5
      });

    expect(res.status).toBe(201);
    expect(res.body.data.kode_barang).toBe('UJI-001');
    idUji = res.body.data.id;
  });

  it('PATCH /api/barang/:id mengubah stok', async () => {
    const res = await request(app)
      .patch(`/api/barang/${idUji}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ stok: 42 });

    expect(res.status).toBe(200);
    expect(res.body.data.stok).toBe(42);
    // Kolom yang tidak dikirim tidak ikut berubah.
    expect(res.body.data.satuan).toBe('buah');
  });

  it('DELETE /api/barang/:id menghapus barang', async () => {
    const res = await request(app)
      .delete(`/api/barang/${idUji}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);

    const cek = await request(app)
      .get(`/api/barang/${idUji}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(cek.status).toBe(404);
  });

  it('GET /api/publik/ringkasan berhasil dengan API Key sah', async () => {
    const res = await request(app)
      .get('/api/publik/ringkasan')
      .set('x-api-key', apiKeyUji);

    expect(res.status).toBe(200);
    expect(res.body.data.jumlah_barang).toBe(19);
    expect(Number(res.body.data.total_stok)).toBe(438);
    expect(res.body.data.jumlah_kategori).toBe(3);
  });
});

describe('Negative Test', () => {
  it('POST /api/barang dengan body kosong ditolak 400', async () => {
    const res = await request(app)
      .post('/api/barang')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('POST /api/barang dengan harga negatif ditolak 400', async () => {
    const res = await request(app)
      .post('/api/barang')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ kode_barang: 'UJI-002', nama_barang: 'Harga Minus', kategori_id: 1, harga: -1, stok: 1 });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'harga')).toBe(true);
  });

  it('POST /api/barang dengan kode duplikat ditolak 409', async () => {
    const res = await request(app)
      .post('/api/barang')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ kode_barang: 'BRG-001', nama_barang: 'Kode Kembar', kategori_id: 1, harga: 1000, stok: 1 });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/barang/:id yang tidak ada menghasilkan 404', async () => {
    const res = await request(app)
      .get('/api/barang/999999')
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });

  it('GET rute tidak terdaftar menghasilkan 404', async () => {
    const res = await request(app).get('/api/tidak-ada');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('ROUTE_NOT_FOUND');
  });
});

describe('Auth & RBAC Test', () => {
  it('GET /api/barang tanpa token ditolak 401', async () => {
    const res = await request(app).get('/api/barang');

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('TOKEN_MISSING');
  });

  it('GET /api/barang dengan token rusak ditolak 401', async () => {
    const res = await request(app)
      .get('/api/barang')
      .set('Authorization', 'Bearer token.rusak.sekali');

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('TOKEN_INVALID');
  });

  it('staf boleh membaca daftar barang', async () => {
    const res = await request(app)
      .get('/api/barang')
      .set('Authorization', `Bearer ${tokenStaf}`);

    expect(res.status).toBe(200);
  });

  it('staf tidak boleh menambah barang, ditolak 403', async () => {
    const res = await request(app)
      .post('/api/barang')
      .set('Authorization', `Bearer ${tokenStaf}`)
      .send({ kode_barang: 'UJI-003', nama_barang: 'Coba Staf', kategori_id: 1, harga: 1000, stok: 1 });

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN_ROLE');
  });

  it('refresh token tidak dapat dipakai sebagai access token', async () => {
    const res = await request(app)
      .get('/api/barang')
      .set('Authorization', `Bearer ${refreshAdmin}`);

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('TOKEN_INVALID');
  });
});

describe('OWASP Security Test', () => {
  it('API1: data tidak dapat diakses tanpa identitas sah', async () => {
    const res = await request(app).get('/api/barang/1');

    expect(res.status).toBe(401);
    expect(res.body.data).toBeUndefined();
  });

  it('API3: kolom di luar skema dibuang, tidak ikut tersimpan', async () => {
    const res = await request(app)
      .post('/api/barang')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        kode_barang: 'UJI-004',
        nama_barang: 'Barang Selundupan',
        kategori_id: 1,
        harga: 1000,
        stok: 1,
        id: 999,
        created_at: '2020-01-01'
      });

    expect(res.status).toBe(201);
    expect(res.body.data.id).not.toBe(999);

    const [rows] = await pool.execute(
      'SELECT id, YEAR(created_at) AS tahun FROM barang WHERE kode_barang = ?',
      ['UJI-004']
    );
    expect(rows[0].id).not.toBe(999);
    expect(rows[0].tahun).not.toBe(2020);
  });

  it('API4: body melebihi 10 KB ditolak 413', async () => {
    const res = await request(app)
      .post('/api/barang')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ kode_barang: 'UJI-005', nama_barang: 'x'.repeat(20000), kategori_id: 1, harga: 1, stok: 1 });

    expect(res.status).toBe(413);
    expect(res.body.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('API8: header pengaman Helmet terpasang', async () => {
    const res = await request(app).get('/');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
  });

  it('API8: pesan galat internal tidak membocorkan struktur basis data', async () => {
    // kategori_id 999 lolos skema (bilangan bulat positif) tetapi ditolak
    // foreign key MySQL. Pesan aslinya memuat nama tabel dan constraint.
    const res = await request(app)
      .post('/api/barang')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ kode_barang: 'UJI-006', nama_barang: 'Kategori Hantu', kategori_id: 999, harga: 1, stok: 1 });

    expect(res.status).toBe(422);
    const teks = JSON.stringify(res.body);
    expect(teks).not.toMatch(/FOREIGN KEY|CONSTRAINT|barang_kategori_id_foreign|sqlMessage|stack/i);
  });
});
