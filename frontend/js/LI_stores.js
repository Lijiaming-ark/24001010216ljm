/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 零售店页脚本：城市 chip 筛选与关键字搜索
 */
(function () {
  'use strict';

  var LI_keyword = '';

  function LI_storeCard(store, index) {
    var LI_UI = window.LI_UI;
    var LI_mapUrl = 'https://map.baidu.com/search/' +
      encodeURIComponent(store.name + ' ' + store.address);
    return [
      '<article class="LI_store_card" style="animation-delay:' + (index * 60) + 'ms">',
      '  <img class="LI_store_card_img" src="' + LI_UI.escape(store.image) + '" alt="' + LI_UI.escape(store.name) + '" />',
      '  <div class="LI_store_card_body">',
      '    <div class="LI_store_card_head">',
      '      <h3 class="LI_store_card_name">' + LI_UI.escape(store.name) + '</h3>',
      '      <span class="LI_store_card_city">' + LI_UI.escape(store.city) + '</span>',
      '    </div>',
      '    <div class="LI_store_card_info">',
      '      <div><svg class="LI_icon"><use href="images/LI_icons.svg#LI_icon_location"></use></svg><span>' + LI_UI.escape(store.address) + '</span></div>',
      '      <div><svg class="LI_icon"><use href="images/LI_icons.svg#LI_icon_phone"></use></svg><span>' + LI_UI.escape(store.phone || '暂无') + '</span></div>',
      '      <div><svg class="LI_icon"><use href="images/LI_icons.svg#LI_icon_clock"></use></svg><span>营业时间：' + LI_UI.escape(store.hours || '暂无') + '</span></div>',
      '    </div>',
      '    <button class="LI_btn LI_btn_primary LI_btn_small LI_store_card_map" type="button" data-map="' + LI_UI.escape(LI_mapUrl) + '">',
      '      <svg class="LI_icon"><use href="images/LI_icons.svg#LI_icon_location"></use></svg> 查看地图',
      '    </button>',
      '  </div>',
      '</article>'
    ].join('');
  }

  function LI_loadStores() {
    var LI_box = document.getElementById('LI_store_list');
    var LI_count = document.getElementById('LI_store_count');
    LI_box.innerHTML = '<p class="LI_empty">正在加载门店…</p>';
    LI_count.textContent = '加载中…';

    var LI_url = '/stores';
    if (LI_keyword) LI_url += '?keyword=' + encodeURIComponent(LI_keyword);

    window.LI_API.get(LI_url)
      .then(function (list) {
        LI_count.textContent = '共 ' + list.length + ' 家门店' +
          (LI_keyword ? '（关键字：' + LI_keyword + '）' : '');
        if (!list.length) {
          LI_box.innerHTML = '<div class="LI_empty">没有找到相关门店<div class="LI_links">' +
            '<button class="LI_btn LI_btn_gray LI_btn_small" type="button" id="LI_store_reset">查看全部门店</button></div></div>';
          document.getElementById('LI_store_reset').addEventListener('click', function () {
            LI_keyword = '';
            document.getElementById('LI_store_keyword').value = '';
            LI_markActiveCity('');
            LI_loadStores();
          });
          return;
        }
        LI_box.innerHTML = list.map(LI_storeCard).join('');
      })
      .catch(function (LI_err) {
        console.error('[LI_stores] 门店加载失败：', LI_err);
        LI_count.textContent = '共 0 家门店';
        LI_box.innerHTML = '<p class="LI_empty">门店加载失败，请确认后端服务已启动</p>';
      });
  }

  function LI_markActiveCity(city) {
    document.querySelectorAll('.LI_city_chip').forEach(function (btn) {
      btn.classList.toggle('LI_is_active', (btn.dataset.city || '') === city);
    });
  }

  function LI_bindEvents() {
    document.getElementById('LI_store_search_form').addEventListener('submit', function (e) {
      e.preventDefault();
      LI_keyword = document.getElementById('LI_store_keyword').value.trim();
      LI_markActiveCity('');
      LI_loadStores();
    });

    document.getElementById('LI_city_chips').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('.LI_city_chip');
      if (!LI_btn) return;
      var LI_city = LI_btn.dataset.city || '';
      LI_keyword = LI_city;
      document.getElementById('LI_store_keyword').value = LI_city;
      LI_markActiveCity(LI_city);
      LI_loadStores();
    });

    document.getElementById('LI_store_list').addEventListener('click', function (e) {
      var LI_btn = e.target.closest('.LI_store_card_map');
      if (!LI_btn) return;
      window.open(LI_btn.dataset.map, '_blank');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    LI_bindEvents();
    LI_loadStores();
  });
})();
