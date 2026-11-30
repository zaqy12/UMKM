const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { asyncHandler } = require('../utils/response');

router.get('/admin', authenticate, requireRole('admin'), asyncHandler(dashboardController.admin));
router.get('/user', authenticate, asyncHandler(dashboardController.user));

module.exports = router;
