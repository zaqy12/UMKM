const fs = require('fs/promises');
const path = require('path');
const productModel = require('../models/productModel');
const categoryModel = require('../models/categoryModel');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { mapProduct, fileNameFromUrl } = require('../utils/helpers');

const ensureCategoryExists = async (categoryId) => {
  const category = await categoryModel.findById(categoryId);
  if (!category) throw ApiError.badRequest('Kategori yang dipilih tidak ditemukan');
};

const buildImageUrl = (file) => (file ? `/uploads/${file.filename}` : null);

/** Menghapus file gambar lama tanpa menggagalkan request bila file sudah tidak ada. */
const removeImageFile = async (imageUrl) => {
  const fileName = fileNameFromUrl(imageUrl);
  if (!fileName) return;
  const fullPath = path.join(env.upload.dir, fileName);
  try {
    await fs.unlink(fullPath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn(`[products] Gagal menghapus file gambar ${fileName}: ${err.message}`);
    }
  }
};

const listProducts = async (query) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 12));
  const offset = (page - 1) * limit;

  const { rows, total } = await productModel.findAll({
    search: query.search || null,
    categoryId: query.category_id ? Number(query.category_id) : null,
    sortBy: query.sort_by || 'created_at',
    order: query.order === 'asc' ? 'asc' : 'desc',
    limit,
    offset,
  });

  return {
    items: rows.map(mapProduct),
    meta: {
      page,
      limit,
      total,
      total_pages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

const getProduct = async (id) => {
  const row = await productModel.findById(id);
  if (!row) throw ApiError.notFound('Produk tidak ditemukan');
  return mapProduct(row);
};

const createProduct = async (payload, file) => {
  await ensureCategoryExists(payload.category_id);

  const row = await productModel.create({
    categoryId: payload.category_id,
    name: payload.name,
    description: payload.description,
    price: payload.price,
    stock: payload.stock,
    imageUrl: buildImageUrl(file),
  });

  return mapProduct(row);
};

const updateProduct = async (id, payload, file) => {
  const existing = await productModel.findById(id);
  if (!existing) {
    if (file) await removeImageFile(buildImageUrl(file));
    throw ApiError.notFound('Produk tidak ditemukan');
  }

  await ensureCategoryExists(payload.category_id);

  // Tanpa file baru, gambar lama dipertahankan.
  const imageUrl = file ? buildImageUrl(file) : existing.image_url;

  const row = await productModel.update(id, {
    categoryId: payload.category_id,
    name: payload.name,
    description: payload.description,
    price: payload.price,
    stock: payload.stock,
    imageUrl,
  });

  if (file && existing.image_url) {
    await removeImageFile(existing.image_url);
  }

  return mapProduct(row);
};

const deleteProduct = async (id) => {
  const existing = await productModel.findById(id);
  if (!existing) throw ApiError.notFound('Produk tidak ditemukan');

  try {
    await productModel.remove(id);
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      throw ApiError.conflict(
        'Produk sudah memiliki riwayat pesanan sehingga tidak bisa dihapus. Nonaktifkan dengan mengatur stok menjadi 0.',
      );
    }
    throw err;
  }

  if (existing.image_url) await removeImageFile(existing.image_url);
};

/** Menghapus gambar produk tanpa menghapus produk. */
const deleteProductImage = async (id) => {
  const existing = await productModel.findById(id);
  if (!existing) throw ApiError.notFound('Produk tidak ditemukan');
  if (!existing.image_url) throw ApiError.badRequest('Produk ini tidak memiliki gambar');

  await productModel.update(id, {
    categoryId: existing.category_id,
    name: existing.name,
    description: existing.description,
    price: existing.price,
    stock: existing.stock,
    imageUrl: null,
  });
  await removeImageFile(existing.image_url);

  return getProduct(id);
};

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductImage,
  removeImageFile,
};
