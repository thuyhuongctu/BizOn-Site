/* Xưởng Nhãn Hiệu Đặc Sản – khung riêng của trang xuong-nhan-hieu/ (đặc tả 034, 31/12/2026): thanh trên có biểu tượng hũ đặc sản,
 * nút VI / EN, chân trang, và mã QR ở trang mở đầu. Nạp ĐỒNG BỘ ngay đầu <body> nên không đẩy nội dung sau lần vẽ đầu.
 * Không dùng menu và chân trang của BizOn. © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền. */
(function () {
  'use strict';
  var d = document, tep = location.pathname.split('/').pop() || 'index.html';
  var LK = [['phieu-bai.html', 'Phiếu bài', 'Worksheet'], ['dollar-street.html', 'Khách hàng và giá', 'Customers and prices'], ['chinh-sach.html', 'Quyền riêng tư', 'Privacy']];
  function a(l) { return '<a href="' + l[0] + '"' + (l[0] === tep ? ' aria-current="page"' : '') + ' data-en="' + l[2] + '">' + l[1] + '</a>'; }
  d.currentScript.insertAdjacentHTML('beforebegin',
    '<a class="cn-skip" href="#noi-dung" data-en="Skip to content">Bỏ qua tới nội dung</a>' +
    '<header class="xk"><div class="xk-thanh"><a class="xk-ten" href="index.html"><img src="icons/icon-192.png" width="44" height="44" alt=""><span data-en="Local Specialty Brand Lab">Xưởng Nhãn Hiệu Đặc Sản</span></a>' +
    '<nav class="xk-lk" aria-label="Các trang trong Xưởng" data-en-aria="Pages in the Lab">' + LK.map(a).join('') + '</nav>' +
    '<div class="xk-ngu" role="group" aria-label="Ngôn ngữ / Language"><button type="button" lang="vi" data-lang="vi">VI</button><button type="button" lang="en" data-lang="en">EN</button></div></div></header>');

  function lang() { return (window.clayCurrentLang ? window.clayCurrentLang() : d.documentElement.lang) === 'en' ? 'en' : 'vi'; }
  var nut = d.querySelectorAll('.xk-ngu button');
  function qr() {   // mã QR mở đúng bản ngôn ngữ đang xem; địa chỉ lấy từ chính trang nên đúng cả khi chạy thử
    if (typeof window.qrcode !== 'function' || !/^https?:$/.test(location.protocol)) return;
    d.querySelectorAll('.xh-card[data-href]').forEach(function (c) {
      var u = new URL(c.dataset.href, location.href), q = window.qrcode(0, 'M'), b = c.querySelector('.xh-qr'); u.search = '?lang=' + lang(); q.addData(u.href); q.make();
      if (!b) { b = d.createElement('div'); b.className = 'xh-qr'; b.appendChild(d.createElement('img')); b.appendChild(d.createElement('span')); c.insertBefore(b, c.querySelector('.clay-btn')); }
      b.firstChild.src = q.createDataURL(4, 8); b.firstChild.alt = (lang() === 'en' ? 'QR code: ' : 'Mã QR: ') + c.querySelector('h3').textContent;
      b.lastChild.textContent = lang() === 'en' ? 'Scan to open on a phone' : 'Quét để mở trên điện thoại';
    });
  }
  function ve() { nut.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang())); }); qr(); }
  nut.forEach(function (b) { b.addEventListener('click', function () { if (window.clayApplyLang) window.clayApplyLang(b.dataset.lang); }); });
  window.addEventListener('bizon:langchange', ve); ve();
  d.addEventListener('DOMContentLoaded', function () {
    d.querySelector('main').insertAdjacentHTML('afterend', '<footer class="xk-chan"><p>© 2026 Đỗ Thùy Hương &amp; Phan Anh Tú</p><a href="chinh-sach.html" data-en="Privacy policy">Chính sách quyền riêng tư</a><a href="mailto:bricoleur@bizonland.com">bricoleur@bizonland.com</a><a href="https://bizonland.com/" data-en="Part of bizonland.com">Thuộc bizonland.com</a></footer>');
    if (location.hash === '#bang-cham') { var b = d.getElementById('bang-cham'); if (b) b.open = true; }
    if (window.clayRefreshLang) window.clayRefreshLang(); else ve();
  });
})();
