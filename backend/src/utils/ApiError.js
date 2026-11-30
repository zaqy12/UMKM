/**
 * Error yang membawa status HTTP. Dilempar dari service/controller
 * dan diterjemahkan oleh errorHandler menjadi response JSON.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'Data yang dikirim tidak valid', errors = null) {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = 'Anda belum terautentikasi') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Anda tidak memiliki akses untuk aksi ini') {
    return new ApiError(403, message);
  }

  static notFound(message = 'Data tidak ditemukan') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Data bertentangan dengan data lain') {
    return new ApiError(409, message);
  }

  static internal(message = 'Terjadi kesalahan pada server') {
    return new ApiError(500, message);
  }
}

module.exports = ApiError;
