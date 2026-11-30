/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 产品与分类控制器（公开接口）
 */
const LI_productModel = require('../models/LI_product.model');
const LI_commentModel = require('../models/LI_comment.model');
const LI_pool = require('../config/LI_db');
const { LI_ok, LI_fail, LI_pager, LI_pageResult } = require('../utils/LI_response');

// 产品列表（支持分类、搜索、排序、分页）
const LI_listProducts = async (req, res) => {
  const { LI_page, LI_pageSize, LI_offset } = LI_pager(req.query);
  const { categoryId, categorySlug, keyword, sort, minPrice, maxPrice } = req.query;
  const LI_result = await LI_productModel.LI_listProducts({
    categoryId: categoryId ? Number(categoryId) : null,
    categorySlug: categorySlug || '',
    keyword: String(keyword || '').trim(),
    sort: sort || 'newest',
    minPrice: minPrice === undefined ? '' : minPrice,
    maxPrice: maxPrice === undefined ? '' : maxPrice,
    offset: LI_offset,
    pageSize: LI_pageSize,
    onlyOnSale: true
  });
  LI_ok(res, LI_pageResult(LI_result.list, LI_result.total, LI_page, LI_pageSize));
};

// 首页推荐产品
const LI_listFeatured = async (req, res) => {
  const [LI_rows] = await LI_pool.query(
    `SELECT p.id, p.name, p.subtitle, p.price, p.original_price, p.image, p.tags,
            p.rating, p.sales, c.name AS category_name
     FROM LI_product p LEFT JOIN LI_category c ON c.id = p.category_id
     WHERE p.status = 1 AND p.is_featured = 1 ORDER BY p.sales DESC LIMIT 6`
  );
  LI_ok(res, LI_rows);
};

// 产品详情（含评论与相关推荐）
const LI_getProductDetail = async (req, res) => {
  const LI_id = Number(req.params.id);
  if (!LI_id) {
    return LI_fail(res, '产品 ID 不合法', 400, 400);
  }
  const LI_product = await LI_productModel.LI_getProductById(LI_id);
  if (!LI_product || LI_product.status !== 1) {
    return LI_fail(res, '产品不存在或已下架', 404, 404);
  }
  const LI_comments = await LI_commentModel.LI_listByProduct(LI_id);
  const LI_related = await LI_productModel.LI_getRelatedProducts(LI_product.category_id, LI_id);
  LI_ok(res, { product: LI_product, comments: LI_comments, related: LI_related });
};

// 分类列表
const LI_listCategories = async (req, res) => {
  const [LI_rows] = await LI_pool.query(
    `SELECT c.id, c.name, c.slug, c.image, COUNT(p.id) AS product_count
     FROM LI_category c LEFT JOIN LI_product p ON p.category_id = c.id AND p.status = 1
     GROUP BY c.id, c.name, c.slug, c.image, c.sort_order ORDER BY c.sort_order ASC`
  );
  LI_ok(res, LI_rows);
};

module.exports = {
  LI_listProducts,
  LI_listFeatured,
  LI_getProductDetail,
  LI_listCategories
};
