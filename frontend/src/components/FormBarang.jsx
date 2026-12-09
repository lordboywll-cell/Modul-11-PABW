// src/components/FormBarang.jsx
// Formulir tambah dan ubah barang. Pesan galat validasi diambil dari array
// errors pada respons 400, lalu ditampilkan di bawah kolom masing-masing.
// Aturan validasi tidak ditulis ulang di frontend: cukup di skema Zod backend.
import { useState } from 'react';
import { useAuth } from '../AuthContext.jsx';
import { KATEGORI } from '../lib/kategori.js';

const KOSONG = { kode_barang: '', nama_barang: '', kategori_id: 1, satuan: 'unit', harga: '', stok: '' };

function keAngka(nilai) {
  return nilai === '' ? undefined : Number(nilai);
}

export default function FormBarang({ barang, onSelesai, onBatal }) {
  const { request } = useAuth();
  const modeUbah = Boolean(barang);
  const [isian, setIsian] = useState(
    modeUbah
      ? {
          kode_barang: barang.kode_barang,
          nama_barang: barang.nama_barang,
          kategori_id: barang.kategori_id,
          satuan: barang.satuan,
          harga: String(Number(barang.harga)),
          stok: String(barang.stok),
        }
      : KOSONG
  );
  const [galatKolom, setGalatKolom] = useState({});
  const [galatUmum, setGalatUmum] = useState('');
  const [mengirim, setMengirim] = useState(false);

  function ubah(kolom) {
    return (e) => setIsian({ ...isian, [kolom]: e.target.value });
  }

  async function kirim(e) {
    e.preventDefault();
    setGalatKolom({});
    setGalatUmum('');
    setMengirim(true);

    const body = {
      kode_barang: isian.kode_barang,
      nama_barang: isian.nama_barang,
      kategori_id: Number(isian.kategori_id),
      satuan: isian.satuan,
      harga: keAngka(isian.harga),
      stok: keAngka(isian.stok),
    };

    try {
      if (modeUbah) {
        await request(`/barang/${barang.id}`, { method: 'PATCH', body });
      } else {
        await request('/barang', { method: 'POST', body });
      }
      onSelesai();
    } catch (err) {
      if (err.code === 'VALIDATION_ERROR' && err.errors.length) {
        const peta = {};
        for (const { field, message } of err.errors) {
          if (!peta[field]) peta[field] = message;
        }
        setGalatKolom(peta);
      } else {
        setGalatUmum(err.message);
      }
    } finally {
      setMengirim(false);
    }
  }

  function kolom(nama, label, input) {
    return (
      <label className={galatKolom[nama] ? 'kolom-galat' : ''}>
        {label}
        {input}
        {galatKolom[nama] && <span className="galat-kolom">{galatKolom[nama]}</span>}
      </label>
    );
  }

  return (
    <div className="latar-modal">
      <form className="kartu modal" onSubmit={kirim} noValidate>
        <h2>{modeUbah ? `Ubah ${barang.kode_barang}` : 'Tambah Barang'}</h2>

        {kolom('kode_barang', 'Kode barang', <input value={isian.kode_barang} onChange={ubah('kode_barang')} />)}
        {kolom('nama_barang', 'Nama barang', <input value={isian.nama_barang} onChange={ubah('nama_barang')} />)}
        {kolom(
          'kategori_id',
          'Kategori',
          <select value={isian.kategori_id} onChange={ubah('kategori_id')}>
            {KATEGORI.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama}
              </option>
            ))}
          </select>
        )}
        {kolom('satuan', 'Satuan', <input value={isian.satuan} onChange={ubah('satuan')} />)}
        <div className="dua-kolom">
          {kolom('harga', 'Harga (Rp)', <input type="number" value={isian.harga} onChange={ubah('harga')} />)}
          {kolom('stok', 'Stok', <input type="number" value={isian.stok} onChange={ubah('stok')} />)}
        </div>

        {galatUmum && <p className="galat">{galatUmum}</p>}

        <div className="aksi-form">
          <button type="button" className="sekunder" onClick={onBatal}>
            Batal
          </button>
          <button type="submit" disabled={mengirim}>
            {mengirim ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  );
}
