/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 新闻与门店控制器
 */
const LI_newsModel = require('../models/LI_news.model');
const { LI_ok, LI_fail, LI_pager, LI_pageResult } = require('../utils/LI_response');

const LI_listNews = async (req, res) => {
  const { LI_page, LI_pageSize, LI_offset } = LI_pager(req.query);
  const LI_result = await LI_newsModel.LI_listNews({
    keyword: String(req.query.keyword || '').trim(),
    offset: LI_offset,
    pageSize: LI_pageSize
  });
  LI_ok(res, LI_pageResult(LI_result.list, LI_result.total, LI_page, LI_pageSize));
};

const LI_getNewsDetail = async (req, res) => {
  const LI_id = Number(req.params.id);
  if (!LI_id) {
    return LI_fail(res, '新闻 ID 不合法', 400, 400);
  }
  const LI_news = await LI_newsModel.LI_getNewsById(LI_id);
  if (!LI_news) {
    return LI_fail(res, '新闻不存在', 404, 404);
  }
  LI_ok(res, LI_news);
};

const LI_listStores = async (req, res) => {
  const LI_rows = await LI_newsModel.LI_listStores({
    keyword: String(req.query.keyword || '').trim()
  });
  LI_ok(res, LI_rows);
};

module.exports = { LI_listNews, LI_getNewsDetail, LI_listStores };
