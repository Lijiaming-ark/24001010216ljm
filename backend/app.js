/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后端入口：Express 应用，托管 frontend 静态资源并提供 /api 接口
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const LI_healthRoutes = require('./routes/LI_health.routes');
const LI_productRoutes = require('./routes/LI_product.routes');
const LI_authRoutes = require('./routes/LI_auth.routes');
const LI_actionRoutes = require('./routes/LI_action.routes');
const LI_newsRoutes = require('./routes/LI_news.routes');
const LI_adminRoutes = require('./routes/LI_admin.routes');
const LI_aiRoutes = require('./routes/LI_ai.routes');

const LI_app = express();
const LI_port = Number(process.env.PORT) || 216;

// 全放开跨域
LI_app.use(cors());
LI_app.use(express.json());
LI_app.use(express.urlencoded({ extended: true }));

// 托管前端静态目录
LI_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 业务接口统一挂载到 /api
LI_app.use('/api', LI_healthRoutes);
LI_app.use('/api', LI_productRoutes);
LI_app.use('/api', LI_authRoutes);
LI_app.use('/api', LI_actionRoutes);
LI_app.use('/api', LI_newsRoutes);
LI_app.use('/api', LI_aiRoutes);
LI_app.use('/api/admin', LI_adminRoutes);

// 兜底 404（统一 JSON 响应格式）
LI_app.use((req, res) => {
  res.status(404).json({ code: 404, msg: '请求的资源不存在', data: null });
});

// 统一错误处理（统一 JSON 响应格式）
LI_app.use((err, req, res, next) => {
  console.error('[LI_app] 服务异常：', err);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

LI_app.listen(LI_port, () => {
  console.log(`[LI_app] 服务已启动：http://localhost:${LI_port}`);
});
