const express = require('express');
const router = express.Router();

const categoryController = require('../controllers/categoryController');
const { validate } = require('../middlewares/validateMiddleware');
const { authenticate } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { categorySchema, idParamSchema } = require('../validators/categoryValidator');
const { asyncHandler } = require('../utils/response');

// Publik: melihat kategori (dipakai halaman kategori di Flutter).
router.get('/', asyncHandler(categoryController.index));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(categoryController.show));

// Admin: kelola kategori.
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  validate(categorySchema),
  asyncHandler(categoryController.store),
);
router.put(
  '/:id',
  authenticate,
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  validate(categorySchema),
  asyncHandler(categoryController.update),
);
router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  asyncHandler(categoryController.destroy),
);

module.exports = router;
