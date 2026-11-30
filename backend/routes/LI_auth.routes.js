/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 认证与个人资料路由
 */
const express = require('express');
const LI_authController = require('../controllers/LI_auth.controller');
const { LI_auth } = require('../middleware/LI_auth');

const LI_router = express.Router();

LI_router.post('/auth/register', LI_authController.LI_register);
LI_router.post('/auth/login', LI_authController.LI_login);
LI_router.get('/auth/profile', LI_auth, LI_authController.LI_getProfile);
LI_router.put('/auth/profile', LI_auth, LI_authController.LI_updateProfile);

module.exports = LI_router;
