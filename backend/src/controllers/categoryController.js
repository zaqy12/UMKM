const categoryService = require('../services/categoryService');
const { success, created } = require('../utils/response');

const index = async (req, res) => {
  const data = await categoryService.listCategories();
  return success(res, { message: 'Daftar kategori berhasil diambil', data });
};

const show = async (req, res) => {
  const data = await categoryService.getCategory(req.params.id);
  return success(res, { message: 'Detail kategori berhasil diambil', data });
};

const store = async (req, res) => {
  const data = await categoryService.createCategory(req.body);
  return created(res, { message: 'Kategori berhasil ditambahkan', data });
};

const update = async (req, res) => {
  const data = await categoryService.updateCategory(req.params.id, req.body);
  return success(res, { message: 'Kategori berhasil diperbarui', data });
};

const destroy = async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  return success(res, { message: 'Kategori berhasil dihapus', data: null });
};

module.exports = { index, show, store, update, destroy };
