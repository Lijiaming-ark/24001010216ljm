/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 健康检查路由：用于验证后端服务是否可用
 */
const express = require('express');
const LI_healthController = require('../controllers/LI_health.controller');

const LI_router = express.Router();

LI_router.get('/LI_health', LI_healthController.LI_getHealth);

module.exports = LI_router;
