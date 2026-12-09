// src/lib/api.js
// Satu-satunya jalur HTTP dari frontend ke backend. Komponen tidak boleh
// memanggil fetch atau menulis alamat backend sendiri; semuanya lewat api().
//
//   api(path, { method, body, token, signal })
//     -> JSON dari backend, atau null untuk status 204
//     -> melempar ApiError (turunan Error) berisi pesan backend untuk 4xx/5xx

// ?? bukan ||: nilai kosong atau relatif (/api) saat deploy satu alamat harus
// tetap dipakai, bukan diganti alamat lokal.
export const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
const BATAS_WAKTU_MS = 10000;

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', errors = [] } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

export async function api(path, { method = 'GET', body, token, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  // Header Authorization hanya dikirim bila token memang ada.
  if (token) headers.Authorization = `Bearer ${token}`;

  const batasWaktu = AbortSignal.timeout(BATAS_WAKTU_MS);
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: signal ? AbortSignal.any([signal, batasWaktu]) : batasWaktu,
    });
  } catch (err) {
    // Dibatalkan pemanggil (misalnya komponen dilepas): teruskan apa adanya.
    if (err.name === 'AbortError') throw err;
    if (err.name === 'TimeoutError') {
      throw new ApiError(`Server tidak menjawab dalam ${BATAS_WAKTU_MS / 1000} detik.`, { code: 'TIMEOUT' });
    }
    // fetch melempar TypeError bila server mati, jaringan putus, atau CORS menolak.
    throw new ApiError(
      `Tidak dapat menghubungi API di ${BASE_URL}. Pastikan server berjalan dan alamat ` +
        `${globalThis.location?.origin ?? 'frontend'} terdaftar di CORS_ORIGIN backend.`
    );
  }

  if (res.status === 204) return null;

  // Body bisa bukan JSON, misalnya halaman galat dari reverse proxy.
  const isi = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(isi?.message || `Permintaan gagal dengan status ${res.status}`, {
      status: res.status,
      code: isi?.code || 'HTTP_ERROR',
      errors: Array.isArray(isi?.errors) ? isi.errors : [],
    });
  }
  return isi;
}
