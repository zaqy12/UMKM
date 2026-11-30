const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');
const { validate } = require('../middlewares/validateMiddleware');
const { authenticate } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { uploadProductImage } = require('../middlewares/uploadMiddleware');
const { productSchema, productQuerySchema } = require('../validators/productValidator');
const { idParamSchema } = require('../validators/categoryValidator');
const { asyncHandler } = require('../utils/response');

// Publik: katalog produk.
router.get('/', validate(productQuerySchema, 'query'), asyncHandler(productController.index));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(productController.show));

// Admin: CRUD produk + upload gambar (field "image").
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  uploadProductImage,
  validate(productSchema),
  asyncHandler(productController.store),
);
router.put(
  '/:id',
  authenticate,
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  uploadProductImage,
  validate(productSchema),
  asyncHandler(productController.update),
);
router.delete(
  '/:id/image',
  authenticate,
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  asyncHandler(productController.destroyImage),
);
router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  asyncHandler(productController.destroy),
);

module.exports = router;
