/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-12-03 | 大模型：豆包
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

  // 对齐 Apple 官网顶部导航的分类顺序（Apple 标志单独渲染在左侧）
  var LI_NAV_MENU = [
    { text: '商店', href: 'store.html', panel: { title: '商店', links: [['商店首页', 'store.html'], ['选购全部产品', 'store.html'], ['Apple Trade In 换购计划', 'trade-in.html'], ['订单状态', 'account.html#orders'], ['购物帮助', 'support.html']] } },
    { text: 'Mac', href: 'store.html?categorySlug=mac', panel: { title: '探索 Mac', links: [['探索全部 Mac', 'store.html?categorySlug=mac'], ['MacBook Neo', 'store.html?categorySlug=mac'], ['MacBook Air', 'store.html?categorySlug=mac'], ['MacBook Pro', 'store.html?categorySlug=mac'], ['iMac', 'store.html?categorySlug=mac'], ['选购 Mac', 'store.html?categorySlug=mac']] } },
    { text: 'iPad', href: 'store.html?categorySlug=ipad', panel: { title: '探索 iPad', links: [['探索全部 iPad', 'store.html?categorySlug=ipad'], ['iPad Pro', 'store.html?categorySlug=ipad'], ['iPad Air', 'store.html?categorySlug=ipad'], ['iPad', 'store.html?categorySlug=ipad'], ['iPad mini', 'store.html?categorySlug=ipad'], ['选购 iPad', 'store.html?categorySlug=ipad']] } },
    { text: 'iPhone', href: 'store.html?categorySlug=iphone', panel: { title: '探索 iPhone', links: [['探索全部 iPhone', 'store.html?categorySlug=iphone'], ['iPhone Duo', 'store.html?categorySlug=iphone'], ['iPhone 18 Pro', 'store.html?categorySlug=iphone'], ['iPhone Air', 'store.html?categorySlug=iphone'], ['iPhone 17', 'store.html?categorySlug=iphone'], ['选购 iPhone', 'store.html?categorySlug=iphone']] } },
    { text: 'Watch', href: 'store.html?categorySlug=watch', panel: { title: '探索 Watch', links: [['探索全部 Apple Watch', 'store.html?categorySlug=watch'], ['Apple Watch Series 12', 'store.html?categorySlug=watch'], ['Apple Watch Ultra 3', 'store.html?categorySlug=watch'], ['表带', 'store.html?categorySlug=accessories'], ['选购 Apple Watch', 'store.html?categorySlug=watch']] } },
    { text: 'Vision', href: 'store.html?categorySlug=vision', panel: { title: '探索 Vision', links: [['探索 Apple Vision Pro', 'store.html?categorySlug=vision'], ['选购 Apple Vision Pro', 'store.html?categorySlug=vision']] } },
    { text: 'AirPods', href: 'store.html?categorySlug=airpods', panel: { title: '探索 AirPods', links: [['探索全部 AirPods', 'store.html?categorySlug=airpods'], ['AirPods Pro 3', 'store.html?categorySlug=airpods'], ['AirPods Max', 'store.html?categorySlug=airpods'], ['选购 AirPods', 'store.html?categorySlug=airpods']] } },
    { text: '家居', href: 'store.html?categorySlug=accessories', panel: { title: '家居', links: [['HomePod', 'store.html?categorySlug=accessories'], ['配件', 'store.html?categorySlug=accessories'], ['Apple Store 零售店', 'stores.html']] } },
    { text: '娱乐', href: 'news.html', panel: { title: '娱乐', links: [['Newsroom', 'news.html'], ['Apple Store 活动', 'stores.html'], ['Apple Trade In 换购计划', 'trade-in.html']] } },
    { text: '配件', href: 'store.html?categorySlug=accessories', panel: { title: '配件', links: [['选购全部配件', 'store.html?categorySlug=accessories'], ['MagSafe 充电器', 'store.html?categorySlug=accessories'], ['保护壳', 'store.html?categorySlug=accessories']] } },
    { text: '技术支持', href: 'support.html', panel: { title: '支持', links: [['Apple 支持', 'support.html'], ['保修与维修', 'support.html'], ['Apple Store 零售店', 'stores.html'], ['联系我们', 'support.html']] } }
  ];

  function LI_renderHeader() {
    var LI_slot = document.getElementById('LI_header');
    if (!LI_slot) return;
    var LI_user = window.LI_API.getUser();
    var LI_links = LI_NAV_MENU.map(function (item, index) {
      var LI_path = item.href.split('?')[0];
      var LI_active = window.location.pathname.indexOf(LI_path) > -1 && item.href.indexOf('?') === -1;
      return '<li><a class="LI_nav_link' + (LI_active ? ' LI_is_active' : '') + '"' +
        ' data-panel="' + index + '" href="' + item.href + '">' + item.text + '</a></li>';
    }).join('');

    LI_slot.innerHTML = [
      '<header class="LI_nav" id="LI_nav">',
      '  <div class="LI_nav_inner">',
      '    <a class="LI_nav_brand" href="index.html" aria-label="Apple 首页">' + LI_icon('logo') + '</a>',
      '    <ul class="LI_nav_links">' + LI_links + '</ul>',
      '    <div class="LI_nav_icons">',
      '      <button class="LI_nav_icon_btn" id="LI_search_open" aria-label="搜索 apple.com.cn">' + LI_icon('search') + '</button>',
      '      <a class="LI_nav_icon_btn" href="' + (LI_user ? 'account.html#orders' : 'login.html') + '" aria-label="购物袋">' + LI_icon('bag') + '</a>',
      '    </div>',
      '  </div>',
      '  <div class="LI_flyout" id="LI_flyout"><div class="LI_flyout_inner" id="LI_flyout_inner"></div></div>',
      '</header>'
    ].join('');

    LI_buildSearchOverlay();
    LI_bindNav();
  }

  function LI_flyoutHtml(panel) {
    var LI_items = panel.links.map(function (link) {
      return '<li><a href="' + link[1] + '">' + link[0] + '</a></li>';
    }).join('');
    return '<div class="LI_flyout_col">' +
      '<h5>' + panel.title + '</h5>' +
      '<ul>' + LI_items + '</ul>' +
      '</div>';
  }

  function LI_openFlyout(index) {
    var LI_menu = LI_NAV_MENU[index];
    var LI_box = document.getElementById('LI_flyout');
    var LI_inner = document.getElementById('LI_flyout_inner');
    if (!LI_menu || !LI_box || !LI_inner) return;
    LI_inner.innerHTML = LI_flyoutHtml(LI_menu.panel);
    LI_box.classList.add('LI_is_open');
  }

  function LI_closeFlyout() {
    var LI_box = document.getElementById('LI_flyout');
    if (LI_box) LI_box.classList.remove('LI_is_open');
  }

  function LI_buildSearchOverlay() {
    if (document.getElementById('LI_search_overlay')) return;
    var LI_overlay = document.createElement('div');
    LI_overlay.id = 'LI_search_overlay';
    LI_overlay.className = 'LI_search_overlay';
    var LI_hots = ['iPhone Duo', 'iPhone 18 Pro', 'MacBook Neo', 'Apple Watch Series 12', 'AirPods Pro 3'].map(function (word) {
      return '<a href="store.html?keyword=' + encodeURIComponent(word) + '">' + word + '</a>';
    }).join('');
    LI_overlay.innerHTML = [
      '<div class="LI_search_panel">',
      '  <div class="LI_search_row">',
      '    ' + LI_icon('search'),
      '    <input class="LI_search_input" id="LI_search_input" type="text" placeholder="搜索 apple.com.cn" />',
      '    <button class="LI_nav_icon_btn" id="LI_search_close" aria-label="关闭">' + LI_icon('close') + '</button>',
      '  </div>',
      '  <div class="LI_search_hint">快速链接</div>',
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

    // 悬停/聚焦展开 Apple 风格大菜单
    if (LI_nav) {
      LI_nav.querySelectorAll('.LI_nav_link[data-panel]').forEach(function (LI_link) {
        var LI_index = Number(LI_link.dataset.panel);
        LI_link.addEventListener('mouseenter', function () { LI_openFlyout(LI_index); });
        LI_link.addEventListener('focus', function () { LI_openFlyout(LI_index); });
      });
      LI_nav.addEventListener('mouseleave', LI_closeFlyout);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { LI_closeSearch(); LI_closeFlyout(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        LI_openSearch();
      }
    });
  }

  var LI_FOOTER_COLS = [
    {
      title: '选购及了解',
      links: [
        ['商店', 'store.html'],
        ['Mac', 'store.html?categorySlug=mac'],
        ['iPad', 'store.html?categorySlug=ipad'],
        ['iPhone', 'store.html?categorySlug=iphone'],
        ['Watch', 'store.html?categorySlug=watch'],
        ['Vision', 'store.html?categorySlug=vision'],
        ['AirPods', 'store.html?categorySlug=airpods'],
        ['家居', 'store.html?categorySlug=accessories'],
        ['娱乐', 'news.html'],
        ['配件', 'store.html?categorySlug=accessories'],
        ['礼品卡', 'store.html']
      ]
    },
    {
      title: '账户',
      links: [
        ['管理你的 Apple 账户', 'account.html'],
        ['Apple Store 账户', 'login.html'],
        ['iCloud.com', 'account.html']
      ]
    },
    {
      title: '娱乐',
      links: [
        ['Apple One', 'news.html'],
        ['Apple TV+', 'news.html'],
        ['Apple Music', 'news.html'],
        ['Apple Arcade', 'news.html'],
        ['Apple Podcasts', 'news.html']
      ]
    },
    {
      title: 'Apple Store 商店',
      links: [
        ['查找零售店', 'stores.html'],
        ['Genius Bar 技术支持', 'support.html'],
        ['Today at Apple', 'stores.html'],
        ['Apple Store App', 'stores.html'],
        ['认证翻新', 'store.html'],
        ['教育优惠', 'news.html'],
        ['订单状态', 'account.html#orders'],
        ['购物帮助', 'support.html']
      ]
    },
    {
      title: '商务',
      links: [
        ['Apple 与商务', 'store.html'],
        ['为企业选购', 'store.html']
      ]
    },
    {
      title: '教育',
      links: [
        ['Apple 与教育', 'store.html'],
        ['高校师生选购', 'store.html']
      ]
    },
    {
      title: 'Apple 价值观',
      links: [
        ['辅助功能', 'news.html'],
        ['环境责任', 'news.html'],
        ['隐私', 'support.html'],
        ['供应链创新', 'news.html']
      ]
    },
    {
      title: '关于 Apple',
      links: [
        ['Newsroom', 'news.html'],
        ['Apple 管理层', 'news.html'],
        ['工作机会', 'news.html'],
        ['投资者', 'news.html'],
        ['道德与合规', 'news.html'],
        ['联系 Apple', 'support.html']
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
      '    <p class="LI_footer_more">更多选购方式：<a href="stores.html">查找你附近的 Apple Store 零售店</a>及更多门店，或者致电 400-666-8800。</p>',
      '    <div class="LI_footer_legal">',
      '      <span>Copyright © 2026 Apple Inc. 保留所有权利。</span>',
      '      <span class="LI_footer_legal_links">',
      '        <a href="support.html">隐私政策</a>',
      '        <a href="support.html">使用条款</a>',
      '        <a href="support.html">销售政策</a>',
      '        <a href="support.html">法律信息</a>',
      '        <a href="admin/login.html">管理后台</a>',
      '        <a href="sitemap.html">网站地图</a>',
      '      </span>',
      '      <span>中国大陆</span>',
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
