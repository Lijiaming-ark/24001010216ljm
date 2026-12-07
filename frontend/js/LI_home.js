/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-12-03 | 大模型：豆包
 * 首页脚本：主推位进入视口时渐显、图片加载失败兜底
 */
(function () {
  'use strict';

  function LI_fadeInOnScroll() {
    var LI_items = document.querySelectorAll('.LI_stage, .LI_card');
    if (!LI_items.length || !('IntersectionObserver' in window)) return;

    LI_items.forEach(function (el) {
      el.classList.add('LI_reveal');
    });

    var LI_observer = new IntersectionObserver(function (LI_entries) {
      LI_entries.forEach(function (LI_entry) {
        if (LI_entry.isIntersecting) {
          LI_entry.target.classList.add('LI_is_visible');
          LI_observer.unobserve(LI_entry.target);
        }
      });
    }, { threshold: 0.08 });

    LI_items.forEach(function (el) {
      LI_observer.observe(el);
    });
  }

  function LI_bindImageFallback() {
    document.querySelectorAll('main img').forEach(function (LI_img) {
      LI_img.addEventListener('error', function () {
        console.error('[LI_home] 图片加载失败：', LI_img.getAttribute('src'));
        LI_img.style.visibility = 'hidden';
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    LI_bindImageFallback();
    LI_fadeInOnScroll();
  });
})();