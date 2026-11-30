const dashboardService = require('../services/dashboardService');
const { success } = require('../utils/response');

const admin = async (req, res) => {
  const data = await dashboardService.adminDashboard();
  return success(res, { message: 'Dashboard admin berhasil diambil', data });
};

const user = async (req, res) => {
  const data = await dashboardService.userDashboard(req.user.id);
  return success(res, { message: 'Dashboard pengguna berhasil diambil', data });
};

module.exports = { admin, user };
