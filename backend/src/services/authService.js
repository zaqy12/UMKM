const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const { signToken } = require('../utils/token');
const ApiError = require('../utils/ApiError');

const SALT_ROUNDS = 10;

const toPublicUser = (user) => ({
  id: Number(user.id),
  name: user.name,
  email: user.email,
  role: user.role,
  created_at: user.created_at,
});

const register = async ({ name, email, password }) => {
  const existing = await userModel.findByEmail(email);
  if (existing) {
    throw ApiError.conflict('Email sudah terdaftar, silakan gunakan email lain');
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  // Role selalu 'user' saat register publik — admin hanya dibuat lewat seed/SQL.
  const user = await userModel.create({ name, email, password: hashedPassword, role: 'user' });

  return { user: toPublicUser(user), token: signToken({ id: Number(user.id), role: user.role }) };
};

const login = async ({ email, password }) => {
  const user = await userModel.findByEmail(email);
  // Pesan disamakan untuk email tidak terdaftar maupun password salah,
  // supaya tidak membocorkan email mana yang punya akun.
  if (!user) throw ApiError.unauthorized('Email atau password salah');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw ApiError.unauthorized('Email atau password salah');

  return { user: toPublicUser(user), token: signToken({ id: Number(user.id), role: user.role }) };
};

const getProfile = async (userId) => {
  const user = await userModel.findById(userId);
  if (!user) throw ApiError.notFound('Akun tidak ditemukan');
  return toPublicUser(user);
};

module.exports = { register, login, getProfile };
