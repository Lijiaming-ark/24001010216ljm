/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 注册页脚本：完整表单校验、注册成功后自动登录
 */
(function () {
  'use strict';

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

  function LI_validate(values) {
    var LI_ok = true;
    LI_ok = LI_setError('LI_register_username',
      /^[A-Za-z0-9_\u4e00-\u9fa5]{3,20}$/.test(values.username) ? '' : '账号需为 3-20 位字母、数字、下划线或中文') && LI_ok;
    LI_ok = LI_setError('LI_register_nickname',
      values.nickname.length < 2 ? '昵称至少 2 个字符' : '') && LI_ok;
    LI_ok = LI_setError('LI_register_password',
      values.password.length < 6 ? '密码至少 6 位' : '') && LI_ok;
    LI_ok = LI_setError('LI_register_confirm',
      values.confirm !== values.password ? '两次输入的密码不一致' : '') && LI_ok;
    LI_ok = LI_setError('LI_register_phone',
      values.phone && !/^1[3-9]\d{9}$/.test(values.phone) ? '手机号格式不正确' : '') && LI_ok;
    LI_ok = LI_setError('LI_register_email',
      values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) ? '邮箱格式不正确' : '') && LI_ok;
    return LI_ok;
  }

  function LI_submit(e) {
    e.preventDefault();
    var LI_values = {
      username: document.getElementById('LI_register_username').value.trim(),
      nickname: document.getElementById('LI_register_nickname').value.trim(),
      password: document.getElementById('LI_register_password').value,
      confirm: document.getElementById('LI_register_confirm').value,
      phone: document.getElementById('LI_register_phone').value.trim(),
      email: document.getElementById('LI_register_email').value.trim()
    };
    if (!LI_validate(LI_values)) return;

    var LI_btn = document.getElementById('LI_register_submit');
    LI_btn.disabled = true;
    LI_btn.textContent = '创建中…';

    window.LI_API.post('/auth/register', {
      username: LI_values.username,
      password: LI_values.password,
      nickname: LI_values.nickname,
      phone: LI_values.phone,
      email: LI_values.email
    }).then(function (data) {
      window.LI_API.setAuth(data.token, data.user);
      window.LI_UI.toast('注册成功，正在进入个人中心');
      window.setTimeout(function () {
        window.location.href = 'account.html';
      }, 700);
    }, function (LI_err) {
      console.error('[LI_register] 注册失败：', LI_err);
      LI_setError('LI_register_username', LI_err.message);
      window.LI_UI.toast(LI_err.message);
    }).then(function () {
      LI_btn.disabled = false;
      LI_btn.textContent = '创建账号';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (window.LI_API.getToken()) {
      window.location.replace('account.html');
      return;
    }
    document.getElementById('LI_register_form').addEventListener('submit', LI_submit);
  });
})();
