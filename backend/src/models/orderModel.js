const db = require('../config/database');

const SELECT_ORDER = `
  SELECT o.id, o.user_id, o.total_price, o.status, o.notes, o.created_at,
         u.name AS customer_name, u.email AS customer_email,
         (SELECT COALESCE(SUM(od.quantity), 0) FROM order_details od WHERE od.order_id = o.id) AS item_count
  FROM orders o
  JOIN users u ON u.id = o.user_id
`;

/** Admin melihat semua pesanan, pelanggan hanya pesanannya sendiri. */
const findAll = async ({ userId = null, status = null, search = null, limit, offset }) => {
  const conditions = [];
  const params = [];

  if (userId) {
    conditions.push('o.user_id = ?');
    params.push(userId);
  }
  if (status) {
    conditions.push('o.status = ?');
    params.push(status);
  }
  if (search) {
    conditions.push('(u.name LIKE ? OR CAST(o.id AS CHAR) LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [rows] = await db.query(
    `${SELECT_ORDER} ${where} ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  const [countRows] = await db.query(
    `SELECT COUNT(*) AS total FROM orders o JOIN users u ON u.id = o.user_id ${where}`,
    params,
  );

  return { rows, total: Number(countRows[0].total) };
};

const findById = async (id) => {
  const [rows] = await db.query(`${SELECT_ORDER} WHERE o.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const findDetails = async (orderId) => {
  const [rows] = await db.query(
    `SELECT od.id, od.product_id, od.quantity, od.price, od.subtotal,
            p.name AS product_name, p.image_url
       FROM order_details od
       JOIN products p ON p.id = od.product_id
      WHERE od.order_id = ?
      ORDER BY od.id ASC`,
    [orderId],
  );
  return rows;
};

const createWithDetails = async (connection, { userId, notes, items, totalPrice }) => {
  const [orderResult] = await connection.query(
    'INSERT INTO orders (user_id, total_price, status, notes) VALUES (?, ?, ?, ?)',
    [userId, totalPrice, 'pending', notes ?? null],
  );
  const orderId = orderResult.insertId;

  for (const item of items) {
    await connection.query(
      `INSERT INTO order_details (order_id, product_id, quantity, price, subtotal)
       VALUES (?, ?, ?, ?, ?)`,
      [orderId, item.productId, item.quantity, item.price, item.subtotal],
    );
  }

  return orderId;
};

const updateStatus = async (id, status) => {
  await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  return findById(id);
};

const updateStatusWithConnection = async (connection, id, status) => {
  await connection.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
};

const remove = async (id) => {
  const [result] = await db.query('DELETE FROM orders WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const countAll = async () => {
  const [rows] = await db.query('SELECT COUNT(*) AS total FROM orders');
  return Number(rows[0].total);
};

const countByStatus = async () => {
  const [rows] = await db.query(
    'SELECT status, COUNT(*) AS total FROM orders GROUP BY status ORDER BY status ASC',
  );
  return rows.map((row) => ({ status: row.status, total: Number(row.total) }));
};

const countForUser = async (userId) => {
  const [rows] = await db.query('SELECT COUNT(*) AS total FROM orders WHERE user_id = ?', [userId]);
  return Number(rows[0].total);
};

const sumRevenue = async () => {
  const [rows] = await db.query(
    "SELECT COALESCE(SUM(total_price), 0) AS revenue FROM orders WHERE status <> 'cancelled'",
  );
  return Number(rows[0].revenue);
};

const sumRevenueForUser = async (userId) => {
  const [rows] = await db.query(
    "SELECT COALESCE(SUM(total_price), 0) AS revenue FROM orders WHERE user_id = ? AND status <> 'cancelled'",
    [userId],
  );
  return Number(rows[0].revenue);
};

const recent = async (limit = 5) => {
  const [rows] = await db.query(`${SELECT_ORDER} ORDER BY o.created_at DESC, o.id DESC LIMIT ?`, [
    limit,
  ]);
  return rows;
};

const recentForUser = async (userId, limit = 5) => {
  const [rows] = await db.query(
    `${SELECT_ORDER} WHERE o.user_id = ? ORDER BY o.created_at DESC, o.id DESC LIMIT ?`,
    [userId, limit],
  );
  return rows;
};

const salesLastDays = async (days = 7) => {
  const [rows] = await db.query(
    `SELECT DATE(created_at) AS date,
            COUNT(*) AS orders,
            COALESCE(SUM(total_price), 0) AS revenue
       FROM orders
      WHERE status <> 'cancelled'
        AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC`,
    [days],
  );
  return rows.map((row) => ({
    date: row.date,
    orders: Number(row.orders),
    revenue: Number(row.revenue),
  }));
};

module.exports = {
  findAll,
  findById,
  findDetails,
  createWithDetails,
  updateStatus,
  updateStatusWithConnection,
  remove,
  countAll,
  countByStatus,
  countForUser,
  sumRevenue,
  sumRevenueForUser,
  recent,
  recentForUser,
  salesLastDays,
};
