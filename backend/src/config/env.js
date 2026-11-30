require('dotenv').config();

const fs = require('fs');
const path = require('path');

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toBool = (value, fallback = false) => {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).trim().toLowerCase());
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: toInt(process.env.PORT, 5000),

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: toInt(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sweet_cake',
    connectionLimit: toInt(process.env.DB_CONNECTION_LIMIT, 10),
    // TiDB Cloud hanya menerima koneksi TLS; MySQL lokal tetap memakai default false.
    ssl: toBool(process.env.DB_SSL),
    sslCaPath: process.env.DB_SSL_CA || '',
  },

  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  upload: {
    dir: path.join(__dirname, '..', '..', 'uploads'),
    maxSizeMb: toInt(process.env.UPLOAD_MAX_SIZE_MB, 2),
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
  },
};

// TiDB Cloud hanya menerima TLS. Tanpa DB_SSL_CA, mysql2 memakai root CA sistem;
// di Windows root CA tidak punya path tetap, jadi sertifikat ISRG Root X1 bisa
// ditaruh di file lalu path-nya diisi lewat DB_SSL_CA.
if (env.db.ssl) {
  env.db.sslOptions = { rejectUnauthorized: true };
  if (env.db.sslCaPath) {
    try {
      env.db.sslOptions.ca = fs.readFileSync(path.resolve(env.db.sslCaPath));
    } catch (err) {
      throw new Error(`DB_SSL_CA tidak bisa dibaca (${env.db.sslCaPath}): ${err.message}`);
    }
  }
}

// Gagal cepat saat boot: konfigurasi salah tidak boleh baru ketahuan di request pertama.
const missing = [];
if (!env.jwt.secret) missing.push('JWT_SECRET');
if (!env.db.host) missing.push('DB_HOST');
if (!env.db.database) missing.push('DB_NAME');
if (missing.length > 0) {
  throw new Error(
    `Konfigurasi environment belum lengkap: ${missing.join(', ')}. ` +
      'Salin backend/.env.example menjadi backend/.env lalu isi nilainya.',
  );
}

if (env.jwt.secret.length < 16) {
  console.warn('[config] Peringatan: JWT_SECRET terlalu pendek, gunakan minimal 16 karakter.');
}

module.exports = env;
