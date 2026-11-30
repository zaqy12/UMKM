const categoryModel = require('../models/categoryModel');
const productModel = require('../models/productModel');
const ApiError = require('../utils/ApiError');
const { mapCategory } = require('../utils/helpers');

const listCategories = async () => {
  const rows = await categoryModel.findAll();
  return rows.map(mapCategory);
};

const getCategory = async (id) => {
  const row = await categoryModel.findById(id);
  if (!row) throw ApiError.notFound('Kategori tidak ditemukan');
  return mapCategory(row);
};

const createCategory = async (payload) => {
  const duplicate = await categoryModel.findByName(payload.name);
  if (duplicate) throw ApiError.conflict('Nama kategori sudah digunakan');

  const row = await categoryModel.create(payload);
  return mapCategory(row);
};

const updateCategory = async (id, payload) => {
  const existing = await categoryModel.findById(id);
  if (!existing) throw ApiError.notFound('Kategori tidak ditemukan');

  const duplicate = await categoryModel.findByName(payload.name);
  if (duplicate && Number(duplicate.id) !== Number(id)) {
    throw ApiError.conflict('Nama kategori sudah digunakan');
  }

  const row = await categoryModel.update(id, payload);
  return mapCategory(row);
};

const deleteCategory = async (id) => {
  const existing = await categoryModel.findById(id);
  if (!existing) throw ApiError.notFound('Kategori tidak ditemukan');

  const productCount = await categoryModel.countProducts(id);
  if (productCount > 0) {
    throw ApiError.conflict(
      `Kategori masih dipakai oleh ${productCount} produk. Pindahkan produk ke kategori lain terlebih dahulu.`,
    );
  }

  await categoryModel.remove(id);
};

module.exports = {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
