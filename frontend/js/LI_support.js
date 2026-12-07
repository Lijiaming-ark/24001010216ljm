/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 技术支持页脚本：FAQ 手风琴展开 / 搜索过滤
 */
(function () {
  'use strict';

  var LI_FAQS = [
    { q: '如何查询我的订单状态？', a: '登录后进入「我的账户 - 我的订单」，即可查看每笔订单的状态、配送进度与收货信息。订单发货后会通过邮件和短信通知你运单号。' },
    { q: 'Apple 产品的保修政策是怎样的？', a: '所有 Apple 产品自购买之日起享有一年有限保修，涵盖制造缺陷。你还可以购买 AppleCare+ 服务计划，将保修延长并获得意外损坏保障。' },
    { q: '可以退货吗？退货流程是怎样的？', a: '在收到产品后的 14 天内，如对产品不满意，可申请无条件退货。进入「我的订单」选择对应订单发起退货，我们会安排快递上门取件，款项将在收到退货后原路退回。' },
    { q: '以旧换新的估价金额如何确定？', a: '估价根据设备型号、成色、配件齐全程度与屏幕状况综合计算。你可在「以旧换新」页面在线获取预估金额，最终金额以门店或回收商实际检测为准。' },
    { q: '忘记密码怎么办？', a: '在登录页面点击「忘记密码」，通过注册时绑定的手机号或邮箱接收验证码，验证通过后即可重置密码。如无法接收验证码，请联系 Apple 支持 400-666-8800。' },
    { q: 'iPhone 电池健康度低于多少可以免费更换？', a: '如果你的 iPhone 在一年保修期内或 AppleCare+ 保障期内，电池健康度低于 80%，可免费更换电池。保修期外则需支付相应的电池更换服务费。' },
    { q: '如何预约 Genius Bar 天才吧服务？', a: '进入「零售店」页面选择你附近的 Apple Store，查看营业时间后到店预约，或拨打 400-666-8800 预约 Genius Bar 一对一技术支持。' },
    { q: 'Mac 无法开机怎么办？', a: '先尝试连接电源适配器并长按电源键 10 秒。如仍无法开机，可尝试重置 SMC（Intel 机型）或恢复模式（Apple 硅机型）。若问题持续，请联系 Apple 支持或前往零售店检测。' },
    { q: '教育优惠如何验证资格？', a: '在校学生、教师及教职员工可享受教育优惠。下单时需提供有效的学生证件或在职证明，审核通过后以教育优惠价格发货。' },
    { q: '可以修改订单的收货地址吗？', a: '订单发货前可联系客服修改收货地址；一旦发货则无法修改，但可以联系快递进行改派。建议下单时仔细核对收货信息。' }
  ];

  function LI_renderFaq(list) {
    var LI_box = document.getElementById('LI_faq_list');
    var LI_empty = document.getElementById('LI_faq_empty');
    if (!list.length) {
      LI_box.innerHTML = '';
      LI_empty.hidden = false;
      return;
    }
    LI_empty.hidden = true;
    LI_box.innerHTML = list.map(function (item, index) {
      return [
        '<div class="LI_faq_item" data-index="' + index + '">',
        '  <button class="LI_faq_question" type="button">',
        '    <span>' + window.LI_UI.escape(item.q) + '</span>',
        '    <svg class="LI_icon"><use href="images/LI_icons.svg#LI_icon_chevron_down"></use></svg>',
        '  </button>',
        '  <div class="LI_faq_answer"><p>' + window.LI_UI.escape(item.a) + '</p></div>',
        '</div>'
      ].join('');
    }).join('');
  }

  function LI_bindEvents() {
    var LI_box = document.getElementById('LI_faq_list');

    LI_box.addEventListener('click', function (e) {
      var LI_btn = e.target.closest('.LI_faq_question');
      if (!LI_btn) return;
      LI_btn.parentElement.classList.toggle('LI_is_open');
    });

    var LI_timer = null;
    document.getElementById('LI_faq_keyword').addEventListener('input', function () {
      var LI_keyword = this.value.trim().toLowerCase();
      clearTimeout(LI_timer);
      LI_timer = setTimeout(function () {
        var LI_filtered = LI_FAQS.filter(function (item) {
          return !LI_keyword ||
            item.q.toLowerCase().indexOf(LI_keyword) !== -1 ||
            item.a.toLowerCase().indexOf(LI_keyword) !== -1;
        });
        LI_renderFaq(LI_filtered);
      }, 200);
    });
  }

  var LI_aiHistory = [];
  var LI_aiBusy = false;

  function LI_appendAiMessage(role, text, extraClass) {
    var LI_item = document.createElement('div');
    LI_item.className = 'LI_ai_message LI_is_' + role + (extraClass ? ' ' + extraClass : '');
    var LI_bubble = document.createElement('div');
    LI_bubble.className = 'LI_ai_bubble';
    LI_bubble.textContent = text;
    LI_item.appendChild(LI_bubble);
    var LI_messages = document.getElementById('LI_ai_messages');
    LI_messages.appendChild(LI_item);
    LI_messages.scrollTop = LI_messages.scrollHeight;
    return LI_item;
  }

  function LI_setAiBusy(busy) {
    LI_aiBusy = busy;
    var LI_send = document.getElementById('LI_ai_send');
    LI_send.disabled = busy;
    LI_send.textContent = busy ? '思考中' : '发送';
    document.querySelectorAll('[data-ai-question]').forEach(function (button) {
      button.disabled = busy;
    });
  }

  function LI_askAi(question) {
    var LI_question = String(question || '').trim();
    if (!LI_question) {
      document.getElementById('LI_ai_input').focus();
      return;
    }
    if (LI_aiBusy) return;

    var LI_input = document.getElementById('LI_ai_input');
    var LI_history = LI_aiHistory.slice(-6);
    LI_appendAiMessage('user', LI_question);
    LI_aiHistory.push({ role: 'user', content: LI_question });
    LI_input.value = '';
    LI_setAiBusy(true);
    var LI_loading = LI_appendAiMessage('assistant', '正在结合本站商品数据思考…', 'LI_ai_typing');

    window.LI_API.post('/ai/support', {
      message: LI_question,
      history: LI_history
    }).then(function (data) {
      LI_loading.remove();
      LI_appendAiMessage('assistant', data.answer);
      LI_aiHistory.push({ role: 'assistant', content: data.answer });
      console.log('[LI_support] AI 模型：', data.model);
    }).catch(function (LI_err) {
      LI_loading.remove();
      console.error('[LI_support] AI 回答失败：', LI_err);
      LI_appendAiMessage('assistant', LI_err.message, 'LI_is_error');
    }).then(function () {
      LI_setAiBusy(false);
      LI_input.focus();
    });
  }

  function LI_bindAi() {
    var LI_form = document.getElementById('LI_ai_form');
    var LI_input = document.getElementById('LI_ai_input');
    LI_form.addEventListener('submit', function (e) {
      e.preventDefault();
      LI_askAi(LI_input.value);
    });
    LI_input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        LI_askAi(LI_input.value);
      }
    });
    document.querySelectorAll('[data-ai-question]').forEach(function (button) {
      button.addEventListener('click', function () {
        LI_askAi(button.dataset.aiQuestion);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    LI_renderFaq(LI_FAQS);
    LI_bindEvents();
    LI_bindAi();
  });
})();
