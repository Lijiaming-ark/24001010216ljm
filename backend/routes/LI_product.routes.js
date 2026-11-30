/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 产品与分类路由
 */
const express = require('express');
const LI_productController = require('../controllers/LI_product.controller');

const LI_router = express.Router();

LI_router.get('/categories', LI_productController.LI_listCategories);
LI_router.get('/products/featured', LI_productController.LI_listFeatured);
LI_router.get('/products', LI_productController.LI_listProducts);
LI_router.get('/products/:id', LI_productController.LI_getProductDetail);

module.exports = LI_router;
