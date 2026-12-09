-- database/modul11.sql
-- Dua tabel baru Modul 11. Dijalankan setelah database/inventaris.sql.
--   api_keys      : API Key per mitra, disimpan dalam bentuk hash SHA-256
--   token_dicabut : refresh token yang sudah dipakai (rotasi) atau dicabut (logout)

CREATE TABLE IF NOT EXISTS api_keys (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  nama_mitra       VARCHAR(100) NOT NULL,
  prefix           CHAR(12)     NOT NULL,
  key_hash         CHAR(64)     NOT NULL,
  aktif            TINYINT(1)   NOT NULL DEFAULT 1,
  dipakai_terakhir TIMESTAMP    NULL DEFAULT NULL,
  created_at       TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY api_keys_key_hash_unique (key_hash)
);

CREATE TABLE IF NOT EXISTS token_dicabut (
  jti              CHAR(36)     NOT NULL PRIMARY KEY,
  user_id          INT          NOT NULL,
  alasan           ENUM('rotasi', 'logout') NOT NULL,
  kedaluwarsa_pada DATETIME     NOT NULL,
  dicabut_pada     TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  KEY token_dicabut_kedaluwarsa (kedaluwarsa_pada)
);
