/* BizOn – trang chủ: Bến BizOn 3D làm nền mờ phía sau nội dung (06/12/2026, theo bản mẫu chị gửi «Trang chủ Bến BizOn»).
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú.
 * Trang có sẵn lớp .hp-nen với ảnh chờ (một khung của cảnh). Tệp này:
 *  1. cho lớp phủ dày dần khi cuộn qua màn đầu (biến --cuon 0..1) để các mục bên dưới luôn đọc rõ;
 *  2. sau khi trang tải xong mới gắn đoạn phim lặp 61 giây quay từ hub-3d.html?nen=1 (không tiếng, khoảng 3 MB).
 *     Không gắn phim khi máy bật giảm chuyển động, bật Tiết kiệm dữ liệu, hoặc mạng 2G/3G: khi đó chỉ có ảnh chờ.
 *  3. tab ẩn thì dừng phim, hiện lại thì chạy tiếp.
 * Lớp nền nằm trên nền body và dưới nội dung; không đổi màu nền body (các test bảng màu đọc màu ấy). */
(function () {
  'use strict';
  var nen = document.querySelector('.hp-nen'); if (!nen) return;
  var khung = nen.querySelector('.hp-nen-khung');

  /* Bản đồ Việt Nam mờ (js/site-vnmap.js chèn ở đầu body) phải đứng SAU lớp nền trong DOM thì mới vẽ đè lên lớp nền */
  var banDo = document.getElementById('vn-map');
  if (banDo && banDo.parentNode === nen.parentNode && (banDo.compareDocumentPosition(nen) & Node.DOCUMENT_POSITION_FOLLOWING)) nen.parentNode.insertBefore(nen, banDo);

  var hen = 0;
  function cuon() {
    hen = 0;
    var c = Math.min(1, Math.max(0, (window.scrollY || window.pageYOffset || 0) / (window.innerHeight * 0.9 || 1)));
    nen.style.setProperty('--cuon', c.toFixed(3));
  }
  window.addEventListener('scroll', function () { if (!hen) hen = requestAnimationFrame(cuon); }, { passive: true });
  cuon();

  var giam = false; try { giam = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var mang = navigator.connection || {};
  var choPhim = !giam && !mang.saveData && !/(^|-)(2g|3g)$/.test(mang.effectiveType || '');
  window.__bzNenBen = { choPhim: choPhim, coPhim: false };
  if (!choPhim || !khung) return;

  function gan() {
    var v = document.createElement('video');
    v.className = 'hp-nen-phim'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.disablePictureInPicture = true;
    var s = document.createElement('source'); s.src = nen.getAttribute('data-phim'); s.type = 'video/mp4'; v.appendChild(s);
    v.addEventListener('playing', function () { nen.classList.add('co-phim'); window.__bzNenBen.coPhim = true; });
    khung.appendChild(v);
    function chay() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    chay();
    document.addEventListener('visibilitychange', function () { if (document.hidden) v.pause(); else chay(); });
  }
  function hen2() { setTimeout(gan, 900); }
  if (document.readyState === 'complete') hen2(); else window.addEventListener('load', hen2);
})();
