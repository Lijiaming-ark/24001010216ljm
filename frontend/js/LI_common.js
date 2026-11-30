/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 公共脚本：全局导航、页脚、搜索浮层、滚动效果、提示与工具函数
 */
(function () {
  'use strict';

  function LI_icon(name, cls) {
    return '<svg class="LI_icon ' + (cls || '') + '" aria-hidden="true"><use href="images/LI_icons.svg#LI_icon_' + name + '"></use></svg>';
  }

  function LI_escape(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function LI_price(value) {
    var LI_num = Number(value || 0);
    return '¥' + LI_num.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  function LI_param(name) {
    return new URLSearchParams(window.location.search).get(name) || '';
  }

  function LI_toast(message) {
    var LI_el = document.getElementById('LI_toast');
    if (!LI_el) {
      LI_el = document.createElement('div');
      LI_el.id = 'LI_toast';
      LI_el.className = 'LI_toast';
      document.body.appendChild(LI_el);
    }
    LI_el.textContent = message;
    LI_el.classList.add('LI_is_show');
    window.clearTimeout(LI_el._LI_timer);
    LI_el._LI_timer = window.setTimeout(function () {
      LI_el.classList.remove('LI_is_show');
    }, 2200);
  }

  var LI_NAV_LINKS = [
    { text: 'iPhone', href: 'store.html?categorySlug=iphone' },
    { text: 'Mac', href: 'store.html?categorySlug=mac' },
    { text: 'iPad', href: 'store.html?categorySlug=ipad' },
    { text: 'Watch', href: 'store.html?categorySlug=watch' },
    { text: 'AirPods', href: 'store.html?categorySlug=airpods' },
    { text: 'Vision', href: 'store.html?categorySlug=vision' },
    { text: '配件', href: 'store.html?categorySlug=accessories' },
    { text: '技术支持', href: 'support.html' },
    { text: '零售店', href: 'stores.html' }
  ];

  function LI_renderHeader() {
    var LI_slot = document.getElementById('LI_header');
    if (!LI_slot) return;
    var LI_user = window.LI_API.getUser();
    var LI_links = LI_NAV_LINKS.map(function (item) {
      var LI_active = window.location.pathname.indexOf(item.href.split('?')[0]) > -1 && item.href.indexOf('?') === -1;
      return '<li><a class="LI_nav_link' + (LI_active ? ' LI_is_active' : '') + '" href="' + item.href + '">' + item.text + '</a></li>';
    }).join('');

    LI_slot.innerHTML = [
      '<header class="LI_nav" id="LI_nav">',
      '  <div class="LI_nav_inner">',
      '    <a class="LI_nav_brand" href="index.html" aria-label="Apple 首页">' + LI_icon('logo') + '</a>',
      '    <ul class="LI_nav_links">' + LI_links + '</ul>',
      '    <div class="LI_nav_icons">',
      '      <button class="LI_nav_icon_btn" id="LI_search_open" aria-label="搜索">' + LI_icon('search') + '</button>',
      '      <a class="LI_nav_icon_btn" href="account.html" aria-label="我的账户">' + LI_icon('bag') + '</a>',
      '      <a class="LI_nav_icon_btn" href="' + (LI_user ? 'account.html' : 'login.html') + '" aria-label="账户">' + LI_icon('user') + '</a>',
      '    </div>',
      '  </div>',
      '</header>'
    ].join('');

    LI_buildSearchOverlay();
    LI_bindNav();
  }

  function LI_buildSearchOverlay() {
    if (document.getElementById('LI_search_overlay')) return;
    var LI_overlay = document.createElement('div');
    LI_overlay.id = 'LI_search_overlay';
    LI_overlay.className = 'LI_search_overlay';
    var LI_hots = ['iPhone 17 Pro', 'MacBook Pro', 'iPad', 'Apple Watch', 'AirPods Pro'].map(function (word) {
      return '<a href="store.html?keyword=' + encodeURIComponent(word) + '">' + word + '</a>';
    }).join('');
    LI_overlay.innerHTML = [
      '<div class="LI_search_panel">',
      '  <div class="LI_search_row">',
      '    ' + LI_icon('search'),
      '    <input class="LI_search_input" id="LI_search_input" type="text" placeholder="搜索产品，按 Enter 开始" />',
      '    <button class="LI_nav_icon_btn" id="LI_search_close" aria-label="关闭">' + LI_icon('close') + '</button>',
      '  </div>',
      '  <div class="LI_search_hint">热门搜索</div>',
      '  <div class="LI_search_hot">' + LI_hots + '</div>',
      '</div>'
    ].join('');
    document.body.appendChild(LI_overlay);

    LI_overlay.addEventListener('click', function (e) {
      if (e.target === LI_overlay) LI_closeSearch();
    });
    document.getElementById('LI_search_close').addEventListener('click', LI_closeSearch);
    document.getElementById('LI_search_input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var LI_keyword = this.value.trim();
        if (LI_keyword) {
          window.location.href = 'store.html?keyword=' + encodeURIComponent(LI_keyword);
        }
      }
    });
  }

  function LI_openSearch() {
    var LI_overlay = document.getElementById('LI_search_overlay');
    if (!LI_overlay) return;
    LI_overlay.classList.add('LI_is_open');
    var LI_input = document.getElementById('LI_search_input');
    if (LI_input) {
      LI_input.value = '';
      window.setTimeout(function () { LI_input.focus(); }, 80);
    }
  }

  function LI_closeSearch() {
    var LI_overlay = document.getElementById('LI_search_overlay');
    if (LI_overlay) LI_overlay.classList.remove('LI_is_open');
  }

  function LI_bindNav() {
    var LI_openBtn = document.getElementById('LI_search_open');
    if (LI_openBtn) LI_openBtn.addEventListener('click', LI_openSearch);

    var LI_nav = document.getElementById('LI_nav');
    function LI_onScroll() {
      if (!LI_nav) return;
      LI_nav.classList.toggle('LI_nav_scrolled', window.scrollY > 8);
    }
    window.addEventListener('scroll', LI_onScroll, { passive: true });
    LI_onScroll();

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') LI_closeSearch();
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        LI_openSearch();
      }
    });
  }

  var LI_FOOTER_COLS = [
    {
      title: '选购与了解',
      links: [
        ['iPhone', 'store.html?categorySlug=iphone'],
        ['Mac', 'store.html?categorySlug=mac'],
        ['iPad', 'store.html?categorySlug=ipad'],
        ['Apple Watch', 'store.html?categorySlug=watch'],
        ['AirPods', 'store.html?categorySlug=airpods'],
        ['Vision', 'store.html?categorySlug=vision']
      ]
    },
    {
      title: '服务与支持',
      links: [
        ['技术支持', 'support.html'],
        ['零售店', 'stores.html'],
        ['以旧换新', 'trade-in.html'],
        ['新闻室', 'news.html'],
        ['产品列表', 'store.html']
      ]
    },
    {
      title: '账户',
      links: [
        ['登录', 'login.html'],
        ['注册', 'register.html'],
        ['我的账户', 'account.html'],
        ['我的订单', 'account.html#orders'],
        ['我的收藏', 'account.html#favorites']
      ]
    },
    {
      title: '关于本站',
      links: [
        ['页面导航', 'index.html#sitemap'],
        ['管理后台', 'admin/login.html'],
        ['GitHub 仓库', 'https://github.com/Lijiaming-ark/24001010216ljm/tree/apple-web']
      ]
    }
  ];

  function LI_renderFooter() {
    var LI_slot = document.getElementById('LI_footer');
    if (!LI_slot) return;
    var LI_cols = LI_FOOTER_COLS.map(function (col) {
      var LI_items = col.links.map(function (link) {
        return '<li><a href="' + link[1] + '">' + link[0] + '</a></li>';
      }).join('');
      return '<div class="LI_footer_col"><h4>' + col.title + '</h4><ul>' + LI_items + '</ul></div>';
    }).join('');

    LI_slot.innerHTML = [
      '<footer class="LI_footer">',
      '  <div class="LI_container">',
      '    <div class="LI_footer_cols">' + LI_cols + '</div>',
      '    <div class="LI_footer_bottom">',
      '      <span>本站为「高级网页设计 I」课程作业，模仿 Apple 官网实现，与 Apple Inc. 无关联。</span>',
      '      <span>姓名：李佳明 · 学号：24001010216 · 项目类别：模仿</span>',
      '    </div>',
      '  </div>',
      '</footer>'
    ].join('');
  }

  function LI_initReveal() {
    var LI_items = document.querySelectorAll('.LI_reveal');
    if (!LI_items.length) return;
    if (!('IntersectionObserver' in window)) {
      LI_items.forEach(function (el) { el.classList.add('LI_is_visible'); });
      return;
    }
    var LI_observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('LI_is_visible');
          LI_observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    LI_items.forEach(function (el) { LI_observer.observe(el); });
  }

  function LI_requireLogin() {
    if (window.LI_API.getToken()) return true;
    LI_toast('请先登录后再操作');
    window.setTimeout(function () {
      var LI_back = window.location.pathname.split('/').pop() + window.location.search;
      window.location.href = 'login.html?redirect=' + encodeURIComponent(LI_back || 'index.html');
    }, 800);
    return false;
  }

  window.LI_UI = {
    icon: LI_icon,
    escape: LI_escape,
    price: LI_price,
    param: LI_param,
    toast: LI_toast,
    openSearch: LI_openSearch,
    requireLogin: LI_requireLogin,
    renderHeader: LI_renderHeader,
    renderFooter: LI_renderFooter
  };
  window.LI_toast = LI_toast;

  document.addEventListener('DOMContentLoaded', function () {
    LI_renderHeader();
    LI_renderFooter();
    LI_initReveal();
  });
})();
