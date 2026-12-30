/* Màn mở đầu Hộ Chiếu Sầu Riêng: chợ nổi bằng giấy cắt, ghe sầu riêng rời chợ (đoạn phim nhẹ, không tiếng).
 * Nạp ở hai cách xem của game chính (chế độ nhẹ và cảnh 3D), đặt ngay sau <body> để phủ sẵn lúc trang còn tải.
 *
 * - Tự mở một lần trên mỗi máy (localStorage 'hcsr-mo-dau'). ?modau=1: luôn mở. ?modau=0: không mở. Nút [data-modau]: xem lại.
 * - Không tự mở khi: máy đang có ván dở, liên kết đã chỉ rõ việc (tiếp ván, hành trình, thử một cửa), trang nằm trong khung của
 *   trang khác (màn hình lớp học), người dùng chọn giảm chuyển động hoặc tiết kiệm dữ liệu, máy thử 127.0.0.1.
 * - Nằm dưới cổng «Cần mã lớp» (js/cong-giay-phep.js, z-index 2147483000): cổng còn mở thì cảnh đứng yên làm nền, phim chờ.
 * - Bấm vào cảnh, Esc, «Bỏ qua» hay «Vào chơi» đều vào game ngay. Phim lỗi hoặc không tự chạy được thì còn ảnh tĩnh.
 * Cảnh dựng ở scripts/video/cho-noi-giay-cat/. © 2026 Đỗ Thùy Hương & Phan Anh Tú. */
(function (root) {
  'use strict';
  var KHOA = 'hcsr-mo-dau', VAN = ['durian_class_v2', 'hsr3d_save_v1'];
  var core = {
    // → true: mở màn mở đầu. o: { tim (location.search), may (hostname), daXem, coVan, trongKhung, itDong, tietKiem }
    nenMo: function (o) {
      var m = /[?&]modau=([^&]*)/.exec(o.tim || ''), v = m && m[1];
      if (v === '1') return true;
      if (v === '0') return false;
      if (v !== 'tu-dong' && /^(127\.0\.0\.1|localhost|\[::1\])$/.test(o.may || '')) return false;   // 'tu-dong': test chạy đúng luật của web
      if (/[?&](tiep|resume|journey|thu|kieu)=/.test(o.tim || '')) return false;
      return !(o.daXem || o.coVan || o.trongKhung || o.itDong || o.tietKiem);
    }
  };
  if (typeof module === 'object' && module.exports) { module.exports = { core: core }; return; }

  var doc = root.document, goc = new URL('../', doc.currentScript.src).href;
  var hoi = function (q) { return !!(root.matchMedia && root.matchMedia(q).matches); };
  var lay = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var en = function () { return (lay('bizon-lang') || doc.documentElement.lang || 'vi').slice(0, 2) === 'en'; };
  var T = function (a, b) { return en() ? b : a; };

  var CSS = ':host{all:initial}*{box-sizing:border-box;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
    '.man{position:fixed;inset:0;z-index:2147482000;overflow:hidden;background:#7FB7A2 center/cover no-repeat;cursor:pointer;touch-action:none;transition:opacity .35s ease}' +
    '.man.di{opacity:0;pointer-events:none}video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s}.man.chay video{opacity:1}' +
    '.chu{position:absolute;left:0;right:0;bottom:0;padding:120px max(24px,env(safe-area-inset-right)) max(28px,env(safe-area-inset-bottom)) max(24px,env(safe-area-inset-left));color:#fff;' +
    'background:linear-gradient(transparent,rgba(3,40,44,.8) 62%);opacity:0;transform:translateY(12px);transition:opacity .6s ease,transform .6s ease}.man.ten .chu{opacity:1;transform:none}' +
    'h2{margin:0;font-size:clamp(32px,6vw,68px);line-height:1.12;font-weight:800;letter-spacing:-.01em;text-wrap:balance;text-shadow:0 2px 14px rgba(3,40,44,.7)}p{margin:8px 0 18px;font-size:clamp(16px,2vw,22px);line-height:1.5;max-width:34em}' +
    'button{font-size:17px;font-weight:800;min-height:48px;border:0;border-radius:999px;cursor:pointer;padding:0 26px}button:focus-visible{outline:3px solid #fff;outline-offset:3px;box-shadow:0 0 0 7px #033337}' +
    '.vao{background:#FFD54A;color:#1E2A22;font-size:18px;min-height:54px;visibility:hidden}.man.ten .vao{visibility:visible}.vao:hover{background:#FFE07A}' +
    '.bo{position:absolute;top:max(16px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right));background:rgba(3,51,55,.86);color:#fff}.bo:hover{background:#033337}.man.ten .bo{display:none}' +
    '@media (min-aspect-ratio:4/5){.chu{background:linear-gradient(78deg,rgba(3,40,44,.92) 34%,rgba(3,40,44,.74) 52%,transparent 74%);mask-image:linear-gradient(transparent,#000 90px)}}@media (max-aspect-ratio:4/5){.vao{width:100%}}@media (max-height:420px){.chu{padding-top:44px;padding-bottom:14px;mask-image:linear-gradient(transparent,#000 36px)}h2{font-size:34px}p{margin:2px 0 8px;font-size:16px}.vao{min-height:48px}}@media (prefers-reduced-motion:reduce){.man,.chu,video{transition:none}}';

  // Gợi ý ngôn ngữ và thẻ «theo dõi lớp» nằm đáy màn hình, đè đúng nút «Vào chơi» trên điện thoại: ẩn khi màn mở đầu còn hiện
  var AN = 'html:has(#hcsr-mo-dau:not([inert])) :is(#bz-lang-hint,#bz-desk-hint,#bz-live-chip,#bz-live-login){visibility:hidden!important}';
  var nhoDaXem = function () { try { localStorage.setItem(KHOA, '1'); } catch (e) {} };
  // Mở bằng ?modau=1 xong thì bỏ tham số ấy khỏi địa chỉ, để tải lại trang giữa ván không gặp màn mở đầu nữa
  function boThamSo() {
    if (!/[?&]modau=1(?:&|$)/.test(location.search)) return;
    try { var u = new URL(location.href); u.searchParams.delete('modau'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) {}
  }

  var dang = null;   // màn đang mở
  function mo(tuBam) {
    if (dang) return; dang = {};
    var dau = doc.activeElement, dung = hoi('(max-aspect-ratio:4/5)') ? 'doc' : 'ngang', ten = goc + 'assets/video/ho-chieu-sau-rieng-mo-dau-' + dung;
    var host = doc.createElement('div'); host.id = 'hcsr-mo-dau';
    host.innerHTML = '<style>' + AN + '</style>';
    var sr = host.attachShadow({ mode: 'open' });
    sr.innerHTML = '<style>' + CSS + '</style><div class="man" role="dialog" aria-modal="true" aria-labelledby="t" aria-describedby="m">' +
      '<video muted playsinline preload="auto" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>' +
      '<button type="button" class="bo"></button><div class="chu"><h2 id="t"></h2><p id="m"></p><button type="button" class="vao"></button></div></div>';
    var $ = function (s) { return sr.querySelector(s); }, man = $('.man'), v = $('video'), bo = $('.bo'), vao = $('.vao');
    $('h2').textContent = T('Hộ Chiếu Sầu Riêng', 'Durian Passport');
    $('p').textContent = T('Từ ghe chợ nổi tới sáu cửa bán.', 'From the floating market to six gates.');
    bo.textContent = T('Bỏ qua', 'Skip'); vao.textContent = T('Vào chơi →', 'Play →');
    host.lang = en() ? 'en' : 'vi';
    man.style.backgroundImage = 'url("' + ten + '-dau.webp")';   // khung đầu của phim: phim chạy tiếp từ đúng hình này
    v.muted = true; v.src = ten + '.mp4';

    var chay = false, xong = false, luc = 0, giay = 0, hen = 0, t0 = Date.now();
    var cong = function () { return root.__bizonCong === 'cong'; };                 // cổng mã lớp đang mở
    var la3d = function () { return /3d\.html$/i.test(location.pathname); };
    var sanSang = function () { return !la3d() || !!(root.__hsr3d && root.__hsr3d.state && root.__hsr3d.state.ready); };
    var hienTen = function () { if (man.classList.contains('ten')) return; var o = sr.activeElement === bo; man.classList.add('ten'); if (o) vao.focus({ preventScroll: true }); };
    var phat = function () { var p = v.play(); if (p && p.catch) p.catch(function () { if (!v.currentTime) tinh(); }); };
    // Không chạy được phim: giữ ảnh tĩnh và tên game, rồi tự vào
    var tinh = function () {
      if (xong || hen) return; hienTen(); hen = Date.now() + 5000;
      if (!man.classList.contains('chay')) man.style.backgroundImage = 'url("' + ten + '-poster.webp"),' + man.style.backgroundImage;
    };
    var batDau = function () { if (chay) return; chay = true; luc = Date.now(); nhoDaXem(); if (!cong()) sr.activeElement || bo.focus({ preventScroll: true }); if (v.error) tinh(); else phat(); };

    v.addEventListener('playing', function () { man.classList.add('chay'); luc = Date.now(); if (!v.ended) hen = 0; });
    v.addEventListener('timeupdate', function () { if (v.currentTime >= 5) hienTen(); });
    v.addEventListener('error', function () { if (chay) tinh(); });
    v.addEventListener('ended', function () { hienTen(); hen = Date.now() + 1500; });

    function dong() {
      if (xong || cong()) return; xong = true; nhoDaXem(); clearInterval(nhip); root.removeEventListener('keydown', phim, true);
      v.pause(); man.classList.add('di'); bo.disabled = vao.disabled = true;
      setTimeout(function () { v.removeAttribute('src'); v.load(); host.remove(); dang = null; if (dau && dau !== doc.body && dau.isConnected && dau.focus) dau.focus({ preventScroll: true }); }, hoi('(prefers-reduced-motion:reduce)') ? 0 : 350);
    }
    // Phím bấm lúc màn mở đầu còn hiện không lọt xuống game; cổng mã lớp đang mở thì nhường hết cho cổng
    function phim(e) {
      if (cong()) return; e.stopImmediatePropagation();
      if (e.key === 'Escape') { e.preventDefault(); dong(); }
      else if (e.key === 'Tab') { e.preventDefault(); (man.classList.contains('ten') ? vao : bo).focus({ preventScroll: true }); }
    }
    root.addEventListener('keydown', phim, true);
    man.addEventListener('click', dong);
    man.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });

    var gan = function () { (doc.body || doc.documentElement).appendChild(host); };
    var lai = function () { if (chay && !v.ended && !v.error) phat(); if (!cong()) (man.classList.contains('ten') ? vao : bo).focus({ preventScroll: true }); };
    var nhip = setInterval(function () {
      if (!host.isConnected && doc.body) { gan(); lai(); }
      if (host.inert !== cong()) { host.inert = cong(); if (cong()) v.pause(); else if (chay && !v.ended) phat(); }
      if (!chay && !cong() && (tuBam || root.__bizonCong || Date.now() - t0 > 12000) && doc.readyState !== 'loading') batDau();
      if (v.currentTime !== giay || cong()) { giay = v.currentTime; luc = Date.now(); }
      if (chay && !v.ended && Date.now() - luc > 6000) tinh();                 // mạng quá chậm, hoặc phim đứng giữa chừng
      if (hen && Date.now() > hen && !cong() && (sanSang() || Date.now() > hen + 20000)) dong();
    }, 150);
    // Gói 3D thay cả <html>: gắn lại ngay trong nhịp ấy để không lóe trang bên dưới
    if (root.MutationObserver) { var mat = new MutationObserver(function () { if (xong) return mat.disconnect(); if (!host.isConnected && doc.body) { gan(); lai(); } }); mat.observe(doc, { childList: true }); }
    gan(); boThamSo(); if (tuBam) bo.focus({ preventScroll: true });
    dang.dong = dong;
  }

  root.HcsrMoDau = { mo: function () { mo(true); }, dangMo: function () { return !!dang; } };
  doc.addEventListener('click', function (e) { var n = e.target.closest && e.target.closest('[data-modau]'); if (n) { e.preventDefault(); mo(true); } });
  if (core.nenMo({ tim: location.search, may: location.hostname, daXem: lay(KHOA) === '1', coVan: VAN.some(function (k) { return !!lay(k); }), trongKhung: root.self !== root.top,
    itDong: hoi('(prefers-reduced-motion:reduce)'), tietKiem: !!(root.navigator.connection && root.navigator.connection.saveData) })) mo(false);
})(typeof window !== 'undefined' ? window : globalThis);
