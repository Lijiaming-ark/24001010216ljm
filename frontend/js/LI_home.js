/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：图片加载失败时输出控制台错误，便于排查本地资源
 */
(function () {
  'use strict';

  function LI_bindImageFallback() {
    document.querySelectorAll('main img').forEach(function (LI_img) {
      LI_img.addEventListener('error', function () {
        console.error('[LI_home] 图片加载失败：', LI_img.getAttribute('src'));
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    LI_bindImageFallback();
  });
})();
