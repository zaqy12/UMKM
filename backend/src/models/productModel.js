const db = require('../config/database');

const SELECT_WITH_CATEGORY = `
  SELECT p.id, p.category_id, p.name, p.description, p.price, p.stock,
         p.image_url, p.created_at, p.updated_at,
         c.name AS category_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

/**
 * Daftar produk dengan pencarian, filter kategori, pengurutan, dan paginasi.
 * Seluruh nilai yang masuk ke SQL dikirim sebagai parameter (?).
 */
const findAll = async ({ search, categoryId, sortBy = 'created_at', order = 'desc', limit, offset }) => {
  const sortColumns = {
    name: 'p.name',
    price: 'p.price',
    stock: 'p.stock',
    created_at: 'p.created_at',
  };
  const sortColumn = sortColumns[sortBy] || sortColumns.created_at;
  const sortOrder = order === 'asc' ? 'ASC' : 'DESC';

  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('(p.name LIKE ? OR p.description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  if (categoryId) {
    conditions.push('p.category_id = ?');
    params.push(categoryId);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const queryParams = [...params];

  const [rows] = await db.query(
    `${SELECT_WITH_CATEGORY} ${where} ORDER BY ${sortColumn} ${sortOrder} LIMIT ? OFFSET ?`,
    [...queryParams, limit, offset],
  );

  const [countRows] = await db.query(
    `SELECT COUNT(*) AS total FROM products p ${where}`,
    queryParams,
  );

  return { rows, total: Number(countRows[0].total) };
};

const findById = async (id) => {
  const [rows] = await db.query(`${SELECT_WITH_CATEGORY} WHERE p.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

/** Mengunci baris produk di dalam transaksi untuk mencegah oversell. */
const findByIdForUpdate = async (connection, id) => {
  const [rows] = await connection.query(`${SELECT_WITH_CATEGORY} WHERE p.id = ? FOR UPDATE`, [id]);
  return rows[0] || null;
};

const create = async ({ categoryId, name, description, price, stock, imageUrl }) => {
  const [result] = await db.query(
    `INSERT INTO products (category_id, name, description, price, stock, image_url)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [categoryId, name, description ?? null, price, stock, imageUrl ?? null],
  );
  return findById(result.insertId);
};

const update = async (id, { categoryId, name, description, price, stock, imageUrl }) => {
  await db.query(
    `UPDATE products
        SET category_id = ?, name = ?, description = ?, price = ?, stock = ?, image_url = ?
      WHERE id = ?`,
    [categoryId, name, description ?? null, price, stock, imageUrl ?? null, id],
  );
  return findById(id);
};

const remove = async (id) => {
  const [result] = await db.query('DELETE FROM products WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const adjustStock = async (connection, id, delta) => {
  await connection.query('UPDATE products SET stock = stock + ? WHERE id = ?', [delta, id]);
};

const countAll = async () => {
  const [rows] = await db.query('SELECT COUNT(*) AS total FROM products');
  return Number(rows[0].total);
};

const countLowStock = async (threshold = 10) => {
  const [rows] = await db.query('SELECT COUNT(*) AS total FROM products WHERE stock <= ?', [threshold]);
  return Number(rows[0].total);
};

const lowStockList = async (threshold = 10, limit = 5) => {
  const [rows] = await db.query(
    `${SELECT_WITH_CATEGORY} WHERE p.stock <= ? ORDER BY p.stock ASC LIMIT ?`,
    [threshold, limit],
  );
  return rows;
};

const latest = async (limit = 5) => {
  const [rows] = await db.query(
    `${SELECT_WITH_CATEGORY} ORDER BY p.created_at DESC, p.id DESC LIMIT ?`,
    [limit],
  );
  return rows;
};

const bestSellers = async (limit = 5) => {
  const [rows] = await db.query(
    `SELECT p.id, p.name, p.price, p.image_url,
            SUM(od.quantity) AS sold
       FROM order_details od
       JOIN products p ON p.id = od.product_id
       JOIN orders o ON o.id = od.order_id
      WHERE o.status <> 'cancelled'
      GROUP BY p.id, p.name, p.price, p.image_url
      ORDER BY sold DESC
      LIMIT ?`,
    [limit],
  );
  return rows;
};

module.exports = {
  findAll,
  findById,
  findByIdForUpdate,
  create,
  update,
  remove,
  adjustStock,
  countAll,
  countLowStock,
  lowStockList,
  latest,
  bestSellers,
};
