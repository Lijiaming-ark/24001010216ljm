/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 登录页脚本：表单校验、记住账号（localStorage）、登录并保存 token
 */
(function () {
  'use strict';

  var LI_REMEMBER_KEY = 'LI_remember_username';

  function LI_setError(id, message) {
    var LI_input = document.getElementById(id);
    var LI_error = document.getElementById(id + '_error');
    if (message) {
      LI_input.classList.add('LI_is_error');
      LI_error.textContent = message;
      return false;
    }
    LI_input.classList.remove('LI_is_error');
    LI_error.textContent = '';
    return true;
  }

  function LI_redirectTarget() {
    var LI_target = window.LI_UI.param('redirect');
    if (LI_target && LI_target.indexOf('http') !== 0 && LI_target.indexOf('.html') > -1) {
      return LI_target;
    }
    return 'account.html';
  }

  function LI_init() {
    if (window.LI_API.getToken()) {
      window.location.replace('account.html');
      return;
    }
    try {
      var LI_saved = localStorage.getItem(LI_REMEMBER_KEY) || '';
      if (LI_saved) {
        document.getElementById('LI_login_username').value = LI_saved;
        document.getElementById('LI_login_remember').checked = true;
      }
    } catch (LI_err) {
      console.error('[LI_login] 读取记住的账号失败：', LI_err);
    }
  }

  function LI_submit(e) {
    e.preventDefault();
    var LI_username = document.getElementById('LI_login_username').value.trim();
    var LI_password = document.getElementById('LI_login_password').value;

    var LI_ok = true;
    LI_ok = LI_setError('LI_login_username', LI_username.length < 3 ? '账号至少 3 个字符' : '') && LI_ok;
    LI_ok = LI_setError('LI_login_password', LI_password.length < 6 ? '密码至少 6 位' : '') && LI_ok;
    if (!LI_ok) return;

    var LI_btn = document.getElementById('LI_login_submit');
    LI_btn.disabled = true;
    LI_btn.textContent = '登录中…';

    window.LI_API.post('/auth/login', {
      username: LI_username,
      password: LI_password
    }).then(function (data) {
      window.LI_API.setAuth(data.token, data.user);

      try {
        if (document.getElementById('LI_login_remember').checked) {
          localStorage.setItem(LI_REMEMBER_KEY, LI_username);
        } else {
          localStorage.removeItem(LI_REMEMBER_KEY);
        }
      } catch (LI_err) {
        console.error('[LI_login] 保存记住账号失败：', LI_err);
      }

      window.LI_UI.toast('登录成功，欢迎回来 ' + (data.user.nickname || data.user.username));
      window.setTimeout(function () {
        window.location.href = LI_redirectTarget();
      }, 600);
    }, function (LI_err) {
      console.error('[LI_login] 登录失败：', LI_err);
      LI_setError('LI_login_password', LI_err.message);
      window.LI_UI.toast(LI_err.message);
    }).then(function () {
      LI_btn.disabled = false;
      LI_btn.textContent = '登录';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    LI_init();
    document.getElementById('LI_login_form').addEventListener('submit', LI_submit);
  });
})();
