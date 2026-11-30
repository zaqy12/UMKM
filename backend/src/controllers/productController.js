const productService = require('../services/productService');
const { success, created } = require('../utils/response');

const index = async (req, res) => {
  const { items, meta } = await productService.listProducts(req.query);
  return success(res, { message: 'Daftar produk berhasil diambil', data: items, meta });
};

const show = async (req, res) => {
  const data = await productService.getProduct(req.params.id);
  return success(res, { message: 'Detail produk berhasil diambil', data });
};

const store = async (req, res) => {
  const data = await productService.createProduct(req.body, req.file);
  return created(res, { message: 'Produk berhasil ditambahkan', data });
};

const update = async (req, res) => {
  const data = await productService.updateProduct(req.params.id, req.body, req.file);
  return success(res, { message: 'Produk berhasil diperbarui', data });
};

const destroy = async (req, res) => {
  await productService.deleteProduct(req.params.id);
  return success(res, { message: 'Produk berhasil dihapus', data: null });
};

const destroyImage = async (req, res) => {
  const data = await productService.deleteProductImage(req.params.id);
  return success(res, { message: 'Gambar produk berhasil dihapus', data });
};

module.exports = { index, show, store, update, destroy, destroyImage };
