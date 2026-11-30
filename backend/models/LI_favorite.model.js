/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 收藏数据模型
 */
const LI_pool = require('../config/LI_db');

async function LI_listByUser(userId) {
  const [LI_rows] = await LI_pool.query(
    `SELECT f.id AS favorite_id, f.created_at AS favorite_time,
            p.id, p.name, p.subtitle, p.price, p.original_price, p.image, p.rating, p.status
     FROM LI_favorite f JOIN LI_product p ON p.id = f.product_id
     WHERE f.user_id = ? ORDER BY f.created_at DESC`,
    [userId]
  );
  return LI_rows;
}

async function LI_add(userId, productId) {
  await LI_pool.query(
    'INSERT IGNORE INTO LI_favorite (user_id, product_id) VALUES (?, ?)',
    [userId, productId]
  );
}

async function LI_remove(userId, productId) {
  const [LI_result] = await LI_pool.query(
    'DELETE FROM LI_favorite WHERE user_id = ? AND product_id = ?',
    [userId, productId]
  );
  return LI_result.affectedRows;
}

async function LI_isFavorite(userId, productId) {
  const [LI_rows] = await LI_pool.query(
    'SELECT id FROM LI_favorite WHERE user_id = ? AND product_id = ?',
    [userId, productId]
  );
  return LI_rows.length > 0;
}

module.exports = { LI_listByUser, LI_add, LI_remove, LI_isFavorite };
