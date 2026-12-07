/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 我的账户脚本：资料修改、我的收藏、我的订单、退出登录
 */
(function () {
  'use strict';

  var LI_SECTIONS = ['profile', 'favorites', 'orders'];
  var LI_loaded = { favorites: false, orders: false };

  function LI_formatDate(value) {
    if (!value) return '';
    return String(value).replace('T', ' ').replace('Z', '').slice(0, 16);
  }

  function LI_setError(id, message) {
    var LI_input = document.getElementById(id);
    var LI_error = document.getElementById(id + '_error');
    if (message) {
      LI_input.classList.add('LI_is_error');
      LI_error.textContent = message;
      return false;
    }
    LI_input.classList.remove('LI_is_error');
    LI_error.textContent = '';
    return true;
  }

  /* ------------------------------ 区块切换 ------------------------------ */
  function LI_activateSection(name, skipHash) {
    if (LI_SECTIONS.indexOf(name) === -1) name = 'profile';
    document.querySelectorAll('.LI_account_nav[data-section]').forEach(function (btn) {
      btn.classList.toggle('LI_is_active', btn.dataset.section === name);
    });
    document.querySelectorAll('.LI_account_panel').forEach(function (panel) {
      panel.classList.toggle('LI_is_active', panel.id === 'LI_account_panel_' + name);
    });
    if (!skipHash && window.location.hash !== '#' + name) {
      window.history.replaceState(null, '', '#' + name);
    }
    if (name === 'favorites' && !LI_loaded.favorites) LI_loadFavorites();
    if (name === 'orders' && !LI_loaded.orders) LI_loadOrders();
  }

  /* ------------------------------ 个人资料 ------------------------------ */
  function LI_renderProfile(user) {
    document.getElementById('LI_account_avatar').src = user.avatar || 'images/LI_avatar.png';
    document.getElementById('LI_account_nickname').textContent = user.nickname || user.username;
    document.getElementById('LI_account_meta').textContent =
      '账号：' + user.username + ' · 注册于 ' + LI_formatDate(user.created_at).slice(0, 10);
    document.getElementById('LI_account_role').textContent =
      user.role === 'admin' ? '管理员' : '普通用户';

    var LI_adminEntry = document.getElementById('LI_account_admin_entry');
    if (LI_adminEntry) LI_adminEntry.hidden = user.role !== 'admin';

    document.getElementById('LI_profile_username').value = user.username || '';
    document.getElementById('LI_profile_nickname').value = user.nickname || '';
    document.getElementById('LI_profile_phone').value = user.phone || '';
    document.getElementById('LI_profile_email').value = user.email || '';
  }

  function LI_loadProfile() {
    window.LI_API.get('/auth/profile')
      .then(function (user) {
        window.LI_API.setAuth(window.LI_API.getToken(), user);
        LI_renderProfile(user);
      })
      .catch(function (LI_err) {
        console.error('[LI_account] 资料加载失败：', LI_err);
        window.LI_UI.toast(LI_err.message);
      });
  }

  function LI_saveProfile(e) {
    e.preventDefault();
    var LI_nickname = document.getElementById('LI_profile_nickname').value.trim();
    var LI_phone = document.getElementById('LI_profile_phone').value.trim();
    var LI_email = document.getElementById('LI_profile_email').value.trim();

    var LI_ok = true;
    LI_ok = LI_setError('LI_profile_nickname', LI_nickname.length < 2 ? '昵称至少 2 个字符' : '') && LI_ok;
    LI_ok = LI_setError('LI_profile_phone',
      LI_phone && !/^1[3-9]\d{9}$/.test(LI_phone) ? '手机号格式不正确' : '') && LI_ok;
    LI_ok = LI_setError('LI_profile_email',
      LI_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(LI_email) ? '邮箱格式不正确' : '') && LI_ok;
    if (!LI_ok) return;

    var LI_btn = document.getElementById('LI_profile_submit');
    LI_btn.disabled = true;
    LI_btn.textContent = '保存中…';

    window.LI_API.put('/auth/profile', {
      nickname: LI_nickname,
      phone: LI_phone,
      email: LI_email
    }).then(function (user) {
      window.LI_API.setAuth(window.LI_API.getToken(), user);
      LI_renderProfile(user);
      window.LI_UI.toast('资料已更新');
    }, function (LI_err) {
      console.error('[LI_account] 资料保存失败：', LI_err);
      window.LI_UI.toast(LI_err.message);
    }).then(function () {
      LI_btn.disabled = false;
      LI_btn.textContent = '保存修改';
    });
  }

  /* ------------------------------ 我的收藏 ------------------------------ */
  function LI_loadFavorites() {
    var LI_box = document.getElementById('LI_favorite_list');
    LI_box.innerHTML = '<p class="LI_empty">正在加载收藏…</p>';

    window.LI_API.get('/favorites')
      .then(function (list) {
        LI_loaded.favorites = true;
        if (!list.length) {
          LI_box.innerHTML = '<p class="LI_empty">还没有收藏，去<a class="LI_link" href="store.html">产品列表</a>看看吧</p>';
          return;
        }
        LI_box.innerHTML = list.map(function (item) {
          return [
            '<article class="LI_fav_card">',
            '  <a class="LI_fav_link" href="detail.html?id=' + item.id + '">',
            '    <img class="LI_fav_img" src="' + window.LI_UI.escape(item.image) +
              '" alt="' + window.LI_UI.escape(item.name) + '" />',
            '    <h3 class="LI_fav_name">' + window.LI_UI.escape(item.name) + '</h3>',
            '    <p class="LI_fav_price">' + window.LI_UI.price(item.price) + '</p>',
            '  </a>',
            '  <button class="LI_btn LI_btn_gray LI_btn_small LI_fav_remove" type="button" data-id="' +
              item.id + '">取消收藏</button>',
            '</article>'
          ].join('');
        }).join('');
      })
      .catch(function (LI_err) {
        console.error('[LI_account] 收藏加载失败：', LI_err);
        LI_box.innerHTML = '<p class="LI_empty">收藏加载失败：' + window.LI_UI.escape(LI_err.message) + '</p>';
      });
  }

  function LI_removeFavorite(e) {
    var LI_btn = e.target.closest('.LI_fav_remove');
    if (!LI_btn) return;
    LI_btn.disabled = true;
    window.LI_API.del('/favorites/' + LI_btn.dataset.id)
      .then(function () {
        window.LI_UI.toast('已取消收藏');
        LI_loaded.favorites = false;
        LI_loadFavorites();
      }, function (LI_err) {
        console.error('[LI_account] 取消收藏失败：', LI_err);
        LI_btn.disabled = false;
        window.LI_UI.toast(LI_err.message);
      });
  }

  /* ------------------------------ 我的订单 ------------------------------ */
  function LI_loadOrders() {
    var LI_box = document.getElementById('LI_order_list');
    LI_box.innerHTML = '<p class="LI_empty">正在加载订单…</p>';

    window.LI_API.get('/orders')
      .then(function (list) {
        LI_loaded.orders = true;
        if (!list.length) {
          LI_box.innerHTML = '<p class="LI_empty">暂无订单，去<a class="LI_link" href="store.html">选购产品</a></p>';
          return;
        }
        LI_box.innerHTML = list.map(function (order) {
          return [
            '<article class="LI_order_card">',
            '  <div class="LI_order_card_head">',
            '    <span class="LI_order_no">' + window.LI_UI.escape(order.order_no) + '</span>',
            '    <span class="LI_order_badge" data-status="' + window.LI_UI.escape(order.status) + '">' +
              window.LI_UI.escape(order.status) + '</span>',
            '    <time>' + LI_formatDate(order.created_at) + '</time>',
            '  </div>',
            '  <div class="LI_order_card_body">',
            '    <img class="LI_order_img" src="' + window.LI_UI.escape(order.product_image) +
              '" alt="' + window.LI_UI.escape(order.product_name) + '" />',
            '    <div class="LI_order_info">',
            '      <p class="LI_order_product">' + window.LI_UI.escape(order.product_name) + '</p>',
            '      <p class="LI_order_detail">数量 × ' + order.quantity + ' · 收货人 ' +
              window.LI_UI.escape(order.receiver) + ' ' + window.LI_UI.escape(order.phone) +
              '<br />' + window.LI_UI.escape(order.address) + '</p>',
            '    </div>',
            '    <span class="LI_order_amount">' + window.LI_UI.price(order.amount) + '</span>',
            '  </div>',
            '</article>'
          ].join('');
        }).join('');
      })
      .catch(function (LI_err) {
        console.error('[LI_account] 订单加载失败：', LI_err);
        LI_box.innerHTML = '<p class="LI_empty">订单加载失败：' + window.LI_UI.escape(LI_err.message) + '</p>';
      });
  }

  /* ------------------------------ 退出登录 ------------------------------ */
  function LI_logout() {
    window.LI_API.clearAuth();
    window.LI_UI.toast('已退出登录');
    window.setTimeout(function () {
      window.location.href = 'index.html';
    }, 500);
  }

  /* ------------------------------ 初始化 ------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    if (!window.LI_API.getToken()) {
      window.location.replace('login.html?redirect=' +
        encodeURIComponent('account.html' + (window.location.hash || '')));
      return;
    }

    var LI_initial = (window.location.hash || '#profile').slice(1);
    LI_activateSection(LI_initial, true);
    LI_loadProfile();

    document.querySelectorAll('.LI_account_nav[data-section]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        LI_activateSection(btn.dataset.section);
      });
    });
    document.getElementById('LI_profile_form').addEventListener('submit', LI_saveProfile);
    document.getElementById('LI_favorite_list').addEventListener('click', LI_removeFavorite);
    document.getElementById('LI_account_logout').addEventListener('click', LI_logout);

    window.addEventListener('hashchange', function () {
      LI_activateSection((window.location.hash || '#profile').slice(1), true);
    });
  });
})();
