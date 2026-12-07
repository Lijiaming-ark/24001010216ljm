/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后台订单管理：列表 / 搜索 / 状态筛选 / 状态即时修改 / 删除 / 分页
 */
(function () {
  'use strict';

  var LI_A = window.LI_ADMIN;
  var LI_API = window.LI_API;

  var LI_state = { page: 1, pageSize: 10, keyword: '', status: '' };
  var LI_STATUSES = ['待付款', '已付款', '已发货', '已完成', '已取消'];

  function LI_query() {
    var LI_p = ['page=' + LI_state.page, 'pageSize=' + LI_state.pageSize];
    if (LI_state.keyword) LI_p.push('keyword=' + encodeURIComponent(LI_state.keyword));
    if (LI_state.status) LI_p.push('status=' + encodeURIComponent(LI_state.status));
    return LI_p.join('&');
  }

  function LI_statusSelect(id, current) {
    var LI_opts = LI_STATUSES.map(function (s) {
      return '<option value="' + s + '"' + (s === current ? ' selected' : '') + '>' + s + '</option>';
    }).join('');
    return '<select class="LI_admin_status_select" data-order-status data-id="' + id + '">' + LI_opts + '</select>';
  }

  function LI_renderRows(list) {
    var LI_tbody = document.getElementById('LI_order_tbody');
    if (!list || !list.length) {
      LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">暂无订单</td></tr>';
      return;
    }
    LI_tbody.innerHTML = list.map(function (o) {
      return '<tr>' +
        '<td>' + LI_A.escape(o.order_no) + '</td>' +
        '<td>' + LI_A.escape(o.nickname || '-') + '</td>' +
        '<td>' + LI_A.escape(o.product_name || '-') + '</td>' +
        '<td>' + LI_A.escape(o.quantity) + '</td>' +
        '<td>' + LI_A.price(o.amount) + '</td>' +
        '<td>' + LI_statusSelect(o.id, o.status) + '</td>' +
        '<td>' + LI_A.date(o.created_at) + '</td>' +
        '<td><button class="LI_admin_btn_link LI_is_danger" type="button" data-action="del" data-id="' + o.id + '">删除</button></td>' +
      '</tr>';
    }).join('');
  }

  function LI_loadList() {
    var LI_tbody = document.getElementById('LI_order_tbody');
    LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">加载中…</td></tr>';
    LI_API.get('/admin/orders?' + LI_query()).then(function (data) {
      LI_renderRows(data.list);
      LI_A.pager(document.getElementById('LI_order_pager'), data, function (p) {
        LI_state.page = p;
        LI_loadList();
      });
    }).catch(function (err) {
      console.error('[LI_admin_orders] 加载失败：', err);
      LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">加载失败：' + LI_A.escape(err.message) + '</td></tr>';
      LI_A.toast(err.message);
    });
  }

  function LI_changeStatus(id, status) {
    LI_API.put('/admin/orders/' + id, { status: status }).then(function () {
      LI_A.toast('订单状态已更新');
      LI_loadList();
    }).catch(function (err) {
      console.error('[LI_admin_orders] 状态更新失败：', err);
      LI_A.toast(err.message);
      LI_loadList();
    });
  }

  function LI_del(id) {
    LI_A.confirm('确认删除该订单？删除后不可恢复。', function () {
      LI_API.del('/admin/orders/' + id).then(function () {
        LI_A.toast('订单已删除');
        LI_loadList();
      }).catch(function (err) {
        console.error('[LI_admin_orders] 删除失败：', err);
        LI_A.toast(err.message);
      });
    });
  }

  function LI_openCreate() {
    Promise.all([
      LI_API.get('/admin/users?page=1&pageSize=50'),
      LI_API.get('/admin/products?page=1&pageSize=50&status=1')
    ]).then(function (LI_results) {
      var LI_users = LI_results[0].list || [];
      var LI_products = LI_results[1].list || [];
      if (!LI_users.length || !LI_products.length) {
        LI_A.toast('请先准备用户和上架商品');
        return;
      }
      var LI_userOptions = LI_users.map(function (user) {
        return '<option value="' + user.id + '">' + LI_A.escape(user.nickname + '（' + user.username + '）') + '</option>';
      }).join('');
      var LI_productOptions = LI_products.map(function (product) {
        return '<option value="' + product.id + '">' + LI_A.escape(product.name) + ' · ' + LI_A.price(product.price) + '</option>';
      }).join('');
      var LI_statusOptions = LI_STATUSES.map(function (status) {
        return '<option value="' + status + '">' + status + '</option>';
      }).join('');
      var LI_html = [
        '<h3>新增订单</h3>',
        '<form id="LI_order_form" autocomplete="off">',
        '<div class="LI_admin_form_grid">',
        '  <div class="LI_admin_form_row"><label>用户 *</label><select name="user_id" required>' + LI_userOptions + '</select></div>',
        '  <div class="LI_admin_form_row"><label>商品 *</label><select name="product_id" required>' + LI_productOptions + '</select></div>',
        '  <div class="LI_admin_form_row"><label>数量 *</label><input name="quantity" type="number" min="1" value="1" required /></div>',
        '  <div class="LI_admin_form_row"><label>订单状态</label><select name="status">' + LI_statusOptions + '</select></div>',
        '</div>',
        '<div class="LI_admin_form_grid">',
        '  <div class="LI_admin_form_row"><label>收货人 *</label><input name="receiver" required /></div>',
        '  <div class="LI_admin_form_row"><label>手机号 *</label><input name="phone" maxlength="11" required /></div>',
        '</div>',
        '<div class="LI_admin_form_row"><label>收货地址 *</label><textarea name="address" required></textarea></div>',
        '<div class="LI_admin_modal_foot">',
        '  <button type="button" class="LI_admin_btn LI_admin_btn_ghost" id="LI_order_cancel">取消</button>',
        '  <button type="submit" class="LI_admin_btn LI_admin_btn_primary" id="LI_order_submit">创建订单</button>',
        '</div>',
        '</form>'
      ].join('');
      LI_A.openModal(LI_html);
      document.getElementById('LI_order_cancel').onclick = LI_A.closeModal;
      document.getElementById('LI_order_form').onsubmit = function (e) {
        e.preventDefault();
        LI_submitCreate();
      };
    }).catch(function (LI_err) {
      console.error('[LI_admin_orders] 订单表单数据加载失败：', LI_err);
      LI_A.toast(LI_err.message);
    });
  }

  function LI_submitCreate() {
    var LI_form = document.getElementById('LI_order_form');
    var LI_data = {
      user_id: Number(LI_form.elements.user_id.value),
      product_id: Number(LI_form.elements.product_id.value),
      quantity: Number(LI_form.elements.quantity.value),
      status: LI_form.elements.status.value,
      receiver: LI_form.elements.receiver.value.trim(),
      phone: LI_form.elements.phone.value.trim(),
      address: LI_form.elements.address.value.trim()
    };
    if (!LI_data.receiver || !LI_data.phone || !LI_data.address) {
      LI_A.toast('请完整填写收货信息');
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(LI_data.phone)) {
      LI_A.toast('请输入正确的 11 位手机号');
      return;
    }
    if (!Number.isInteger(LI_data.quantity) || LI_data.quantity < 1) {
      LI_A.toast('订单数量必须为大于 0 的整数');
      return;
    }
    var LI_submit = document.getElementById('LI_order_submit');
    LI_submit.disabled = true;
    LI_API.post('/admin/orders', LI_data).then(function () {
      LI_A.closeModal();
      LI_A.toast('订单已创建');
      LI_loadList();
    }).catch(function (LI_err) {
      console.error('[LI_admin_orders] 创建失败：', LI_err);
      LI_A.toast(LI_err.message);
    }).then(function () {
      LI_submit.disabled = false;
    });
  }

  function LI_init() {
    var LI_search = document.getElementById('LI_order_search');
    var LI_status = document.getElementById('LI_order_status_filter');

    LI_search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        LI_state.keyword = LI_search.value.trim();
        LI_state.page = 1;
        LI_loadList();
      }
    });
    LI_status.addEventListener('change', function () {
      LI_state.status = LI_status.value;
      LI_state.page = 1;
      LI_loadList();
    });
    document.getElementById('LI_order_add').addEventListener('click', LI_openCreate);

    var LI_tbody = document.getElementById('LI_order_tbody');
    LI_tbody.addEventListener('change', function (e) {
      var LI_sel = e.target.closest('select[data-order-status]');
      if (!LI_sel) return;
      LI_changeStatus(Number(LI_sel.dataset.id), LI_sel.value);
    });
    LI_tbody.addEventListener('click', function (e) {
      var LI_btn = e.target.closest('button[data-action="del"]');
      if (!LI_btn) return;
      LI_del(Number(LI_btn.dataset.id));
    });

    LI_loadList();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!LI_A.guard()) return;
    LI_A.renderLayout('orders', '订单管理');
    LI_init();
  });
})();
