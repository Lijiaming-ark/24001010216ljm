/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-12-07 | 大模型：Kimi-K3.1-Pro
 * AI 能力路由：仅暴露业务接口，不在前端保存大模型密钥
 */
const express = require('express');
const LI_aiController = require('../controllers/LI_ai.controller');

const LI_router = express.Router();

LI_router.post('/ai/support', LI_aiController.LI_support);

module.exports = LI_router;
