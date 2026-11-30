/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 评论数据模型
 */
const LI_pool = require('../config/LI_db');

async function LI_listByProduct(productId) {
  const [LI_rows] = await LI_pool.query(
    `SELECT cm.id, cm.content, cm.rating, cm.likes, cm.created_at,
            u.nickname, u.avatar, u.username
     FROM LI_comment cm
     JOIN LI_user u ON u.id = cm.user_id
     WHERE cm.product_id = ? ORDER BY cm.created_at DESC`,
    [productId]
  );
  return LI_rows;
}

async function LI_createComment(data) {
  const [LI_result] = await LI_pool.query(
    'INSERT INTO LI_comment (product_id, user_id, content, rating) VALUES (?, ?, ?, ?)',
    [data.product_id, data.user_id, data.content, data.rating]
  );
  return LI_result.insertId;
}

async function LI_likeComment(id) {
  const [LI_result] = await LI_pool.query(
    'UPDATE LI_comment SET likes = likes + 1 WHERE id = ?',
    [id]
  );
  return LI_result.affectedRows;
}

async function LI_deleteComment(id) {
  const [LI_result] = await LI_pool.query('DELETE FROM LI_comment WHERE id = ?', [id]);
  return LI_result.affectedRows;
}

async function LI_listAll({ keyword, offset, pageSize }) {
  const LI_params = [];
  let LI_whereSql = '';
  if (keyword) {
    LI_whereSql = 'WHERE cm.content LIKE ? OR u.nickname LIKE ? OR p.name LIKE ?';
    const LI_like = `%${keyword}%`;
    LI_params.push(LI_like, LI_like, LI_like);
  }
  const [LI_countRows] = await LI_pool.query(
    `SELECT COUNT(*) AS total FROM LI_comment cm
     JOIN LI_user u ON u.id = cm.user_id
     JOIN LI_product p ON p.id = cm.product_id ${LI_whereSql}`,
    LI_params
  );
  const [LI_rows] = await LI_pool.query(
    `SELECT cm.id, cm.product_id, cm.content, cm.rating, cm.likes, cm.created_at,
            u.nickname, p.name AS product_name
     FROM LI_comment cm
     JOIN LI_user u ON u.id = cm.user_id
     JOIN LI_product p ON p.id = cm.product_id
     ${LI_whereSql} ORDER BY cm.id DESC LIMIT ?, ?`,
    [...LI_params, offset, pageSize]
  );
  return { list: LI_rows, total: LI_countRows[0].total };
}

async function LI_countComments() {
  const [LI_rows] = await LI_pool.query('SELECT COUNT(*) AS total FROM LI_comment');
  return LI_rows[0].total;
}

module.exports = {
  LI_listByProduct,
  LI_createComment,
  LI_likeComment,
  LI_deleteComment,
  LI_listAll,
  LI_countComments
};
