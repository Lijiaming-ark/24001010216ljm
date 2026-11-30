/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：canvas 星链背景动画 + 后端服务状态检测
 */
(function () {
  'use strict';

  /* ------------------------- canvas 背景动画 ------------------------- */
  var LI_canvas = document.getElementById('LI_canvas_bg');
  var LI_ctx = LI_canvas.getContext('2d');
  var LI_width = 0;
  var LI_height = 0;
  var LI_ratio = Math.min(window.devicePixelRatio || 1, 2);
  var LI_particles = [];
  var LI_mouse = { x: null, y: null };
  var LI_LINK_DIST = 148;
  var LI_COLORS = ['79, 209, 197', '108, 139, 255', '170, 200, 255'];

  function LI_randomBetween(LI_min, LI_max) {
    return Math.random() * (LI_max - LI_min) + LI_min;
  }

  function LI_createParticle() {
    return {
      x: LI_randomBetween(0, LI_width),
      y: LI_randomBetween(0, LI_height),
      vx: LI_randomBetween(-0.28, 0.28),
      vy: LI_randomBetween(-0.28, 0.28),
      r: LI_randomBetween(0.9, 2.2),
      color: LI_COLORS[Math.floor(Math.random() * LI_COLORS.length)]
    };
  }

  function LI_initParticles() {
    var LI_count = Math.min(130, Math.floor((LI_width * LI_height) / 15000));
    LI_particles = [];
    for (var LI_i = 0; LI_i < LI_count; LI_i++) {
      LI_particles.push(LI_createParticle());
    }
  }

  function LI_resizeCanvas() {
    LI_width = window.innerWidth;
    LI_height = window.innerHeight;
    LI_canvas.width = Math.floor(LI_width * LI_ratio);
    LI_canvas.height = Math.floor(LI_height * LI_ratio);
    LI_canvas.style.width = LI_width + 'px';
    LI_canvas.style.height = LI_height + 'px';
    LI_ctx.setTransform(LI_ratio, 0, 0, LI_ratio, 0, 0);
    LI_initParticles();
  }

  function LI_drawParticles() {
    LI_ctx.clearRect(0, 0, LI_width, LI_height);

    for (var LI_i = 0; LI_i < LI_particles.length; LI_i++) {
      var LI_p = LI_particles[LI_i];

      LI_p.x += LI_p.vx;
      LI_p.y += LI_p.vy;

      if (LI_p.x < -20) LI_p.x = LI_width + 20;
      if (LI_p.x > LI_width + 20) LI_p.x = -20;
      if (LI_p.y < -20) LI_p.y = LI_height + 20;
      if (LI_p.y > LI_height + 20) LI_p.y = -20;

      // 鼠标轻微排斥
      if (LI_mouse.x !== null) {
        var LI_mdx = LI_p.x - LI_mouse.x;
        var LI_mdy = LI_p.y - LI_mouse.y;
        var LI_mdist = Math.sqrt(LI_mdx * LI_mdx + LI_mdy * LI_mdy);
        if (LI_mdist < 96 && LI_mdist > 0.01) {
          LI_p.x += (LI_mdx / LI_mdist) * 0.6;
          LI_p.y += (LI_mdy / LI_mdist) * 0.6;
        }
      }

      LI_ctx.beginPath();
      LI_ctx.fillStyle = 'rgba(' + LI_p.color + ', 0.78)';
      LI_ctx.arc(LI_p.x, LI_p.y, LI_p.r, 0, Math.PI * 2);
      LI_ctx.fill();

      for (var LI_j = LI_i + 1; LI_j < LI_particles.length; LI_j++) {
        var LI_q = LI_particles[LI_j];
        var LI_dx = LI_p.x - LI_q.x;
        var LI_dy = LI_p.y - LI_q.y;
        var LI_dist = Math.sqrt(LI_dx * LI_dx + LI_dy * LI_dy);

        if (LI_dist < LI_LINK_DIST) {
          LI_ctx.beginPath();
          LI_ctx.strokeStyle = 'rgba(108, 139, 255, ' + (0.16 * (1 - LI_dist / LI_LINK_DIST)).toFixed(3) + ')';
          LI_ctx.lineWidth = 0.7;
          LI_ctx.moveTo(LI_p.x, LI_p.y);
          LI_ctx.lineTo(LI_q.x, LI_q.y);
          LI_ctx.stroke();
        }
      }
    }

    window.requestAnimationFrame(LI_drawParticles);
  }

  window.addEventListener('resize', LI_resizeCanvas);
  window.addEventListener('mousemove', function (LI_event) {
    LI_mouse.x = LI_event.clientX;
    LI_mouse.y = LI_event.clientY;
  });
  window.addEventListener('mouseout', function () {
    LI_mouse.x = null;
    LI_mouse.y = null;
  });

  LI_resizeCanvas();
  window.requestAnimationFrame(LI_drawParticles);

  /* ------------------------- 后端服务状态检测 ------------------------- */
  var LI_serverDot = document.getElementById('LI_server_dot');
  var LI_serverText = document.getElementById('LI_server_text');

  function LI_setServerState(LI_type, LI_message) {
    LI_serverDot.classList.remove('LI_is_ok', 'LI_is_error');
    if (LI_type === 'ok') {
      LI_serverDot.classList.add('LI_is_ok');
    } else if (LI_type === 'error') {
      LI_serverDot.classList.add('LI_is_error');
    }
    LI_serverText.textContent = LI_message;
  }

  fetch('/api/LI_health')
    .then(function (LI_response) {
      return LI_response.json();
    })
    .then(function (LI_result) {
      console.log('[LI_index] 后端接口返回：', LI_result);
      if (LI_result && LI_result.code === 0) {
        LI_setServerState('ok', '后端服务正常 · 端口 ' + LI_result.data.port);
      } else {
        LI_setServerState('error', '后端返回异常状态');
      }
    })
    .catch(function (LI_error) {
      console.error('[LI_index] 请求后端接口失败：', LI_error);
      LI_setServerState('error', '后端服务未连接');
    });
})();
