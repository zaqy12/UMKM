/**
 * Satu format response untuk seluruh API.
 *
 * Sukses : { success: true, message, data, meta? }
 * Gagal  : { success: false, message, errors? }
 */
const success = (res, { statusCode = 200, message = 'Berhasil', data = null, meta = null } = {}) => {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
};

const created = (res, { message = 'Data berhasil dibuat', data = null } = {}) =>
  success(res, { statusCode: 201, message, data });

const error = (res, { statusCode = 500, message = 'Terjadi kesalahan pada server', errors = null } = {}) => {
  const body = { success: false, message };
  if (errors && errors.length > 0) body.errors = errors;
  return res.status(statusCode).json(body);
};

/** Membungkus handler async agar error-nya sampai ke errorHandler Express. */
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

module.exports = { success, created, error, asyncHandler };
