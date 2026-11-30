const db = require('../config/database');
const orderModel = require('../models/orderModel');
const productModel = require('../models/productModel');
const ApiError = require('../utils/ApiError');
const { mapOrder, mapOrderDetail } = require('../utils/helpers');

const ALLOWED_STATUS = ['pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled'];

const listOrders = async (query, currentUser) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const offset = (page - 1) * limit;

  const { rows, total } = await orderModel.findAll({
    // Pelanggan tidak boleh melihat pesanan orang lain — batasannya di query, bukan di route.
    userId: currentUser.role === 'admin' ? null : currentUser.id,
    status: query.status || null,
    search: currentUser.role === 'admin' ? query.search || null : null,
    limit,
    offset,
  });

  return {
    items: rows.map(mapOrder),
    meta: { page, limit, total, total_pages: Math.max(1, Math.ceil(total / limit)) },
  };
};

const getOrderDetail = async (id, currentUser) => {
  const order = await orderModel.findById(id);
  if (!order) throw ApiError.notFound('Pesanan tidak ditemukan');

  if (currentUser.role !== 'admin' && Number(order.user_id) !== Number(currentUser.id)) {
    // 403: pesanan ada, tetapi bukan milik pengguna ini.
    throw ApiError.forbidden('Anda tidak berhak melihat pesanan ini');
  }

  const details = await orderModel.findDetails(id);

  return { ...mapOrder(order), items: details.map(mapOrderDetail) };
};

/**
 * Membuat pesanan dalam satu transaksi:
 *   1) kunci baris produk (SELECT ... FOR UPDATE) agar stok tidak terjual ganda,
 *   2) validasi stok,
 *   3) simpan order + order_details,
 *   4) kurangi stok.
 * Harga diambil dari database, bukan dari klien.
 */
const createOrder = async ({ items, notes }, currentUser) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const prepared = [];
    let totalPrice = 0;

    for (const item of items) {
      const product = await productModel.findByIdForUpdate(connection, item.product_id);
      if (!product) {
        throw ApiError.badRequest(`Produk dengan id ${item.product_id} tidak ditemukan`);
      }
      if (product.stock < item.quantity) {
        throw ApiError.badRequest(
          `Stok "${product.name}" tidak mencukupi (tersedia ${product.stock}, diminta ${item.quantity})`,
        );
      }

      const price = Number(product.price);
      const subtotal = price * item.quantity;
      totalPrice += subtotal;
      prepared.push({ productId: Number(product.id), quantity: item.quantity, price, subtotal });
    }

    const orderId = await orderModel.createWithDetails(connection, {
      userId: currentUser.id,
      notes,
      items: prepared,
      totalPrice,
    });

    for (const item of prepared) {
      await productModel.adjustStock(connection, item.productId, -item.quantity);
    }

    await connection.commit();
    return getOrderDetail(orderId, currentUser);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

/**
 * Admin mengubah status. Pembatalan mengembalikan stok sekali saja:
 * perpindahan dari status selain 'cancelled' ke 'cancelled'.
 */
const updateOrderStatus = async (id, status) => {
  if (!ALLOWED_STATUS.includes(status)) {
    throw ApiError.badRequest(`Status tidak valid. Pilihan: ${ALLOWED_STATUS.join(', ')}`);
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [id]);
    const order = rows[0];
    if (!order) throw ApiError.notFound('Pesanan tidak ditemukan');

    if (order.status === status) {
      await connection.commit();
      return orderModel.findById(id).then(mapOrder);
    }

    if (status === 'cancelled' && order.status !== 'cancelled') {
      const [details] = await connection.query(
        'SELECT product_id, quantity FROM order_details WHERE order_id = ?',
        [id],
      );
      for (const detail of details) {
        await productModel.adjustStock(connection, detail.product_id, Number(detail.quantity));
      }
    }

    await orderModel.updateStatusWithConnection(connection, id, status);
    await connection.commit();

    return mapOrder(await orderModel.findById(id));
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

const deleteOrder = async (id, currentUser) => {
  const order = await orderModel.findById(id);
  if (!order) throw ApiError.notFound('Pesanan tidak ditemukan');

  const isOwner = Number(order.user_id) === Number(currentUser.id);
  if (currentUser.role !== 'admin') {
    if (!isOwner) throw ApiError.forbidden('Anda tidak berhak menghapus pesanan ini');
    if (order.status !== 'pending') {
      throw ApiError.badRequest('Hanya pesanan berstatus "pending" yang dapat dibatalkan sendiri');
    }
  }

  // Pembatalan mengembalikan stok agar tidak hilang.
  if (order.status !== 'cancelled') {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [details] = await connection.query(
        'SELECT product_id, quantity FROM order_details WHERE order_id = ?',
        [id],
      );
      for (const detail of details) {
        await productModel.adjustStock(connection, detail.product_id, Number(detail.quantity));
      }
      await orderModel.remove(id); // order_details ikut terhapus lewat ON DELETE CASCADE
      await connection.commit();
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
    return;
  }

  await orderModel.remove(id);
};

module.exports = { listOrders, getOrderDetail, createOrder, updateOrderStatus, deleteOrder, ALLOWED_STATUS };
