/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后台评论管理：列表 / 搜索 / 删除 / 分页
 */
(function () {
  'use strict';

  var LI_A = window.LI_ADMIN;
  var LI_API = window.LI_API;

  var LI_state = { page: 1, pageSize: 10, keyword: '' };

  function LI_query() {
    var LI_p = ['page=' + LI_state.page, 'pageSize=' + LI_state.pageSize];
    if (LI_state.keyword) LI_p.push('keyword=' + encodeURIComponent(LI_state.keyword));
    return LI_p.join('&');
  }

  function LI_renderRows(list) {
    var LI_tbody = document.getElementById('LI_cmt_tbody');
    if (!list || !list.length) {
      LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">暂无评论</td></tr>';
      return;
    }
    LI_tbody.innerHTML = list.map(function (c) {
      var LI_content = String(c.content || '');
      if (LI_content.length > 40) LI_content = LI_content.slice(0, 40) + '…';
      return '<tr>' +
        '<td>' + LI_A.escape(c.id) + '</td>' +
        '<td title="' + LI_A.escape(c.content || '') + '">' + LI_A.escape(LI_content) + '</td>' +
        '<td>' + LI_A.escape(c.nickname || '-') + '</td>' +
        '<td>' + LI_A.escape(c.product_name || '-') + '</td>' +
        '<td><span style="color:#ff9f0a;">★</span> ' + LI_A.escape(c.rating) + '</td>' +
        '<td>' + LI_A.escape(c.likes) + '</td>' +
        '<td>' + LI_A.date(c.created_at) + '</td>' +
        '<td><button class="LI_admin_btn_link LI_is_danger" type="button" data-action="del" data-id="' + c.id + '">删除</button></td>' +
      '</tr>';
    }).join('');
  }

  function LI_loadList() {
    var LI_tbody = document.getElementById('LI_cmt_tbody');
    LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">加载中…</td></tr>';
    LI_API.get('/admin/comments?' + LI_query()).then(function (data) {
      LI_renderRows(data.list);
      LI_A.pager(document.getElementById('LI_cmt_pager'), data, function (p) {
        LI_state.page = p;
        LI_loadList();
      });
    }).catch(function (err) {
      console.error('[LI_admin_comments] 加载失败：', err);
      LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">加载失败：' + LI_A.escape(err.message) + '</td></tr>';
      LI_A.toast(err.message);
    });
  }

  function LI_del(id) {
    LI_A.confirm('确认删除该评论？删除后不可恢复。', function () {
      LI_API.del('/admin/comments/' + id).then(function () {
        LI_A.toast('评论已删除');
        LI_loadList();
      }).catch(function (err) {
        console.error('[LI_admin_comments] 删除失败：', err);
        LI_A.toast(err.message);
      });
    });
  }

  function LI_init() {
    var LI_search = document.getElementById('LI_cmt_search');
    LI_search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        LI_state.keyword = LI_search.value.trim();
        LI_state.page = 1;
        LI_loadList();
      }
    });

    document.getElementById('LI_cmt_tbody').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('button[data-action="del"]');
      if (!LI_btn) return;
      LI_del(Number(LI_btn.dataset.id));
    });

    LI_loadList();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!LI_A.guard()) return;
    LI_A.renderLayout('comments', '评论管理');
    LI_init();
  });
})();
