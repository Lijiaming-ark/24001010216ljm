/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 产品列表页脚本：分类筛选、关键字搜索、搜索历史（localStorage）、排序、分页
 */
(function () {
  'use strict';

  var LI_HISTORY_KEY = 'LI_search_history';
  var LI_MAX_HISTORY = 8;

  var LI_state = {
    page: 1,
    pageSize: 8,
    categorySlug: '',
    keyword: '',
    sort: 'newest',
    minPrice: '',
    maxPrice: ''
  };

  /* ------------------------------ URL 状态同步 ------------------------------ */
  function LI_readUrl() {
    var LI_query = new URLSearchParams(window.location.search);
    LI_state.page = Math.max(1, Number(LI_query.get('page')) || 1);
    LI_state.categorySlug = LI_query.get('categorySlug') || '';
    LI_state.keyword = LI_query.get('keyword') || '';
    LI_state.sort = LI_query.get('sort') || 'newest';
    LI_state.minPrice = LI_query.get('minPrice') || '';
    LI_state.maxPrice = LI_query.get('maxPrice') || '';
  }

  function LI_writeUrl() {
    var LI_query = new URLSearchParams();
    if (LI_state.categorySlug) LI_query.set('categorySlug', LI_state.categorySlug);
    if (LI_state.keyword) LI_query.set('keyword', LI_state.keyword);
    if (LI_state.sort !== 'newest') LI_query.set('sort', LI_state.sort);
    if (LI_state.minPrice) LI_query.set('minPrice', LI_state.minPrice);
    if (LI_state.maxPrice) LI_query.set('maxPrice', LI_state.maxPrice);
    if (LI_state.page > 1) LI_query.set('page', LI_state.page);
    var LI_qs = LI_query.toString();
    window.history.replaceState(null, '', 'store.html' + (LI_qs ? '?' + LI_qs : ''));
  }

  /* ------------------------------ 搜索历史 ------------------------------ */
  function LI_getHistory() {
    try {
      var LI_list = JSON.parse(localStorage.getItem(LI_HISTORY_KEY) || '[]');
      return Array.isArray(LI_list) ? LI_list : [];
    } catch (LI_err) {
      console.error('[LI_store] 读取搜索历史失败：', LI_err);
      return [];
    }
  }

  function LI_saveHistory(list) {
    try {
      localStorage.setItem(LI_HISTORY_KEY, JSON.stringify(list));
    } catch (LI_err) {
      console.error('[LI_store] 保存搜索历史失败：', LI_err);
    }
  }

  function LI_pushHistory(keyword) {
    var LI_word = String(keyword || '').trim();
    if (!LI_word) return;
    var LI_list = LI_getHistory().filter(function (item) {
      return item !== LI_word;
    });
    LI_list.unshift(LI_word);
    LI_saveHistory(LI_list.slice(0, LI_MAX_HISTORY));
    LI_renderHistory();
  }

  function LI_renderHistory() {
    var LI_box = document.getElementById('LI_search_history');
    var LI_listBox = document.getElementById('LI_search_history_list');
    var LI_list = LI_getHistory();
    if (!LI_list.length) {
      LI_box.hidden = true;
      LI_listBox.innerHTML = '';
      return;
    }
    LI_box.hidden = false;
    LI_listBox.innerHTML = LI_list.map(function (word) {
      return '<button class="LI_search_chip" type="button" data-word="' +
        window.LI_UI.escape(word) + '">' + window.LI_UI.escape(word) + '</button>';
    }).join('');
  }

  /* ------------------------------ 渲染 ------------------------------ */
  function LI_productCard(product, index) {
    var LI_UI = window.LI_UI;
    return [
      '<a class="LI_product_card LI_store_item" style="animation-delay:' + (index * 60) + 'ms" href="detail.html?id=' + product.id + '">',
      '  <img class="LI_product_card_img" src="' + LI_UI.escape(product.image) + '" alt="' + LI_UI.escape(product.name) + '" />',
      '  <h3 class="LI_product_name">' + LI_UI.escape(product.name) + '</h3>',
      '  <p class="LI_product_sub">' + LI_UI.escape(product.subtitle) + '</p>',
      '  <div class="LI_product_meta">' + LI_UI.icon('star', 'LI_star') + ' ' + LI_UI.escape(product.rating) +
        ' · 已售 ' + product.sales + ' · ' + LI_UI.escape(product.category_name || '') + '</div>',
      '  <p class="LI_product_price">' + LI_UI.price(product.price) + '</p>',
      '</a>'
    ].join('');
  }

  function LI_markActiveFilters() {
    document.querySelectorAll('#LI_filter_categories .LI_filter_item').forEach(function (btn) {
      btn.classList.toggle('LI_is_active', (btn.dataset.slug || '') === LI_state.categorySlug);
    });
    document.querySelectorAll('#LI_chapter .LI_chapter_item').forEach(function (item) {
      var LI_slug = (item.getAttribute('href') || '').split('categorySlug=')[1] || '';
      item.classList.toggle('LI_is_active', LI_slug === LI_state.categorySlug);
    });
    document.querySelectorAll('#LI_filter_price .LI_filter_item').forEach(function (btn) {
      var LI_same = (btn.dataset.min || '') === LI_state.minPrice && (btn.dataset.max || '') === LI_state.maxPrice;
      btn.classList.toggle('LI_is_active', LI_same);
    });
  }

  function LI_buildQuery() {
    var LI_query = new URLSearchParams();
    LI_query.set('page', LI_state.page);
    LI_query.set('pageSize', LI_state.pageSize);
    if (LI_state.categorySlug) LI_query.set('categorySlug', LI_state.categorySlug);
    if (LI_state.keyword) LI_query.set('keyword', LI_state.keyword);
    if (LI_state.sort) LI_query.set('sort', LI_state.sort);
    if (LI_state.minPrice) LI_query.set('minPrice', LI_state.minPrice);
    if (LI_state.maxPrice) LI_query.set('maxPrice', LI_state.maxPrice);
    return LI_query.toString();
  }

  function LI_pageNumbers(current, total) {
    var LI_pages = [];
    var LI_start = Math.max(1, current - 2);
    var LI_end = Math.min(total, current + 2);
    if (LI_start > 1) {
      LI_pages.push(1);
      if (LI_start > 2) LI_pages.push('...');
    }
    for (var LI_i = LI_start; LI_i <= LI_end; LI_i += 1) {
      LI_pages.push(LI_i);
    }
    if (LI_end < total) {
      if (LI_end < total - 1) LI_pages.push('...');
      LI_pages.push(total);
    }
    return LI_pages;
  }

  function LI_renderPagination(data) {
    var LI_box = document.getElementById('LI_pagination');
    var LI_totalPages = data.totalPages || Math.ceil(data.total / data.pageSize) || 1;
    if (LI_totalPages <= 1) {
      LI_box.innerHTML = '';
      return;
    }
    var LI_html = ['<button class="LI_page_btn" type="button" data-page="' + (LI_state.page - 1) + '"' +
      (LI_state.page <= 1 ? ' disabled' : '') + '>上一页</button>'];

    LI_pageNumbers(LI_state.page, LI_totalPages).forEach(function (num) {
      if (num === '...') {
        LI_html.push('<span class="LI_page_btn" aria-hidden="true">…</span>');
      } else {
        LI_html.push('<button class="LI_page_btn' + (num === LI_state.page ? ' LI_is_current' : '') +
          '" type="button" data-page="' + num + '">' + num + '</button>');
      }
    });

    LI_html.push('<button class="LI_page_btn" type="button" data-page="' + (LI_state.page + 1) + '"' +
      (LI_state.page >= LI_totalPages ? ' disabled' : '') + '>下一页</button>');
    LI_box.innerHTML = LI_html.join('');
  }

  /* ------------------------------ 数据加载 ------------------------------ */
  function LI_loadProducts() {
    var LI_grid = document.getElementById('LI_product_grid');
    var LI_count = document.getElementById('LI_store_count');
    var LI_pager = document.getElementById('LI_pagination');

    LI_grid.innerHTML = '<p class="LI_empty">正在加载商品…</p>';
    LI_pager.innerHTML = '';
    LI_count.textContent = '加载中…';

    window.LI_API.get('/products?' + LI_buildQuery())
      .then(function (data) {
        LI_count.textContent = '共 ' + data.total + ' 件商品';
        LI_writeUrl();

        if (!data.list.length) {
          LI_grid.innerHTML = [
            '<div class="LI_empty">',
            '  <p>没有找到符合条件的商品</p>',
            '  <div class="LI_store_empty_action"><a class="LI_link" href="store.html">查看全部商品</a></div>',
            '</div>'
          ].join('');
          LI_renderPagination(data);
          return;
        }

        LI_grid.innerHTML = data.list.map(LI_productCard).join('');
        LI_renderPagination(data);
      })
      .catch(function (LI_err) {
        console.error('[LI_store] 商品列表加载失败：', LI_err);
        LI_count.textContent = '共 0 件商品';
        LI_grid.innerHTML = '<p class="LI_empty">商品加载失败，请确认后端服务已启动</p>';
      });
  }

  function LI_loadCategories() {
    window.LI_API.get('/categories')
      .then(function (list) {
        var LI_ul = document.getElementById('LI_filter_categories');
        var LI_html = ['<li><button class="LI_filter_item" type="button" data-slug="">全部产品</button></li>'];
        list.forEach(function (item) {
          LI_html.push('<li><button class="LI_filter_item" type="button" data-slug="' +
            window.LI_UI.escape(item.slug) + '">' + window.LI_UI.escape(item.name) +
            '<span class="LI_filter_count">' + item.product_count + '</span></button></li>');
        });
        LI_ul.innerHTML = LI_html.join('');
        LI_markActiveFilters();
      })
      .catch(function (LI_err) {
        console.error('[LI_store] 分类加载失败：', LI_err);
      });
  }

  /* ------------------------------ 事件绑定 ------------------------------ */
  function LI_applyFilterAndReload() {
    LI_state.page = 1;
    LI_markActiveFilters();
    LI_loadProducts();
  }

  function LI_bindEvents() {
    document.getElementById('LI_filter_categories').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('.LI_filter_item');
      if (!LI_btn) return;
      LI_state.categorySlug = LI_btn.dataset.slug || '';
      LI_applyFilterAndReload();
    });

    document.getElementById('LI_filter_price').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('.LI_filter_item');
      if (!LI_btn) return;
      LI_state.minPrice = LI_btn.dataset.min || '';
      LI_state.maxPrice = LI_btn.dataset.max || '';
      LI_applyFilterAndReload();
    });

    document.getElementById('LI_filter_reset').addEventListener('click', function () {
      LI_state.categorySlug = '';
      LI_state.keyword = '';
      LI_state.sort = 'newest';
      LI_state.minPrice = '';
      LI_state.maxPrice = '';
      document.getElementById('LI_store_keyword').value = '';
      document.getElementById('LI_store_sort').value = 'newest';
      LI_applyFilterAndReload();
      window.LI_UI.toast('已重置筛选条件');
    });

    document.getElementById('LI_search_form').addEventListener('submit', function (e) {
      e.preventDefault();
      LI_state.keyword = document.getElementById('LI_store_keyword').value.trim();
      LI_pushHistory(LI_state.keyword);
      LI_applyFilterAndReload();
    });

    document.getElementById('LI_store_sort').addEventListener('change', function () {
      LI_state.sort = this.value;
      LI_applyFilterAndReload();
    });

    document.getElementById('LI_search_history_list').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('.LI_search_chip');
      if (!LI_btn) return;
      var LI_word = LI_btn.dataset.word || '';
      document.getElementById('LI_store_keyword').value = LI_word;
      LI_state.keyword = LI_word;
      LI_pushHistory(LI_word);
      LI_applyFilterAndReload();
    });

    document.getElementById('LI_search_history_clear').addEventListener('click', function () {
      LI_saveHistory([]);
      LI_renderHistory();
      window.LI_UI.toast('搜索历史已清空');
    });

    document.getElementById('LI_pagination').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('.LI_page_btn');
      if (!LI_btn || LI_btn.disabled) return;
      var LI_page = Number(LI_btn.dataset.page);
      if (!LI_page || LI_page === LI_state.page) return;
      LI_state.page = LI_page;
      LI_loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    LI_readUrl();
    document.getElementById('LI_store_keyword').value = LI_state.keyword;
    document.getElementById('LI_store_sort').value = LI_state.sort;
    LI_bindEvents();
    LI_renderHistory();
    LI_loadCategories();
    LI_markActiveFilters();
    LI_loadProducts();
  });
})();
