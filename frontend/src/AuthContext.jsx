// src/AuthContext.jsx
// Status login. Access token disimpan di memori (ref), refresh token di
// localStorage agar sesi bertahan setelah halaman dimuat ulang.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, ApiError } from './lib/api.js';

const KUNCI_REFRESH = 'refresh_token';
const AuthContext = createContext(null);

// Refresh token dirotasi backend: setiap token hanya boleh dipakai sekali.
// Single-flight: selama satu permintaan refresh berjalan, pemanggil lain
// menunggu promise yang sama, bukan mengirim refresh sendiri dengan token yang
// sama (yang pasti ditolak REFRESH_TOKEN_REUSED). Kasus nyatanya React
// StrictMode, yang menjalankan efek pemulihan sesi dua kali.
let refreshBerjalan = null;

function refreshSekali() {
  if (!refreshBerjalan) {
    const refreshToken = localStorage.getItem(KUNCI_REFRESH);
    refreshBerjalan = (
      refreshToken
        ? api('/auth/refresh', { method: 'POST', body: { refresh_token: refreshToken } })
        : Promise.reject(new ApiError('Tidak ada sesi tersimpan', { status: 401, code: 'NO_SESSION' }))
    )
      .then((res) => {
        localStorage.setItem(KUNCI_REFRESH, res.data.refresh_token);
        return res.data.access_token;
      })
      .finally(() => {
        refreshBerjalan = null;
      });
  }
  return refreshBerjalan;
}

export function AuthProvider({ children }) {
  const tokenRef = useRef(null);
  const [pengguna, setPengguna] = useState(null);
  const [memuat, setMemuat] = useState(() => Boolean(localStorage.getItem(KUNCI_REFRESH)));

  const hapusSesi = useCallback(() => {
    tokenRef.current = null;
    localStorage.removeItem(KUNCI_REFRESH);
    setPengguna(null);
  }, []);

  // Pemulihan sesi saat halaman dimuat ulang.
  useEffect(() => {
    if (!localStorage.getItem(KUNCI_REFRESH)) return;
    let aktif = true;

    refreshSekali()
      .then((token) => {
        tokenRef.current = token;
        return api('/auth/profil', { token });
      })
      .then((res) => {
        if (!aktif) return;
        const { id, name, email, role } = res.data;
        setPengguna({ id, nama: name, email, role });
      })
      .catch((err) => {
        // Token ditolak (401): sesi memang habis. Galat jaringan tidak
        // menghapus token, agar sesi dapat dipulihkan setelah server hidup.
        if (aktif && err.status === 401) hapusSesi();
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });

    return () => {
      aktif = false;
    };
  }, [hapusSesi]);

  // Pemanggilan API yang butuh login. Bila access token kedaluwarsa,
  // token diperbarui sekali lalu permintaan diulang.
  const request = useCallback(
    async (path, opsi = {}) => {
      try {
        return await api(path, { ...opsi, token: tokenRef.current });
      } catch (err) {
        if (err.status !== 401 || err.code !== 'TOKEN_EXPIRED') throw err;

        let token;
        try {
          token = await refreshSekali();
        } catch {
          hapusSesi();
          throw new ApiError('Sesi berakhir, silakan login ulang', { status: 401, code: 'SESSION_ENDED' });
        }
        tokenRef.current = token;
        return api(path, { ...opsi, token });
      }
    },
    [hapusSesi]
  );

  const masuk = useCallback(async (email, password) => {
    const res = await api('/auth/login', { method: 'POST', body: { email, password } });
    tokenRef.current = res.data.access_token;
    localStorage.setItem(KUNCI_REFRESH, res.data.refresh_token);
    setPengguna(res.data.pengguna);
  }, []);

  const keluar = useCallback(async () => {
    const refreshToken = localStorage.getItem(KUNCI_REFRESH);
    try {
      if (refreshToken) await api('/auth/logout', { method: 'POST', body: { refresh_token: refreshToken } });
    } catch {
      // Tetap keluar di sisi peramban walaupun API gagal dihubungi.
    }
    hapusSesi();
  }, [hapusSesi]);

  return (
    <AuthContext.Provider value={{ pengguna, memuat, masuk, keluar, request }}>
      {children}
    </AuthContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
