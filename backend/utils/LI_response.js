/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 统一响应与分页工具
 */
function LI_ok(res, data = null, msg = '操作成功') {
  res.json({ code: 0, msg, data });
}

function LI_fail(res, msg = '操作失败', code = 1, httpStatus = 200) {
  res.status(httpStatus).json({ code, msg, data: null });
}

function LI_pager(query) {
  const LI_page = Math.max(1, parseInt(query.page, 10) || 1);
  const LI_pageSize = Math.min(50, Math.max(1, parseInt(query.pageSize, 10) || 8));
  return { LI_page, LI_pageSize, LI_offset: (LI_page - 1) * LI_pageSize };
}

function LI_pageResult(list, total, page, pageSize) {
  return {
    list,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize) || 1
  };
}

module.exports = { LI_ok, LI_fail, LI_pager, LI_pageResult };
