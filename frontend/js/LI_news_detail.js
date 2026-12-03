/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 新闻详情页脚本：按 URL id 加载正文与更多新闻
 */
(function () {
  'use strict';

  var LI_newsId = Number(window.LI_UI.param('id')) || 0;

  function LI_formatDate(value) {
    if (!value) return '';
    return String(value).replace('T', ' ').replace('Z', '').slice(0, 16);
  }

  function LI_showError(message) {
    document.getElementById('LI_article').innerHTML = [
      '<div class="LI_empty">',
      '  <p>' + window.LI_UI.escape(message) + '</p>',
      '  <div class="LI_links"><a class="LI_link" href="news.html">返回新闻室</a></div>',
      '</div>'
    ].join('');
  }

  function LI_renderNews(news) {
    document.title = news.title + ' · Apple 官网（模仿）· 李佳明 24001010216';
    document.getElementById('LI_article_crumb_title').textContent = news.title;
    document.getElementById('LI_article_tag').textContent = news.category || 'Newsroom';
    document.getElementById('LI_article_title').textContent = news.title;
    document.getElementById('LI_article_meta').innerHTML = [
      '<span><svg class="LI_icon"><use href="images/LI_icons.svg#LI_icon_user"></use></svg>' +
        window.LI_UI.escape(news.author || 'Apple 新闻室') + '</span>',
      '<span><svg class="LI_icon"><use href="images/LI_icons.svg#LI_icon_clock"></use></svg>' +
        LI_formatDate(news.created_at) + '</span>',
      '<span><svg class="LI_icon"><use href="images/LI_icons.svg#LI_icon_news"></use></svg>阅读 ' +
        news.views + '</span>'
    ].join('');

    var LI_cover = document.getElementById('LI_article_cover');
    if (news.cover) {
      LI_cover.src = news.cover;
      LI_cover.alt = news.title;
    } else {
      LI_cover.hidden = true;
    }

    var LI_paragraphs = String(news.content || news.summary || '暂无正文内容。')
      .split(/\r?\n/).filter(function (line) { return line.trim(); });
    document.getElementById('LI_article_content').innerHTML = LI_paragraphs.map(function (line) {
      return '<p>' + window.LI_UI.escape(line.trim()) + '</p>';
    }).join('');
  }

  function LI_loadRelated() {
    window.LI_API.get('/news?page=1&pageSize=6')
      .then(function (data) {
        var LI_box = document.getElementById('LI_article_related');
        var LI_list = data.list.filter(function (item) {
          return Number(item.id) !== LI_newsId;
        }).slice(0, 4);
        if (!LI_list.length) {
          LI_box.innerHTML = '<p class="LI_empty">暂无更多新闻</p>';
          return;
        }
        LI_box.innerHTML = LI_list.map(function (item) {
          return [
            '<a class="LI_article_related_item" href="news-detail.html?id=' + item.id + '">',
            '  <img src="' + window.LI_UI.escape(item.cover) + '" alt="' + window.LI_UI.escape(item.title) + '" />',
            '  <span>' + window.LI_UI.escape(item.title) + '</span>',
            '</a>'
          ].join('');
        }).join('');
      })
      .catch(function (LI_err) {
        console.error('[LI_news_detail] 更多新闻加载失败：', LI_err);
        document.getElementById('LI_article_related').innerHTML =
          '<p class="LI_empty">更多新闻加载失败</p>';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!LI_newsId) {
      LI_showError('缺少新闻 ID，请从新闻室进入');
      return;
    }
    window.LI_API.get('/news/' + LI_newsId)
      .then(function (news) {
        LI_renderNews(news);
        LI_loadRelated();
      })
      .catch(function (LI_err) {
        console.error('[LI_news_detail] 新闻加载失败：', LI_err);
        LI_showError('新闻加载失败：' + LI_err.message);
      });
  });
})();
