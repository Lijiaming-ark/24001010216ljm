/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 新闻室列表页脚本：关键字搜索、分页
 */
(function () {
  'use strict';

  var LI_state = { page: 1, pageSize: 6, keyword: '' };

  function LI_pageNumbers(current, total) {
    var LI_pages = [];
    var LI_start = Math.max(1, current - 2);
    var LI_end = Math.min(total, current + 2);
    if (LI_start > 1) {
      LI_pages.push(1);
      if (LI_start > 2) LI_pages.push('...');
    }
    for (var LI_i = LI_start; LI_i <= LI_end; LI_i += 1) LI_pages.push(LI_i);
    if (LI_end < total) {
      if (LI_end < total - 1) LI_pages.push('...');
      LI_pages.push(total);
    }
    return LI_pages;
  }

  function LI_renderPagination(data) {
    var LI_box = document.getElementById('LI_news_pagination');
    var LI_totalPages = data.totalPages || Math.ceil(data.total / data.pageSize) || 1;
    if (LI_totalPages <= 1) {
      LI_box.innerHTML = '';
      return;
    }
    var LI_html = ['<button class="LI_page_btn" type="button" data-page="' + (LI_state.page - 1) + '"' +
      (LI_state.page <= 1 ? ' disabled' : '') + '>上一页</button>'];
    LI_pageNumbers(LI_state.page, LI_totalPages).forEach(function (num) {
      if (num === '...') {
        LI_html.push('<span class="LI_page_btn" aria-hidden="true">…</span>');
      } else {
        LI_html.push('<button class="LI_page_btn' + (num === LI_state.page ? ' LI_is_current' : '') +
          '" type="button" data-page="' + num + '">' + num + '</button>');
      }
    });
    LI_html.push('<button class="LI_page_btn" type="button" data-page="' + (LI_state.page + 1) + '"' +
      (LI_state.page >= LI_totalPages ? ' disabled' : '') + '>下一页</button>');
    LI_box.innerHTML = LI_html.join('');
  }

  function LI_loadNews() {
    var LI_box = document.getElementById('LI_news_list');
    var LI_count = document.getElementById('LI_news_count');
    LI_box.innerHTML = '<p class="LI_empty">正在加载新闻…</p>';
    LI_count.textContent = '加载中…';

    var LI_query = 'page=' + LI_state.page + '&pageSize=' + LI_state.pageSize;
    if (LI_state.keyword) LI_query += '&keyword=' + encodeURIComponent(LI_state.keyword);

    window.LI_API.get('/news?' + LI_query)
      .then(function (data) {
        LI_count.textContent = '共 ' + data.total + ' 条新闻' +
          (LI_state.keyword ? '（关键字：' + LI_state.keyword + '）' : '');
        if (!data.list.length) {
          LI_box.innerHTML = '<div class="LI_empty">没有找到相关新闻<div class="LI_links">' +
            '<a class="LI_link" href="news.html">查看全部新闻</a></div></div>';
          LI_renderPagination(data);
          return;
        }
        LI_box.innerHTML = data.list.map(function (item, index) {
          return [
            '<a class="LI_news_item" style="animation-delay:' + (index * 60) + 'ms" href="news-detail.html?id=' + item.id + '">',
            '  <img class="LI_news_item_img" src="' + window.LI_UI.escape(item.cover) +
              '" alt="' + window.LI_UI.escape(item.title) + '" />',
            '  <div class="LI_news_item_body">',
            '    <span class="LI_news_item_tag">' + window.LI_UI.escape(item.category) + ' · ' +
              window.LI_UI.escape(String(item.created_at).slice(0, 10)) + '</span>',
            '    <h2 class="LI_news_item_title">' + window.LI_UI.escape(item.title) + '</h2>',
            '    <p class="LI_news_item_summary">' + window.LI_UI.escape(item.summary) + '</p>',
            '    <span class="LI_news_item_meta">' + window.LI_UI.escape(item.author || 'Apple 新闻室') +
              ' · 阅读 ' + item.views + '</span>',
            '  </div>',
            '</a>'
          ].join('');
        }).join('');
        LI_renderPagination(data);
      })
      .catch(function (LI_err) {
        console.error('[LI_news] 新闻加载失败：', LI_err);
        LI_count.textContent = '共 0 条新闻';
        LI_box.innerHTML = '<p class="LI_empty">新闻加载失败，请确认后端服务已启动</p>';
      });
  }

  function LI_bindEvents() {
    document.getElementById('LI_news_search_form').addEventListener('submit', function (e) {
      e.preventDefault();
      LI_state.keyword = document.getElementById('LI_news_keyword').value.trim();
      LI_state.page = 1;
      LI_loadNews();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.getElementById('LI_news_pagination').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('.LI_page_btn');
      if (!LI_btn || LI_btn.disabled) return;
      var LI_page = Number(LI_btn.dataset.page);
      if (!LI_page || LI_page === LI_state.page) return;
      LI_state.page = LI_page;
      LI_loadNews();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var LI_keyword = window.LI_UI.param('keyword');
    if (LI_keyword) {
      LI_state.keyword = LI_keyword;
      document.getElementById('LI_news_keyword').value = LI_keyword;
    }
    LI_bindEvents();
    LI_loadNews();
  });
})();
