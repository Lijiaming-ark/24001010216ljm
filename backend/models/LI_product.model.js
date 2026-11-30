/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 产品数据模型
 */
const LI_pool = require('../config/LI_db');

const LI_FIELDS = `p.id, p.category_id, c.name AS category_name, p.name, p.subtitle, p.price,
  p.original_price, p.image, p.gallery, p.description, p.specs, p.tags, p.stock,
  p.rating, p.sales, p.is_featured, p.status, p.created_at`;

const LI_SORTS = {
  newest: 'p.created_at DESC',
  sales: 'p.sales DESC',
  price_asc: 'p.price ASC',
  price_desc: 'p.price DESC',
  rating: 'p.rating DESC'
};

async function LI_listProducts(options) {
  const {
    categoryId, categorySlug, keyword, sort, offset, pageSize,
    minPrice, maxPrice, onlyOnSale = true, status
  } = options;

  const LI_where = [];
  const LI_params = [];

  if (onlyOnSale) {
    LI_where.push('p.status = 1');
  } else if (status === 0 || status === 1) {
    LI_where.push('p.status = ?');
    LI_params.push(status);
  }
  if (categoryId) {
    LI_where.push('p.category_id = ?');
    LI_params.push(categoryId);
  } else if (categorySlug) {
    LI_where.push('c.slug = ?');
    LI_params.push(categorySlug);
  }
  if (keyword) {
    LI_where.push('(p.name LIKE ? OR p.subtitle LIKE ? OR p.tags LIKE ?)');
    const LI_like = `%${keyword}%`;
    LI_params.push(LI_like, LI_like, LI_like);
  }
  if (minPrice !== null && minPrice !== undefined && minPrice !== '') {
    LI_where.push('p.price >= ?');
    LI_params.push(Number(minPrice));
  }
  if (maxPrice !== null && maxPrice !== undefined && maxPrice !== '') {
    LI_where.push('p.price <= ?');
    LI_params.push(Number(maxPrice));
  }

  const LI_whereSql = LI_where.length ? `WHERE ${LI_where.join(' AND ')}` : '';
  const LI_orderSql = LI_SORTS[sort] || LI_SORTS.newest;

  const [LI_countRows] = await LI_pool.query(
    `SELECT COUNT(*) AS total FROM LI_product p
     LEFT JOIN LI_category c ON c.id = p.category_id ${LI_whereSql}`,
    LI_params
  );

  const [LI_rows] = await LI_pool.query(
    `SELECT ${LI_FIELDS} FROM LI_product p
     LEFT JOIN LI_category c ON c.id = p.category_id
     ${LI_whereSql} ORDER BY ${LI_orderSql} LIMIT ?, ?`,
    [...LI_params, offset, pageSize]
  );

  return { list: LI_rows, total: LI_countRows[0].total };
}

async function LI_getProductById(id) {
  const [LI_rows] = await LI_pool.query(
    `SELECT ${LI_FIELDS} FROM LI_product p
     LEFT JOIN LI_category c ON c.id = p.category_id WHERE p.id = ?`,
    [id]
  );
  return LI_rows[0] || null;
}

async function LI_getRelatedProducts(categoryId, excludeId, limit = 4) {
  const [LI_rows] = await LI_pool.query(
    `SELECT ${LI_FIELDS} FROM LI_product p
     LEFT JOIN LI_category c ON c.id = p.category_id
     WHERE p.category_id = ? AND p.id <> ? AND p.status = 1
     ORDER BY p.sales DESC LIMIT ?`,
    [categoryId, excludeId, limit]
  );
  return LI_rows;
}

async function LI_createProduct(data) {
  const [LI_result] = await LI_pool.query(
    `INSERT INTO LI_product
     (category_id, name, subtitle, price, original_price, image, gallery, description, specs, tags, stock, rating, sales, is_featured, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.category_id, data.name, data.subtitle, data.price, data.original_price,
      data.image, data.gallery, data.description, data.specs, data.tags,
      data.stock, data.rating, data.sales, data.is_featured, data.status
    ]
  );
  return LI_result.insertId;
}

async function LI_updateProduct(id, data) {
  const [LI_result] = await LI_pool.query(
    `UPDATE LI_product SET category_id = ?, name = ?, subtitle = ?, price = ?, original_price = ?,
     image = ?, gallery = ?, description = ?, specs = ?, tags = ?, stock = ?, rating = ?,
     sales = ?, is_featured = ?, status = ? WHERE id = ?`,
    [
      data.category_id, data.name, data.subtitle, data.price, data.original_price,
      data.image, data.gallery, data.description, data.specs, data.tags,
      data.stock, data.rating, data.sales, data.is_featured, data.status, id
    ]
  );
  return LI_result.affectedRows;
}

async function LI_deleteProduct(id) {
  const [LI_result] = await LI_pool.query('DELETE FROM LI_product WHERE id = ?', [id]);
  return LI_result.affectedRows;
}

module.exports = {
  LI_listProducts,
  LI_getProductById,
  LI_getRelatedProducts,
  LI_createProduct,
  LI_updateProduct,
  LI_deleteProduct
};
