/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 订单数据模型
 */
const LI_pool = require('../config/LI_db');

async function LI_create(data) {
  const [LI_result] = await LI_pool.query(
    `INSERT INTO LI_order
     (order_no, user_id, product_id, quantity, amount, status, receiver, phone, address)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.order_no, data.user_id, data.product_id, data.quantity, data.amount,
      data.status, data.receiver, data.phone, data.address
    ]
  );
  return LI_result.insertId;
}

async function LI_listByUser(userId) {
  const [LI_rows] = await LI_pool.query(
    `SELECT o.*, p.name AS product_name, p.image AS product_image
     FROM LI_order o JOIN LI_product p ON p.id = o.product_id
     WHERE o.user_id = ? ORDER BY o.created_at DESC`,
    [userId]
  );
  return LI_rows;
}

async function LI_listAll({ keyword, status, offset, pageSize }) {
  const LI_where = [];
  const LI_params = [];
  if (keyword) {
    LI_where.push('(o.order_no LIKE ? OR u.nickname LIKE ? OR p.name LIKE ?)');
    const LI_like = `%${keyword}%`;
    LI_params.push(LI_like, LI_like, LI_like);
  }
  if (status) {
    LI_where.push('o.status = ?');
    LI_params.push(status);
  }
  const LI_whereSql = LI_where.length ? `WHERE ${LI_where.join(' AND ')}` : '';

  const [LI_countRows] = await LI_pool.query(
    `SELECT COUNT(*) AS total FROM LI_order o
     JOIN LI_user u ON u.id = o.user_id
     JOIN LI_product p ON p.id = o.product_id ${LI_whereSql}`,
    LI_params
  );
  const [LI_rows] = await LI_pool.query(
    `SELECT o.*, u.nickname, p.name AS product_name
     FROM LI_order o
     JOIN LI_user u ON u.id = o.user_id
     JOIN LI_product p ON p.id = o.product_id
     ${LI_whereSql} ORDER BY o.created_at DESC LIMIT ?, ?`,
    [...LI_params, offset, pageSize]
  );
  return { list: LI_rows, total: LI_countRows[0].total };
}

async function LI_updateStatus(id, status) {
  const [LI_result] = await LI_pool.query(
    'UPDATE LI_order SET status = ? WHERE id = ?', [status, id]
  );
  return LI_result.affectedRows;
}

async function LI_delete(id) {
  const [LI_result] = await LI_pool.query('DELETE FROM LI_order WHERE id = ?', [id]);
  return LI_result.affectedRows;
}

module.exports = { LI_create, LI_listByUser, LI_listAll, LI_updateStatus, LI_delete };
