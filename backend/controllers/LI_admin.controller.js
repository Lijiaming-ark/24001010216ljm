/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理控制器：登录、仪表盘、三个以上实体的增删改查（含搜索与分页）
 */
const bcrypt = require('bcryptjs');
const LI_userModel = require('../models/LI_user.model');
const LI_productModel = require('../models/LI_product.model');
const LI_orderModel = require('../models/LI_order.model');
const LI_commentModel = require('../models/LI_comment.model');
const LI_dashboardModel = require('../models/LI_dashboard.model');
const { LI_signToken } = require('../middleware/LI_auth');
const { LI_ok, LI_fail, LI_pager, LI_pageResult } = require('../utils/LI_response');

// 后台登录（仅管理员）
const LI_adminLogin = async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return LI_fail(res, '请输入管理员账号和密码');
  }
  const LI_user = await LI_userModel.LI_findByUsername(String(username).trim());
  if (!LI_user || LI_user.role !== 'admin') {
    return LI_fail(res, '管理员账号不存在');
  }
  const LI_match = await bcrypt.compare(String(password), LI_user.password);
  if (!LI_match) {
    return LI_fail(res, '密码错误');
  }
  const LI_profile = await LI_userModel.LI_findById(LI_user.id);
  LI_ok(res, { token: LI_signToken(LI_user), user: LI_profile }, '登录成功');
};

// 仪表盘数据
const LI_dashboard = async (req, res) => {
  const [LI_overview, LI_categorySales, LI_recentOrders, LI_orderTrend] = await Promise.all([
    LI_dashboardModel.LI_getOverview(),
    LI_dashboardModel.LI_getCategorySales(),
    LI_dashboardModel.LI_getRecentOrders(),
    LI_dashboardModel.LI_getOrderTrend()
  ]);
  LI_ok(res, { overview: LI_overview, categorySales: LI_categorySales, recentOrders: LI_recentOrders, orderTrend: LI_orderTrend });
};

/* ------------------------------ 产品管理 ------------------------------ */
const LI_adminListProducts = async (req, res) => {
  const { LI_page, LI_pageSize, LI_offset } = LI_pager(req.query);
  const LI_result = await LI_productModel.LI_listProducts({
    categoryId: req.query.categoryId ? Number(req.query.categoryId) : null,
    keyword: String(req.query.keyword || '').trim(),
    sort: 'newest',
    offset: LI_offset,
    pageSize: LI_pageSize,
    onlyOnSale: false,
    status: req.query.status === '' || req.query.status === undefined ? undefined : Number(req.query.status)
  });
  LI_ok(res, LI_pageResult(LI_result.list, LI_result.total, LI_page, LI_pageSize));
};

const LI_adminGetProduct = async (req, res) => {
  const LI_product = await LI_productModel.LI_getProductById(Number(req.params.id));
  if (!LI_product) {
    return LI_fail(res, '产品不存在', 404, 404);
  }
  LI_ok(res, LI_product);
};

const LI_adminSaveProduct = async (req, res) => {
  const LI_body = req.body || {};
  if (!LI_body.name || !LI_body.category_id || LI_body.price === undefined) {
    return LI_fail(res, '产品名称、分类和价格为必填项');
  }
  const LI_data = {
    category_id: Number(LI_body.category_id),
    name: String(LI_body.name).trim(),
    subtitle: LI_body.subtitle || '',
    price: Number(LI_body.price) || 0,
    original_price: LI_body.original_price === '' || LI_body.original_price === undefined ? null : Number(LI_body.original_price),
    image: LI_body.image || 'images/LI_iphone_17.png',
    gallery: LI_body.gallery || JSON.stringify([LI_body.image || 'images/LI_iphone_17.png']),
    description: LI_body.description || '',
    specs: LI_body.specs || '{}',
    tags: LI_body.tags || '',
    stock: Number(LI_body.stock) || 0,
    rating: Math.min(5, Math.max(0, Number(LI_body.rating) || 5)),
    sales: Number(LI_body.sales) || 0,
    is_featured: Number(LI_body.is_featured) === 1 ? 1 : 0,
    status: Number(LI_body.status) === 0 ? 0 : 1
  };
  if (req.params.id) {
    const LI_rows = await LI_productModel.LI_updateProduct(Number(req.params.id), LI_data);
    if (!LI_rows) {
      return LI_fail(res, '产品不存在', 404, 404);
    }
    return LI_ok(res, null, '产品已更新');
  }
  const LI_id = await LI_productModel.LI_createProduct(LI_data);
  LI_ok(res, { id: LI_id }, '产品已创建');
};

const LI_adminDeleteProduct = async (req, res) => {
  const LI_rows = await LI_productModel.LI_deleteProduct(Number(req.params.id));
  if (!LI_rows) {
    return LI_fail(res, '产品不存在', 404, 404);
  }
  LI_ok(res, null, '产品已删除');
};

/* ------------------------------ 订单管理 ------------------------------ */
const LI_adminListOrders = async (req, res) => {
  const { LI_page, LI_pageSize, LI_offset } = LI_pager(req.query);
  const LI_result = await LI_orderModel.LI_listAll({
    keyword: String(req.query.keyword || '').trim(),
    status: req.query.status || '',
    offset: LI_offset,
    pageSize: LI_pageSize
  });
  LI_ok(res, LI_pageResult(LI_result.list, LI_result.total, LI_page, LI_pageSize));
};

const LI_adminCreateOrder = async (req, res) => {
  const LI_body = req.body || {};
  const LI_userId = Number(LI_body.user_id);
  const LI_productId = Number(LI_body.product_id);
  if (!LI_userId || !LI_productId || !LI_body.receiver || !LI_body.phone || !LI_body.address) {
    return LI_fail(res, '请完整填写用户、商品与收货信息');
  }
  const LI_user = await LI_userModel.LI_findById(LI_userId);
  if (!LI_user) {
    return LI_fail(res, '用户不存在', 404, 404);
  }
  const LI_product = await LI_productModel.LI_getProductById(LI_productId);
  if (!LI_product || LI_product.status !== 1) {
    return LI_fail(res, '商品不存在或已下架', 404, 404);
  }
  const LI_quantity = LI_body.quantity === undefined || LI_body.quantity === '' ? 1 : Number(LI_body.quantity);
  if (!Number.isInteger(LI_quantity) || LI_quantity < 1) {
    return LI_fail(res, '订单数量必须为大于 0 的整数');
  }
  if (LI_quantity > LI_product.stock) {
    return LI_fail(res, '库存不足，请调整订单数量');
  }
  const LI_status = String(LI_body.status || '待付款');
  const LI_allowed = ['待付款', '已付款', '已发货', '已完成', '已取消'];
  if (!LI_allowed.includes(LI_status)) {
    return LI_fail(res, '订单状态不合法');
  }
  const LI_orderNo = 'LI' + Date.now() + String(LI_userId).padStart(2, '0');
  const LI_amount = Number(LI_product.price) * LI_quantity;
  const LI_id = await LI_orderModel.LI_create({
    order_no: LI_orderNo,
    user_id: LI_userId,
    product_id: LI_productId,
    quantity: LI_quantity,
    amount: LI_amount,
    status: LI_status,
    receiver: String(LI_body.receiver).trim(),
    phone: String(LI_body.phone).trim(),
    address: String(LI_body.address).trim()
  });
  LI_ok(res, { id: LI_id, order_no: LI_orderNo, amount: LI_amount }, '订单已创建');
};

const LI_adminUpdateOrder = async (req, res) => {
  const LI_status = String((req.body && req.body.status) || '');
  const LI_allowed = ['待付款', '已付款', '已发货', '已完成', '已取消'];
  if (!LI_allowed.includes(LI_status)) {
    return LI_fail(res, '订单状态不合法');
  }
  const LI_rows = await LI_orderModel.LI_updateStatus(Number(req.params.id), LI_status);
  if (!LI_rows) {
    return LI_fail(res, '订单不存在', 404, 404);
  }
  LI_ok(res, null, '订单状态已更新');
};

const LI_adminDeleteOrder = async (req, res) => {
  const LI_rows = await LI_orderModel.LI_delete(Number(req.params.id));
  if (!LI_rows) {
    return LI_fail(res, '订单不存在', 404, 404);
  }
  LI_ok(res, null, '订单已删除');
};

/* ------------------------------ 用户管理 ------------------------------ */
const LI_adminListUsers = async (req, res) => {
  const { LI_page, LI_pageSize, LI_offset } = LI_pager(req.query);
  const LI_result = await LI_userModel.LI_listUsers({
    keyword: String(req.query.keyword || '').trim(),
    offset: LI_offset,
    pageSize: LI_pageSize
  });
  LI_ok(res, LI_pageResult(LI_result.list, LI_result.total, LI_page, LI_pageSize));
};

const LI_adminSaveUser = async (req, res) => {
  const LI_body = req.body || {};
  if (!LI_body.nickname) {
    return LI_fail(res, '昵称不能为空');
  }
  if (req.params.id) {
    const LI_rows = await LI_userModel.LI_updateUser(Number(req.params.id), {
      nickname: LI_body.nickname,
      phone: LI_body.phone || null,
      email: LI_body.email || null,
      role: LI_body.role === 'admin' ? 'admin' : 'user'
    });
    if (!LI_rows) {
      return LI_fail(res, '用户不存在', 404, 404);
    }
    return LI_ok(res, null, '用户已更新');
  }
  if (!LI_body.username || !LI_body.password) {
    return LI_fail(res, '新增用户需填写账号和密码');
  }
  const LI_exist = await LI_userModel.LI_findByUsername(String(LI_body.username).trim());
  if (LI_exist) {
    return LI_fail(res, '该账号已存在');
  }
  const LI_id = await LI_userModel.LI_createUser({
    username: String(LI_body.username).trim(),
    password: await bcrypt.hash(String(LI_body.password), 10),
    nickname: LI_body.nickname,
    phone: LI_body.phone || null,
    email: LI_body.email || null,
    role: LI_body.role === 'admin' ? 'admin' : 'user'
  });
  LI_ok(res, { id: LI_id }, '用户已创建');
};

const LI_adminDeleteUser = async (req, res) => {
  const LI_id = Number(req.params.id);
  if (LI_id === req.LI_user.id) {
    return LI_fail(res, '不能删除当前登录的管理员账号');
  }
  const LI_rows = await LI_userModel.LI_deleteUser(LI_id);
  if (!LI_rows) {
    return LI_fail(res, '用户不存在', 404, 404);
  }
  LI_ok(res, null, '用户已删除');
};

/* ------------------------------ 评论管理 ------------------------------ */
const LI_adminListComments = async (req, res) => {
  const { LI_page, LI_pageSize, LI_offset } = LI_pager(req.query);
  const LI_result = await LI_commentModel.LI_listAll({
    keyword: String(req.query.keyword || '').trim(),
    offset: LI_offset,
    pageSize: LI_pageSize
  });
  LI_ok(res, LI_pageResult(LI_result.list, LI_result.total, LI_page, LI_pageSize));
};

const LI_adminDeleteComment = async (req, res) => {
  const LI_rows = await LI_commentModel.LI_deleteComment(Number(req.params.id));
  if (!LI_rows) {
    return LI_fail(res, '评论不存在', 404, 404);
  }
  LI_ok(res, null, '评论已删除');
};

module.exports = {
  LI_adminLogin,
  LI_dashboard,
  LI_adminListProducts,
  LI_adminGetProduct,
  LI_adminSaveProduct,
  LI_adminDeleteProduct,
  LI_adminListOrders,
  LI_adminCreateOrder,
  LI_adminUpdateOrder,
  LI_adminDeleteOrder,
  LI_adminListUsers,
  LI_adminSaveUser,
  LI_adminDeleteUser,
  LI_adminListComments,
  LI_adminDeleteComment
};
