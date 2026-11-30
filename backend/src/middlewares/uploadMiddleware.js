const fs = require('fs');
const path = require('path');
const multer = require('multer');
const env = require('../config/env');
const { buildFileName } = require('../utils/helpers');
const ApiError = require('../utils/ApiError');

// Folder uploads dibuat saat boot agar Multer tidak gagal menulis.
fs.mkdirSync(env.upload.dir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, env.upload.dir),
  filename: (req, file, cb) => cb(null, buildFileName(file.originalname)),
});

/**
 * Validasi tipe file dilakukan di dua lapis:
 *   - MIME type dari header (cepat, bisa dipalsukan),
 *   - ekstensi nama file (menentukan nama simpan).
 */
const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname || '').toLowerCase();
  const mimeAllowed = env.upload.allowedMimeTypes.includes(file.mimetype);
  const extensionAllowed = env.upload.allowedExtensions.includes(extension);

  if (!mimeAllowed || !extensionAllowed) {
    return cb(
      ApiError.badRequest(
        'Format gambar harus JPG, JPEG, PNG, atau WEBP',
      ),
    );
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.upload.maxSizeMb * 1024 * 1024,
    files: 1,
  },
});

/** Field gambar produk bernama "image" (multipart/form-data). */
const uploadProductImage = upload.single('image');

module.exports = { uploadProductImage };
