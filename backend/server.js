const app = require('./src/app');
const env = require('./src/config/env');
const db = require('./src/config/database');

const server = app.listen(env.port, () => {
  console.log(`[server] SweetCake API berjalan di http://localhost:${env.port}`);
  console.log(`[server] Environment: ${env.nodeEnv}`);
});

// Cek database setelah server hidup: API tetap menyala agar /api/health
// bisa dipakai memastikan backend hidup, sementara error database terlihat di log.
db.testConnection()
  .then((info) => {
    console.log(`[database] Terhubung ke "${info.db_name}" (MySQL ${info.version})`);
  })
  .catch((err) => {
    console.error('[database] GAGAL terhubung ke MySQL:', err.message);
    console.error('[database] Pastikan MySQL berjalan dan nilai .env sudah benar.');
  });

const shutdown = (signal) => {
  console.log(`\n[server] Menerima ${signal}, menutup server...`);
  server.close(async () => {
    await db.closePool().catch(() => {});
    console.log('[server] Server ditutup dengan rapi.');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

module.exports = server;
