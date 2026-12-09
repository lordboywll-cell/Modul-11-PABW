// docs/openapi.js
// Spesifikasi OpenAPI 3.0 untuk Secure Inventaris API. Halaman /api-docs
// dibangkitkan dari objek ini, sehingga dokumentasi tidak tertinggal dari kode.

const skemaBarang = {
  type: 'object',
  properties: {
    id: { type: 'integer', example: 1 },
    kode_barang: { type: 'string', example: 'BRG-001' },
    nama_barang: { type: 'string', example: 'Laptop Lenovo ThinkPad E14' },
    kategori_id: { type: 'integer', example: 1 },
    kategori: { type: 'string', example: 'Elektronik' },
    satuan: { type: 'string', example: 'unit' },
    harga: { type: 'integer', example: 12500000 },
    stok: { type: 'integer', example: 12 }
  }
};

const badanBarang = {
  type: 'object',
  required: ['kode_barang', 'nama_barang', 'kategori_id', 'harga', 'stok'],
  properties: {
    kode_barang: { type: 'string', minLength: 3, maxLength: 30, pattern: '^[A-Z0-9-]+$', example: 'BRG-020' },
    nama_barang: { type: 'string', minLength: 3, maxLength: 150, example: 'Webcam Logitech C270' },
    kategori_id: { type: 'integer', minimum: 1, example: 1 },
    satuan: { type: 'string', maxLength: 30, example: 'unit' },
    harga: { type: 'integer', minimum: 0, example: 350000 },
    stok: { type: 'integer', minimum: 0, example: 5 }
  }
};

const responsGalat = {
  type: 'object',
  properties: {
    success: { type: 'boolean', example: false },
    message: { type: 'string', example: 'Token tidak disediakan' },
    code: { type: 'string', example: 'TOKEN_MISSING' }
  }
};

const galat = (description) => ({
  description,
  content: { 'application/json': { schema: responsGalat } }
});

const parameterId = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer', minimum: 1 },
  example: 1
};

const spesifikasi = {
  openapi: '3.0.3',
  info: {
    title: 'Secure Inventaris API',
    version: '1.1.0',
    description:
      'API inventaris barang Modul 10-11. Rute /api/barang memakai JWT (Bearer), ' +
      'rute /api/publik memakai API Key pada header x-api-key.'
  },
  servers: [
    // PUBLIC_URL diisi alamat situs di hosting, sehingga tombol Try it out
    // pada /api-docs memanggil server yang benar.
    {
      url: process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 3000}`,
      description: process.env.NODE_ENV === 'production' ? 'Server produksi' : 'Server pengembangan'
    }
  ],
  tags: [
    { name: 'Autentikasi', description: 'Login, refresh token, logout, dan profil' },
    { name: 'Sistem', description: 'Info API dan health check' },
    { name: 'Barang', description: 'CRUD barang, butuh JWT' },
    { name: 'Publik', description: 'Integrasi antar server, butuh API Key' }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Access token dari POST /api/auth/login'
      },
      ApiKeyAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'x-api-key',
        description: 'API Key untuk rute /api/publik'
      }
    },
    schemas: {
      Barang: skemaBarang,
      BadanBarang: badanBarang,
      Galat: responsGalat
    }
  },
  paths: {
    '/api/auth/login': {
      post: {
        tags: ['Autentikasi'],
        summary: 'Masuk dan memperoleh access token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'admin@inventaris.test' },
                  password: { type: 'string', example: 'password123' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Login berhasil, access dan refresh token diterbitkan' },
          401: { description: 'Kredensial salah', content: { 'application/json': { schema: responsGalat } } },
          429: { description: 'Terlalu banyak percobaan masuk' }
        }
      }
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Autentikasi'],
        summary: 'Menerbitkan access token baru dari refresh token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refresh_token'],
                properties: { refresh_token: { type: 'string' } }
              }
            }
          }
        },
        responses: {
          200: { description: 'Token baru diterbitkan, refresh token lama dicabut' },
          401: galat('Refresh token tidak valid, kedaluwarsa, atau sudah pernah dipakai')
        }
      }
    },
    '/api/auth/logout': {
      post: {
        tags: ['Autentikasi'],
        summary: 'Mencabut refresh token (logout)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refresh_token'],
                properties: { refresh_token: { type: 'string' } }
              }
            }
          }
        },
        responses: {
          200: { description: 'Refresh token dicatat di tabel token_dicabut dengan alasan logout' },
          400: galat('refresh_token tidak dikirim'),
          401: galat('Refresh token tidak valid atau kedaluwarsa')
        }
      }
    },
    '/api/products': {
      get: {
        tags: ['Publik'],
        summary: 'Katalog produk (publik, hanya baca)',
        responses: {
          200: { description: 'Daftar produk: id, kode, nama, kategori, harga, stok, satuan' }
        }
      }
    },
    '/api': {
      get: {
        tags: ['Sistem'],
        summary: 'Informasi API',
        responses: { 200: { description: 'Nama dan versi API' } }
      }
    },
    '/health': {
      get: {
        tags: ['Sistem'],
        summary: 'Health check untuk panel hosting (juga tersedia di /api/health)',
        responses: {
          200: { description: 'Server dan basis data berjalan' },
          503: { description: 'Basis data tidak dapat dihubungi' }
        }
      }
    },
    '/api/auth/profil': {
      get: {
        tags: ['Autentikasi'],
        summary: 'Profil pengguna yang sedang masuk',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Profil berhasil diambil' },
          401: galat('Token tidak ada atau tidak valid')
        }
      }
    },
    '/api/barang': {
      get: {
        tags: ['Barang'],
        summary: 'Daftar barang dengan penyaring dan pagination',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'cari', in: 'query', schema: { type: 'string' }, description: 'Pencarian nama barang' },
          { name: 'kategori_id', in: 'query', schema: { type: 'integer' } },
          { name: 'stok_min', in: 'query', schema: { type: 'integer' } },
          { name: 'halaman', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'batas', in: 'query', schema: { type: 'integer', default: 10, maximum: 50 } }
        ],
        responses: {
          200: {
            description: 'Daftar barang beserta objek meta',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    message: { type: 'string' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Barang' } },
                    meta: {
                      type: 'object',
                      properties: {
                        halaman: { type: 'integer' },
                        batas: { type: 'integer' },
                        total: { type: 'integer' },
                        total_halaman: { type: 'integer' }
                      }
                    }
                  }
                }
              }
            }
          },
          401: galat('Token tidak ada atau tidak valid')
        }
      },
      post: {
        tags: ['Barang'],
        summary: 'Menambah barang (khusus admin)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/BadanBarang' } } }
        },
        responses: {
          201: { description: 'Barang berhasil ditambahkan' },
          400: galat('Validasi input gagal'),
          401: galat('Token tidak ada atau tidak valid'),
          403: galat('Peran tidak berhak'),
          409: galat('Kode barang sudah dipakai'),
          413: galat('Ukuran body melebihi 10 KB')
        }
      }
    },
    '/api/barang/{id}': {
      get: {
        tags: ['Barang'],
        summary: 'Detail satu barang',
        security: [{ BearerAuth: [] }],
        parameters: [parameterId],
        responses: {
          200: { description: 'Detail barang' },
          404: galat('Barang tidak ditemukan')
        }
      },
      patch: {
        tags: ['Barang'],
        summary: 'Mengubah sebagian kolom barang (khusus admin)',
        security: [{ BearerAuth: [] }],
        parameters: [parameterId],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', properties: badanBarang.properties },
              example: { stok: 42 }
            }
          }
        },
        responses: {
          200: { description: 'Barang berhasil diubah' },
          400: galat('Validasi input gagal'),
          403: galat('Peran tidak berhak'),
          404: galat('Barang tidak ditemukan')
        }
      },
      delete: {
        tags: ['Barang'],
        summary: 'Menghapus barang (khusus admin)',
        security: [{ BearerAuth: [] }],
        parameters: [parameterId],
        responses: {
          200: { description: 'Barang berhasil dihapus' },
          403: galat('Peran tidak berhak'),
          404: galat('Barang tidak ditemukan')
        }
      }
    },
    '/api/publik/ringkasan': {
      get: {
        tags: ['Publik'],
        summary: 'Ringkasan jumlah barang, total stok, dan jumlah kategori',
        security: [{ ApiKeyAuth: [] }],
        responses: {
          200: { description: 'Ringkasan inventaris' },
          401: galat('API Key tidak ada atau salah')
        }
      }
    }
  }
};

module.exports = spesifikasi;
