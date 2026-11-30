/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 新闻与零售店路由
 */
const express = require('express');
const LI_newsController = require('../controllers/LI_news.controller');

const LI_router = express.Router();

LI_router.get('/news', LI_newsController.LI_listNews);
LI_router.get('/news/:id', LI_newsController.LI_getNewsDetail);
LI_router.get('/stores', LI_newsController.LI_listStores);

module.exports = LI_router;
