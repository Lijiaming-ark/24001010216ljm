/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 前端接口请求封装：统一处理 token、错误提示与控制台输出
 */
(function () {
  'use strict';

  var LI_TOKEN_KEY = 'LI_token';
  var LI_USER_KEY = 'LI_user';

  function LI_getToken() {
    try {
      return localStorage.getItem(LI_TOKEN_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function LI_getUser() {
    try {
      return JSON.parse(localStorage.getItem(LI_USER_KEY) || 'null');
    } catch (e) {
      return null;
    }
  }

  function LI_setAuth(token, user) {
    try {
      localStorage.setItem(LI_TOKEN_KEY, token || '');
      localStorage.setItem(LI_USER_KEY, JSON.stringify(user || null));
    } catch (e) {
      console.error('[LI_api] 本地存储写入失败：', e);
    }
  }

  function LI_clearAuth() {
    try {
      localStorage.removeItem(LI_TOKEN_KEY);
      localStorage.removeItem(LI_USER_KEY);
    } catch (e) {
      console.error('[LI_api] 本地存储清理失败：', e);
    }
  }

  async function LI_request(url, options) {
    var LI_opts = Object.assign({ method: 'GET', headers: {} }, options || {});
    LI_opts.headers = Object.assign({}, LI_opts.headers);

    if (LI_opts.body && typeof LI_opts.body !== 'string') {
      LI_opts.headers['Content-Type'] = 'application/json; charset=utf-8';
      LI_opts.body = JSON.stringify(LI_opts.body);
    }
    var LI_token = LI_getToken();
    if (LI_token) {
      LI_opts.headers.Authorization = 'Bearer ' + LI_token;
    }

    var LI_response;
    try {
      LI_response = await fetch('/api' + url, LI_opts);
    } catch (LI_err) {
      console.error('[LI_api] 网络请求失败：', url, LI_err);
      throw new Error('网络异常，请检查后端服务是否已启动');
    }

    var LI_json;
    try {
      LI_json = await LI_response.json();
    } catch (LI_err) {
      console.error('[LI_api] 响应解析失败：', url, LI_err);
      throw new Error('服务器响应格式异常');
    }

    console.log('[LI_api] ' + url + ' 返回：', LI_json);

    if (LI_json.code === 401) {
      LI_clearAuth();
    }
    if (LI_json.code !== 0) {
      console.error('[LI_api] 接口错误：', LI_json.msg);
      throw new Error(LI_json.msg || '请求失败');
    }
    return LI_json.data;
  }

  window.LI_API = {
    request: LI_request,
    get: function (url) {
      return LI_request(url);
    },
    post: function (url, body) {
      return LI_request(url, { method: 'POST', body: body });
    },
    put: function (url, body) {
      return LI_request(url, { method: 'PUT', body: body });
    },
    del: function (url) {
      return LI_request(url, { method: 'DELETE' });
    },
    getToken: LI_getToken,
    getUser: LI_getUser,
    setAuth: LI_setAuth,
    clearAuth: LI_clearAuth
  };
})();
