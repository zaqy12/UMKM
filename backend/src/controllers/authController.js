const authService = require('../services/authService');
const { success, created } = require('../utils/response');

const register = async (req, res) => {
  const result = await authService.register(req.body);
  return created(res, { message: 'Registrasi berhasil', data: result });
};

const login = async (req, res) => {
  const result = await authService.login(req.body);
  return success(res, { message: 'Login berhasil', data: result });
};

const profile = async (req, res) => {
  const user = await authService.getProfile(req.user.id);
  return success(res, { message: 'Profil berhasil diambil', data: user });
};

module.exports = { register, login, profile };
