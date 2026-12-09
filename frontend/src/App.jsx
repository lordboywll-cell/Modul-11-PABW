// src/App.jsx
// Kerangka aplikasi dan rute sederhana tanpa pustaka router:
//   /        katalog produk (publik)
//   /login   halaman masuk
//   /barang  kelola barang (butuh login; aksi ubah hanya untuk admin)
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import Katalog from './pages/Katalog.jsx';
import Login from './pages/Login.jsx';
import KelolaBarang from './pages/KelolaBarang.jsx';

function useRute() {
  const [rute, setRute] = useState(window.location.pathname);

  useEffect(() => {
    const ikuti = () => setRute(window.location.pathname);
    window.addEventListener('popstate', ikuti);
    return () => window.removeEventListener('popstate', ikuti);
  }, []);

  const pergi = useCallback((tujuan) => {
    if (tujuan !== window.location.pathname) window.history.pushState(null, '', tujuan);
    setRute(tujuan);
  }, []);

  return [rute, pergi];
}

function Tautan({ ke, pergi, aktif, children }) {
  return (
    <a
      href={ke}
      className={aktif ? 'aktif' : ''}
      onClick={(e) => {
        e.preventDefault();
        pergi(ke);
      }}
    >
      {children}
    </a>
  );
}

export default function App() {
  const { pengguna, memuat, keluar } = useAuth();
  const [rute, pergi] = useRute();

  // Sudah login tetapi membuka /login: langsung ke halaman barang.
  useEffect(() => {
    if (!memuat && pengguna && rute === '/login') pergi('/barang');
  }, [memuat, pengguna, rute, pergi]);

  async function logout() {
    await keluar();
    pergi('/');
  }

  let isi;
  if (rute === '/login' || rute === '/barang') {
    if (memuat) isi = <p className="redup">Memuat sesi...</p>;
    else if (!pengguna) isi = <Login onBerhasil={() => pergi('/barang')} />;
    else isi = <KelolaBarang />;
  } else {
    isi = <Katalog />;
  }

  return (
    <div className="aplikasi">
      <header>
        <nav>
          <strong>Inventaris</strong>
          <Tautan ke="/" pergi={pergi} aktif={rute !== '/barang' && rute !== '/login'}>
            Katalog
          </Tautan>
          <Tautan ke="/barang" pergi={pergi} aktif={rute === '/barang'}>
            Kelola Barang
          </Tautan>
        </nav>
        <div className="info-pengguna">
          {pengguna ? (
            <>
              <span>
                {pengguna.nama} <span className={`lencana ${pengguna.role}`}>{pengguna.role}</span>
              </span>
              <button className="sekunder kecil" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            !memuat && (
              <button className="kecil" onClick={() => pergi('/login')}>
                Masuk
              </button>
            )
          )}
        </div>
      </header>
      <main>{isi}</main>
    </div>
  );
}
