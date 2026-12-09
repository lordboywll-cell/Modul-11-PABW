// src/pages/Login.jsx
import { useState } from 'react';
import { useAuth } from '../AuthContext.jsx';

export default function Login({ onBerhasil }) {
  const { masuk } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [galat, setGalat] = useState('');
  const [mengirim, setMengirim] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    setGalat('');
    setMengirim(true);
    try {
      await masuk(email, password);
      onBerhasil?.();
    } catch (err) {
      setGalat(err.message);
    } finally {
      setMengirim(false);
    }
  }

  return (
    <div className="halaman-login">
      <form className="kartu" onSubmit={kirim}>
        <h1>Masuk</h1>
        <p className="redup">Kelola barang memakai akun admin atau staf.</p>

        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <label>
          Kata sandi
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>

        {galat && <p className="galat">{galat}</p>}

        <button type="submit" disabled={mengirim}>
          {mengirim ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
    </div>
  );
}
