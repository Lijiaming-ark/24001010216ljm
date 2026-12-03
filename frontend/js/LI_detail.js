/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 产品详情页脚本：按 URL id 加载产品、选项卡、数量选择、收藏、评价、下单
 */
(function () {
  'use strict';

  var LI_productId = Number(window.LI_UI.param('id')) || 0;
  var LI_product = null;
  var LI_quantity = 1;
  var LI_isFavorite = false;

  /* ------------------------------ 工具 ------------------------------ */
  function LI_formatDate(value) {
    if (!value) return '';
    return String(value).replace('T', ' ').replace('Z', '').slice(0, 16);
  }

  function LI_showError(message) {
    document.getElementById('LI_detail_wrap').innerHTML = [
      '<div class="LI_empty LI_detail_error">',
      '  <p>' + window.LI_UI.escape(message) + '</p>',
      '  <div class="LI_links"><a class="LI_link" href="store.html">返回产品列表</a></div>',
      '</div>'
    ].join('');
  }

  function LI_stars(rating) {
    var LI_html = '';
    for (var LI_i = 1; LI_i <= 5; LI_i += 1) {
      LI_html += '<svg class="LI_icon LI_star' + (LI_i <= rating ? ' LI_is_on' : '') +
        '"><use href="images/LI_icons.svg#LI_icon_star"></use></svg>';
    }
    return LI_html;
  }

  /* ------------------------------ 渲染产品 ------------------------------ */
  function LI_renderGallery() {
    var LI_images = [LI_product.image];
    try {
      var LI_list = JSON.parse(LI_product.gallery || '[]');
      if (Array.isArray(LI_list) && LI_list.length) {
        LI_images = LI_list.slice();
      }
    } catch (LI_err) {
      console.error('[LI_detail] 图集解析失败：', LI_err);
    }
    if (LI_images.indexOf(LI_product.image) === -1) {
      LI_images.unshift(LI_product.image);
    }

    var LI_main = document.getElementById('LI_detail_image');
    LI_main.src = LI_images[0];
    LI_main.alt = LI_product.name;

    var LI_thumbs = document.getElementById('LI_detail_thumbs');
    if (LI_images.length <= 1) {
      LI_thumbs.innerHTML = '';
      return;
    }
    LI_thumbs.innerHTML = LI_images.map(function (src, index) {
      return '<button class="LI_detail_thumb' + (index === 0 ? ' LI_is_active' : '') +
        '" type="button" data-src="' + window.LI_UI.escape(src) + '"><img src="' +
        window.LI_UI.escape(src) + '" alt="' + window.LI_UI.escape(LI_product.name) + ' 图 ' +
        (index + 1) + '" /></button>';
    }).join('');

    LI_thumbs.onclick = function (e) {
      var LI_btn = e.target.closest('.LI_detail_thumb');
      if (!LI_btn) return;
      LI_main.src = LI_btn.dataset.src;
      LI_thumbs.querySelectorAll('.LI_detail_thumb').forEach(function (item) {
        item.classList.toggle('LI_is_active', item === LI_btn);
      });
    };
  }

  function LI_renderProduct() {
    var LI_p = LI_product;
    var LI_UI = window.LI_UI;

    document.title = LI_p.name + ' · Apple 官网（模仿）· 李佳明 24001010216';
    document.getElementById('LI_crumb_name').textContent = LI_p.name;
    var LI_localTitle = document.getElementById('LI_localnav_title');
    if (LI_localTitle) LI_localTitle.textContent = LI_p.name;
    document.getElementById('LI_detail_category').textContent = 'Apple · ' + (LI_p.category_name || '产品');
    document.getElementById('LI_detail_name').textContent = LI_p.name;
    document.getElementById('LI_detail_sub').textContent = LI_p.subtitle || '';
    document.getElementById('LI_detail_meta').innerHTML =
      LI_UI.icon('star', 'LI_star') + ' ' + LI_p.rating + ' 分 · 已售 ' + LI_p.sales + ' 件';
    document.getElementById('LI_detail_tags').innerHTML = String(LI_p.tags || '')
      .split(',').filter(Boolean).map(function (tag) {
        return '<span class="LI_badge">' + LI_UI.escape(tag.trim()) + '</span>';
      }).join('');
    document.getElementById('LI_detail_price').textContent = LI_UI.price(LI_p.price);

    var LI_old = document.getElementById('LI_detail_old_price');
    if (Number(LI_p.original_price) > Number(LI_p.price)) {
      LI_old.textContent = LI_UI.price(LI_p.original_price);
      LI_old.hidden = false;
    } else {
      LI_old.textContent = '';
      LI_old.hidden = true;
    }

    document.getElementById('LI_detail_stock').textContent = LI_p.stock > 0
      ? '现货 · 库存 ' + LI_p.stock + ' 件'
      : '暂时缺货，补货中';
    document.getElementById('LI_detail_desc').textContent = LI_p.description || '暂无产品介绍。';

    var LI_buy = document.getElementById('LI_btn_buy');
    LI_buy.disabled = LI_p.stock <= 0;
    LI_buy.textContent = LI_p.stock > 0 ? '立即购买' : '暂时缺货';

    LI_renderGallery();
    LI_renderSpecs();
    LI_updateQty();
  }

  function LI_renderSpecs() {
    var LI_body = document.getElementById('LI_spec_table').querySelector('tbody');
    var LI_specs = null;
    try {
      LI_specs = JSON.parse(LI_product.specs || '{}');
    } catch (LI_err) {
      console.error('[LI_detail] 规格解析失败：', LI_err);
    }
    if (!LI_specs || !Object.keys(LI_specs).length) {
      LI_body.innerHTML = '<tr><td>暂无规格信息</td></tr>';
      return;
    }
    LI_body.innerHTML = Object.keys(LI_specs).map(function (key) {
      return '<tr><th>' + window.LI_UI.escape(key) + '</th><td>' +
        window.LI_UI.escape(LI_specs[key]) + '</td></tr>';
    }).join('');
  }

  function LI_renderRelated(list) {
    var LI_box = document.getElementById('LI_related');
    var LI_UI = window.LI_UI;
    if (!list.length) {
      LI_box.innerHTML = '<p class="LI_empty">暂无相关产品</p>';
      return;
    }
    LI_box.innerHTML = list.map(function (item) {
      return [
        '<a class="LI_product_card" href="detail.html?id=' + item.id + '">',
        '  <img class="LI_product_card_img" src="' + LI_UI.escape(item.image) + '" alt="' + LI_UI.escape(item.name) + '" />',
        '  <h3 class="LI_product_name">' + LI_UI.escape(item.name) + '</h3>',
        '  <p class="LI_product_sub">' + LI_UI.escape(item.subtitle) + '</p>',
        '  <p class="LI_product_price">' + LI_UI.price(item.price) + '</p>',
        '</a>'
      ].join('');
    }).join('');
  }

  /* ------------------------------ 评价 ------------------------------ */
  function LI_renderComments(list) {
    var LI_box = document.getElementById('LI_comment_list');
    var LI_UI = window.LI_UI;
    document.getElementById('LI_comment_count').textContent = list.length;

    if (!list.length) {
      LI_box.innerHTML = '<p class="LI_empty">还没有评价，来写下第一条吧</p>';
      return;
    }
    LI_box.innerHTML = list.map(function (LI_item) {
      return [
        '<article class="LI_comment">',
        '  <img class="LI_comment_avatar" src="' + LI_UI.escape(LI_item.avatar || 'images/LI_avatar.png') +
          '" alt="' + LI_UI.escape(LI_item.nickname || '用户') + '" />',
        '  <div class="LI_comment_body">',
        '    <div class="LI_comment_head">',
        '      <strong>' + LI_UI.escape(LI_item.nickname || LI_item.username) + '</strong>',
        '      <span class="LI_comment_stars">' + LI_stars(LI_item.rating) + '</span>',
        '      <time>' + LI_formatDate(LI_item.created_at) + '</time>',
        '    </div>',
        '    <p class="LI_comment_content">' + LI_UI.escape(LI_item.content) + '</p>',
        '    <button class="LI_comment_like" type="button" data-id="' + LI_item.id + '">' +
          LI_UI.icon('heart') + ' 有帮助 <span data-like="' + LI_item.id + '">' + LI_item.likes + '</span></button>',
        '  </div>',
        '</article>'
      ].join('');
    }).join('');
  }

  /* ------------------------------ 收藏 ------------------------------ */
  function LI_updateFavButton() {
    var LI_btn = document.getElementById('LI_btn_fav');
    LI_btn.classList.toggle('LI_is_favorite', LI_isFavorite);
    document.getElementById('LI_btn_fav_text').textContent = LI_isFavorite ? '已收藏' : '加入收藏';
  }

  function LI_loadFavoriteState() {
    if (!window.LI_API.getToken()) return;
    window.LI_API.get('/favorites')
      .then(function (list) {
        LI_isFavorite = list.some(function (item) {
          return Number(item.id) === LI_productId;
        });
        LI_updateFavButton();
      })
      .catch(function (LI_err) {
        console.warn('[LI_detail] 收藏状态加载失败：', LI_err);
      });
  }

  function LI_toggleFavorite() {
    if (!window.LI_UI.requireLogin()) return;
    var LI_btn = document.getElementById('LI_btn_fav');
    LI_btn.disabled = true;
    var LI_task = LI_isFavorite
      ? window.LI_API.del('/favorites/' + LI_productId)
      : window.LI_API.post('/favorites', { product_id: LI_productId });

    LI_task.then(function () {
      LI_isFavorite = !LI_isFavorite;
      LI_updateFavButton();
      window.LI_UI.toast(LI_isFavorite ? '已加入收藏' : '已取消收藏');
    }).catch(function (LI_err) {
      console.error('[LI_detail] 收藏操作失败：', LI_err);
      window.LI_UI.toast(LI_err.message);
    }).then(function () {
      LI_btn.disabled = false;
    });
  }

  /* ------------------------------ 数量 ------------------------------ */
  function LI_updateQty() {
    document.getElementById('LI_qty_value').textContent = LI_quantity;
    document.getElementById('LI_qty_minus').disabled = LI_quantity <= 1;
    document.getElementById('LI_qty_plus').disabled = !LI_product || LI_quantity >= LI_product.stock;
  }

  /* ------------------------------ 订单弹窗 ------------------------------ */
  function LI_openOrder() {
    var LI_modal = document.getElementById('LI_order_modal');
    document.getElementById('LI_order_product').textContent =
      LI_product.name + ' × ' + LI_quantity;
    document.getElementById('LI_order_total').textContent =
      window.LI_UI.price(Number(LI_product.price) * LI_quantity);
    LI_clearOrderErrors();
    LI_modal.classList.add('LI_is_open');
    LI_modal.setAttribute('aria-hidden', 'false');
    window.setTimeout(function () {
      document.getElementById('LI_order_receiver').focus();
    }, 80);
  }

  function LI_closeOrder() {
    var LI_modal = document.getElementById('LI_order_modal');
    LI_modal.classList.remove('LI_is_open');
    LI_modal.setAttribute('aria-hidden', 'true');
  }

  function LI_clearOrderErrors() {
    ['LI_order_receiver', 'LI_order_phone', 'LI_order_address'].forEach(function (id) {
      LI_setFieldError(id, '');
    });
  }

  function LI_setFieldError(id, message) {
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

  function LI_submitOrder(e) {
    e.preventDefault();
    var LI_receiver = document.getElementById('LI_order_receiver').value.trim();
    var LI_phone = document.getElementById('LI_order_phone').value.trim();
    var LI_address = document.getElementById('LI_order_address').value.trim();

    var LI_ok = true;
    LI_ok = LI_setFieldError('LI_order_receiver', LI_receiver.length < 2 ? '请输入至少 2 个字的收货人姓名' : '') && LI_ok;
    LI_ok = LI_setFieldError('LI_order_phone', /^1[3-9]\d{9}$/.test(LI_phone) ? '' : '请输入正确的 11 位手机号') && LI_ok;
    LI_ok = LI_setFieldError('LI_order_address', LI_address.length < 5 ? '请填写详细收货地址（至少 5 个字）' : '') && LI_ok;
    if (!LI_ok) return;

    var LI_btn = document.getElementById('LI_order_submit');
    LI_btn.disabled = true;
    LI_btn.textContent = '提交中…';

    window.LI_API.post('/orders', {
      product_id: LI_productId,
      quantity: LI_quantity,
      receiver: LI_receiver,
      phone: LI_phone,
      address: LI_address
    }).then(function (data) {
      window.LI_UI.toast('下单成功，订单号 ' + data.order_no);
      LI_closeOrder();
      document.getElementById('LI_order_form').reset();
    }, function (LI_err) {
      console.error('[LI_detail] 下单失败：', LI_err);
      window.LI_UI.toast(LI_err.message);
    }).then(function () {
      LI_btn.disabled = false;
      LI_btn.textContent = '提交订单';
    });
  }

  /* ------------------------------ 事件绑定 ------------------------------ */
  function LI_bindTabs() {
    document.querySelectorAll('.LI_tab').forEach(function (LI_btn) {
      LI_btn.addEventListener('click', function () {
        document.querySelectorAll('.LI_tab').forEach(function (item) {
          item.classList.toggle('LI_is_active', item === LI_btn);
        });
        document.querySelectorAll('.LI_tab_panel').forEach(function (panel) {
          panel.classList.toggle('LI_is_active', panel.id === 'LI_panel_' + LI_btn.dataset.tab);
        });
      });
    });

    // 本地吸顶导航：点击切换对应选项卡并滚动定位
    document.querySelectorAll('[data-localtab]').forEach(function (LI_localBtn) {
      LI_localBtn.addEventListener('click', function () {
        var LI_target = LI_localBtn.dataset.localtab;
        document.querySelectorAll('[data-localtab]').forEach(function (item) {
          item.classList.toggle('LI_is_active', item === LI_localBtn);
        });
        if (LI_target === 'buy') {
          var LI_buy = document.getElementById('LI_btn_buy');
          if (LI_buy) LI_buy.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        var LI_tabBtn = document.querySelector('.LI_tab[data-tab="' + LI_target + '"]');
        if (LI_tabBtn) LI_tabBtn.click();
        var LI_tabs = document.querySelector('.LI_detail_tabs');
        if (LI_tabs) LI_tabs.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function LI_bindActions() {
    document.getElementById('LI_qty_minus').addEventListener('click', function () {
      LI_quantity = Math.max(1, LI_quantity - 1);
      LI_updateQty();
    });
    document.getElementById('LI_qty_plus').addEventListener('click', function () {
      if (!LI_product) return;
      LI_quantity = Math.min(LI_product.stock, LI_quantity + 1);
      LI_updateQty();
    });
    document.getElementById('LI_btn_buy').addEventListener('click', function () {
      if (!LI_product) return;
      if (LI_product.stock <= 0) {
        window.LI_UI.toast('该产品暂时缺货');
        return;
      }
      if (!window.LI_UI.requireLogin()) return;
      LI_openOrder();
    });
    document.getElementById('LI_btn_fav').addEventListener('click', LI_toggleFavorite);
    document.getElementById('LI_order_form').addEventListener('submit', LI_submitOrder);
    document.getElementById('LI_order_close').addEventListener('click', LI_closeOrder);
    document.getElementById('LI_order_modal').addEventListener('click', function (e) {
      if (e.target.dataset.close === '1') LI_closeOrder();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') LI_closeOrder();
    });

    document.getElementById('LI_comment_form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!window.LI_UI.requireLogin()) return;
      var LI_textarea = document.getElementById('LI_comment_content');
      var LI_error = document.getElementById('LI_comment_error');
      var LI_content = LI_textarea.value.trim();
      if (LI_content.length < 5) {
        LI_textarea.classList.add('LI_is_error');
        LI_error.textContent = '评价内容至少 5 个字';
        return;
      }
      LI_textarea.classList.remove('LI_is_error');
      LI_error.textContent = '';

      var LI_btn = this.querySelector('button[type="submit"]');
      LI_btn.disabled = true;
      LI_btn.textContent = '提交中…';

      window.LI_API.post('/comments', {
        product_id: LI_productId,
        content: LI_content,
        rating: Number(document.getElementById('LI_comment_rating').value)
      }).then(function (list) {
        LI_renderComments(list);
        LI_textarea.value = '';
        window.LI_UI.toast('评价发布成功');
      }, function (LI_err) {
        console.error('[LI_detail] 评价发布失败：', LI_err);
        window.LI_UI.toast(LI_err.message);
      }).then(function () {
        LI_btn.disabled = false;
        LI_btn.textContent = '提交评价';
      });
    });

    document.getElementById('LI_comment_list').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('.LI_comment_like');
      if (!LI_btn || LI_btn.disabled) return;
      LI_btn.disabled = true;
      window.LI_API.post('/comments/' + LI_btn.dataset.id + '/like')
        .then(function () {
          var LI_span = LI_btn.querySelector('[data-like]');
          LI_span.textContent = Number(LI_span.textContent) + 1;
          LI_btn.classList.add('LI_is_liked');
          window.LI_UI.toast('感谢你的反馈');
        }, function (LI_err) {
          console.error('[LI_detail] 点赞失败：', LI_err);
          LI_btn.disabled = false;
          window.LI_UI.toast(LI_err.message);
        });
    });
  }

  /* ------------------------------ 初始化 ------------------------------ */
  function LI_loadDetail() {
    window.LI_API.get('/products/' + LI_productId)
      .then(function (data) {
        LI_product = data.product;
        LI_renderProduct();
        LI_renderComments(data.comments || []);
        LI_renderRelated(data.related || []);
        LI_loadFavoriteState();
      })
      .catch(function (LI_err) {
        console.error('[LI_detail] 产品详情加载失败：', LI_err);
        LI_showError('产品加载失败：' + LI_err.message);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    LI_bindTabs();
    LI_bindActions();
    if (!LI_productId) {
      LI_showError('缺少产品 ID，请从产品列表进入');
      return;
    }
    LI_loadDetail();
  });
})();
