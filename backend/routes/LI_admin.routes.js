/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理路由：除登录外全部经过管理员鉴权，未登录访问被拦截
 */
const express = require('express');
const LI_adminController = require('../controllers/LI_admin.controller');
const { LI_adminAuth } = require('../middleware/LI_auth');

const LI_router = express.Router();

LI_router.post('/login', LI_adminController.LI_adminLogin);

LI_router.get('/dashboard', LI_adminAuth, LI_adminController.LI_dashboard);

LI_router.get('/products', LI_adminAuth, LI_adminController.LI_adminListProducts);
LI_router.get('/products/:id', LI_adminAuth, LI_adminController.LI_adminGetProduct);
LI_router.post('/products', LI_adminAuth, LI_adminController.LI_adminSaveProduct);
LI_router.put('/products/:id', LI_adminAuth, LI_adminController.LI_adminSaveProduct);
LI_router.delete('/products/:id', LI_adminAuth, LI_adminController.LI_adminDeleteProduct);

LI_router.get('/orders', LI_adminAuth, LI_adminController.LI_adminListOrders);
LI_router.post('/orders', LI_adminAuth, LI_adminController.LI_adminCreateOrder);
LI_router.put('/orders/:id', LI_adminAuth, LI_adminController.LI_adminUpdateOrder);
LI_router.delete('/orders/:id', LI_adminAuth, LI_adminController.LI_adminDeleteOrder);

LI_router.get('/users', LI_adminAuth, LI_adminController.LI_adminListUsers);
LI_router.post('/users', LI_adminAuth, LI_adminController.LI_adminSaveUser);
LI_router.put('/users/:id', LI_adminAuth, LI_adminController.LI_adminSaveUser);
LI_router.delete('/users/:id', LI_adminAuth, LI_adminController.LI_adminDeleteUser);

LI_router.get('/comments', LI_adminAuth, LI_adminController.LI_adminListComments);
LI_router.delete('/comments/:id', LI_adminAuth, LI_adminController.LI_adminDeleteComment);

module.exports = LI_router;
