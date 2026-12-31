/* Xưởng Nhãn Hiệu Đặc Sản · chế độ ứng dụng trên Microsoft Store (đặc tả 034, 31/12/2026).
   © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
   - Ứng dụng mở trang kèm ?ung-dung=xuong-nhan-hieu (start_url trong manifest-xuong-nhan-hieu.webmanifest). Dấu ấy chỉ tính khi trang
     mở từ Store hoặc đang chạy như ứng dụng đã cài (tuApp); mở bằng trình duyệt thì website như cũ. Nhận ra rồi thì nhớ trong cửa sổ.
   - Trong ứng dụng: chỉ còn phiếu bài, hoạt động Dollar Street và Chính sách; ẩn menu website, chân trang và lối sang trang khác.
   - Cùng cách làm với js/ung-dung-sau-rieng.js, bỏ phần mua hàng: ứng dụng này không bán gì. */
(function (root) {
  'use strict';
  var KHOA = 'bizon-ung-dung', DAU = 'xuong-nhan-hieu', GIU = ['xuong-nhan-hieu', 'chinh-sach'];
  // Trang Chính sách: các mục về mã lớp, xin mã và mua hàng thuộc website và ứng dụng khác
  var MUC_AN = ['Requires a class code (from 2 December 2026)', 'Classes already running', 'Licensing contact', 'Trial code requests', 'In-app purchase (Microsoft Store)'];
  var core = {
    GIU: GIU, MUC_AN: MUC_AN,
    coDau: function (search) { return new RegExp('[?&]ung-dung=' + DAU + '(&|$)').test(search || ''); },
    tuApp: function (search, referrer, daCai) { return core.coDau(search) && (/^app-info:\/\/platform\/microsoft-store/.test(referrer || '') || !!daCai); },
    trongBo: function (duong) { return GIU.some(function (g) { return duong.indexOf(g) >= 0; }); },
    css: function () {
      var khong = GIU.map(function (g) { return ':not([href*="' + g + '"])'; }).join('');
      return 'html.trong-app body a[href]' + khong + ':not([href^="#"]):not([href^="http"]):not([href^="mailto:"]):not([href^="blob:"]):not([href^="data:"]):not([download]),html.trong-app body a[href^="https://bizonland.com"]' + khong +
        ',html.trong-app #clay-nav .cn-links,html.trong-app #clay-nav .cn-dlwrap,html.trong-app #clay-nav .cn-cta,html.trong-app #clay-nav .cn-menu,html.trong-app #clay-nav .cn-panel' +
        ',html.trong-app #clay-footer .cf-tai,html.trong-app #clay-footer .cf-social,html.trong-app #clay-footer .cf-cols,html.trong-app #clay-footer .cf-col,html.trong-app .an-trong-app{display:none!important}' +
        'html.trong-app #clay-nav .cn-bar{grid-template-columns:minmax(0,1fr) auto}' +   // tên ứng dụng co lại, xuống dòng trên màn hình hẹp
        'html.trong-app #clay-nav .ud-nha{display:inline-flex;align-items:center;min-width:0;min-height:44px;padding:0 10px;color:inherit;font:800 16px/1.15 var(--clay-head,sans-serif);text-decoration:none}';
    },
    ten: function (en) { return en ? 'Local Specialty Brand Lab' : 'Xưởng Nhãn Hiệu Đặc Sản'; }
  };
  if (typeof module === 'object' && module.exports) { module.exports = { core: core }; if (!root.document) return; }
  if (!root.document) return;

  var doc = root.document, nho = false, daCai = false;
  try { daCai = !root.matchMedia('(display-mode: browser)').matches; } catch (e) {}
  if (core.tuApp(root.location.search, doc.referrer, daCai)) { nho = true; try { root.sessionStorage.setItem(KHOA, DAU); } catch (e) {} }
  if (!nho) { try { nho = root.sessionStorage.getItem(KHOA) === DAU; } catch (e) {} }
  if (!nho) return;

  function en() { return doc.documentElement.lang === 'en'; }
  function ten() {
    var bar = doc.querySelector('#clay-nav .cn-bar'); if (!bar) return;
    var a = bar.querySelector('.ud-nha');
    if (!a) { a = doc.createElement('a'); a.className = 'ud-nha'; a.href = 'xuong-nhan-hieu.html?ung-dung=' + DAU; bar.insertBefore(a, bar.firstChild); }
    a.textContent = core.ten(en());
  }
  // Liên kết trong bộ mang theo dấu ứng dụng; liên kết sang phần khác của website thì không đi. Liên kết ra ngoài (DOI, GitHub, Gapminder) như cũ.
  function lienKet(e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (!/^https?:$/.test(a.protocol) || (a.origin !== root.location.origin && a.hostname !== 'bizonland.com') || a.hasAttribute('download') || (a.getAttribute('href') || '').charAt(0) === '#') return;
    if (core.trongBo(a.pathname)) {
      a.removeAttribute('target');
      if (!core.coDau(a.search)) { var u = new URL(a.href); u.searchParams.set('ung-dung', DAU); a.href = u.href; }
    } else if (/(\/|\.html)$/.test(a.pathname)) { e.preventDefault(); e.stopPropagation(); }
  }
  ['pointerdown', 'click', 'auxclick'].forEach(function (t) { doc.addEventListener(t, lienKet, true); });
  doc.documentElement.classList.add('trong-app');
  var st = doc.createElement('style'); st.id = 'ud-css'; st.textContent = core.css(); doc.head.appendChild(st);
  function sanSang() {
    ten();
    doc.querySelectorAll('dt[data-en]').forEach(function (dt) { if (MUC_AN.indexOf(dt.getAttribute('data-en')) >= 0) { dt.classList.add('an-trong-app'); if (dt.nextElementSibling) dt.nextElementSibling.classList.add('an-trong-app'); } });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', sanSang); else sanSang();
  root.addEventListener('bizon:langchange', function () { setTimeout(ten, 0); });
})(typeof window !== 'undefined' ? window : globalThis);
