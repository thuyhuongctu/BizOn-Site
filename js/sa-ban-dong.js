/* Trang chủ – sa bàn điện thoại thêm chuyển động: tay cẩu quay và nhấc container, bốn ghe nhỏ trôi trên sông, chín cây lay nhẹ,
 * đốm sáng trôi trên sông và lấp lánh trên biển (24/12/2026, chị: «Sa bàn ở trang chủ còn một số chi tiết tĩnh, bạn cho chuyển động»).
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
 *
 * Đi sau js/sa-ban-xe-tau.js: chỉ bắt đầu khi xe và tàu đã chạy (.hp-sb.co-xe), tức máy không chạy sa bàn 3D và không chọn giảm
 * chuyển động. Mọi tờ chụp từ chính sa bàn 3D (scripts/3d/chup-sa-ban-dong.mjs → ghep-sa-ban-dong.py), cùng khung với ảnh sa bàn.
 * Tải đủ thì .hp-sb thêm .co-dong để đổi sang ảnh nền v3 (không cẩu, ghe, cây, đốm sáng); tải hỏng thì giữ nguyên như trước.
 * Các lớp xếp chồng theo đáy (z-index = mép dưới), như vật gần máy quay che vật xa. Ngừng khi khuất màn hình hoặc thẻ ẩn.
 */
(function () {
  'use strict';
  var sb = document.querySelector('.hp-sb'), stage = sb && sb.closest('.hp-stage');
  var giam = false; try { giam = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (!sb || !stage || giam || !window.fetch || !window.requestAnimationFrame || !window.Promise) return;
  var tt = window.__bzSaBanDong = { chay: false, khung: { cau: -1, ghe: [] } };
  var du = {}, dong = null, lop = { cau: null, ghe: [], cay: [] }, cv = null, g2 = null, raf = 0, t0 = 0, thay = true, nap = false, mauDang = '';
  function mau() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'toi' : 'sang'; }
  function napTo(duong) {
    return fetch(duong + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      return new Promise(function (ok, loi) { var i = new Image(); i.onload = function () { ok({ j: j, url: duong + '.webp' }); }; i.onerror = loi; i.src = duong + '.webp'; });
    });
  }
  function napMau(m) {
    var nen = new Promise(function (ok, loi) { var i = new Image(); i.onload = ok; i.onerror = loi; i.src = 'assets/scene/sa-ban-trang-chu-' + m + '-v3.webp'; });   // nạp sẵn ảnh nền v3: đổi lớp .co-dong khi ảnh chưa về thì sa bàn trống một thoáng
    return Promise.all(['cau', 'ghe', 'cay'].map(function (v) { return napTo('assets/scene/sa-ban-' + v + '-' + m); }).concat([nen]))
      .then(function (kq) { du[m] = { cau: kq[0], ghe: kq[1], cay: kq[2] }; return du[m]; });
  }
  function o(el, d, i) {   // một khung của tờ d vào phần tử el
    var j = d.j, c = i % j.cot, h = Math.floor(i / j.cot);
    el.style.backgroundImage = 'url("' + d.url + '")'; el.style.backgroundSize = (j.cot * 100) + '% ' + (j.hang * 100) + '%';
    el.style.backgroundPosition = (j.cot > 1 ? c / (j.cot - 1) * 100 : 0) + '% ' + (j.hang > 1 ? h / (j.hang - 1) * 100 : 0) + '%';
  }
  function cho(el, j, x, y) {
    el.style.left = (x / j.nenRong * 100) + '%'; el.style.top = (y / j.nenCao * 100) + '%';
    el.style.width = (j.rong / j.nenRong * 100) + '%'; el.style.height = (j.cao / j.nenCao * 100) + '%';
    el.style.zIndex = String(Math.round(y + j.cao));
  }
  function the(ten) { var s = document.createElement('span'); s.className = 'hp-sb-vat hp-sb-' + ten; s.setAttribute('aria-hidden', 'true'); sb.appendChild(s); return s; }
  function dungLop(d) {
    lop.cau = the('cau'); cho(lop.cau, d.cau.j, d.cau.j.viTri[0][0], d.cau.j.viTri[0][1]);
    for (var k = 0; k < (d.ghe.j.soGhe || 4); k++) lop.ghe.push(the('ghe'));
    d.cay.j.cay.forEach(function (c, i) {
      var s = the('cay'); cho(s, d.cay.j, c.x, c.y); o(s, d.cay, i);
      s.style.transformOrigin = (c.gx * 100) + '% ' + (c.gy * 100) + '%';
      s.style.animation = 'hpSbLay ' + (3.4 + (i % 4) * .55) + 's ease-in-out ' + (-i * .9) + 's infinite alternate';
      lop.cay.push(s);
    });
    cv = document.createElement('canvas'); cv.className = 'hp-sb-lap'; cv.setAttribute('aria-hidden', 'true'); sb.appendChild(cv); g2 = cv.getContext('2d');
  }
  function doiMau(d) { d.cay.j.cay.forEach(function (c, i) { o(lop.cay[i], d.cay, i); }); }
  // đường giữa dòng: độ dài cộng dồn để đốm trôi đều theo dòng
  var dai = [], tong = 0;
  function diemSong(u, lech) {
    var s = dong.song, L = u * tong, i = 1; while (i < s.length - 1 && dai[i] < L) i++;
    var a = s[i - 1], b = s[i], p = (L - dai[i - 1]) / Math.max(1e-6, dai[i] - dai[i - 1]), x = a[0] + (b[0] - a[0]) * p, y = a[1] + (b[1] - a[1]) * p;
    var tx = b[0] - a[0], ty = b[1] - a[1], n = Math.hypot(tx, ty) || 1, r = (a[2] + (b[2] - a[2]) * p) * lech;
    return [x - ty / n * r, y + tx / n * r];
  }
  function diemBien(a, b) {   // tứ giác biển: a ra khơi, b ngang
    var q = dong.bien, x0 = q[0][0] + (q[3][0] - q[0][0]) * a, y0 = q[0][1] + (q[3][1] - q[0][1]) * a, x1 = q[1][0] + (q[2][0] - q[1][0]) * a, y1 = q[1][1] + (q[2][1] - q[1][1]) * a;
    return [x0 + (x1 - x0) * b, y0 + (y1 - y0) * b];
  }
  function ngau(k) { var v = Math.sin(k) * 43758.5453; return v - Math.floor(v); }
  var DOM_SONG = Array.from({ length: 46 }, function (_, i) { return [i / 46, (ngau(i * 3.7 + 1) - .5) * 1.4, .7 + ngau(i * 9.1) * .6]; });
  var DOM_BIEN = Array.from({ length: 30 }, function (_, i) { return [ngau(i * 12.9898 + 1), .06 + .88 * ngau(i * 78.233 + 2), ngau(i * 4.1) * 6.28]; });
  function veLap(t) {
    var w = sb.clientWidth, h = sb.clientHeight, k = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    var sx = cv.width / dong.nenRong, sy = cv.height / dong.nenCao, r = Math.max(1.2, 2.1 * sx);
    g2.clearRect(0, 0, cv.width, cv.height); g2.fillStyle = '#ffffff';
    DOM_SONG.forEach(function (d) { var p = diemSong((d[0] + t * .03 * d[2]) % 1, d[1]); g2.globalAlpha = mau() === 'toi' ? .7 : .9; g2.fillRect(p[0] * sx - r / 2, p[1] * sy - r / 2, r * 1.6, r); });
    DOM_BIEN.forEach(function (d) { var p = diemBien((d[0] + t * .025) % 1, d[1]); g2.globalAlpha = (.35 + .55 * (.5 + .5 * Math.sin(t * 2.2 + d[2]))) * (mau() === 'toi' ? .8 : 1); g2.fillRect(p[0] * sx - r / 2, p[1] * sy - r / 2, r * 1.4, r); });
    g2.globalAlpha = 1;
  }
  function buoc(now) {
    raf = 0; if (!tt.chay || !thay || document.hidden || stage.classList.contains('co-3d')) return;
    var m = mau(), d = du[m]; if (!d) return;
    if (m !== mauDang) { doiMau(d); mauDang = m; }
    var t = Math.max(0, (now - t0) / 1000), jc = d.cau.j,   // khung đầu: mốc của requestAnimationFrame có thể sớm hơn t0 → chỉ số âm
        ic = Math.floor(t * jc.fps) % jc.khung; o(lop.cau, d.cau, ic); tt.khung.cau = ic;
    var jg = d.ghe.j;
    lop.ghe.forEach(function (el, k) {
      var f = t * jg.fps + k * jg.khung / lop.ghe.length, i = Math.floor(f) % jg.khung, n = (i + 1) % jg.khung, p = f - Math.floor(f), a = jg.viTri[i], b = jg.viTri[n];
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 40) b = a;   // hết dòng quay về đầu: không trượt ngang qua sa bàn
      cho(el, jg, a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p); o(el, d.ghe, i); tt.khung.ghe[k] = i;
    });
    veLap(t); chay();
  }
  function chay() { if (!raf) raf = requestAnimationFrame(buoc); }
  function batDau() {
    if (nap) return; nap = true;
    Promise.all([napMau(mau()), fetch('assets/scene/sa-ban-dong.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })]).then(function (kq) {
      dong = kq[1]; dai = [0]; for (var i = 1; i < dong.song.length; i++) dai.push(dai[i - 1] + Math.hypot(dong.song[i][0] - dong.song[i - 1][0], dong.song[i][1] - dong.song[i - 1][1])); tong = dai[dai.length - 1];
      dungLop(kq[0]); mauDang = mau(); sb.classList.add('co-dong'); tt.chay = true; t0 = performance.now(); chay();
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { thay = es[es.length - 1].isIntersecting; if (thay) chay(); }).observe(stage);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) chay(); });
      new MutationObserver(function () { var m = mau(); if (!du[m]) napMau(m).then(chay, function () {}); else chay(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }).catch(function () { tt.hong = true; });
  }
  if (sb.classList.contains('co-xe')) batDau();
  else new MutationObserver(function (_, ob) { if (sb.classList.contains('co-xe')) { ob.disconnect(); batDau(); } }).observe(sb, { attributes: true, attributeFilter: ['class'] });
})();
