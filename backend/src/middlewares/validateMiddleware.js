const { ZodError } = require('zod');

/**
 * Validasi request terhadap skema Zod.
 * Bagian: 'body' | 'query' | 'params'.
 * Hasil parse ditulis kembali ke req[bagian] sehingga controller
 * menerima data yang sudah bersih dan bertipe benar.
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  try {
    req[source] = schema.parse(req[source] ?? {});
    return next();
  } catch (err) {
    if (err instanceof ZodError) return next(err);
    return next(err);
  }
};

module.exports = { validate };
