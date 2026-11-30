const { z } = require('zod');

/**
 * Body multipart/form-data selalu berupa string,
 * jadi angka di-coerce lalu divalidasi.
 */
const productSchema = z.object({
  category_id: z.coerce
    .number({ invalid_type_error: 'Kategori wajib dipilih' })
    .int('Kategori tidak valid')
    .positive('Kategori wajib dipilih'),
  name: z
    .string({ required_error: 'Nama produk wajib diisi' })
    .trim()
    .min(2, 'Nama produk minimal 2 karakter')
    .max(150, 'Nama produk maksimal 150 karakter'),
  description: z
    .string()
    .trim()
    .max(2000, 'Deskripsi maksimal 2000 karakter')
    .optional()
    .nullable()
    .transform((value) => (value === '' ? null : value)),
  price: z.coerce
    .number({ invalid_type_error: 'Harga wajib berupa angka' })
    .min(0, 'Harga tidak boleh negatif')
    .max(9999999999, 'Harga terlalu besar'),
  stock: z.coerce
    .number({ invalid_type_error: 'Stok wajib berupa angka' })
    .int('Stok harus bilangan bulat')
    .min(0, 'Stok tidak boleh negatif'),
});

const productQuerySchema = z.object({
  search: z.string().trim().max(150).optional(),
  category_id: z.coerce.number().int().positive().optional(),
  sort_by: z.enum(['name', 'price', 'stock', 'created_at']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

module.exports = { productSchema, productQuerySchema };
