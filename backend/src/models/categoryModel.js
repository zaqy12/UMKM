const db = require('../config/database');

const SELECT_WITH_COUNT = `
  SELECT c.id, c.name, c.description, c.created_at,
         COUNT(p.id) AS product_count
  FROM categories c
  LEFT JOIN products p ON p.category_id = c.id
`;

const findAll = async () => {
  const [rows] = await db.query(`${SELECT_WITH_COUNT} GROUP BY c.id ORDER BY c.name ASC`);
  return rows;
};

const findById = async (id) => {
  const [rows] = await db.query(`${SELECT_WITH_COUNT} WHERE c.id = ? GROUP BY c.id LIMIT 1`, [id]);
  return rows[0] || null;
};

const findByName = async (name) => {
  const [rows] = await db.query('SELECT id, name FROM categories WHERE name = ? LIMIT 1', [name]);
  return rows[0] || null;
};

const create = async ({ name, description }) => {
  const [result] = await db.query('INSERT INTO categories (name, description) VALUES (?, ?)', [
    name,
    description ?? null,
  ]);
  return findById(result.insertId);
};

const update = async (id, { name, description }) => {
  await db.query('UPDATE categories SET name = ?, description = ? WHERE id = ?', [
    name,
    description ?? null,
    id,
  ]);
  return findById(id);
};

const remove = async (id) => {
  const [result] = await db.query('DELETE FROM categories WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const countProducts = async (id) => {
  const [rows] = await db.query('SELECT COUNT(*) AS total FROM products WHERE category_id = ?', [id]);
  return Number(rows[0].total);
};

module.exports = { findAll, findById, findByName, create, update, remove, countProducts };
