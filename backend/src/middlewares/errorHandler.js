const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');
const { error } = require('../utils/response');
const env = require('../config/env');

/** Mengubah ZodError menjadi daftar { field, message } yang ramah untuk Flutter. */
const formatZodError = (zodError) =>
  zodError.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));

const notFoundHandler = (req, res) => {
  error(res, {
    statusCode: 404,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return error(res, {
      statusCode: 400,
      message: 'Validasi input gagal',
      errors: formatZodError(err),
    });
  }

  if (err instanceof ApiError) {
    return error(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  // Error dari Multer (ukuran file / tipe file)
  if (err.name === 'MulterError') {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Ukuran gambar maksimal ${env.upload.maxSizeMb} MB`
        : `Upload gagal: ${err.message}`;
    return error(res, { statusCode: 400, message });
  }

  // Error MySQL yang bisa dijelaskan ke pengguna
  if (err.code === 'ER_DUP_ENTRY') {
    return error(res, { statusCode: 409, message: 'Data sudah ada, gunakan nilai lain' });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return error(res, {
      statusCode: 409,
      message: 'Data masih dipakai oleh data lain sehingga tidak bisa dihapus',
    });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return error(res, { statusCode: 400, message: 'Data relasi yang dirujuk tidak ditemukan' });
  }
  if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('[database] Gagal terhubung ke MySQL:', err.message);
    return error(res, {
      statusCode: 500,
      message: 'Server tidak dapat terhubung ke database',
    });
  }

  // Error tak terduga: detailnya masuk log, bukan ke response.
  console.error('[error]', err);
  return error(res, {
    statusCode: 500,
    message: 'Terjadi kesalahan pada server',
  });
};

module.exports = { notFoundHandler, errorHandler };
