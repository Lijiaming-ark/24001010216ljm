/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-12-03 | 大模型：豆包
 * 以旧换新估价工具：型号联动、表单校验、估价计算、localStorage 估价历史
 */
(function () {
  'use strict';

  var LI_HISTORY_KEY = 'LI_tradein_history';
  var LI_MAX_HISTORY = 5;

  var LI_models = {
    iphone: [
      { name: 'iPhone Duo', price: 7200 },
      { name: 'iPhone 18 Pro', price: 6800 },
      { name: 'iPhone 17', price: 4500 },
      { name: 'iPhone 16 Pro', price: 5200 },
      { name: 'iPhone 16', price: 3400 },
      { name: 'iPhone 15', price: 2600 }
    ],
    ipad: [
      { name: 'iPad Pro 13 英寸', price: 5800 },
      { name: 'iPad Air', price: 3200 },
      { name: 'iPad', price: 1800 },
      { name: 'iPad mini', price: 2400 }
    ],
    mac: [
      { name: 'MacBook Pro 14 英寸', price: 9800 },
      { name: 'MacBook Air', price: 5600 },
      { name: 'iMac 24 英寸', price: 6800 },
      { name: 'Mac mini', price: 3400 }
    ],
    watch: [
      { name: 'Apple Watch Ultra 3', price: 4200 },
      { name: 'Apple Watch Series 12', price: 2400 },
      { name: 'Apple Watch SE', price: 1100 }
    ],
    airpods: [
      { name: 'AirPods Pro 3', price: 1100 },
      { name: 'AirPods Max', price: 2800 },
      { name: 'AirPods', price: 650 }
    ]
  };

  var LI_state = { type: '', model: '', base: 0, condition: 0, accessory: 1.05, screen: 1 };

  function LI_formatPrice(n) {
    return '¥' + Number(n).toLocaleString('zh-CN');
  }

  function LI_renderModels() {
    var LI_select = document.getElementById('LI_tradein_model');
    if (!LI_state.type) {
      LI_select.innerHTML = '<option value="">请先选择设备类型</option>';
      LI_select.disabled = true;
      return;
    }
    LI_select.disabled = false;
    LI_select.innerHTML = '<option value="">请选择型号</option>' +
      LI_models[LI_state.type].map(function (m) {
        return '<option value="' + window.LI_UI.escape(m.name) + '" data-price="' + m.price + '">' +
          m.name + '（参考价 ' + LI_formatPrice(m.price) + '）</option>';
      }).join('');
    LI_state.model = '';
    LI_state.base = 0;
  }

  function LI_markStep(step) {
    document.querySelectorAll('.LI_tradein_step').forEach(function (el) {
      var LI_num = Number(el.dataset.step);
      el.classList.toggle('LI_is_done', LI_num <= step);
    });
  }

  function LI_calculate() {
    if (!LI_state.condition) return 0;
    var LI_price = LI_state.base * LI_state.condition * LI_state.accessory * LI_state.screen;
    return Math.round(LI_price / 50) * 50; // 取整到 50
  }

  function LI_getHistory() {
    try {
      return JSON.parse(localStorage.getItem(LI_HISTORY_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function LI_saveHistory(record) {
    var LI_list = LI_getHistory();
    LI_list.unshift(record);
    localStorage.setItem(LI_HISTORY_KEY, JSON.stringify(LI_list.slice(0, LI_MAX_HISTORY)));
  }

  function LI_renderHistory() {
    var LI_box = document.getElementById('LI_tradein_history_list');
    var LI_list = LI_getHistory();
    if (!LI_list.length) {
      LI_box.innerHTML = '<p class="LI_empty">暂无估价记录，完成第一次估价后会保存在这里</p>';
      return;
    }
    LI_box.innerHTML = LI_list.map(function (item) {
      return '<div class="LI_tradein_history_item"><span>' +
        window.LI_UI.escape(item.model) + ' · ' + window.LI_UI.escape(item.date) +
        '</span><strong>' + LI_formatPrice(item.price) + '</strong></div>';
    }).join('');
  }

  function LI_submit(e) {
    e.preventDefault();
    var LI_error = document.getElementById('LI_tradein_error');

    if (!LI_state.type) {
      LI_error.textContent = '请选择设备类型';
      return;
    }
    LI_markStep(1);
    if (!LI_state.model) {
      LI_error.textContent = '请选择具体型号';
      return;
    }
    if (!LI_state.condition) {
      LI_error.textContent = '请选择设备成色';
      LI_markStep(1);
      return;
    }
    LI_error.textContent = '';
    LI_markStep(2);

    var LI_price = LI_calculate();
    LI_markStep(3);

    var LI_result = document.getElementById('LI_tradein_result');
    LI_result.hidden = false;
    document.getElementById('LI_tradein_price').textContent = LI_formatPrice(LI_price);

    LI_saveHistory({
      model: LI_state.model,
      price: LI_price,
      date: new Date().toLocaleString('zh-CN', { hour12: false })
    });
    LI_renderHistory();
    window.LI_UI.toast('估价完成：' + LI_formatPrice(LI_price));
  }

  function LI_bindEvents() {
    document.getElementById('LI_tradein_type').addEventListener('change', function () {
      LI_state.type = this.value;
      if (LI_state.type) LI_markStep(1);
      LI_renderModels();
    });

    document.getElementById('LI_tradein_model').addEventListener('change', function () {
      var LI_option = this.options[this.selectedIndex];
      LI_state.model = LI_option.value;
      LI_state.base = Number(LI_option.dataset.price) || 0;
    });

    ['condition', 'accessory', 'screen'].forEach(function (key) {
      var LI_box = document.getElementById('LI_tradein_' + key);
      LI_box.addEventListener('click', function (e) {
        var LI_btn = e.target.closest('.LI_tradein_option');
        if (!LI_btn) return;
        LI_box.querySelectorAll('.LI_tradein_option').forEach(function (b) {
          b.classList.toggle('LI_is_active', b === LI_btn);
        });
        LI_state[key] = Number(LI_btn.dataset.value);
        if (key === 'condition' && LI_state.condition) LI_markStep(2);
      });
    });

    document.getElementById('LI_tradein_form').addEventListener('submit', LI_submit);
  }

  document.addEventListener('DOMContentLoaded', function () {
    LI_bindEvents();
    LI_renderHistory();
  });
})();
