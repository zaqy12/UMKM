const express = require('express');
const router = express.Router();

const orderController = require('../controllers/orderController');
const { validate } = require('../middlewares/validateMiddleware');
const { authenticate } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { idParamSchema } = require('../validators/categoryValidator');
const {
  createOrderSchema,
  updateStatusSchema,
  orderQuerySchema,
} = require('../validators/orderValidator');
const { asyncHandler } = require('../utils/response');

// Semua endpoint pesanan wajib login.
router.use(authenticate);

router.get('/', validate(orderQuerySchema, 'query'), asyncHandler(orderController.index));
router.get('/:id', validate(idParamSchema, 'params'), asyncHandler(orderController.show));
router.post('/', validate(createOrderSchema), asyncHandler(orderController.store));
router.put(
  '/:id/status',
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  validate(updateStatusSchema),
  asyncHandler(orderController.updateStatus),
);
router.delete('/:id', validate(idParamSchema, 'params'), asyncHandler(orderController.destroy));

module.exports = router;
