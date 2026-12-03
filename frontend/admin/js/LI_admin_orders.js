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
