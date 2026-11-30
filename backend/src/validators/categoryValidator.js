const { z } = require('zod');

const categorySchema = z.object({
  name: z
    .string({ required_error: 'Nama kategori wajib diisi' })
    .trim()
    .min(2, 'Nama kategori minimal 2 karakter')
    .max(100, 'Nama kategori maksimal 100 karakter'),
  description: z
    .string()
    .trim()
    .max(1000, 'Deskripsi maksimal 1000 karakter')
    .optional()
    .nullable()
    .transform((value) => (value === '' ? null : value)),
});

const idParamSchema = z.object({
  id: z.coerce.number({ invalid_type_error: 'ID tidak valid' }).int().positive(),
});

module.exports = { categorySchema, idParamSchema };
