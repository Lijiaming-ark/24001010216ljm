/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接池配置：凭据全部来自 backend/.env
 */
const path = require('path');
const mysql = require('mysql2');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const LI_pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true
});

module.exports = LI_pool.promise();
