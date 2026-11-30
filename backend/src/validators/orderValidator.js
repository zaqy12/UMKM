const { z } = require('zod');

const ORDER_STATUSES = ['pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled'];

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        product_id: z.coerce
          .number({ invalid_type_error: 'ID produk tidak valid' })
          .int()
          .positive('ID produk tidak valid'),
        quantity: z.coerce
          .number({ invalid_type_error: 'Jumlah wajib berupa angka' })
          .int('Jumlah harus bilangan bulat')
          .min(1, 'Jumlah minimal 1')
          .max(99, 'Jumlah maksimal 99 per produk'),
      }),
    )
    .min(1, 'Pesanan harus berisi minimal satu produk'),
  notes: z
    .string()
    .trim()
    .max(255, 'Catatan maksimal 255 karakter')
    .optional()
    .nullable()
    .transform((value) => (value === '' ? null : value)),
});

const updateStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, {
    errorMap: () => ({ message: `Status harus salah satu dari: ${ORDER_STATUSES.join(', ')}` }),
  }),
});

const orderQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  search: z.string().trim().max(150).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

/** Item duplikat digabung supaya stok tidak divalidasi dua kali secara terpisah. */
const mergeDuplicateItems = (items) => {
  const map = new Map();
  for (const item of items) {
    const key = item.product_id;
    const existing = map.get(key);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      map.set(key, { ...item });
    }
  }
  return [...map.values()];
};

module.exports = { createOrderSchema, updateStatusSchema, orderQuerySchema, mergeDuplicateItems, ORDER_STATUSES };
