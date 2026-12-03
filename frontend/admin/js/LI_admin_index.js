/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后台仪表盘：统计卡片 + Canvas 柱状图（分类销量）+ 折线图（订单趋势）+ 最近订单
 */
(function () {
  'use strict';

  var LI_A = window.LI_ADMIN;
  var LI_API = window.LI_API;

  function LI_setupCanvas(canvas) {
    var LI_dpr = window.devicePixelRatio || 1;
    var LI_w = canvas.clientWidth || 400;
    var LI_h = 280;
    canvas.width = LI_w * LI_dpr;
    canvas.height = LI_h * LI_dpr;
    canvas.style.height = LI_h + 'px';
    var LI_ctx = canvas.getContext('2d');
    LI_ctx.scale(LI_dpr, LI_dpr);
    return { ctx: LI_ctx, w: LI_w, h: LI_h };
  }

  function LI_drawBarChart(canvas, data) {
    var LI_s = LI_setupCanvas(canvas);
    var LI_ctx = LI_s.ctx, LI_w = LI_s.w, LI_h = LI_s.h;
    var LI_pad = { top: 30, right: 16, bottom: 46, left: 52 };
    var LI_cw = LI_w - LI_pad.left - LI_pad.right;
    var LI_ch = LI_h - LI_pad.top - LI_pad.bottom;
    var LI_max = Math.max.apply(null, data.map(function (d) { return Number(d.amount); })) || 1;
    var LI_barW = (LI_cw / data.length) * 0.55;
    var LI_step = LI_cw / data.length;

    function LI_frame(progress) {
      LI_ctx.clearRect(0, 0, LI_w, LI_h);
      // 网格线
      LI_ctx.strokeStyle = '#f0f0f2';
      LI_ctx.lineWidth = 1;
      for (var i = 0; i <= 4; i++) {
        var LI_y = LI_pad.top + LI_ch * i / 4;
        LI_ctx.beginPath();
        LI_ctx.moveTo(LI_pad.left, LI_y);
        LI_ctx.lineTo(LI_w - LI_pad.right, LI_y);
        LI_ctx.stroke();
        LI_ctx.fillStyle = '#86868b';
        LI_ctx.font = '10px sans-serif';
        LI_ctx.textAlign = 'right';
        LI_ctx.fillText(Math.round(LI_max * (1 - i / 4)).toLocaleString(), LI_pad.left - 8, LI_y + 3);
      }
      // 柱子
      data.forEach(function (d, i) {
        var LI_val = Number(d.amount) * progress;
        var LI_bh = LI_ch * LI_val / LI_max;
        var LI_x = LI_pad.left + LI_step * i + (LI_step - LI_barW) / 2;
        var LI_y = LI_pad.top + LI_ch - LI_bh;
        var LI_grad = LI_ctx.createLinearGradient(0, LI_y, 0, LI_y + LI_bh);
        LI_grad.addColorStop(0, '#00c7ff');
        LI_grad.addColorStop(1, '#0071e3');
        LI_ctx.fillStyle = LI_grad;
        LI_ctx.beginPath();
        LI_ctx.roundRect ? LI_ctx.roundRect(LI_x, LI_y, LI_barW, LI_bh, 4) : LI_ctx.rect(LI_x, LI_y, LI_barW, LI_bh);
        LI_ctx.fill();
        // 数值
        if (progress > 0.6) {
          LI_ctx.fillStyle = '#1d1d1f';
          LI_ctx.font = 'bold 11px sans-serif';
          LI_ctx.textAlign = 'center';
          LI_ctx.fillText('¥' + Number(d.amount).toLocaleString(), LI_x + LI_barW / 2, LI_y - 6);
        }
        // x 轴标签
        LI_ctx.fillStyle = '#6e6e73';
        LI_ctx.font = '11px sans-serif';
        LI_ctx.textAlign = 'center';
        var LI_label = d.category.length > 4 ? d.category.slice(0, 4) : d.category;
        LI_ctx.fillText(LI_label, LI_x + LI_barW / 2, LI_h - LI_pad.bottom + 18);
      });
    }

    var LI_start = null;
    function LI_animate(ts) {
      if (!LI_start) LI_start = ts;
      var LI_p = Math.min(1, (ts - LI_start) / 700);
      LI_frame(LI_p < 1 ? (1 - Math.pow(1 - LI_p, 3)) : 1);
      if (LI_p < 1) requestAnimationFrame(LI_animate);
    }
    requestAnimationFrame(LI_animate);
  }

  function LI_drawLineChart(canvas, data) {
    var LI_s = LI_setupCanvas(canvas);
    var LI_ctx = LI_s.ctx, LI_w = LI_s.w, LI_h = LI_s.h;
    var LI_pad = { top: 30, right: 16, bottom: 40, left: 56 };
    var LI_cw = LI_w - LI_pad.left - LI_pad.right;
    var LI_ch = LI_h - LI_pad.top - LI_pad.bottom;
    var LI_max = Math.max.apply(null, data.map(function (d) { return Number(d.amount); })) || 1;
    var LI_n = data.length || 1;

    function LI_x(i) { return LI_pad.left + LI_cw * i / (LI_n - 1 || 1); }
    function LI_y(val) { return LI_pad.top + LI_ch * (1 - val / LI_max); }

    function LI_frame(progress) {
      LI_ctx.clearRect(0, 0, LI_w, LI_h);
      LI_ctx.strokeStyle = '#f0f0f2';
      LI_ctx.lineWidth = 1;
      for (var i = 0; i <= 4; i++) {
        var LI_gy = LI_pad.top + LI_ch * i / 4;
        LI_ctx.beginPath();
        LI_ctx.moveTo(LI_pad.left, LI_gy);
        LI_ctx.lineTo(LI_w - LI_pad.right, LI_gy);
        LI_ctx.stroke();
        LI_ctx.fillStyle = '#86868b';
        LI_ctx.font = '10px sans-serif';
        LI_ctx.textAlign = 'right';
        LI_ctx.fillText(Math.round(LI_max * (1 - i / 4)).toLocaleString(), LI_pad.left - 8, LI_gy + 3);
      }
      // 区域填充
      LI_ctx.beginPath();
      data.forEach(function (d, i) {
        var LI_px = LI_x(i), LI_py = LI_y(Number(d.amount) * progress);
        if (i === 0) LI_ctx.moveTo(LI_px, LI_py);
        else LI_ctx.lineTo(LI_px, LI_py);
      });
      var LI_ly = LI_pad.top + LI_ch;
      LI_ctx.lineTo(LI_x(data.length - 1), LI_ly);
      LI_ctx.lineTo(LI_x(0), LI_ly);
      LI_ctx.closePath();
      var LI_grad = LI_ctx.createLinearGradient(0, LI_pad.top, 0, LI_ly);
      LI_grad.addColorStop(0, 'rgba(0,113,227,0.28)');
      LI_grad.addColorStop(1, 'rgba(0,113,227,0)');
      LI_ctx.fillStyle = LI_grad;
      LI_ctx.fill();
      // 折线
      LI_ctx.beginPath();
      data.forEach(function (d, i) {
        var LI_px = LI_x(i), LI_py = LI_y(Number(d.amount) * progress);
        if (i === 0) LI_ctx.moveTo(LI_px, LI_py);
        else LI_ctx.lineTo(LI_px, LI_py);
      });
      LI_ctx.strokeStyle = '#0071e3';
      LI_ctx.lineWidth = 2.5;
      LI_ctx.lineJoin = 'round';
      LI_ctx.stroke();
      // 点 + x 标签
      if (progress > 0.7) {
        data.forEach(function (d, i) {
          var LI_px = LI_x(i), LI_py = LI_y(Number(d.amount));
          LI_ctx.fillStyle = '#fff';
          LI_ctx.beginPath();
          LI_ctx.arc(LI_px, LI_py, 3.5, 0, Math.PI * 2);
          LI_ctx.fill();
          LI_ctx.strokeStyle = '#0071e3';
          LI_ctx.lineWidth = 2;
          LI_ctx.stroke();
          LI_ctx.fillStyle = '#6e6e73';
          LI_ctx.font = '10px sans-serif';
          LI_ctx.textAlign = 'center';
          LI_ctx.fillText(d.day, LI_px, LI_h - LI_pad.bottom + 16);
        });
      }
    }

    var LI_start = null;
    function LI_animate(ts) {
      if (!LI_start) LI_start = ts;
      var LI_p = Math.min(1, (ts - LI_start) / 700);
      LI_frame(LI_p < 1 ? (1 - Math.pow(1 - LI_p, 3)) : 1);
      if (LI_p < 1) requestAnimationFrame(LI_animate);
    }
    requestAnimationFrame(LI_animate);
  }

  function LI_statusBadge(status) {
    var LI_map = { '已付款': 'green', '已发货': 'blue', '已完成': 'gray', '待付款': 'orange', '已取消': 'red' };
    return '<span class="LI_admin_badge LI_admin_badge_' + (LI_map[status] || 'gray') + '">' + LI_A.escape(status) + '</span>';
  }

  function LI_loadDashboard() {
    LI_API.get('/admin/dashboard').then(function (data) {
      var LI_ov = data.overview;
      var LI_stats = [
        { label: '用户总数', value: LI_ov.userTotal, hint: '注册用户' },
        { label: '商品总数', value: LI_ov.productTotal, hint: '在售商品' },
        { label: '订单总数', value: LI_ov.orderTotal, hint: '全部订单' },
        { label: '评论总数', value: LI_ov.commentTotal, hint: '用户评价' },
        { label: '新闻总数', value: LI_ov.newsTotal, hint: '已发布' },
        { label: '销售总额', value: LI_A.price(LI_ov.salesAmount), hint: '累计金额', primary: true }
      ];
      document.getElementById('LI_admin_stats').innerHTML = LI_stats.map(function (s) {
        return '<div class="LI_admin_stat_card"><div class="LI_admin_stat_label">' + s.label +
          '</div><div class="LI_admin_stat_value" style="color:' + (s.primary ? '#0071e3' : '#1d1d1f') + '">' +
          LI_A.escape(s.value) + '</div><div class="LI_admin_stat_hint">' + s.hint + '</div></div>';
      }).join('');

      setTimeout(function () {
        LI_drawBarChart(document.getElementById('LI_chart_bar'), data.categorySales);
        LI_drawLineChart(document.getElementById('LI_chart_line'), data.orderTrend);
      }, 50);

      var LI_orders = data.recentOrders || [];
      var LI_tb = document.getElementById('LI_recent_orders');
      if (!LI_orders.length) { LI_tb.innerHTML = '<tr><td colspan="6" class="LI_admin_empty">暂无订单</td></tr>'; return; }
      LI_tb.innerHTML = LI_orders.map(function (o) {
        return '<tr><td>' + LI_A.escape(o.order_no) + '</td><td>' + LI_A.escape(o.nickname) +
          '</td><td>' + LI_A.escape(o.product_name) + '</td><td>' + LI_A.price(o.amount) +
          '</td><td>' + LI_statusBadge(o.status) + '</td><td>' + LI_A.date(o.created_at) + '</td></tr>';
      }).join('');
    }).catch(function (err) {
      console.error('[LI_admin_index] 仪表盘加载失败：', err);
      LI_A.toast(err.message);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!LI_A.guard()) return;
    LI_A.renderLayout('index', '仪表盘');
    LI_loadDashboard();
  });
})();
