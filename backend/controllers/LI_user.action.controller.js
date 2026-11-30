/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 评论、收藏、订单（前台）控制器
 */
const LI_commentModel = require('../models/LI_comment.model');
const LI_favoriteModel = require('../models/LI_favorite.model');
const LI_orderModel = require('../models/LI_order.model');
const LI_productModel = require('../models/LI_product.model');
const { LI_ok, LI_fail } = require('../utils/LI_response');

// 发布评论
const LI_createComment = async (req, res) => {
  const { product_id, content, rating } = req.body || {};
  if (!product_id || !content) {
    return LI_fail(res, '产品与评论内容不能为空');
  }
  const LI_product = await LI_productModel.LI_getProductById(Number(product_id));
  if (!LI_product) {
    return LI_fail(res, '产品不存在', 404, 404);
  }
  await LI_commentModel.LI_createComment({
    product_id: Number(product_id),
    user_id: req.LI_user.id,
    content: String(content).trim(),
    rating: Math.min(5, Math.max(1, Number(rating) || 5))
  });
  const LI_comments = await LI_commentModel.LI_listByProduct(Number(product_id));
  LI_ok(res, LI_comments, '评论发布成功');
};

// 评论点赞
const LI_likeComment = async (req, res) => {
  const LI_id = Number(req.params.id);
  const LI_rows = await LI_commentModel.LI_likeComment(LI_id);
  if (!LI_rows) {
    return LI_fail(res, '评论不存在', 404, 404);
  }
  LI_ok(res, null, '点赞成功');
};

// 我的收藏
const LI_listFavorites = async (req, res) => {
  const LI_rows = await LI_favoriteModel.LI_listByUser(req.LI_user.id);
  LI_ok(res, LI_rows);
};

// 添加收藏
const LI_addFavorite = async (req, res) => {
  const LI_productId = Number(req.body && req.body.product_id);
  if (!LI_productId) {
    return LI_fail(res, '产品 ID 不能为空');
  }
  await LI_favoriteModel.LI_add(req.LI_user.id, LI_productId);
  LI_ok(res, null, '已加入收藏');
};

// 取消收藏
const LI_removeFavorite = async (req, res) => {
  const LI_productId = Number(req.params.productId);
  await LI_favoriteModel.LI_remove(req.LI_user.id, LI_productId);
  LI_ok(res, null, '已取消收藏');
};

// 创建订单
const LI_createOrder = async (req, res) => {
  const { product_id, quantity, receiver, phone, address } = req.body || {};
  if (!product_id || !receiver || !phone || !address) {
    return LI_fail(res, '请完整填写订单信息');
  }
  const LI_product = await LI_productModel.LI_getProductById(Number(product_id));
  if (!LI_product || LI_product.status !== 1) {
    return LI_fail(res, '产品不存在或已下架', 404, 404);
  }
  const LI_qty = Math.max(1, Number(quantity) || 1);
  if (LI_qty > LI_product.stock) {
    return LI_fail(res, '库存不足，请调整购买数量');
  }
  const LI_orderNo = 'LI' + Date.now() + String(req.LI_user.id).padStart(2, '0');
  const LI_id = await LI_orderModel.LI_create({
    order_no: LI_orderNo,
    user_id: req.LI_user.id,
    product_id: Number(product_id),
    quantity: LI_qty,
    amount: Number(LI_product.price) * LI_qty,
    status: '待付款',
    receiver: String(receiver).trim(),
    phone: String(phone).trim(),
    address: String(address).trim()
  });
  LI_ok(res, { id: LI_id, order_no: LI_orderNo }, '下单成功');
};

// 我的订单
const LI_listMyOrders = async (req, res) => {
  const LI_rows = await LI_orderModel.LI_listByUser(req.LI_user.id);
  LI_ok(res, LI_rows);
};

module.exports = {
  LI_createComment,
  LI_likeComment,
  LI_listFavorites,
  LI_addFavorite,
  LI_removeFavorite,
  LI_createOrder,
  LI_listMyOrders
};
