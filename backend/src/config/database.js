const mysql = require('mysql2/promise');
const env = require('./env');

const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: env.db.connectionLimit,
  queueLimit: 0,
  charset: 'utf8mb4_unicode_ci',
  timezone: 'Z',
  decimalNumbers: true,
  ...(env.db.ssl ? { ssl: env.db.sslOptions } : {}),
});

/** Menjalankan query biasa memakai pool. */
const query = (sql, params = []) => pool.query(sql, params);

/** Mengambil satu koneksi untuk transaksi. Pemanggil wajib melepasnya. */
const getConnection = () => pool.getConnection();

/** Dipakai saat boot dan oleh endpoint /api/health/db. */
const testConnection = async () => {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    const [rows] = await connection.query('SELECT DATABASE() AS db_name, VERSION() AS version');
    return rows[0];
  } finally {
    connection.release();
  }
};

const closePool = () => pool.end();

module.exports = { pool, query, getConnection, testConnection, closePool };
