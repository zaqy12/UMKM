const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { validate } = require('../middlewares/validateMiddleware');
const { authenticate } = require('../middlewares/authMiddleware');
const { registerSchema, loginSchema } = require('../validators/authValidator');
const { asyncHandler } = require('../utils/response');

router.post('/register', validate(registerSchema), asyncHandler(authController.register));
router.post('/login', validate(loginSchema), asyncHandler(authController.login));
router.get('/profile', authenticate, asyncHandler(authController.profile));

module.exports = router;
