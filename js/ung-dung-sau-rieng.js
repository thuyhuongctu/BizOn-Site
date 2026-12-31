/* Hộ Chiếu Sầu Riêng · chế độ ứng dụng trên Microsoft Store (đặc tả 032, 30/12/2026).
   © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
   - Ứng dụng mở trang cửa vào kèm ?ung-dung=sau-rieng (start_url trong manifest-sau-rieng.webmanifest). Dấu ấy chỉ tính khi trang
     chạy trong ứng dụng cài từ Store (tuApp); mở bằng trình duyệt, kể cả bấm lại liên kết có dấu, thì website như cũ.
     Đã nhận ra thì giữ trong sessionStorage của cửa sổ.
   - Trong ứng dụng: chỉ còn lối đi trong bộ Sầu Riêng; ẩn menu website, Bảng giá, trang giảng viên. Chính sách 10.8.1 của
     Microsoft Store không cho game dẫn sang chỗ mua khác ngoài Store.
   - Game chính bán một lần qua Microsoft Store (Digital Goods API + Payment Request API). Giá đọc từ Store, không ghi ở đây.
     Mã lớp vẫn dùng được như cũ. js/cong-giay-phep.js gọi daMua() và veMua(); nạp tệp này TRƯỚC tệp ấy.
   - «Khóa cửa lịch sự» như cổng mã lớp: quyền đã mua hỏi Store ở máy người chơi, không gửi về máy chủ BizOn. */
(function (root) {
  'use strict';
  var CHO = 'https://store.microsoft.com/billing', SP = 'hcsr_game_chinh', KHOA = 'bizon-ung-dung', DA_MUA = 'bizon-sr-da-mua', DAU = 'sau-rieng';
  // Lối đi còn lại trong ứng dụng (tên tệp chứa một trong các chuỗi này); mọi liên kết khác trong website đều ẩn.
  var GIU = ['durian-passport', 'sau-rieng', 'container-bi-tra-ve', 'chinh-sach'];
  var core = {
    CHO: CHO, SP: SP, GIU: GIU,
    // Có dấu, và: Edge báo vừa mở từ ứng dụng Store (referrer), hoặc đang chạy như ứng dụng đã cài mà trình duyệt có cổng mua của Store.
    tuApp: function (search, referrer, daCai, coDichVu) { return core.coDau(search) && (/^app-info:\/\/platform\/microsoft-store/.test(referrer || '') || !!(daCai && coDichVu)); },
    trongBo: function (duong) { return GIU.some(function (g) { return duong.indexOf(g) >= 0; }); },   // xét đường dẫn, không xét phần sau dấu #
    coDau: function (search) { return new RegExp('[?&]ung-dung=' + DAU + '(&|$)').test(search || ''); },
    css: function () {
      var khong = GIU.map(function (g) { return ':not([href*="' + g + '"])'; }).join('') + ':not([href^="#"]):not([href^="http"]):not([href^="mailto:"]):not([href^="blob:"]):not([href^="data:"]):not([download])';
      return 'html.trong-app body a[href]' + khong + ',html.trong-app body a[href^="https://bizonland.com"]' + GIU.map(function (g) { return ':not([href*="' + g + '"])'; }).join('') +
        ',html.trong-app #clay-nav :is(.cn-links,.cn-dlwrap,.cn-cta,.cn-menu,.cn-panel),html.trong-app #clay-footer :is(.cf-tai,.cf-social,.cf-cols,.cf-col),html.trong-app .an-trong-app,html.trong-app a[href*="truong-hoc-thuat"],html.trong-app a[href$="index.html"]+span[aria-hidden="true"]{display:none!important}' +
        'html.trong-app #clay-nav .cn-right{margin-left:auto}' +
        'html.trong-app #clay-nav .ud-nha{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;color:inherit;font:800 16px var(--clay-head,sans-serif);text-decoration:none}';
    },
    gia: function (p, en) { try { return new Intl.NumberFormat(en ? 'en' : 'vi', { style: 'currency', currency: p.currency }).format(+p.value); } catch (e) { return p ? p.value + ' ' + p.currency : ''; } },
    chu: function (k, en) {
      var T = {
        tieu: ['Chơi trọn game chính', 'Unlock the main game'],
        moTa: ['Mua một lần: mở cảnh 3D, chế độ nhẹ và bản lớp học. Không thu phí hằng tháng. Thanh toán qua Microsoft Store.', 'One-time purchase: unlocks the 3D scene, light mode and the classroom edition. No monthly fee. Payment is handled by Microsoft Store.'],
        nut: ['Mua trong Microsoft Store', 'Buy in Microsoft Store'],
        lai: ['Đã mua rồi? Kiểm tra lại', 'Already bought it? Check again'],
        dang: ['Đang mở Microsoft Store…', 'Opening Microsoft Store…'],
        huy: ['Chưa mua. Bạn có thể thử lại bất cứ lúc nào.', 'No purchase was made. You can try again at any time.'],
        gia: ['Chưa lấy được giá từ Microsoft Store. Kiểm tra mạng rồi bấm thử lại, hoặc nhập mã lớp.', 'Could not get the price from Microsoft Store. Check your connection and try again, or enter a class code.'],
        chua: ['Tài khoản Microsoft này chưa mua game chính.', 'This Microsoft account has not bought the main game.'],
        mang: ['Chưa kết nối được Microsoft Store. Kiểm tra mạng rồi thử lại.', 'Could not reach Microsoft Store. Check your connection and try again.'],
        nhan: ['🔑 Mã lớp hoặc mua trong ứng dụng', '🔑 Class code or in-app purchase'],
        nha: ['Hộ Chiếu Sầu Riêng', 'Durian Passport'],
        dayChuyen: ['🏭 Chơi Dây Chuyền Sầu Riêng, không cần mã', '🏭 Play Durian Packing Line, no code needed']
      };
      return T[k][en ? 1 : 0];
    }
  };
  if (typeof module === 'object' && module.exports) { module.exports = { core: core }; if (!root.document) return; }
  if (!root.document) return;

  var doc = root.document, SS = root.sessionStorage, nho = false;
  var daCai = false; try { daCai = !root.matchMedia('(display-mode: browser)').matches; } catch (e) {}
  if (core.tuApp(root.location.search, doc.referrer, daCai, typeof root.getDigitalGoodsService === 'function')) { nho = true; try { SS.setItem(KHOA, DAU); } catch (e) {} }
  function trongApp() { if (nho) return true; try { return SS.getItem(KHOA) === DAU; } catch (e) { return false; } }
  function en() { try { return (localStorage.getItem('bizon-lang') || doc.documentElement.lang || 'vi').slice(0, 2) === 'en'; } catch (e) { return false; } }
  function hen(p, ms) { return Promise.race([p, new Promise(function (_, hong) { setTimeout(function () { hong(new Error('quá giờ')); }, ms); })]); }

  // ---------- Microsoft Store ----------
  var dv = null, coCong = typeof root.getDigitalGoodsService === 'function';
  // → DigitalGoodsService; null khi trình duyệt không có cổng mua; báo lỗi khi có mà chưa nối được (lần hỏi sau thử lại)
  function dichVu() {
    if (!coCong) return Promise.resolve(null);
    if (!dv) { dv = hen(Promise.resolve().then(function () { return root.getDigitalGoodsService(CHO); }), 6000); dv.catch(function () { dv = null; }); }
    return dv;
  }
  function ghi(da) { try { if (da) localStorage.setItem(DA_MUA, SP); else localStorage.removeItem(DA_MUA); } catch (e) {} }
  // → true | false; 'mang' khi Store không trả lời và máy cũng chưa nhớ lần mua nào.
  function hoiStore() {
    return dichVu().then(function (s) {
      if (!s) return false;
      return hen(s.listPurchases(), 6000).then(function (ds) { var da = (ds || []).some(function (x) { return x.itemId === SP; }); ghi(da); return da; });
    }).catch(function () { var da = false; try { da = localStorage.getItem(DA_MUA) === SP; } catch (e) {} return da || 'mang'; });   // mất mạng, Store chậm: tin lần kiểm trước
  }
  function daMua() { return trongApp() ? hoiStore().then(function (x) { return x === true; }) : Promise.resolve(false); }
  function matHang() { return dichVu().then(function (s) { return s ? hen(s.getDetails([SP]), 6000) : []; }).then(function (d) { return (d || []).filter(function (x) { return x.itemId === SP; })[0] || null; }).catch(function () { return null; }); }
  function mua() {   // → 'xong' | 'huy' | 'mang'
    var yc; try { yc = new root.PaymentRequest([{ supportedMethods: CHO, data: { sku: SP } }]); } catch (e) { return Promise.resolve('mang'); }
    return yc.show().then(function (tl) {
      return Promise.resolve(tl.complete('success')).catch(function () {}).then(function () { ghi(true); return 'xong'; });
    }, function (e) { return e && e.name === 'AbortError' ? 'huy' : 'mang'; }).then(function (kq) {
      // Store báo lỗi vì đã sở hữu từ trước thì vẫn mở
      return kq === 'xong' ? kq : hoiStore().then(function (x) { return x === true ? 'xong' : kq; });
    });
  }
  // Khối mua trong màn «Cần mã lớp». Chưa lấy được giá thì không có nút mua, nhưng luôn còn nút kiểm lại cho người đã mua.
  function veMua(cho, E, xong) {
    if (!coCong) return Promise.resolve(false);
    return matHang().then(function (hang) {
      if (!cho.isConnected) return false;
      cho.innerHTML = '<h3></h3><p></p><button type="button" class="mua"></button><button type="button" class="lai"></button><p class="loi" role="status"></p>';
      var nut = cho.querySelector('.mua'), lai = cho.querySelector('.lai'), loi = cho.querySelector('.loi'), chuNut = hang ? core.chu('nut', E) + ' · ' + core.gia(hang.price, E) : '';
      cho.querySelector('h3').textContent = core.chu('tieu', E); cho.querySelector('p').textContent = core.chu(hang ? 'moTa' : 'gia', E); lai.textContent = core.chu('lai', E);
      if (hang) nut.textContent = chuNut; else { nut.remove(); nut = null; }
      if (nut) nut.addEventListener('click', function () {
        nut.disabled = lai.disabled = true; nut.textContent = core.chu('dang', E); loi.textContent = '';
        mua().then(function (kq) { if (kq === 'xong') return xong(); nut.disabled = lai.disabled = false; nut.textContent = chuNut; loi.textContent = core.chu(kq, E); });
      });
      lai.addEventListener('click', function () {
        lai.disabled = true; loi.textContent = '';
        hoiStore().then(function (x) {
          if (x === true) return xong();
          var noi = function () { var l = cho.querySelector('.loi'); if (l) l.textContent = core.chu(x === 'mang' ? 'mang' : 'chua', E); };
          if (hang) { lai.disabled = false; noi(); } else return veMua(cho, E, xong).then(noi);   // thử lấy giá lần nữa
        });
      });
      return !!hang;
    });
  }
  root.BizOnUngDung = { core: core, trongApp: trongApp, daMua: daMua, veMua: veMua, mua: mua };
  if (!trongApp()) return;

  // ---------- giao diện trong ứng dụng ----------
  function gan() {   // cảnh 3D thay cả <html> sau khi tải: gắn lại vào trang mới
    var h = doc.documentElement; if (!h) return;
    h.classList.add('trong-app');
    if (!doc.getElementById('ud-css') && doc.head) { var st = doc.createElement('style'); st.id = 'ud-css'; st.textContent = core.css(); doc.head.appendChild(st); }
  }
  var coBan = false;
  function chu() {
    var E = en(), bar = doc.querySelector('#clay-nav .cn-bar');
    if (bar) {
      var a = bar.querySelector('.ud-nha');
      if (!a) { a = doc.createElement('a'); a.className = 'ud-nha'; a.href = (/\/(lab|durian-passport)\//.test(root.location.pathname) ? '../' : '') + 'durian-passport/'; bar.insertBefore(a, bar.firstChild); }
      a.textContent = core.chu('nha', E);
    }
    if (coBan) doc.querySelectorAll('.dp-nhan [data-gia="ma-lop"]').forEach(function (n) { n.dataset.en = core.chu('nhan', true); n.dataset.vi = core.chu('nhan', false); n.textContent = core.chu('nhan', E); });
  }
  // Liên kết trong bộ mang theo dấu ứng dụng (mở cửa sổ mới vẫn nhận ra); liên kết khác trong website thì không đi.
  function lienKet(e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (!/^https?:$/.test(a.protocol) || (a.origin !== root.location.origin && a.hostname !== 'bizonland.com') || a.hasAttribute('download') || (a.getAttribute('href') || '').charAt(0) === '#') return;
    if (core.trongBo(a.pathname)) {
      a.removeAttribute('target');
      if (!core.coDau(a.search)) { var u = new URL(a.href); u.searchParams.set('ung-dung', DAU); a.href = u.href; }
    } else if (/(\/|\.html)$/.test(a.pathname)) { e.preventDefault(); e.stopPropagation(); }
  }
  ['pointerdown', 'click', 'auxclick'].forEach(function (t) { doc.addEventListener(t, lienKet, true); });
  gan(); new root.MutationObserver(gan).observe(doc, { childList: true });
  // Trang Chính sách: các mục về mã lớp và xin mã chỉ dành cho website
  var MUC_MA = ['Requires a class code (from 2 December 2026)', 'Classes already running', 'Licensing contact', 'Trial code requests'];
  function anMuc() { doc.querySelectorAll('dt[data-en]').forEach(function (dt) { if (MUC_MA.indexOf(dt.getAttribute('data-en')) >= 0) { dt.classList.add('an-trong-app'); if (dt.nextElementSibling) dt.nextElementSibling.classList.add('an-trong-app'); } }); }
  function sanSang() { gan(); chu(); anMuc(); matHang().then(function (h) { coBan = !!h; chu(); }); }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', sanSang); else sanSang();
  ['bizon:langchange'].forEach(function (t) { var f = function () { setTimeout(chu, 0); }; root.addEventListener(t, f); doc.addEventListener(t, f); });
})(typeof window !== 'undefined' ? window : globalThis);
