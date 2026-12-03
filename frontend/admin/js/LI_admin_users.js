/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后台用户管理：列表 / 搜索 / 新增 / 编辑 / 删除 / 分页
 */
(function () {
  'use strict';

  var LI_A = window.LI_ADMIN;
  var LI_API = window.LI_API;

  var LI_state = { page: 1, pageSize: 10, keyword: '' };
  var LI_rows = [];

  function LI_query() {
    var LI_p = ['page=' + LI_state.page, 'pageSize=' + LI_state.pageSize];
    if (LI_state.keyword) LI_p.push('keyword=' + encodeURIComponent(LI_state.keyword));
    return LI_p.join('&');
  }

  function LI_roleBadge(role) {
    var LI_cls = role === 'admin' ? 'LI_admin_badge_blue' : 'LI_admin_badge_gray';
    var LI_txt = role === 'admin' ? '管理员' : '普通用户';
    return '<span class="LI_admin_badge ' + LI_cls + '">' + LI_txt + '</span>';
  }

  function LI_renderRows(list) {
    var LI_tbody = document.getElementById('LI_user_tbody');
    if (!list || !list.length) {
      LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">暂无用户</td></tr>';
      return;
    }
    LI_tbody.innerHTML = list.map(function (u) {
      return '<tr>' +
        '<td>' + LI_A.escape(u.id) + '</td>' +
        '<td>' + LI_A.escape(u.username) + '</td>' +
        '<td>' + LI_A.escape(u.nickname) + '</td>' +
        '<td>' + LI_A.escape(u.phone || '-') + '</td>' +
        '<td>' + LI_A.escape(u.email || '-') + '</td>' +
        '<td>' + LI_roleBadge(u.role) + '</td>' +
        '<td>' + LI_A.date(u.created_at) + '</td>' +
        '<td>' +
          '<button class="LI_admin_btn_link" type="button" data-action="edit" data-id="' + u.id + '">编辑</button> ' +
          '<button class="LI_admin_btn_link LI_is_danger" type="button" data-action="del" data-id="' + u.id + '">删除</button>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  function LI_loadList() {
    var LI_tbody = document.getElementById('LI_user_tbody');
    LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">加载中…</td></tr>';
    LI_API.get('/admin/users?' + LI_query()).then(function (data) {
      LI_rows = data.list || [];
      LI_renderRows(LI_rows);
      LI_A.pager(document.getElementById('LI_user_pager'), data, function (p) {
        LI_state.page = p;
        LI_loadList();
      });
    }).catch(function (err) {
      console.error('[LI_admin_users] 加载失败：', err);
      LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">加载失败：' + LI_A.escape(err.message) + '</td></tr>';
      LI_A.toast(err.message);
    });
  }

  function LI_findRow(id) {
    for (var i = 0; i < LI_rows.length; i++) if (LI_rows[i].id === id) return LI_rows[i];
    return null;
  }

  function LI_openForm(u) {
    u = u || {};
    var LI_isEdit = !!u.id;

    var LI_roleField = LI_isEdit
      ? '<div class="LI_admin_form_row"><label>角色</label><select name="role"><option value="user"' + (u.role !== 'admin' ? ' selected' : '') + '>普通用户</option><option value="admin"' + (u.role === 'admin' ? ' selected' : '') + '>管理员</option></select></div>'
      : '';

    var LI_accountFields = LI_isEdit ? '' :
      '<div class="LI_admin_form_grid">' +
      '  <div class="LI_admin_form_row"><label>账号 *</label><input name="username" value="" required autocomplete="off" /></div>' +
      '  <div class="LI_admin_form_row"><label>密码 *</label><input name="password" type="password" value="" required autocomplete="new-password" /></div>' +
      '</div>';

    var LI_html = [
      '<h3>' + (LI_isEdit ? '编辑用户' : '新增用户') + '</h3>',
      '<form id="LI_user_form" autocomplete="off">',
      LI_accountFields,
      '<div class="LI_admin_form_grid">',
      '  <div class="LI_admin_form_row"><label>昵称 *</label><input name="nickname" value="' + LI_A.escape(u.nickname || '') + '" required /></div>',
      '  <div class="LI_admin_form_row"><label>手机</label><input name="phone" value="' + LI_A.escape(u.phone || '') + '" /></div>',
      '</div>',
      '<div class="LI_admin_form_grid">',
      '  <div class="LI_admin_form_row"><label>邮箱</label><input name="email" type="email" value="' + LI_A.escape(u.email || '') + '" /></div>',
      LI_roleField,
      '</div>',
      '<div class="LI_admin_modal_foot">',
      '  <button type="button" class="LI_admin_btn LI_admin_btn_ghost" id="LI_user_cancel">取消</button>',
      '  <button type="submit" class="LI_admin_btn LI_admin_btn_primary">' + (LI_isEdit ? '保存' : '创建') + '</button>',
      '</div>',
      '</form>'
    ].join('');

    LI_A.openModal(LI_html);
    document.getElementById('LI_user_cancel').onclick = LI_A.closeModal;
    document.getElementById('LI_user_form').onsubmit = function (e) {
      e.preventDefault();
      LI_submitForm(u.id || null);
    };
  }

  function LI_collectForm(isEdit) {
    var LI_f = document.getElementById('LI_user_form');
    var LI_keys = isEdit ? ['nickname', 'phone', 'email', 'role'] : ['username', 'password', 'nickname', 'phone', 'email'];
    var LI_obj = {};
    LI_keys.forEach(function (k) {
      var LI_el = LI_f.elements[k];
      if (LI_el) LI_obj[k] = LI_el.value;
    });
    return LI_obj;
  }

  function LI_submitForm(id) {
    var LI_isEdit = !!id;
    var LI_d = LI_collectForm(LI_isEdit);
    if (!LI_d.nickname || !String(LI_d.nickname).trim()) { LI_A.toast('请填写昵称'); return; }
    if (!LI_isEdit) {
      if (!LI_d.username || !String(LI_d.username).trim()) { LI_A.toast('请填写账号'); return; }
      if (!LI_d.password) { LI_A.toast('请填写密码'); return; }
    }

    var LI_req = LI_isEdit ? LI_API.put('/admin/users/' + id, LI_d) : LI_API.post('/admin/users', LI_d);
    LI_req.then(function () {
      LI_A.closeModal();
      LI_A.toast(LI_isEdit ? '用户已更新' : '用户已创建');
      LI_loadList();
    }).catch(function (err) {
      console.error('[LI_admin_users] 保存失败：', err);
      LI_A.toast(err.message);
    });
  }

  function LI_del(id) {
    LI_A.confirm('确认删除该用户？删除后不可恢复。', function () {
      LI_API.del('/admin/users/' + id).then(function () {
        LI_A.toast('用户已删除');
        LI_loadList();
      }).catch(function (err) {
        console.error('[LI_admin_users] 删除失败：', err);
        LI_A.toast(err.message);
      });
    });
  }

  function LI_init() {
    var LI_search = document.getElementById('LI_user_search');
    LI_search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        LI_state.keyword = LI_search.value.trim();
        LI_state.page = 1;
        LI_loadList();
      }
    });
    document.getElementById('LI_user_add').addEventListener('click', function () { LI_openForm(null); });

    document.getElementById('LI_user_tbody').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('button[data-action]');
      if (!LI_btn) return;
      var LI_id = Number(LI_btn.dataset.id);
      if (LI_btn.dataset.action === 'edit') {
        LI_openForm(LI_findRow(LI_id));
      } else if (LI_btn.dataset.action === 'del') {
        LI_del(LI_id);
      }
    });

    LI_loadList();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!LI_A.guard()) return;
    LI_A.renderLayout('users', '用户管理');
    LI_init();
  });
})();
