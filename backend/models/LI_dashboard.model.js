/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 仪表盘统计数据模型
 */
const LI_pool = require('../config/LI_db');

async function LI_getOverview() {
  const [LI_rows] = await LI_pool.query(`
    SELECT
      (SELECT COUNT(*) FROM LI_user) AS userTotal,
      (SELECT COUNT(*) FROM LI_product) AS productTotal,
      (SELECT COUNT(*) FROM LI_order) AS orderTotal,
      (SELECT COUNT(*) FROM LI_news) AS newsTotal,
      (SELECT COUNT(*) FROM LI_comment) AS commentTotal,
      (SELECT IFNULL(SUM(amount), 0) FROM LI_order WHERE status <> '已取消') AS salesAmount
  `);
  return LI_rows[0];
}

async function LI_getCategorySales() {
  const [LI_rows] = await LI_pool.query(`
    SELECT c.name AS category, COUNT(o.id) AS orderCount, IFNULL(SUM(o.amount), 0) AS amount
    FROM LI_category c
    LEFT JOIN LI_product p ON p.category_id = c.id
    LEFT JOIN LI_order o ON o.product_id = p.id AND o.status <> '已取消'
    GROUP BY c.id, c.name ORDER BY c.sort_order ASC
  `);
  return LI_rows;
}

async function LI_getRecentOrders(limit = 6) {
  const [LI_rows] = await LI_pool.query(`
    SELECT o.order_no, o.amount, o.status, o.created_at, u.nickname, p.name AS product_name
    FROM LI_order o
    JOIN LI_user u ON u.id = o.user_id
    JOIN LI_product p ON p.id = o.product_id
    ORDER BY o.created_at DESC LIMIT ?
  `, [limit]);
  return LI_rows;
}

async function LI_getOrderTrend() {
  const [LI_rows] = await LI_pool.query(`
    SELECT DATE_FORMAT(created_at, '%m-%d') AS day, COUNT(*) AS count, IFNULL(SUM(amount), 0) AS amount
    FROM LI_order
    WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
    GROUP BY day ORDER BY day ASC
  `);
  return LI_rows;
}

module.exports = { LI_getOverview, LI_getCategorySales, LI_getRecentOrders, LI_getOrderTrend };
