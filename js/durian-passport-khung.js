/* Hộ Chiếu Sầu Riêng – khung riêng của trang durian-passport/ (đặc tả 035, 31/12/2026): thanh trên có biểu tượng hộ chiếu, lối vào các trò,
 * nút sáng/tối và VI / EN; chân trang có tác giả, DOI, quyền riêng tư. Nạp ĐỒNG BỘ ngay đầu <body> nên không đẩy nội dung sau lần vẽ đầu.
 * Không dùng menu và chân trang của BizOn; giữ hai id clay-nav, clay-footer để các quy tắc in và xếp lớp sẵn có của từng trang vẫn đúng.
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền. */
(function () {
  'use strict';
  var d = document, tep = location.pathname.split('/').pop() || 'index.html', NHA = '../durian-passport/';
  var LK = [['ho-chieu-sau-rieng-3d.html', 'Game chính', 'Main game'], ['ho-chieu-sau-rieng.html', 'Lớp học', 'Classroom'], ['day-chuyen-sau-rieng.html', 'Dây chuyền', 'Packing line'], ['hanh-trinh-sau-rieng.html', 'Hành trình', 'Journey']];
  function a(l) { return '<a href="' + l[0] + '"' + (l[0] === tep ? ' aria-current="page"' : '') + ' data-en="' + l[2] + '">' + l[1] + '</a>'; }
  d.documentElement.classList.add('cn-on');
  d.currentScript.insertAdjacentHTML('beforebegin',
    '<a class="cn-skip" href="#noi-dung" data-en="Skip to content">Bỏ qua tới nội dung</a>' +
    '<header id="clay-nav" class="dk"><div class="dk-thanh"><a class="dk-ten" href="' + NHA + '"' + (tep === 'index.html' ? ' aria-current="page"' : '') + '><img src="../assets/icons/sau-rieng/icon-192.png" width="44" height="44" alt=""><span data-en="Durian Passport">Hộ Chiếu Sầu Riêng</span></a>' +
    '<nav class="dk-lk" aria-label="Các trò trong bộ" data-en-aria="Games in the family">' + LK.map(a).join('') + '</nav>' +
    '<div class="dk-phai"><button type="button" class="dk-mau" hidden></button><div class="dk-ngu" role="group" aria-label="Ngôn ngữ / Language"><button type="button" lang="vi" data-lang="vi">VI</button><button type="button" lang="en" data-lang="en">EN</button></div></div></div></header>');

  function lang() { return (window.clayCurrentLang ? window.clayCurrentLang() : d.documentElement.lang) === 'en' ? 'en' : 'vi'; }
  var nut = d.querySelectorAll('.dk-ngu button'), mau = d.querySelector('.dk-mau');
  function ve() {
    nut.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang())); });
    if (!window.clayToggleTheme) return;   // trang không có bản tối thì không có nút
    var toi = window.clayCurrentTheme() === 'dark', chu = lang() === 'en' ? (toi ? 'Switch to light mode' : 'Switch to dark mode') : (toi ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối');
    mau.hidden = false; mau.textContent = toi ? '☀️' : '🌙'; mau.setAttribute('aria-label', chu); mau.title = chu;
  }
  nut.forEach(function (b) { b.addEventListener('click', function () { if (window.clayApplyLang) window.clayApplyLang(b.dataset.lang); }); });
  mau.addEventListener('click', function () { window.clayToggleTheme(); });
  window.addEventListener('bizon:langchange', ve); window.addEventListener('bizon:themechange', ve); ve();
  d.addEventListener('DOMContentLoaded', function () {
    var m = d.querySelector('main'); if (!m.id) { m.id = 'noi-dung'; m.tabIndex = -1; } else d.querySelector('.cn-skip').hash = '#' + m.id;
    m.insertAdjacentHTML('afterend', '<footer id="clay-footer" class="dk-chan"><p data-en="© 2026 Assoc. Prof. Phan Anh Tú &amp; PhD Candidate Đỗ Thùy Hương · School of Economics, Can Tho University">© 2026 PGS.TS. Phan Anh Tú &amp; NCS. Đỗ Thùy Hương · Trường Kinh tế, Đại học Cần Thơ</p>' +
      '<a href="https://doi.org/10.5281/zenodo.23307827" target="_blank" rel="noopener">DOI 10.5281/zenodo.23307827</a><a href="../chinh-sach.html" data-en="Privacy policy">Chính sách quyền riêng tư</a><a href="mailto:bricoleur@bizonland.com">bricoleur@bizonland.com</a><a class="an-trong-app" href="https://bizonland.com/" data-en="Part of bizonland.com">Thuộc bizonland.com</a></footer>');
    if (window.clayRefreshLang) window.clayRefreshLang(); else ve();
  });
})();
