/* Trang chủ – xe đầu kéo và tàu container chạy trên ảnh sa bàn (máy không chạy sa bàn 3D: điện thoại, máy tính bảng).
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
 *
 * 07/12/2026 (chị: «Có sa bàn bạn chỉnh xe container và tàu container có di chuyển»). Khung hình xe và tàu chụp từ chính sa bàn 3D
 * (js/trang-chu-3d.js; xe 18 giây một vòng đi rồi về trên đường nhựa, tàu 24 giây một vòng ra khơi rồi về cảng), mỗi khung cắt sát
 * chiếc xe hay chiếc tàu, gom thành tờ assets/scene/sa-ban-{xe,tau}-{sang,toi}.webp kèm .json (chỗ của từng khung trên ảnh sa bàn).
 * Ảnh sa bàn mặc định vẫn có xe và tàu đứng yên: không có JS, giảm chuyển động hay tờ tải hỏng thì trang y như cũ. Khi chạy được, lớp
 * .hp-sb thêm lớp .co-xe để đổi sang ảnh nền không xe, không tàu (-v2) rồi đặt hai lớp xe, tàu lên trên. Ngừng khi khuất màn hình
 * hoặc thẻ ẩn; máy đang chạy sa bàn 3D (.hp-stage.co-3d) thì không làm gì. Không gọi mạng ngoài trang.
 */
(function () {
  'use strict';
  var sb = document.querySelector('.hp-sb'), stage = sb && sb.closest('.hp-stage');
  var giam = false; try { giam = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (!sb || !stage || giam || !window.fetch || !window.requestAnimationFrame) return;
  var tt = window.__bzSaBanXeTau = { chay: false, khung: { xe: -1, tau: -1 } };
  var VAT = ['xe', 'tau'], du = {}, lop = {}, raf = 0, t0 = 0, thay = true, nap = false;
  function mau() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'toi' : 'sang'; }
  function napMau(m) {
    var nen = new Promise(function (ok, loi) { var i = new Image(); i.onload = ok; i.onerror = loi; i.src = 'assets/scene/sa-ban-trang-chu-' + m + '-v2.webp'; });   // 24/12/2026: nạp sẵn ảnh nền v2 trước khi đổi lớp
    return Promise.all(VAT.map(function (v) {
      var duong = 'assets/scene/sa-ban-' + v + '-' + m;
      return fetch(duong + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
        return new Promise(function (ok, loi) { var i = new Image(); i.onload = function () { ok({ j: j, url: duong + '.webp' }); }; i.onerror = loi; i.src = duong + '.webp'; });
      });
    }).concat([nen])).then(function (kq) { du[m] = { xe: kq[0], tau: kq[1] }; return du[m]; });
  }
  function dat(v, d, t) {
    var j = d.j, f = t * j.fps, i = Math.floor(f) % j.khung, k = (i + 1) % j.khung, p = f - Math.floor(f), a = j.viTri[i], b = j.viTri[k] || a, el = lop[v];
    if (!a) return;
    var x = a[0] + (b[0] - a[0]) * p, y = a[1] + (b[1] - a[1]) * p, c = i % j.cot, h = Math.floor(i / j.cot);
    el.style.left = (x / j.nenRong * 100) + '%'; el.style.top = (y / j.nenCao * 100) + '%';
    el.style.width = (j.rong / j.nenRong * 100) + '%'; el.style.height = (j.cao / j.nenCao * 100) + '%';
    el.style.zIndex = String(Math.round(y + j.cao));   // 24/12/2026: xếp chồng theo đáy cùng cây, ghe, cẩu của js/sa-ban-dong.js
    el.style.backgroundImage = 'url("' + d.url + '")'; el.style.backgroundSize = (j.cot * 100) + '% ' + (j.hang * 100) + '%';
    el.style.backgroundPosition = (j.cot > 1 ? c / (j.cot - 1) * 100 : 0) + '% ' + (j.hang > 1 ? h / (j.hang - 1) * 100 : 0) + '%';
    tt.khung[v] = i;
  }
  function buoc(now) {
    raf = 0; if (!tt.chay || !thay || document.hidden || stage.classList.contains('co-3d')) return;
    var d = du[mau()]; if (!d) return;
    var t = (now - t0) / 1000; dat('xe', d.xe, t); dat('tau', d.tau, t); chay();
  }
  function chay() { if (!raf) raf = requestAnimationFrame(buoc); }
  function batDau() {
    if (nap || stage.classList.contains('co-3d')) return; nap = true;
    napMau(mau()).then(function () {
      VAT.forEach(function (v) { var s = document.createElement('span'); s.className = 'hp-sb-vat hp-sb-' + v; s.setAttribute('aria-hidden', 'true'); sb.appendChild(s); lop[v] = s; });
      sb.classList.add('co-xe'); tt.chay = true; t0 = performance.now(); chay();
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { thay = es[es.length - 1].isIntersecting; if (thay) chay(); }).observe(stage);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) chay(); });
      new MutationObserver(function () { var m = mau(); if (!du[m]) napMau(m).then(chay, function () {}); else chay(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }).catch(function () { tt.hong = true; });
  }
  // máy đủ sức chạy sa bàn 3D thì để 3D lo; chờ trang tải xong, rảnh tay rồi mới nạp tờ
  function cho() {
    var lon = matchMedia('(min-width:1024px)').matches;
    setTimeout(function () { if (!stage.classList.contains('co-3d')) batDau(); }, lon ? 4000 : 600);
  }
  if (document.readyState === 'complete') cho(); else addEventListener('load', cho, { once: true });
})();
