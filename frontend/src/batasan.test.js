// src/batasan.test.js
// Menjaga batasan soal 3: komponen tidak boleh memanggil fetch atau menulis
// alamat backend sendiri. Satu-satunya jalur HTTP adalah src/lib/api.js.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('.', import.meta.url));
const JALUR_HTTP = join('lib', 'api.js');

function semuaBerkas(folder) {
  return readdirSync(folder).flatMap((nama) => {
    const jalur = join(folder, nama);
    if (statSync(jalur).isDirectory()) return semuaBerkas(jalur);
    return /\.(jsx?|tsx?)$/.test(nama) && !/\.test\./.test(nama) ? [jalur] : [];
  });
}

const berkasLain = semuaBerkas(SRC).filter((f) => relative(SRC, f) !== JALUR_HTTP);

describe('batasan integrasi', () => {
  it('src/lib/api.js ada dan memakai fetch', () => {
    const isi = readFileSync(join(SRC, JALUR_HTTP), 'utf8');
    expect(isi).toMatch(/\bfetch\(/);
  });

  it.each(berkasLain.map((f) => [relative(SRC, f)]))('%s tidak memanggil fetch', (nama) => {
    const isi = readFileSync(join(SRC, nama), 'utf8');
    expect(isi).not.toMatch(/\bfetch\s*\(/);
  });

  it.each(berkasLain.map((f) => [relative(SRC, f)]))('%s tidak menulis alamat backend', (nama) => {
    const isi = readFileSync(join(SRC, nama), 'utf8');
    expect(isi).not.toMatch(/https?:\/\//);
    expect(isi).not.toMatch(/VITE_API_URL/);
  });
});
