const crypto = require('crypto');
const path = require('path');

/** Nama file acak agar tidak bertabrakan dan tidak bisa ditebak. */
const buildFileName = (originalName) => {
  const extension = path.extname(originalName || '').toLowerCase();
  const unique = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
  return `${unique}${extension}`;
};

/** Mengubah nilai DECIMAL/BIGINT dari driver MySQL menjadi Number. */
const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/** Mengubah baris produk dari database menjadi objek JSON yang konsisten. */
const mapProduct = (row) => ({
  id: toNumber(row.id),
  name: row.name,
  description: row.description,
  price: toNumber(row.price),
  stock: toNumber(row.stock),
  image_url: row.image_url,
  category_id: toNumber(row.category_id),
  category: row.category_name
    ? { id: toNumber(row.category_id), name: row.category_name }
    : undefined,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

const mapCategory = (row) => ({
  id: toNumber(row.id),
  name: row.name,
  description: row.description,
  product_count: row.product_count === undefined ? undefined : toNumber(row.product_count),
  created_at: row.created_at,
});

const mapOrder = (row) => ({
  id: toNumber(row.id),
  user_id: toNumber(row.user_id),
  customer_name: row.customer_name,
  customer_email: row.customer_email,
  total_price: toNumber(row.total_price),
  status: row.status,
  notes: row.notes,
  created_at: row.created_at,
  item_count: row.item_count === undefined ? undefined : toNumber(row.item_count),
});

const mapOrderDetail = (row) => ({
  id: toNumber(row.id),
  product_id: toNumber(row.product_id),
  product_name: row.product_name,
  image_url: row.image_url,
  quantity: toNumber(row.quantity),
  price: toNumber(row.price),
  subtotal: toNumber(row.subtotal),
});

/** Nama file dari sebuah image_url (/uploads/xxx.jpg -> xxx.jpg). */
const fileNameFromUrl = (imageUrl) => {
  if (!imageUrl) return null;
  return path.basename(imageUrl);
};

module.exports = {
  buildFileName,
  toNumber,
  mapProduct,
  mapCategory,
  mapOrder,
  mapOrderDetail,
  fileNameFromUrl,
};
