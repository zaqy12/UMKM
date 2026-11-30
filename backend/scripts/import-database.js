/**
 * Import database/sweet_cake.sql ke MySQL memakai konfigurasi .env.
 * Jalankan dari folder backend:  npm run db:import
 *
 * PERINGATAN: skrip ini menjalankan DROP DATABASE sweet_cake terlebih dahulu
 * (lihat isi file SQL), jadi seluruh data lama akan diganti data awal.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('../src/config/env');

const run = async () => {
  const sqlPath = path.join(__dirname, '..', '..', 'database', 'sweet_cake.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
    ...(env.db.ssl ? { ssl: env.db.sslOptions } : {}),
  });

  console.log(`[db:import] Menjalankan ${sqlPath} ...`);
  await connection.query(sql);
  await connection.end();
  console.log('[db:import] Selesai. Database sweet_cake siap dipakai.');
};

run().catch((err) => {
  console.error('[db:import] Gagal:', err.message);
  process.exit(1);
});
