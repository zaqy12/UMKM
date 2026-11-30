const userModel = require('../models/userModel');
const { verifyToken } = require('../utils/token');
const { asyncHandler } = require('../utils/response');
const ApiError = require('../utils/ApiError');

/**
 * Membaca header "Authorization: Bearer <token>", memverifikasi JWT,
 * lalu menempelkan data user terbaru ke req.user.
 * Data user diambil dari database supaya perubahan role langsung berlaku.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw ApiError.unauthorized('Token tidak ditemukan. Silakan login terlebih dahulu.');
  }

  const payload = verifyToken(token);
  const user = await userModel.findById(payload.id);
  if (!user) throw ApiError.unauthorized('Akun tidak ditemukan atau sudah dihapus');

  req.user = { id: Number(user.id), name: user.name, email: user.email, role: user.role };
  next();
});

module.exports = { authenticate };
