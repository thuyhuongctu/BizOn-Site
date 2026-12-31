/* Đón năm mới 2027 (31/12/2026, chị: «Đưa lên trang bizonland.com với việc đếm giờ ngược từ thời điểm đăng đến giao thừa
 * và video tự mở trên web»). © 2026 Đỗ Thùy Hương & Phan Anh Tú.
 * Trang chủ tự mở một hộp có đồng hồ đếm ngược tới 0 giờ 1/1/2027 (giờ Việt Nam) và video ba bé chào năm mới.
 * - Tự mở một lần mỗi phiên; đóng rồi thì còn thẻ nhỏ «Còn … tới giao thừa» ở phần đầu trang để mở lại.
 * - Trình duyệt chỉ cho video tự chạy khi tắt tiếng, nên video chạy không tiếng, có nút lớn «Bật tiếng».
 * - Hộp đang mở lúc giao thừa: còn 11 giây thì video nhảy tới đoạn đếm «Mười», pháo hoa nổ đúng 0 giờ.
 * - Hết 3/1/2027 thì không làm gì nữa. Khách bật «giảm chuyển động» hoặc «tiết kiệm dữ liệu»: không tự mở, chỉ có thẻ.
 * - Thử: ?nammoi=1 (mở cả ngoài dịp, kể cả đã xem); tắt hẳn: ?nammoi=0. */
(function () {
  'use strict';
  var MOC = Date.UTC(2026, 11, 31, 17, 0, 0);          // 0 giờ 1/1/2027 giờ Việt Nam
  var TU = Date.UTC(2026, 11, 30, 17, 0, 0);           // từ 0 giờ 31/12/2026
  var DEN = Date.UTC(2027, 0, 3, 17, 0, 0);            // hết 3/1/2027
  var DEM = 16.4, KHOA = 'don_nam_moi_2027';           // giây của tiếng «Mười» trong video
  function tinh(ms) {
    var s = Math.max(0, Math.ceil((MOC - ms) / 1000));
    return { trongDip: ms >= TU && ms < DEN, qua: s === 0, giay: s, h: Math.floor(s / 3600), m: Math.floor(s / 60) % 60, s: s % 60 };
  }
  window.BZ_DON_NAM_MOI = { tinh: tinh, MOC: MOC, DEM: DEM };

  var q = location.search, ep = /[?&]nammoi=1\b/.test(q);
  if (/[?&]nammoi=0\b/.test(q) || !(ep || tinh(Date.now()).trongDip)) return;
  var CHU = {
    vi: { tieude: 'Đếm ngược tới giao thừa 2027', chuc: 'Chúc mừng năm mới 2027!', phu: 'BizOn chúc cả nhà năm mới bình an, mua may bán đắt.', gio: 'giờ', phut: 'phút', giay: 'giây', bat: 'Bật tiếng', dong: 'Đóng', the: 'Giao thừa', con: 'Còn ', toi: ' nữa là năm 2027 · xem video →', xem: 'Chúc mừng năm mới 2027 · xem video →', video: 'Video ba bé Tèo Soi, Khéo và Mùi chào năm mới 2027' },
    en: { tieude: 'Countdown to New Year 2027', chuc: 'Happy New Year 2027!', phu: 'BizOn wishes you a peaceful year and great business.', gio: 'hours', phut: 'minutes', giay: 'seconds', bat: 'Turn sound on', dong: 'Close', the: 'New Year', con: '', toi: ' to go until 2027 in Vietnam · watch the video →', xem: 'Happy New Year 2027 · watch the video →', video: 'Tèo Soi, Khéo and Mùi welcome New Year 2027' }
  };
  function ng() { return (document.documentElement.lang || '').slice(0, 2) === 'en' ? 'en' : 'vi'; }
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function tao(the, lop, chu) { var e = document.createElement(the); if (lop) e.className = lop; if (chu) e.textContent = chu; return e; }

  var CSS = '.dnm{width:min(920px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 20px);margin:auto;padding:0;border:0;border-radius:26px;overflow:auto;color:#fff8e8;background:radial-gradient(120% 90% at 50% 0,#33408c,#141a4a 70%);box-shadow:0 26px 70px rgba(6,8,34,.6)}'
    + '.dnm::backdrop{background:rgba(8,10,34,.72)}.dnm-trong{padding:18px 20px 20px}'
    + '.dnm-dau{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}'
    + '.dnm h2{margin:4px 0 0;color:#ffe9a8;font-size:clamp(20px,3.4vw,30px);line-height:1.25;font-weight:800}'
    + '.dnm-x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:26px;line-height:1;cursor:pointer}'
    + '.dnm-so{display:flex;justify-content:center;gap:clamp(8px,2vw,16px);margin:12px 0 14px}'
    + '.dnm-so div{min-width:clamp(78px,17vw,118px);padding:8px 6px 9px;border-radius:20px;text-align:center;background:linear-gradient(#e8432f,#c42318);box-shadow:inset 0 3px 0 rgba(255,255,255,.25),0 6px 0 #8f1610}'
    + '.dnm-so b{display:block;color:#fff3c9;font-size:clamp(32px,6.4vw,54px);line-height:1.05;font-weight:800;font-variant-numeric:tabular-nums}.dnm-so span{font-size:14px;font-weight:700;color:#fff}'
    + '.dnm p{margin:8px 0 12px;text-align:center;font-size:17px;line-height:1.5}'
    + '.dnm-phim{position:relative;border-radius:18px;overflow:hidden;background:#0a0d2e}.dnm-phim video{display:block;width:100%;aspect-ratio:16/9;max-height:62dvh;background:#0a0d2e}'
    + '.dnm-bat{position:absolute;left:50%;top:14px;transform:translateX(-50%);min-height:48px;padding:10px 22px;border:0;border-radius:999px;background:#ffd23f;color:#3a2208;font:inherit;font-size:17px;font-weight:800;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.4);white-space:nowrap}'
    + '.dnm [hidden]{display:none}.dnm button:focus-visible{outline:3px solid #fff;outline-offset:3px}'
    + '#hp-giao-thua{border:0;font-family:inherit;text-align:left;cursor:pointer}';

  function khoiDong() {
    if (typeof HTMLDialogElement !== 'function') return;
    var st = tao('style'); st.textContent = CSS; document.head.appendChild(st);
    var hop = tao('dialog', 'dnm'), trong = tao('div', 'dnm-trong'), dau = tao('div', 'dnm-dau'), h = tao('h2'), x = tao('button', 'dnm-x', '×');
    h.id = 'dnm-tieude'; hop.setAttribute('aria-labelledby', 'dnm-tieude'); x.type = 'button'; dau.appendChild(h); dau.appendChild(x);
    var so = tao('div', 'dnm-so'), o = {}; so.setAttribute('role', 'timer');
    ['h', 'm', 's'].forEach(function (k) { var d = tao('div'); o[k] = tao('b'); o['n' + k] = tao('span'); d.appendChild(o[k]); d.appendChild(o['n' + k]); so.appendChild(d); });
    var chuc = tao('p'), phim = tao('div', 'dnm-phim'), v = tao('video'), bat = tao('button', 'dnm-bat');
    v.muted = true; v.controls = true; v.preload = 'none'; v.setAttribute('playsinline', ''); bat.type = 'button';
    phim.appendChild(v); phim.appendChild(bat); [dau, so, chuc, phim].forEach(function (e) { trong.appendChild(e); }); hop.appendChild(trong); document.body.appendChild(hop);
    var the = tao('button', 'hp-news'), nhan = tao('b'), loi = tao('span'); the.type = 'button'; the.id = 'hp-giao-thua'; the.appendChild(nhan); the.appendChild(loi);
    var cua = document.getElementById('ba-cua'); if (cua && cua.parentNode) cua.parentNode.insertBefore(the, cua.nextSibling);

    var tieng = null, daNhay = false;
    function tep(l) { return 'assets/video/chao-nam-moi-2027-' + l + '-v1'; }
    function chay() { var p = v.play(); if (p && p.catch) p.catch(function () { }); }
    function ve() {
      var l = ng(), c = CHU[l], t = tinh(Date.now());
      if (tieng !== l) {
        var dang = hop.open; tieng = l; v.poster = tep(l) + '-poster.webp'; v.setAttribute('aria-label', c.video);
        if (dang || v.getAttribute('src')) { v.src = tep(l) + '.mp4'; if (dang) chay(); }
        x.setAttribute('aria-label', c.dong); bat.textContent = '🔊 ' + c.bat; o.nh.textContent = c.gio; o.nm.textContent = c.phut; o.ns.textContent = c.giay; nhan.textContent = c.the;
      }
      h.textContent = t.qua ? c.chuc : c.tieude; so.hidden = t.qua; chuc.hidden = !t.qua; chuc.textContent = c.phu;
      o.h.textContent = hai(t.h); o.m.textContent = hai(t.m); o.s.textContent = hai(t.s);
      loi.textContent = t.qua ? c.xem : c.con + hai(t.h) + ':' + hai(t.m) + ':' + hai(t.s) + c.toi;
      if (hop.open && !daNhay && t.giay <= 11 && t.giay > 9) { daNhay = true; var n = function () { v.currentTime = DEM + 11 - (MOC - Date.now()) / 1000; chay(); }; if (v.readyState >= 1) n(); else v.addEventListener('loadedmetadata', n, { once: true }); }
    }
    function mo() { if (hop.open) return; hop.showModal(); if (!v.getAttribute('src')) v.src = tep(ng()) + '.mp4'; ve(); chay(); try { sessionStorage.setItem(KHOA, '1'); } catch (e) { } }
    x.addEventListener('click', function () { hop.close(); });
    hop.addEventListener('click', function (e) { if (e.target === hop) hop.close(); });
    hop.addEventListener('close', function () { v.pause(); });
    bat.addEventListener('click', function () { v.muted = false; v.volume = 1; if (tinh(Date.now()).giay > 40 || tinh(Date.now()).qua) v.currentTime = 0; chay(); });
    v.addEventListener('volumechange', function () { bat.hidden = !v.muted; });
    the.addEventListener('click', mo);
    ve(); setInterval(ve, 250);
    var mang = navigator.connection || {}, it = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, xem = false;
    try { xem = !!sessionStorage.getItem(KHOA); } catch (e) { }
    if (ep || (!xem && !it && !mang.saveData)) setTimeout(function () { if (!document.querySelector('dialog[open]')) mo(); }, 600);
  }
  if (document.readyState === 'complete') khoiDong(); else window.addEventListener('load', khoiDong, { once: true });
})();
