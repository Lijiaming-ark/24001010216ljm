/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 新闻与门店数据模型
 */
const LI_pool = require('../config/LI_db');

async function LI_listNews({ keyword, offset, pageSize }) {
  const LI_params = [];
  let LI_whereSql = '';
  if (keyword) {
    LI_whereSql = 'WHERE title LIKE ? OR summary LIKE ? OR category LIKE ?';
    const LI_like = `%${keyword}%`;
    LI_params.push(LI_like, LI_like, LI_like);
  }
  const [LI_countRows] = await LI_pool.query(
    `SELECT COUNT(*) AS total FROM LI_news ${LI_whereSql}`, LI_params
  );
  const [LI_rows] = await LI_pool.query(
    `SELECT id, title, category, summary, cover, author, views, created_at
     FROM LI_news ${LI_whereSql} ORDER BY created_at DESC LIMIT ?, ?`,
    [...LI_params, offset, pageSize]
  );
  return { list: LI_rows, total: LI_countRows[0].total };
}

async function LI_getNewsById(id) {
  const [LI_rows] = await LI_pool.query('SELECT * FROM LI_news WHERE id = ?', [id]);
  if (LI_rows.length) {
    await LI_pool.query('UPDATE LI_news SET views = views + 1 WHERE id = ?', [id]);
  }
  return LI_rows[0] || null;
}

async function LI_listStores({ keyword }) {
  const LI_params = [];
  let LI_whereSql = '';
  if (keyword) {
    LI_whereSql = 'WHERE name LIKE ? OR city LIKE ? OR address LIKE ?';
    const LI_like = `%${keyword}%`;
    LI_params.push(LI_like, LI_like, LI_like);
  }
  const [LI_rows] = await LI_pool.query(
    `SELECT * FROM LI_store ${LI_whereSql} ORDER BY id ASC`, LI_params
  );
  return LI_rows;
}

async function LI_countNews() {
  const [LI_rows] = await LI_pool.query('SELECT COUNT(*) AS total FROM LI_news');
  return LI_rows[0].total;
}

module.exports = { LI_listNews, LI_getNewsById, LI_listStores, LI_countNews };
