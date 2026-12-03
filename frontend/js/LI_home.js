/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：推荐产品轮播、新闻加载、页面导航渲染
 */
(function () {
  'use strict';

  var LI_SITE_PAGES = [
    { name: '首页', href: 'index.html', desc: '一级页面' },
    { name: '产品列表', href: 'store.html', desc: '二级页面' },
    { name: '产品详情', href: 'detail.html?id=1', desc: '三级页面 · URL 传参' },
    { name: '登录', href: 'login.html', desc: '账户' },
    { name: '注册', href: 'register.html', desc: '账户' },
    { name: '我的账户', href: 'account.html', desc: '个人设置' },
    { name: '新闻室', href: 'news.html', desc: '列表页' },
    { name: '新闻详情', href: 'news-detail.html?id=1', desc: '详情页' },
    { name: '技术支持', href: 'support.html', desc: '服务' },
    { name: '零售店', href: 'stores.html', desc: '门店' },
    { name: '以旧换新', href: 'trade-in.html', desc: '服务工具' },
    { name: '后台登录', href: 'admin/login.html', desc: '独立计算 · 需管理员' },
    { name: '后台仪表盘', href: 'admin/index.html', desc: '管理后台' },
    { name: '商品管理', href: 'admin/products.html', desc: '管理后台' },
    { name: '订单管理', href: 'admin/orders.html', desc: '管理后台' },
    { name: '用户管理', href: 'admin/users.html', desc: '管理后台' },
    { name: '评论管理', href: 'admin/comments.html', desc: '管理后台' }
  ];

  function LI_renderSitemap() {
    var LI_box = document.getElementById('LI_sitemap');
    if (!LI_box) return;
    LI_box.innerHTML = LI_SITE_PAGES.map(function (page) {
      return '<a class="LI_sitemap_item" href="' + page.href + '">' + page.name +
        '<span>' + page.desc + '</span></a>';
    }).join('');
  }

  function LI_productCard(product) {
    var LI_UI = window.LI_UI;
    return [
      '<a class="LI_product_card" href="detail.html?id=' + product.id + '">',
      '  <img class="LI_product_card_img" src="' + LI_UI.escape(product.image) + '" alt="' + LI_UI.escape(product.name) + '" />',
      '  <h3 class="LI_product_name">' + LI_UI.escape(product.name) + '</h3>',
      '  <p class="LI_product_sub">' + LI_UI.escape(product.subtitle) + '</p>',
      '  <div class="LI_product_meta">' + LI_UI.icon('star', 'LI_star') + ' ' + LI_UI.escape(product.rating) + ' · 已售 ' + product.sales + '</div>',
      '  <p class="LI_product_price">' + LI_UI.price(product.price) + '</p>',
      '</a>'
    ].join('');
  }

  function LI_initCarousel(list) {
    var LI_track = document.getElementById('LI_featured_track');
    var LI_prev = document.getElementById('LI_carousel_prev');
    var LI_next = document.getElementById('LI_carousel_next');
    if (!LI_track) return;

    LI_track.innerHTML = list.map(LI_productCard).join('');

    var LI_index = 0;
    var LI_timer = null;

    function LI_perView() {
      if (window.innerWidth <= 620) return 1;
      if (window.innerWidth <= 900) return 2;
      return 3;
    }

    function LI_maxIndex() {
      return Math.max(0, list.length - LI_perView());
    }

    function LI_update() {
      var LI_cards = LI_track.children;
      if (!LI_cards.length) return;
      var LI_gap = 18;
      var LI_cardWidth = LI_cards[0].getBoundingClientRect().width;
      LI_index = Math.min(LI_index, LI_maxIndex());
      LI_track.style.transform = 'translateX(' + (-(LI_cardWidth + LI_gap) * LI_index) + 'px)';
      LI_prev.disabled = LI_index <= 0;
      LI_next.disabled = LI_index >= LI_maxIndex();
    }

    function LI_play() {
      window.clearInterval(LI_timer);
      LI_timer = window.setInterval(function () {
        LI_index = LI_index >= LI_maxIndex() ? 0 : LI_index + 1;
        LI_update();
      }, 5000);
    }

    LI_prev.addEventListener('click', function () {
      LI_index = Math.max(0, LI_index - 1);
      LI_update();
    });
    LI_next.addEventListener('click', function () {
      LI_index = Math.min(LI_maxIndex(), LI_index + 1);
      LI_update();
    });
    document.getElementById('LI_featured_carousel').addEventListener('mouseenter', function () {
      window.clearInterval(LI_timer);
    });
    document.getElementById('LI_featured_carousel').addEventListener('mouseleave', LI_play);
    window.addEventListener('resize', LI_update);

    LI_update();
    LI_play();
  }

  function LI_loadFeatured() {
    if (!document.getElementById('LI_featured_track')) return;
    window.LI_API.get('/products/featured')
      .then(function (list) {
        if (!list || !list.length) {
          document.getElementById('LI_featured_track').innerHTML = '<p class="LI_empty">暂无推荐产品</p>';
          return;
        }
        LI_initCarousel(list);
      })
      .catch(function (err) {
        console.error('[LI_home] 推荐产品加载失败：', err);
        document.getElementById('LI_featured_track').innerHTML = '<p class="LI_empty">推荐产品加载失败，请确认后端服务已启动</p>';
      });
  }

  function LI_loadNews() {
    if (!document.getElementById('LI_home_news')) return;
    window.LI_API.get('/news?page=1&pageSize=3')
      .then(function (data) {
        var LI_box = document.getElementById('LI_home_news');
        if (!data.list.length) {
          LI_box.innerHTML = '<p class="LI_empty">暂无新闻</p>';
          return;
        }
        LI_box.innerHTML = data.list.map(function (item) {
          var LI_UI = window.LI_UI;
          return [
            '<a class="LI_news_card LI_reveal" href="news-detail.html?id=' + item.id + '">',
            '  <img class="LI_news_card_img" src="' + LI_UI.escape(item.cover) + '" alt="' + LI_UI.escape(item.title) + '" />',
            '  <div class="LI_news_card_body">',
            '    <span class="LI_news_tag">' + LI_UI.escape(item.category) + ' · ' + LI_UI.escape(item.created_at.slice(0, 10)) + '</span>',
            '    <h3 class="LI_news_card_title">' + LI_UI.escape(item.title) + '</h3>',
            '    <p class="LI_news_card_summary">' + LI_UI.escape(item.summary) + '</p>',
            '  </div>',
            '</a>'
          ].join('');
        }).join('');
        window.LI_UI.renderHeader && null;
        if (window.IntersectionObserver) {
          LI_box.querySelectorAll('.LI_reveal').forEach(function (el) { el.classList.add('LI_is_visible'); });
        }
      })
      .catch(function (err) {
        console.error('[LI_home] 新闻加载失败：', err);
        document.getElementById('LI_home_news').innerHTML = '<p class="LI_empty">新闻加载失败，请确认后端服务已启动</p>';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    LI_renderSitemap();
    LI_loadFeatured();
    LI_loadNews();
  });
})();
