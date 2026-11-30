/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 前台互动路由：评论、收藏、订单
 */
const express = require('express');
const LI_actionController = require('../controllers/LI_user.action.controller');
const { LI_auth } = require('../middleware/LI_auth');

const LI_router = express.Router();

LI_router.post('/comments', LI_auth, LI_actionController.LI_createComment);
LI_router.post('/comments/:id/like', LI_actionController.LI_likeComment);

LI_router.get('/favorites', LI_auth, LI_actionController.LI_listFavorites);
LI_router.post('/favorites', LI_auth, LI_actionController.LI_addFavorite);
LI_router.delete('/favorites/:productId', LI_auth, LI_actionController.LI_removeFavorite);

LI_router.get('/orders', LI_auth, LI_actionController.LI_listMyOrders);
LI_router.post('/orders', LI_auth, LI_actionController.LI_createOrder);

module.exports = LI_router;
