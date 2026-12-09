// src/pages/Katalog.jsx
// Katalog produk publik (soal 1), kini memakai api() dari src/lib/api.js.
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

export default function Katalog() {
  const [produk, setProduk] = useState([]);
  const [status, setStatus] = useState('memuat'); // memuat | siap | gagal
  const [galat, setGalat] = useState('');
  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    const kendali = new AbortController();
    setStatus('memuat');

    api('/products', { signal: kendali.signal })
      .then((res) => {
        if (!Array.isArray(res?.data)) throw new Error('Format respons dari server tidak sesuai');
        setProduk(res.data);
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
    <section>
      <div className="katalog-kepala">
        <h1>Katalog Produk</h1>
        {status === 'siap' && <p className="redup">{produk.length} produk</p>}
      </div>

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
    </section>
  );
}
