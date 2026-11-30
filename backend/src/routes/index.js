const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const categoryRoutes = require('./categoryRoutes');
const productRoutes = require('./productRoutes');
const orderRoutes = require('./orderRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const db = require('../config/database');
const { success, asyncHandler } = require('../utils/response');

// Pemeriksaan kesehatan API (dipakai untuk memastikan backend hidup).
router.get(
  '/health',
  asyncHandler(async (req, res) =>
    success(res, {
      message: 'SweetCake API berjalan',
      data: { status: 'ok', time: new Date().toISOString() },
    }),
  ),
);

// Pemeriksaan koneksi database — memudahkan presentasi ke penguji.
router.get(
  '/health/db',
  asyncHandler(async (req, res) => {
    const info = await db.testConnection();
    return success(res, {
      message: 'Koneksi database berhasil',
      data: { database: info.db_name, version: info.version },
    });
  }),
);

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
