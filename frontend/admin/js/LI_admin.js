/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理公共脚本：鉴权守卫、侧边栏布局、分页、模态框、确认框、Toast
 */
(function () {
  'use strict';

  var LI_NAV = [
    { key: 'index', name: '仪表盘', href: 'index.html', icon: 'LI_icon_dashboard' },
    { key: 'products', name: '商品管理', href: 'products.html', icon: 'LI_icon_box' },
    { key: 'orders', name: '订单管理', href: 'orders.html', icon: 'LI_icon_order' },
    { key: 'users', name: '用户管理', href: 'users.html', icon: 'LI_icon_users' },
    { key: 'comments', name: '评论管理', href: 'comments.html', icon: 'LI_icon_comment' }
  ];

  function LI_escape(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function LI_price(n) {
    return '¥' + Number(n || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function LI_date(v) {
    if (!v) return '-';
    return String(v).replace('T', ' ').replace('Z', '').slice(0, 16);
  }

  function LI_toast(msg) {
    var LI_existing = document.querySelector('.LI_admin_toast');
    if (LI_existing) LI_existing.remove();
    var LI_el = document.createElement('div');
    LI_el.className = 'LI_admin_toast';
    LI_el.textContent = msg;
    LI_el.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#1d1d1f;color:#fff;padding:10px 20px;border-radius:999px;font-size:13px;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,.2);animation:LI_rise .25s ease both;';
    document.body.appendChild(LI_el);
    setTimeout(function () { LI_el.remove(); }, 2200);
  }

  function LI_getUser() {
    try { return JSON.parse(localStorage.getItem('LI_user') || 'null'); } catch (e) { return null; }
  }

  function LI_guard() {
    var LI_user = LI_getUser();
    if (!window.LI_API.getToken() || !LI_user || LI_user.role !== 'admin') {
      window.location.replace('login.html');
      return false;
    }
    return true;
  }

  function LI_layout(activeKey, title) {
    var LI_user = LI_getUser() || {};
    var LI_navHtml = LI_NAV.map(function (item) {
      return '<a href="' + item.href + '" class="' + (item.key === activeKey ? 'LI_is_active' : '') + '">' +
        '<svg class="LI_icon"><use href="../images/LI_icons.svg#' + item.icon + '"></use></svg>' +
        '<span>' + item.name + '</span></a>';
    }).join('');

    var LI_html = [
      '<aside class="LI_admin_side">',
      '  <div class="LI_admin_logo">Apple 管理后台<span>李佳明 · 24001010216</span></div>',
      '  <nav class="LI_admin_nav">',
      LI_navHtml,
      '    <a href="../index.html" target="_blank"><svg class="LI_icon"><use href="../images/LI_icons.svg#LI_icon_arrow_right"></use></svg><span>返回前台</span></a>',
      '    <a href="javascript:;" id="LI_admin_logout_btn"><svg class="LI_icon"><use href="../images/LI_icons.svg#LI_icon_logout"></use></svg><span>退出登录</span></a>',
      '  </nav>',
      '  <div class="LI_admin_side_foot">© 2026 Apple 模仿站</div>',
      '</aside>',
      '<div class="LI_admin_main">',
      '  <header class="LI_admin_topbar"><h1>' + LI_escape(title) + '</h1>',
      '    <div class="LI_admin_topbar_right">',
      '      <img src="' + LI_escape(LI_user.avatar || '../images/LI_avatar.png') + '" alt="avatar" />',
      '      <span>' + LI_escape(LI_user.nickname || LI_user.username || '管理员') + '</span>',
      '      <button type="button" id="LI_admin_logout_top">退出</button>',
      '    </div>',
      '  </header>',
      '  <main class="LI_admin_content" id="LI_admin_content"></main>',
      '</div>',
      '<div class="LI_admin_modal_mask" id="LI_admin_modal_mask"><div class="LI_admin_modal" id="LI_admin_modal"></div></div>'
    ].join('');

    document.body.className = 'LI_admin_body';
    document.body.innerHTML = LI_html + (document.getElementById('LI_admin_root') ? document.getElementById('LI_admin_root').innerHTML : '');

    // 把页面自带的 #LI_admin_root 内容移入 main
    // （上面做法有问题，改为：先清空 body 写入布局，再把原 root 内容放入 content）
  }

  // 更稳妥的布局渲染
  function LI_renderLayout(activeKey, title) {
    var LI_user = LI_getUser() || {};
    var LI_root = document.getElementById('LI_admin_root');
    var LI_pageContent = LI_root ? LI_root.innerHTML : '';

    var LI_navHtml = LI_NAV.map(function (item) {
      return '<a href="' + item.href + '" class="' + (item.key === activeKey ? 'LI_is_active' : '') + '">' +
        '<svg class="LI_icon"><use href="../images/LI_icons.svg#' + item.icon + '"></use></svg>' +
        '<span>' + item.name + '</span></a>';
    }).join('');

    var LI_shell = [
      '<aside class="LI_admin_side">',
      '  <div class="LI_admin_logo">Apple 管理后台<span>李佳明 · 24001010216</span></div>',
      '  <nav class="LI_admin_nav">',
      LI_navHtml,
      '    <a href="../index.html" target="_blank"><svg class="LI_icon"><use href="../images/LI_icons.svg#LI_icon_arrow_right"></use></svg><span>返回前台</span></a>',
      '    <a href="javascript:;" id="LI_admin_logout_btn"><svg class="LI_icon"><use href="../images/LI_icons.svg#LI_icon_logout"></use></svg><span>退出登录</span></a>',
      '  </nav>',
      '  <div class="LI_admin_side_foot">© 2026 Apple 模仿站</div>',
      '</aside>',
      '<div class="LI_admin_main">',
      '  <header class="LI_admin_topbar"><h1>' + LI_escape(title) + '</h1>',
      '    <div class="LI_admin_topbar_right">',
      '      <img src="' + LI_escape(LI_user.avatar || '../images/LI_avatar.png') + '" alt="avatar" />',
      '      <span>' + LI_escape(LI_user.nickname || LI_user.username || '管理员') + '</span>',
      '      <button type="button" id="LI_admin_logout_top">退出</button>',
      '    </div>',
      '  </header>',
      '  <main class="LI_admin_content">' + LI_pageContent + '</main>',
      '</div>',
      '<div class="LI_admin_modal_mask" id="LI_admin_modal_mask"><div class="LI_admin_modal" id="LI_admin_modal"></div></div>'
    ].join('');

    document.body.className = 'LI_admin_body';
    document.body.innerHTML = LI_shell;

    document.getElementById('LI_admin_logout_btn').addEventListener('click', LI_logout);
    document.getElementById('LI_admin_logout_top').addEventListener('click', LI_logout);
    document.getElementById('LI_admin_modal_mask').addEventListener('click', function (e) {
      if (e.target.id === 'LI_admin_modal_mask') LI_closeModal();
    });
  }

  function LI_logout() {
    window.LI_API.clearAuth();
    LI_toast('已退出登录');
    setTimeout(function () { window.location.href = 'login.html'; }, 400);
  }

  function LI_pageNumbers(current, total) {
    var LI_pages = [], LI_start = Math.max(1, current - 2), LI_end = Math.min(total, current + 2);
    if (LI_start > 1) { LI_pages.push(1); if (LI_start > 2) LI_pages.push('...'); }
    for (var i = LI_start; i <= LI_end; i++) LI_pages.push(i);
    if (LI_end < total) { if (LI_end < total - 1) LI_pages.push('...'); LI_pages.push(total); }
    return LI_pages;
  }

  function LI_pager(container, data, onChange) {
    if (!data || data.totalPages <= 1) { container.innerHTML = ''; return; }
    var LI_html = ['<button type="button" data-page="' + (data.page - 1) + '"' + (data.page <= 1 ? ' disabled' : '') + '>上一页</button>'];
    LI_pageNumbers(data.page, data.totalPages).forEach(function (n) {
      if (n === '...') LI_html.push('<span>…</span>');
      else LI_html.push('<button type="button" class="' + (n === data.page ? 'LI_is_current' : '') + '" data-page="' + n + '">' + n + '</button>');
    });
    LI_html.push('<button type="button" data-page="' + (data.page + 1) + '"' + (data.page >= data.totalPages ? ' disabled' : '') + '>下一页</button>');
    container.innerHTML = LI_html.join('');
    // 用 onclick 覆盖，避免多次调用 pager 时监听器累加导致翻页重复触发
    container.onclick = function (e) {
      var LI_btn = e.target.closest('button[data-page]');
      if (!LI_btn || LI_btn.disabled) return;
      var LI_p = Number(LI_btn.dataset.page);
      if (LI_p && LI_p !== data.page) onChange(LI_p);
    };
  }

  function LI_openModal(html) {
    var LI_mask = document.getElementById('LI_admin_modal_mask');
    document.getElementById('LI_admin_modal').innerHTML = html;
    LI_mask.classList.add('LI_is_open');
  }

  function LI_closeModal() {
    document.getElementById('LI_admin_modal_mask').classList.remove('LI_is_open');
  }

  function LI_confirm(msg, onOk) {
    var LI_html = [
      '<div class="LI_admin_confirm_body">',
      '  <p>' + LI_escape(msg) + '</p>',
      '</div>',
      '<div class="LI_admin_modal_foot">',
      '  <button class="LI_admin_btn LI_admin_btn_ghost" type="button" id="LI_admin_confirm_cancel">取消</button>',
      '  <button class="LI_admin_btn LI_admin_btn_primary" type="button" id="LI_admin_confirm_ok">确认</button>',
      '</div>'
    ].join('');
    LI_openModal(LI_html);
    document.getElementById('LI_admin_confirm_cancel').onclick = LI_closeModal;
    document.getElementById('LI_admin_confirm_ok').onclick = function () {
      LI_closeModal();
      onOk();
    };
  }

  // 暴露接口
  window.LI_ADMIN = {
    guard: LI_guard,
    renderLayout: LI_renderLayout,
    logout: LI_logout,
    pager: LI_pager,
    openModal: LI_openModal,
    closeModal: LI_closeModal,
    confirm: LI_confirm,
    toast: LI_toast,
    escape: LI_escape,
    price: LI_price,
    date: LI_date,
    getUser: LI_getUser
  };
})();
