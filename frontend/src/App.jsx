// src/App.jsx
// Katalog produk (Jurnal Modul 11, soal 1). Prompt ada di prompts/soal1.md.
//
// Hasil review terhadap kode AI dari prompt contoh:
//   - res.ok diperiksa, sehingga respons 4xx/5xx tidak membuat komponen crash;
//   - kegagalan jaringan diberi pesan yang menyebut alamat API dan CORS_ORIGIN;
//   - permintaan dibatalkan saat komponen dilepas dan diberi batas waktu;
//   - VITE_API_URL dibaca dengan ??, sehingga nilai relatif /api tetap dipakai.
import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
const BATAS_WAKTU_MS = 10000;
const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

async function ambilProduk(signal) {
  let res;
  try {
    res = await fetch(`${API_URL}/products`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.any([signal, AbortSignal.timeout(BATAS_WAKTU_MS)]),
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err; // komponen sudah dilepas
    if (err.name === 'TimeoutError') {
      throw new Error(`Server tidak menjawab dalam ${BATAS_WAKTU_MS / 1000} detik. Coba lagi beberapa saat lagi.`);
    }
    // fetch melempar TypeError bila server mati, jaringan putus, atau CORS menolak.
    throw new Error(
      `Tidak dapat menghubungi API di ${API_URL}. Pastikan server berjalan dan alamat ` +
        `${window.location.origin} terdaftar di CORS_ORIGIN backend.`
    );
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(body?.message || `Server menjawab dengan status ${res.status}`);
  }
  if (!Array.isArray(body?.data)) {
    throw new Error('Format respons dari server tidak sesuai');
  }
  return body.data;
}

export default function App() {
  const [produk, setProduk] = useState([]);
  const [status, setStatus] = useState('memuat'); // memuat | siap | gagal
  const [galat, setGalat] = useState('');
  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    const kendali = new AbortController();
    setStatus('memuat');

    ambilProduk(kendali.signal)
      .then((data) => {
        setProduk(data);
        setStatus('siap');
      })
      .catch((err) => {
        if (kendali.signal.aborted) return;
        setGalat(err.message);
        setStatus('gagal');
      });

    return () => kendali.abort();
  }, [percobaan]);

  return (
    <main className="katalog">
      <header className="katalog-kepala">
        <h1>Katalog Produk</h1>
        {status === 'siap' && <p className="redup">{produk.length} produk</p>}
      </header>

      {status === 'memuat' && <p className="redup">Memuat produk...</p>}

      {status === 'gagal' && (
        <div className="galat" role="alert">
          <p>{galat}</p>
          <button className="sekunder kecil" onClick={() => setPercobaan((n) => n + 1)}>
            Coba lagi
          </button>
        </div>
      )}

      {status === 'siap' && produk.length === 0 && <p className="redup">Belum ada produk.</p>}

      {status === 'siap' && produk.length > 0 && (
        <ul className="grid-produk">
          {produk.map((p) => (
            <li key={p.id} className="kartu produk">
              <span className="lencana-kategori">{p.kategori}</span>
              <h2>{p.nama}</h2>
              <p className="harga">{rupiah.format(p.harga)}</p>
              <p className="redup">
                Stok {p.stok} {p.satuan}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
