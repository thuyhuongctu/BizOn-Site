/* BizOn · trang mua game bằng QR ngân hàng (đặc tả 033). © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
   Trang hỏi giá ở bizon_kiem_quyen (ban_hcsr), đặt đơn và xem đơn ở Edge Function mua-game. Đã trả thì máy chủ trả mã mua;
   trang ghi vào ngăn mã mua mà js/cong-giay-phep.js đọc, nên vào game không gặp cổng mã lớp và mã lớp đang nhớ vẫn còn.
   Một máy có thể có nhiều đơn (hủy, hết hạn, mở hai tab): khóa đơn nào cũng giữ lại và hỏi lại, để ai đã chuyển tiền đều nhận được mã. */
(function () {
  'use strict';
  var D = document, $ = function (i) { return D.getElementById(i); };
  var B = window.BIZON_BACKEND || {}, URL_ = (B.url || '').replace(/\/$/, ''), KEY = B.anonKey || '';
  var KHOA_DON = 'bizon-don-mua', KHOA_CU = 'bizon-don-mua-cu', NHIP = 4000;
  // Mã BIN các ngân hàng hay gặp, để người chuyển tay biết chọn ngân hàng nào
  var NH = { 970436: 'Vietcombank', 970415: 'VietinBank', 970418: 'BIDV', 970405: 'Agribank', 970422: 'MB Bank', 970407: 'Techcombank', 970416: 'ACB', 970432: 'VPBank', 970423: 'TPBank', 970403: 'Sacombank', 970426: 'MSB', 970452: 'KienlongBank', 970448: 'OCB', 970437: 'HDBank', 970443: 'SHB', 970441: 'VIB' };
  var don = null, hen = null, gia = null, dangHoi = false, dem = 0, nho = {};
  var trongKho = false; try { trongKho = !!sessionStorage.getItem('bizon-kho-app'); } catch (e) {}
  function en() { try { return (localStorage.getItem('bizon-lang') || D.documentElement.lang || 'vi').slice(0, 2) === 'en'; } catch (e) { return false; } }
  function chu(vi, e) { return en() ? e : vi; }
  function tien(n) { return Number(n).toLocaleString(en() ? 'en-US' : 'vi-VN') + (en() ? ' VND' : '₫'); }
  // Ghi hỏng (bộ nhớ đầy) thì nhớ tạm trong trang; không ghi được gì thì trang không cho mua (luuDuoc)
  function doc(k) { if (k in nho) return nho[k]; try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function luuDuoc() { try { localStorage.setItem('bizon-thu-ghi', '1'); var x = localStorage.getItem('bizon-thu-ghi') === '1'; localStorage.removeItem('bizon-thu-ghi'); return x; } catch (e) { return false; } }
  function ghi(k, v) { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); delete nho[k]; } catch (e) { nho[k] = v; } }
  function hien(ten) { ['cho', 'chua', 'mang', 'ban', 'qr', 'han', 'xong'].forEach(function (x) { $('b-' + x).hidden = x !== ten; }); }
  function goi(duong, b) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 20000);
    return fetch(URL_ + duong, { method: 'POST', signal: c.signal, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
      .then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (x) { clearTimeout(t); return x; });
  }
  var may = function (b) { return goi('/functions/v1/mua-game', b); };

  function cat(k) { if (k) ghi(KHOA_CU, [k].concat((doc(KHOA_CU) || []).filter(function (x) { return x !== k; })).slice(0, 8)); }
  function xong(ma, maDon) {
    clearTimeout(hen); var n = new Date(), hai = function (x) { return ('0' + x).slice(-2); }, c = doc(KHOA_DON);
    if (c && c.khoa && c.ma_don !== maDon) cat(c.khoa);
    don = { ma: ma, ma_don: maDon, games: ['hcsr'], het_han: null, khoa_3d_tu: null, xac_nhan: n.getFullYear() + '-' + hai(n.getMonth() + 1) + '-' + hai(n.getDate()) };
    ghi(KHOA_DON, don); ve(); hien('xong');
  }
  function o(ten, giaTri, chep) {
    var h = D.createElement('div'), dt = D.createElement('dt'), dd = D.createElement('dd'); dt.textContent = ten; dd.textContent = giaTri; h.append(dt, dd);
    if (chep) { var b = D.createElement('button'); b.type = 'button'; b.className = 'chep'; b.textContent = chu('Chép', 'Copy'); b.setAttribute('aria-label', chu('Chép ', 'Copy ') + ten.toLowerCase()); b.onclick = function () { chepChu(chep, b); }; h.append(b); }
    return h;
  }
  function chepChu(s, nut) {
    var cu = nut.textContent;
    Promise.resolve().then(function () { return navigator.clipboard.writeText(s); }).then(function () { nut.textContent = chu('Đã chép', 'Copied'); }, function () { nut.textContent = chu('Chưa chép được', 'Copy failed'); }).then(function () { setTimeout(function () { nut.textContent = cu; }, 1600); });
  }
  function anhQr(noiDung) {   // vẽ ra PNG để lưu được về điện thoại, có viền trắng 4 ô
    var q = window.qrcode(0, 'M'); q.addData(noiDung); q.make();
    var n = q.getModuleCount(), c = D.createElement('canvas'), k = 10; c.width = c.height = (n + 8) * k;
    var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * k, (y + 4) * k, k, k);
    return c.toDataURL('image/png');
  }
  // Chữ phụ thuộc ngôn ngữ và đơn hiện có
  function ve() {
    if (gia) $('gia').textContent = tien(gia);
    if (don && don.ma) { $('ma').textContent = don.ma; $('t-don').textContent = !don.ma_don ? '' : chu('Số đơn: ', 'Order number: ') + don.ma_don + chu('. Cần giúp thì gửi số này cho người bán.', '. Send it to the seller if you need help.'); return; }
    if (!don || !don.qr) return;
    var a = anhQr(don.qr); $('qr').src = a; $('luu').href = a; $('luu').download = 'qr-' + don.noi_dung + '.png';
    var ck = $('ck'); ck.textContent = '';
    if (NH[don.bin]) ck.append(o(chu('Ngân hàng', 'Bank'), NH[don.bin]));
    ck.append(o(chu('Số tài khoản', 'Account number'), don.so_tk, don.so_tk), o(chu('Chủ tài khoản', 'Account name'), don.ten_tk),
      o(chu('Số tiền', 'Amount'), tien(don.so_tien), String(don.so_tien)), o(chu('Nội dung (giữ nguyên)', 'Message (keep as is)'), don.noi_dung, don.noi_dung));
    $('t-han').textContent = chu('Mã dùng đến ', 'Valid until ') + new Date(don.het_han).toLocaleTimeString(en() ? 'en-GB' : 'vi-VN', { hour: '2-digit', minute: '2-digit' }) + '.';
    $('payos').hidden = !don.trang_payos; if (don.trang_payos) $('payos').href = don.trang_payos;
  }
  // → 'xong' | 'cho' | 'het_han' | 'thu_hoi' | 'mang'
  function hoi() {
    if (!don || !don.khoa) return Promise.resolve('cho');
    var k = don.khoa;
    return may({ viec: 'xem', khoa: k }).then(function (x) {
      if (!don || don.khoa !== k) return 'cho';
      if (!x || (!x.ok && x.ly_do !== 'khong_co')) return 'mang';
      if (!x.ok) return 'het_han';
      if (x.trang_thai === 'da_tra' && x.ma_mua) { xong(x.ma_mua, x.ma_don); return 'xong'; }
      return x.trang_thai;
    });
  }
  function theoDoi() {
    clearTimeout(hen); if (dangHoi) return;
    if (D.hidden) return;   // quay lại trang thì hỏi tiếp (visibilitychange)
    dangHoi = true; if (++dem % 5 === 0) xemDonCu();
    hoi().then(function (x) {
      dangHoi = false; if (x === 'xong' || !don || !don.khoa) return;
      if (x === 'het_han' || x === 'thu_hoi' || Date.now() > don.het_han + 120000) return hien('han');
      hen = setTimeout(theoDoi, NHIP);
    });
  }
  function mua() {
    var n = $('n-mua'), l = $('l-mua'), c = doc(KHOA_DON); if (c && c.ma) return nhanTab(c);
    n.disabled = true; l.textContent = chu('Đang tạo mã QR…', 'Creating the QR code…');
    if (!luuDuoc()) { l.textContent = chu('Trình duyệt này không lưu được dữ liệu, nên mua xong có thể mất mã. Bạn mở trang bằng Chrome hoặc Safari, không dùng chế độ ẩn danh.', 'This browser cannot save data, so your code could be lost. Open this page in Chrome or Safari, not in private mode.'); n.disabled = false; return; }
    if (c && c.khoa) cat(c.khoa);   // tab khác đang có đơn chờ trả
    // Đơn trước có thể vừa nhận được tiền: hỏi lại trước khi mời trả thêm lần nữa
    xemDonCu().then(function () { return don && don.ma ? null : may({ viec: 'tao' }); }).then(function (x) {
      n.disabled = false; l.textContent = '';
      if (don && don.ma) return cat(x && x.khoa);
      if (x && x.ok) { don = x; don.het_han = Date.now() + x.con_lai * 1000; $('l-han').textContent = ''; ghi(KHOA_DON, don); ve(); hien('qr'); hen = setTimeout(theoDoi, NHIP); return; }
      if (x && x.ly_do === 'chua_mo') return hien('chua');
      l.textContent = x && x.ly_do === 'qua_nhieu' ? chu('Đang có quá nhiều người mua cùng lúc. Bạn thử lại sau vài phút.', 'Too many orders right now. Please try again in a few minutes.')
        : chu('Chưa tạo được mã QR. Bạn chưa bị trừ tiền. Hãy thử lại.', 'The QR code could not be created. You have not been charged. Please try again.');
    });
  }
  function bat() {
    if (trongKho) return hien('chua');   // ứng dụng cài từ cửa hàng: không bán bằng cách trả khác
    hien('cho');
    goi('/rest/v1/rpc/bizon_kiem_quyen', { p_ma: 'DEMO-2026' }).then(function (j) {
      if (don && don.ma) return;
      if (!j || typeof j.hop_le !== 'boolean') return hien('mang');
      if (!j.ban_hcsr) return hien('chua');
      gia = j.ban_hcsr; ve(); hien('ban');
    });
  }
  function nhanTab(c) { clearTimeout(hen); don = c; ve(); hien('xong'); }   // tab khác trên máy này đã mua xong
  function boDon() {
    clearTimeout(hen); var c = doc(KHOA_DON); if (c && c.ma) return nhanTab(c);
    if (don) cat(don.khoa);
    if (!c || !don || c.khoa === don.khoa) ghi(KHOA_DON, null);
    don = null; bat(); xemDonCu();
  }
  // Hỏi lại mọi đơn từng bỏ dở. Đơn đã trả thì hiện mã; đã có mã rồi mà còn đơn khác cũng đã trả thì báo để xin hoàn tiền.
  function xemDonCu() {
    return Promise.all((doc(KHOA_CU) || []).map(function (k) {
      return may({ viec: 'xem', khoa: k }).then(function (x) {
        if (!x || !x.ok || x.trang_thai !== 'da_tra' || !x.ma_mua) return;
        if (!don || !don.ma) { if (don) cat(don.khoa); return xong(x.ma_mua, x.ma_don); }
        if (don.ma !== x.ma_mua) $('l-xong').textContent = chu('Đơn ' + x.ma_don + ' cũng đã trả tiền. Hãy viết cho người bán để được hoàn lại.', 'Order ' + x.ma_don + ' was also paid. Write to the seller for a refund.');
      });
    }));
  }
  // iPhone, iPad: mở bảng chia sẻ để lưu được vào Ảnh (tải tệp về thì ứng dụng ngân hàng không thấy). Máy khác: tải tệp.
  var laIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  $('luu').onclick = function (e) {
    try {
      var b = atob($('qr').src.split(',')[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
      var f = { files: [new File([a], this.download, { type: 'image/png' })] }, l = this;
      if (laIOS && navigator.canShare && navigator.canShare(f)) { e.preventDefault(); navigator.share(f).catch(function (x) { if (x.name !== 'AbortError') { laIOS = false; l.click(); } }); }
    } catch (x) {}
  };

  $('n-mua').onclick = mua; $('n-lai').onclick = bat; $('n-moi').onclick = boDon; $('n-huy').onclick = boDon;
  $('n-chep').onclick = function () { chepChu(don.ma, this); };
  $('n-kiem').onclick = function () {
    var n = this, l = $('l-han'); n.disabled = true; xemDonCu(); l.textContent = chu('Đang hỏi ngân hàng…', 'Checking with the bank…');
    var k = don && don.khoa;
    // máy chủ chỉ hỏi payOS mỗi 8 giây một lần cho một đơn, nên hỏi hai lần cách nhau 9 giây rồi mới kết luận
    hoi().then(function (x) { return x === 'xong' ? x : new Promise(function (r) { setTimeout(r, 9000); }).then(hoi); }).then(function (x) {
      n.disabled = false; if (x === 'xong' || !don || don.khoa !== k) return;
      l.textContent = x === 'mang' ? chu('Chưa kết nối được. Bạn thử lại.', 'Could not connect. Please try again.')
        : chu('Chưa thấy tiền tới. Nếu tài khoản đã bị trừ, hãy gửi số đơn ', 'No payment found yet. If your account was charged, send order number ') + don.ma_don + chu(' cho người bán.', ' to the seller.');
    });
  };
  D.addEventListener('visibilitychange', function () { if (!D.hidden && don && don.khoa && !$('b-qr').hidden) theoDoi(); });
  ['bizon:langchange'].forEach(function (t) { window.addEventListener(t, function () { setTimeout(ve, 0); }); });

  window.addEventListener('storage', function (e) { if (e.key !== KHOA_DON) return; var c = doc(KHOA_DON); if (c && c.ma && !(don && don.ma)) nhanTab(c); });

  don = doc(KHOA_DON);
  if (don && don.ma) {   // đã mua trên máy này: hiện lại mã, và báo nếu mã đã bị thu hồi
    ve(); hien('xong');
    goi('/rest/v1/rpc/bizon_kiem_quyen', { p_ma: don.ma }).then(function (j) { if (j && j.hop_le === false && j.ly_do === 'khong_co') { ghi(KHOA_DON, null); don = null; $('l-xong').textContent = ''; bat(); } }).then(xemDonCu);
  } else if (don && don.khoa && don.qr) { ve(); if (Date.now() > don.het_han) hien('han'); else hien('qr'); theoDoi(); xemDonCu(); }
  else { don = null; bat(); xemDonCu(); }
})();
