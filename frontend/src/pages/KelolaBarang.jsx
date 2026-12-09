// src/pages/KelolaBarang.jsx
// Tabel barang lima baris per halaman dengan pencarian, filter kategori, dan
// pagination. Tombol tambah, ubah, dan hapus hanya tampil untuk admin.
// Penyembunyian tombol hanya kenyamanan; pengaman sebenarnya ada di backend
// (staf ditolak 403 FORBIDDEN_ROLE).
import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext.jsx';
import FormBarang from '../components/FormBarang.jsx';
import { KATEGORI } from '../lib/kategori.js';

const BATAS = 5;
const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

export default function KelolaBarang() {
  const { pengguna, request } = useAuth();
  const admin = pengguna.role === 'admin';

  const [daftar, setDaftar] = useState([]);
  const [meta, setMeta] = useState({ halaman: 1, total: 0, total_halaman: 1 });
  const [halaman, setHalaman] = useState(1);
  const [ketikan, setKetikan] = useState('');
  const [cari, setCari] = useState('');
  const [kategori, setKategori] = useState('');
  const [galat, setGalat] = useState('');
  const [memuat, setMemuat] = useState(true);
  const [form, setForm] = useState(null); // null, { baru: true }, atau { barang }
  const [muatUlang, setMuatUlang] = useState(0);

  useEffect(() => {
    const kendali = new AbortController();
    const q = new URLSearchParams({ halaman, batas: BATAS });
    if (cari) q.set('cari', cari);
    if (kategori) q.set('kategori_id', kategori);

    setMemuat(true);
    setGalat('');
    request(`/barang?${q}`, { signal: kendali.signal })
      .then((res) => {
        setDaftar(res.data);
        setMeta(res.meta);
      })
      .catch((err) => {
        if (kendali.signal.aborted) return;
        setDaftar([]);
        setGalat(err.message);
      })
      .finally(() => {
        if (!kendali.signal.aborted) setMemuat(false);
      });

    return () => kendali.abort();
  }, [halaman, cari, kategori, muatUlang, request]);

  function kirimCari(e) {
    e.preventDefault();
    setHalaman(1);
    setCari(ketikan.trim());
  }

  async function hapus(barang) {
    if (!window.confirm(`Hapus ${barang.kode_barang} - ${barang.nama_barang}?`)) return;
    try {
      await request(`/barang/${barang.id}`, { method: 'DELETE' });
      setMuatUlang((n) => n + 1);
    } catch (err) {
      setGalat(err.message);
    }
  }

  function selesaiForm() {
    setForm(null);
    setMuatUlang((n) => n + 1);
  }

  return (
    <section className="kartu">
      <div className="kepala-tabel">
        <form className="penyaring" onSubmit={kirimCari}>
          <input placeholder="Cari nama barang..." value={ketikan} onChange={(e) => setKetikan(e.target.value)} />
          <button type="submit" className="sekunder">
            Cari
          </button>
          <select
            value={kategori}
            onChange={(e) => {
              setHalaman(1);
              setKategori(e.target.value);
            }}
          >
            <option value="">Semua kategori</option>
            {KATEGORI.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama}
              </option>
            ))}
          </select>
        </form>
        {admin && <button onClick={() => setForm({ baru: true })}>+ Tambah Barang</button>}
      </div>

      {galat && <p className="galat">{galat}</p>}

      <table>
        <thead>
          <tr>
            <th>Kode</th>
            <th>Nama barang</th>
            <th>Kategori</th>
            <th className="angka">Harga</th>
            <th className="angka">Stok</th>
            {admin && <th>Aksi</th>}
          </tr>
        </thead>
        <tbody>
          {daftar.map((b) => (
            <tr key={b.id}>
              <td>
                <code>{b.kode_barang}</code>
              </td>
              <td>{b.nama_barang}</td>
              <td>{b.kategori}</td>
              <td className="angka">{rupiah.format(b.harga)}</td>
              <td className="angka">
                {b.stok} {b.satuan}
              </td>
              {admin && (
                <td className="aksi">
                  <button className="kecil sekunder" onClick={() => setForm({ barang: b })}>
                    Ubah
                  </button>
                  <button className="kecil bahaya" onClick={() => hapus(b)}>
                    Hapus
                  </button>
                </td>
              )}
            </tr>
          ))}
          {!memuat && daftar.length === 0 && (
            <tr>
              <td colSpan={admin ? 6 : 5} className="kosong">
                Tidak ada data.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        <span className="redup">
          {meta.total} barang · halaman {meta.halaman} dari {Math.max(meta.total_halaman, 1)}
        </span>
        <div>
          <button className="sekunder" disabled={halaman <= 1} onClick={() => setHalaman(halaman - 1)}>
            ‹ Sebelumnya
          </button>
          <button
            className="sekunder"
            disabled={halaman >= meta.total_halaman}
            onClick={() => setHalaman(halaman + 1)}
          >
            Berikutnya ›
          </button>
        </div>
      </div>

      {form && <FormBarang barang={form.barang} onSelesai={selesaiForm} onBatal={() => setForm(null)} />}
    </section>
  );
}
