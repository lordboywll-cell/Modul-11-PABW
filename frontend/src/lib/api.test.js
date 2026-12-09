// src/lib/api.test.js
// Tes unit untuk api(): fetch diganti tiruan, sehingga tes tidak butuh backend.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError, BASE_URL } from './api.js';

function jawab(status, body, headers = { 'Content-Type': 'application/json' }) {
  const isi = body === undefined ? null : typeof body === 'string' ? body : JSON.stringify(body);
  return vi.fn(async () => new Response(isi, { status, headers }));
}

function permintaanTerakhir() {
  const [url, opsi] = fetch.mock.calls.at(-1);
  return { url, opsi };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('api()', () => {
  it('menggabungkan BASE_URL dengan path dan mengembalikan JSON', async () => {
    const body = { success: true, data: [{ id: 1 }] };
    vi.stubGlobal('fetch', jawab(200, body));

    await expect(api('/products')).resolves.toEqual(body);
    expect(permintaanTerakhir().url).toBe(`${BASE_URL}/products`);
    expect(permintaanTerakhir().opsi.method).toBe('GET');
  });

  it('mengembalikan null untuk status 204', async () => {
    vi.stubGlobal('fetch', jawab(204));
    await expect(api('/barang/1', { method: 'DELETE' })).resolves.toBeNull();
  });

  it('mengirim body sebagai JSON dengan Content-Type', async () => {
    vi.stubGlobal('fetch', jawab(200, { success: true }));
    await api('/auth/login', { method: 'POST', body: { email: 'a@b.c', password: 'x' } });

    const { opsi } = permintaanTerakhir();
    expect(opsi.method).toBe('POST');
    expect(opsi.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(opsi.body)).toEqual({ email: 'a@b.c', password: 'x' });
  });

  it('mengirim Authorization: Bearer hanya jika token tersedia', async () => {
    vi.stubGlobal('fetch', jawab(200, { success: true }));

    await api('/barang', { token: 'abc.def.ghi' });
    expect(permintaanTerakhir().opsi.headers.Authorization).toBe('Bearer abc.def.ghi');

    await api('/products');
    expect(permintaanTerakhir().opsi.headers).not.toHaveProperty('Authorization');

    await api('/products', { token: null });
    expect(permintaanTerakhir().opsi.headers).not.toHaveProperty('Authorization');
  });

  it('melempar Error berisi pesan backend untuk 4xx', async () => {
    vi.stubGlobal(
      'fetch',
      jawab(400, {
        success: false,
        message: 'Validasi input gagal',
        code: 'VALIDATION_ERROR',
        errors: [{ field: 'harga', message: 'Harga tidak boleh negatif' }],
      })
    );

    const galat = await api('/barang', { method: 'POST', body: {} }).catch((e) => e);
    expect(galat).toBeInstanceOf(Error);
    expect(galat).toBeInstanceOf(ApiError);
    expect(galat.message).toBe('Validasi input gagal');
    expect(galat.status).toBe(400);
    expect(galat.code).toBe('VALIDATION_ERROR');
    expect(galat.errors).toEqual([{ field: 'harga', message: 'Harga tidak boleh negatif' }]);
  });

  it('melempar Error berisi pesan backend untuk 5xx', async () => {
    vi.stubGlobal('fetch', jawab(500, { success: false, message: 'Terjadi kesalahan pada server', code: 'INTERNAL_ERROR' }));
    await expect(api('/products')).rejects.toThrow('Terjadi kesalahan pada server');
  });

  it('body galat yang bukan JSON tetap menjadi Error dengan kode status', async () => {
    vi.stubGlobal('fetch', jawab(502, '<html>Bad Gateway</html>', { 'Content-Type': 'text/html' }));
    await expect(api('/products')).rejects.toThrow('Permintaan gagal dengan status 502');
  });

  it('kegagalan jaringan atau CORS diberi pesan yang menyebut CORS_ORIGIN', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));

    const galat = await api('/products').catch((e) => e);
    expect(galat).toBeInstanceOf(ApiError);
    expect(galat.code).toBe('NETWORK_ERROR');
    expect(galat.message).toContain(BASE_URL);
    expect(galat.message).toContain('CORS_ORIGIN');
  });

  it('pembatalan dari pemanggil diteruskan sebagai AbortError', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new DOMException('dibatalkan', 'AbortError'); }));
    await expect(api('/products', { signal: new AbortController().signal })).rejects.toMatchObject({ name: 'AbortError' });
  });
});
