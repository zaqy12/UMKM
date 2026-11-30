const orderService = require('../services/orderService');
const { mergeDuplicateItems } = require('../validators/orderValidator');
const { success, created } = require('../utils/response');

const index = async (req, res) => {
  const { items, meta } = await orderService.listOrders(req.query, req.user);
  return success(res, { message: 'Daftar pesanan berhasil diambil', data: items, meta });
};

const show = async (req, res) => {
  const data = await orderService.getOrderDetail(req.params.id, req.user);
  return success(res, { message: 'Detail pesanan berhasil diambil', data });
};

const store = async (req, res) => {
  const items = mergeDuplicateItems(req.body.items);
  const data = await orderService.createOrder({ items, notes: req.body.notes }, req.user);
  return created(res, { message: 'Pesanan berhasil dibuat', data });
};

const updateStatus = async (req, res) => {
  const data = await orderService.updateOrderStatus(req.params.id, req.body.status);
  return success(res, { message: 'Status pesanan berhasil diperbarui', data });
};

const destroy = async (req, res) => {
  await orderService.deleteOrder(req.params.id, req.user);
  return success(res, { message: 'Pesanan berhasil dihapus', data: null });
};

module.exports = { index, show, store, updateStatus, destroy };
