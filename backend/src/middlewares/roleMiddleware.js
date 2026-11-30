const ApiError = require('../utils/ApiError');

/**
 * Middleware otorisasi berbasis role.
 * Dipakai SETELAH authenticate: requireRole('admin').
 */
const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Anda belum terautentikasi'));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Akses ditolak. Endpoint ini hanya untuk role: ${roles.join(', ')}.`,
        ),
      );
    }
    return next();
  };

module.exports = { requireRole };
