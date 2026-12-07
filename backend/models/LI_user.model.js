/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 用户数据模型
 */
const LI_pool = require('../config/LI_db');

async function LI_findByUsername(username) {
  const [LI_rows] = await LI_pool.query('SELECT * FROM LI_user WHERE username = ?', [username]);
  return LI_rows[0] || null;
}

async function LI_findById(id) {
  const [LI_rows] = await LI_pool.query(
    `SELECT id, username, nickname, phone, email, avatar, role, created_at
     FROM LI_user WHERE id = ?`,
    [id]
  );
  return LI_rows[0] || null;
}

async function LI_createUser(data) {
  const [LI_result] = await LI_pool.query(
    `INSERT INTO LI_user (username, password, nickname, phone, email, avatar, role)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [data.username, data.password, data.nickname, data.phone, data.email, data.avatar || 'images/LI_avatar.png', data.role === 'admin' ? 'admin' : 'user']
  );
  return LI_result.insertId;
}

async function LI_updateProfile(id, data) {
  const [LI_result] = await LI_pool.query(
    'UPDATE LI_user SET nickname = ?, phone = ?, email = ? WHERE id = ?',
    [data.nickname, data.phone, data.email, id]
  );
  return LI_result.affectedRows;
}

async function LI_listUsers({ keyword, offset, pageSize }) {
  const LI_params = [];
  let LI_whereSql = '';
  if (keyword) {
    LI_whereSql = 'WHERE username LIKE ? OR nickname LIKE ? OR phone LIKE ?';
    const LI_like = `%${keyword}%`;
    LI_params.push(LI_like, LI_like, LI_like);
  }
  const [LI_countRows] = await LI_pool.query(
    `SELECT COUNT(*) AS total FROM LI_user ${LI_whereSql}`,
    LI_params
  );
  const [LI_rows] = await LI_pool.query(
    `SELECT id, username, nickname, phone, email, role, created_at
     FROM LI_user ${LI_whereSql} ORDER BY id DESC LIMIT ?, ?`,
    [...LI_params, offset, pageSize]
  );
  return { list: LI_rows, total: LI_countRows[0].total };
}

async function LI_updateUser(id, data) {
  const [LI_result] = await LI_pool.query(
    'UPDATE LI_user SET nickname = ?, phone = ?, email = ?, role = ? WHERE id = ?',
    [data.nickname, data.phone, data.email, data.role, id]
  );
  return LI_result.affectedRows;
}

async function LI_deleteUser(id) {
  const [LI_result] = await LI_pool.query('DELETE FROM LI_user WHERE id = ?', [id]);
  return LI_result.affectedRows;
}

async function LI_countUsers() {
  const [LI_rows] = await LI_pool.query('SELECT COUNT(*) AS total FROM LI_user');
  return LI_rows[0].total;
}

module.exports = {
  LI_findByUsername,
  LI_findById,
  LI_createUser,
  LI_updateProfile,
  LI_listUsers,
  LI_updateUser,
  LI_deleteUser,
  LI_countUsers
};
