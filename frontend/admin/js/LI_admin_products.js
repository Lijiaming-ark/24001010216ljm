/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后台商品管理：列表 / 搜索 / 分类与状态筛选 / 分页 / 新增编辑 / 删除
 */
(function () {
  'use strict';

  var LI_A = window.LI_ADMIN;
  var LI_API = window.LI_API;

  var LI_state = { page: 1, pageSize: 10, keyword: '', categoryId: '', status: '' };
  var LI_categories = [];
  var LI_rows = [];

  function LI_query() {
    var LI_p = ['page=' + LI_state.page, 'pageSize=' + LI_state.pageSize];
    if (LI_state.keyword) LI_p.push('keyword=' + encodeURIComponent(LI_state.keyword));
    if (LI_state.categoryId) LI_p.push('categoryId=' + LI_state.categoryId);
    if (LI_state.status !== '') LI_p.push('status=' + LI_state.status);
    return LI_p.join('&');
  }

  function LI_loadCategories() {
    return LI_API.get('/categories').then(function (data) {
      LI_categories = data || [];
      var LI_sel = document.getElementById('LI_prod_cat_filter');
      if (LI_sel) {
        LI_sel.innerHTML = '<option value="">全部分类</option>' + LI_categories.map(function (c) {
          return '<option value="' + c.id + '">' + LI_A.escape(c.name) + '</option>';
        }).join('');
      }
    }).catch(function (err) {
      console.error('[LI_admin_products] 分类加载失败：', err);
    });
  }

  function LI_statusBadge(s) {
    return Number(s) === 1
      ? '<span class="LI_admin_badge LI_admin_badge_green">上架</span>'
      : '<span class="LI_admin_badge LI_admin_badge_gray">下架</span>';
  }

  function LI_renderRows(list) {
    var LI_tbody = document.getElementById('LI_prod_tbody');
    if (!list || !list.length) {
      LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">暂无商品，点击右上角「新增商品」</td></tr>';
      return;
    }
    LI_tbody.innerHTML = list.map(function (p) {
      var LI_img = '../' + (p.image || 'images/LI_iphone_17.png');
      return '<tr>' +
        '<td><img src="' + LI_A.escape(LI_img) + '" alt="" /></td>' +
        '<td><div style="font-weight:600;">' + LI_A.escape(p.name) + '</div>' +
        '<div style="color:#86868b;font-size:11.5px;margin-top:2px;">' + LI_A.escape(p.subtitle || '') + '</div></td>' +
        '<td>' + LI_A.escape(p.category_name || '-') + '</td>' +
        '<td>' + LI_A.price(p.price) + '</td>' +
        '<td>' + LI_A.escape(p.stock) + '</td>' +
        '<td>' + LI_A.escape(p.sales) + '</td>' +
        '<td>' + LI_statusBadge(p.status) + '</td>' +
        '<td>' +
          '<button class="LI_admin_btn_link" type="button" data-action="edit" data-id="' + p.id + '">编辑</button> ' +
          '<button class="LI_admin_btn_link LI_is_danger" type="button" data-action="del" data-id="' + p.id + '">删除</button>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  function LI_loadList() {
    var LI_tbody = document.getElementById('LI_prod_tbody');
    LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">加载中…</td></tr>';
    LI_API.get('/admin/products?' + LI_query()).then(function (data) {
      LI_rows = data.list || [];
      LI_renderRows(LI_rows);
      LI_A.pager(document.getElementById('LI_prod_pager'), data, function (p) {
        LI_state.page = p;
        LI_loadList();
      });
    }).catch(function (err) {
      console.error('[LI_admin_products] 加载失败：', err);
      LI_tbody.innerHTML = '<tr><td colspan="8" class="LI_admin_empty">加载失败：' + LI_A.escape(err.message) + '</td></tr>';
      LI_A.toast(err.message);
    });
  }

  function LI_findRow(id) {
    for (var i = 0; i < LI_rows.length; i++) if (LI_rows[i].id === id) return LI_rows[i];
    return null;
  }

  function LI_openForm(p) {
    p = p || {};
    var LI_catOpts = LI_categories.map(function (c) {
      return '<option value="' + c.id + '"' + (Number(p.category_id) === c.id ? ' selected' : '') + '>' + LI_A.escape(c.name) + '</option>';
    }).join('');

    var LI_html = [
      '<h3>' + (p.id ? '编辑商品' : '新增商品') + '</h3>',
      '<form id="LI_prod_form" autocomplete="off">',
      '<div class="LI_admin_form_grid">',
      '  <div class="LI_admin_form_row"><label>商品名称 *</label><input name="name" value="' + LI_A.escape(p.name || '') + '" required /></div>',
      '  <div class="LI_admin_form_row"><label>分类 *</label><select name="category_id" required>' + LI_catOpts + '</select></div>',
      '</div>',
      '<div class="LI_admin_form_row"><label>副标题</label><input name="subtitle" value="' + LI_A.escape(p.subtitle || '') + '" /></div>',
      '<div class="LI_admin_form_grid">',
      '  <div class="LI_admin_form_row"><label>价格 *</label><input name="price" type="number" step="0.01" min="0" value="' + LI_A.escape(p.price || '') + '" required /></div>',
      '  <div class="LI_admin_form_row"><label>原价</label><input name="original_price" type="number" step="0.01" min="0" value="' + LI_A.escape(p.original_price == null ? '' : p.original_price) + '" /></div>',
      '</div>',
      '<div class="LI_admin_form_row"><label>主图路径</label><input name="image" value="' + LI_A.escape(p.image || 'images/LI_iphone_17.png') + '" placeholder="images/LI_xxx.png" /></div>',
      '<div class="LI_admin_form_row"><label>图集</label><input name="gallery" value="' + LI_A.escape(p.gallery || '') + '" placeholder="多张用逗号分隔，或填 JSON 数组" /></div>',
      '<div class="LI_admin_form_row"><label>描述</label><textarea name="description">' + LI_A.escape(p.description || '') + '</textarea></div>',
      '<div class="LI_admin_form_row"><label>规格参数（JSON）</label><textarea name="specs" placeholder="如 {芯片:M3, 屏幕:6.1英寸}">' + LI_A.escape(p.specs || '{}') + '</textarea></div>',
      '<div class="LI_admin_form_row"><label>标签（逗号分隔）</label><input name="tags" value="' + LI_A.escape(p.tags || '') + '" placeholder="新品,热销" /></div>',
      '<div class="LI_admin_form_grid">',
      '  <div class="LI_admin_form_row"><label>库存</label><input name="stock" type="number" min="0" value="' + LI_A.escape(p.stock == null ? 0 : p.stock) + '" /></div>',
      '  <div class="LI_admin_form_row"><label>评分</label><input name="rating" type="number" step="0.1" min="0" max="5" value="' + LI_A.escape(p.rating == null ? 5 : p.rating) + '" /></div>',
      '  <div class="LI_admin_form_row"><label>销量</label><input name="sales" type="number" min="0" value="' + LI_A.escape(p.sales == null ? 0 : p.sales) + '" /></div>',
      '  <div class="LI_admin_form_row"><label>推荐</label><select name="is_featured"><option value="1"' + (Number(p.is_featured) === 1 ? ' selected' : '') + '>是</option><option value="0"' + (Number(p.is_featured) === 0 ? ' selected' : '') + '>否</option></select></div>',
      '  <div class="LI_admin_form_row"><label>状态</label><select name="status"><option value="1"' + (Number(p.status) !== 0 ? ' selected' : '') + '>上架</option><option value="0"' + (Number(p.status) === 0 ? ' selected' : '') + '>下架</option></select></div>',
      '</div>',
      '<div class="LI_admin_modal_foot">',
      '  <button type="button" class="LI_admin_btn LI_admin_btn_ghost" id="LI_prod_cancel">取消</button>',
      '  <button type="submit" class="LI_admin_btn LI_admin_btn_primary">' + (p.id ? '保存' : '创建') + '</button>',
      '</div>',
      '</form>'
    ].join('');

    LI_A.openModal(LI_html);
    document.getElementById('LI_prod_cancel').onclick = LI_A.closeModal;
    document.getElementById('LI_prod_form').onsubmit = function (e) {
      e.preventDefault();
      LI_submitForm(p.id || null);
    };
  }

  function LI_collectForm() {
    var LI_f = document.getElementById('LI_prod_form');
    var LI_keys = ['name', 'category_id', 'subtitle', 'price', 'original_price', 'image', 'gallery', 'description', 'specs', 'tags', 'stock', 'rating', 'sales', 'is_featured', 'status'];
    var LI_obj = {};
    LI_keys.forEach(function (k) {
      var LI_el = LI_f.elements[k];
      if (LI_el) LI_obj[k] = LI_el.value;
    });
    return LI_obj;
  }

  function LI_submitForm(id) {
    var LI_d = LI_collectForm();
    if (!LI_d.name || !String(LI_d.name).trim()) { LI_A.toast('请填写商品名称'); return; }
    if (!LI_d.category_id) { LI_A.toast('请选择分类'); return; }
    if (LI_d.price === '' || isNaN(Number(LI_d.price))) { LI_A.toast('请填写有效价格'); return; }

    var LI_g = String(LI_d.gallery || '').trim();
    if (LI_g && LI_g.charAt(0) !== '[') {
      LI_g = JSON.stringify(LI_g.split(',').map(function (s) { return s.trim(); }).filter(Boolean));
    }
    LI_d.gallery = LI_g;

    var LI_req = id ? LI_API.put('/admin/products/' + id, LI_d) : LI_API.post('/admin/products', LI_d);
    LI_req.then(function () {
      LI_A.closeModal();
      LI_A.toast(id ? '商品已更新' : '商品已创建');
      LI_loadList();
    }).catch(function (err) {
      console.error('[LI_admin_products] 保存失败：', err);
      LI_A.toast(err.message);
    });
  }

  function LI_del(id) {
    LI_A.confirm('确认删除该商品？删除后不可恢复。', function () {
      LI_API.del('/admin/products/' + id).then(function () {
        LI_A.toast('商品已删除');
        LI_loadList();
      }).catch(function (err) {
        console.error('[LI_admin_products] 删除失败：', err);
        LI_A.toast(err.message);
      });
    });
  }

  function LI_init() {
    var LI_search = document.getElementById('LI_prod_search');
    var LI_cat = document.getElementById('LI_prod_cat_filter');
    var LI_status = document.getElementById('LI_prod_status_filter');

    LI_search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        LI_state.keyword = LI_search.value.trim();
        LI_state.page = 1;
        LI_loadList();
      }
    });
    LI_cat.addEventListener('change', function () {
      LI_state.categoryId = LI_cat.value;
      LI_state.page = 1;
      LI_loadList();
    });
    LI_status.addEventListener('change', function () {
      LI_state.status = LI_status.value;
      LI_state.page = 1;
      LI_loadList();
    });
    document.getElementById('LI_prod_add').addEventListener('click', function () { LI_openForm(null); });

    document.getElementById('LI_prod_tbody').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('button[data-action]');
      if (!LI_btn) return;
      var LI_id = Number(LI_btn.dataset.id);
      if (LI_btn.dataset.action === 'edit') {
        LI_openForm(LI_findRow(LI_id));
      } else if (LI_btn.dataset.action === 'del') {
        LI_del(LI_id);
      }
    });

    LI_loadCategories().then(function () { LI_loadList(); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!LI_A.guard()) return;
    LI_A.renderLayout('products', '商品管理');
    LI_init();
  });
})();
