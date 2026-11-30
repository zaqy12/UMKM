const orderModel = require('../models/orderModel');
const productModel = require('../models/productModel');
const categoryModel = require('../models/categoryModel');
const { mapProduct, mapOrder } = require('../utils/helpers');

/**
 * Dashboard untuk admin: ringkasan seluruh toko.
 */
const adminDashboard = async () => {
  const [
    totalProducts,
    totalCategories,
    totalOrders,
    statusCounts,
    revenue,
    lowStock,
    latestProducts,
    recentOrders,
    bestSellers,
    salesChart,
  ] = await Promise.all([
    productModel.countAll(),
    categoryModel.findAll().then((rows) => rows.length),
    orderModel.countAll(),
    orderModel.countByStatus(),
    orderModel.sumRevenue(),
    productModel.lowStockList(10, 5),
    productModel.latest(5),
    orderModel.recent(5),
    productModel.bestSellers(5),
    orderModel.salesLastDays(7),
  ]);

  const countByStatus = (status) =>
    statusCounts.find((item) => item.status === status)?.total ?? 0;

  return {
    stats: {
      total_products: totalProducts,
      total_categories: totalCategories,
      total_orders: totalOrders,
      total_revenue: revenue,
      pending_orders: countByStatus('pending'),
      completed_orders: countByStatus('completed'),
      low_stock_products: lowStock.length,
    },
    orders_by_status: statusCounts,
    sales_chart: salesChart,
    low_stock_products: lowStock.map((row) => ({
      id: Number(row.id),
      name: row.name,
      stock: Number(row.stock),
      price: Number(row.price),
      image_url: row.image_url,
    })),
    latest_products: latestProducts.map(mapProduct),
    recent_orders: recentOrders.map(mapOrder),
    best_sellers: bestSellers.map((row) => ({
      id: Number(row.id),
      name: row.name,
      price: Number(row.price),
      image_url: row.image_url,
      sold: Number(row.sold),
    })),
  };
};

/**
 * Dashboard untuk pelanggan: ringkasan pesanan miliknya sendiri.
 */
const userDashboard = async (userId) => {
  const [totalOrders, revenue, recentOrders, totalProducts, bestSellers] = await Promise.all([
    orderModel.countForUser(userId),
    orderModel.sumRevenueForUser(userId),
    orderModel.recentForUser(userId, 5),
    productModel.countAll(),
    productModel.bestSellers(4),
  ]);

  const orders = recentOrders.map(mapOrder);

  return {
    stats: {
      total_orders: totalOrders,
      total_spent: revenue,
      pending_orders: orders.filter((order) => order.status === 'pending').length,
      available_products: totalProducts,
    },
    recent_orders: orders,
    recommended_products: bestSellers.map((row) => ({
      id: Number(row.id),
      name: row.name,
      price: Number(row.price),
      image_url: row.image_url,
      sold: Number(row.sold),
    })),
  };
};

module.exports = { adminDashboard, userDashboard };
