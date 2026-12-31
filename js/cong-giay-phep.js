/* BizOn – Cổng «Cần mã lớp» ở cửa các game trả phí (đặc tả specs/013-mien-phi-giay-phep, câu chuyện 3, PR 3).
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú.
 *
 * Gắn bằng MỘT dòng trước </body>, không sửa mã của trang (FR-011):
 *   <script src="js/cong-giay-phep.js" defer data-game="bat-nghiep"></script>
 * data-game: bat-nghiep | hcth | hcsr | hanh-trinh | lab | pitch | lop-hoc.
 *
 * - Trước ngày bật (máy chủ trả ngày_bat_khoa, mặc định 02/12/2026): một dòng báo không chặn, tự ẩn sau 8 giây, 7 ngày một lần.
 * - Từ ngày bật: quyền nhớ còn hạn (≤ 10 ngày, ≤ hạn giấy phép, đúng game) thì vào thẳng, làm mới ngầm; không thì thử ?lop= và
 *   các mã đã lưu (khóa *-class) qua bizon_kiem_quyen; vẫn không được thì phủ màn «Cần mã lớp» (Shadow DOM).
 * - 24/12/2026: QUAN_TRI đã đăng nhập Trang Giảng viên (máy chủ xác nhận phiên) thì vào thẳng; người khác cần mã lớp.
 *   Không ghi mã lớp nào đang dùng vào tệp này: tệp JS nằm công khai trên web.
 * - Máy chủ chưa có hàm: coi như trước ngày bật. Lỗi mạng: báo, cho thử lại. App Android: không hiện giá, không đường mua.
 * - 26/12/2026: thêm dòng «Thầy cô: xin mã dùng thử» trên dòng xem gói (không hiện trong app Android).
 * - 30/12/2026 (đặc tả 032): trong ứng dụng Hộ Chiếu Sầu Riêng trên Microsoft Store, js/ung-dung-sau-rieng.js (nạp trước) cho biết đã mua game chính
 *   chưa và vẽ nút mua; màn cổng khi đó không có lối sang Bảng giá hay xin mã (chính sách 10.8.1 của Store).
 * - Máy thử (127.0.0.1, localhost): cổng chỉ chạy khi có ?cong_ngay=YYYY-MM-DD. «Khóa cửa lịch sự»: bảo vệ thật ở máy chủ và LICENSE.
 */
(function (root) {
  'use strict';
  var GAMES = ['bat-nghiep', 'hcth', 'hcsr', 'hanh-trinh', 'lab', 'pitch', 'lop-hoc'];
  var NGAY_BAT_MAC_DINH = '2026-12-02', HAN_NHO_MAC_DINH = 10, CAU_HINH_CU = 6;   // 02/12/2026: khóa sớm (trước là 04/01/2027)
  var QUAN_TRI = ['thuyhuongctu@gmail.com', 'patu@ctu.edu.vn'];   // = ADMIN_EMAILS (instructor-api.js)
  var KHOA_QUYEN = 'bizon-quyen-v1', KHOA_CAU_HINH = 'bizon-cong-cau-hinh', KHOA_BAO = 'bizon-cong-bao-luc', KHOA_MUA = 'bizon-don-mua';

  // ---------- hàm thuần (test trong Node: require('js/cong-giay-phep.js').core) ----------
  var core = {
    GAMES: GAMES, QUAN_TRI: QUAN_TRI,
    // phiên Trang Giảng viên (Supabase Auth, email + mật khẩu) của tài khoản quản trị?
    laQuanTri: function (phien) { return !!(phien && phien.access && QUAN_TRI.indexOf(String(phien.email || '').trim().toLowerCase()) >= 0); },
    normCode: function (s) { var c = String(s == null ? '' : s).trim().toUpperCase(); return /^[A-Z0-9_-]{3,40}$/.test(c) ? c : ''; },
    // Ngày dùng để xét: ngày thật theo giờ máy; trên máy thử chỉ có khi ?cong_ngay= hợp lệ (null = cổng không chạy).
    homNay: function (now, search, host) {
      var m = /[?&]cong_ngay=(\d{4}-\d{2}-\d{2})(?:&|$)/.exec(search || '');
      if (/^(127\.0\.0\.1|localhost|\[::1\])$/.test(host || '')) return m ? m[1] : null;
      var d = now || new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    },
    // Cấu hình ngày bật trên máy cần hỏi lại máy chủ? (chưa có, thiếu dấu thời gian, cũ hơn CAU_HINH_CU giờ)
    cauHinhCu: function (c, now) { return !c || !c.ngay_bat_khoa || !c.luc || now - c.luc > CAU_HINH_CU * 3600e3; },
    congNgay: function (ngay, so) { var d = new Date(ngay + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + so); return d.toISOString().slice(0, 10); },
    // Quyền nhớ trên máy còn dùng được cho game này hôm nay?
    quyenHopLe: function (q, game, homNay, hanNho, la3d) {
      if (!q || !q.ma || !Array.isArray(q.games) || q.games.indexOf(game) < 0 || !q.xac_nhan) return false;
      if (q.het_han && homNay > q.het_han) return false;
      if (la3d && q.khoa_3d_tu && homNay >= q.khoa_3d_tu) return false;
      return homNay <= core.congNgay(q.xac_nhan, hanNho || HAN_NHO_MAC_DINH);
    },
    // Mã để thử: ?lop= rồi các mã đã lưu (khóa *-class); bỏ trùng, tối đa 3.
    maUngVien: function (search, entries) {
      var out = [], add = function (c) { c = core.normCode(c); if (c && out.indexOf(c) < 0) out.push(c); };
      var m = /[?&]lop=([^&#]*)/.exec(search || ''); if (m) { try { add(decodeURIComponent(m[1])); } catch (e) {} }
      (entries || []).forEach(function (kv) { if (/(^|-)class$/.test(kv[0])) add(kv[1]); });
      return out.slice(0, 3);
    },
    // Kết quả bizon_kiem_quyen → được vào hay lý do không được.
    xet: function (kq, game, homNay, la3d) {
      if (!kq) return { vao: false, ly_do: 'mang' };
      if (!kq.hop_le) return { vao: false, ly_do: kq.ly_do || 'khong_co', het_han: kq.het_han };
      if (!Array.isArray(kq.games) || kq.games.indexOf(game) < 0) return { vao: false, ly_do: 'khong_mo_game' };
      if (la3d && kq.khoa_3d_tu && homNay && homNay >= kq.khoa_3d_tu) return { vao: false, ly_do: 'chi_2d' };
      return { vao: true };
    },
    la3d: function (d) { try { d = decodeURIComponent(d || ''); } catch (e) {} return /3d\.html$/i.test(d || ''); },
    // Đợt mở tự do, không cần mã (22/12/2026: CASTID 2026, poster in «không cần đăng nhập»). `trang`: mẫu tên trang; trống = mọi trang.
    MO_TU_DO: [
      { games: ['bat-nghiep'], tu: '2026-12-22', den: '2026-12-23', ly_do: 'CASTID 2026' },
      { games: ['hcth', 'hcsr'], trang: '3d\\.html$', tu: '2026-12-22', den: '2026-12-23', ly_do: 'CASTID 2026 – game 3D' }
    ],
    moTuDo: function (game, homNay, ds, duongDan) {
      var ten = ''; try { ten = decodeURIComponent(duongDan || ''); } catch (e) { ten = duongDan || ''; }
      return (ds || core.MO_TU_DO).some(function (d) {
        return d.games.indexOf(game) >= 0 && homNay >= d.tu && homNay <= d.den && (!d.trang || new RegExp(d.trang, 'i').test(ten));
      });
    },
    laApp: function (referrer, search) { return /^android-app:\/\//.test(referrer || '') || /[?&]app=android(&|$)/.test(search || ''); },
    TEN: {
      'bat-nghiep': ['Bật Nghiệp', 'Bật Nghiệp'], hcth: ['Hộ Chiếu Thương Hiệu', 'Brand Passport'], hcsr: ['Hộ Chiếu Sầu Riêng', 'Durian Passport'],
      'hanh-trinh': ['Hành trình 3 bậc', 'the 3-Level Journey'], lab: ['Lab này', 'this Lab'], pitch: ['Phòng luyện pitch', 'the Pitch Room'], 'lop-hoc': ['Màn hình lớp học', 'the Classroom Screen']
    },
    cau: function (key, en, game, them) {
      var ten = (core.TEN[game] || ['Game này', 'This game'])[en ? 1 : 0], ngay = them ? core.ngayDep(them, en) : '';
      var T = {
        tieuDe: ['Cần mã lớp', 'Class code needed'],
        moDau: [ten + ' dành cho lớp học có giấy phép BizOn. Nhập mã lớp thầy cô đã gửi để vào chơi.', ten.charAt(0).toUpperCase() + ten.slice(1) + ' is for classes with a BizOn licence. Enter the class code your instructor gave you.'],
        oNhap: ['Mã lớp, ví dụ KT330H-HK2', 'Class code, e.g. KT330H-HK2'],
        nut: ['Mở game', 'Open game'], thuLai: ['Thử lại', 'Try again'], dangKiem: ['Đang kiểm tra mã lớp…', 'Checking the class code…'],
        xinMa: ['🔑 Thầy cô: xin mã dùng thử (1 lớp, 1 học kỳ) →', '🔑 Instructors: request a trial code (1 class, 1 semester) →'],
        mienPhi: ['🛶 Chơi Bến Phù Sa, không cần mã', '🛶 Play Bến Phù Sa, no code needed'], goi: ['Thầy cô: xem gói cho nhà trường →', 'Instructors: see packages for institutions →'],
        taiKhoan: ['👤 Đăng nhập / Tạo tài khoản →', '👤 Sign in / Create an account →'],
        mua: ['🛒 Mua cho riêng bạn · ' + them + ' →', '🛒 Buy for yourself · ' + them + ' →'],
        app: ['Nhập mã lớp do trường cấp.', 'Enter the class code from your school.'],
        khong_co: ['Không tìm thấy mã lớp này. Kiểm tra lại chữ và số, hoặc hỏi thầy cô.', 'This class code was not found. Check it again or ask your instructor.'],
        het_han: ['Mã lớp này đã hết hạn giấy phép' + (ngay ? ' ngày ' + ngay : '') + '. Thầy cô cần gia hạn.', 'This class code’s licence expired' + (ngay ? ' on ' + ngay : '') + '. Your instructor needs to renew it.'],
        qua_nhieu_lan: ['Nhập sai quá nhiều lần. Thử lại sau 10 phút.', 'Too many wrong attempts. Try again in 10 minutes.'],
        chi_2d: ['Mã lớp này chỉ mở bản 2D của ' + ten + '.', 'This class code only unlocks the 2D version of ' + ten + '.'],
        khong_mo_game: ['Mã lớp này không mở ' + ten + '. Hỏi thầy cô game của lớp.', 'This class code does not unlock ' + ten + '. Ask your instructor which game your class uses.'],
        mang: ['Không kết nối được máy chủ. Lần đầu xác nhận mã lớp cần có mạng.', 'Could not reach the server. The first check of a class code needs a connection.'],
        trong: ['Hãy nhập mã lớp.', 'Please enter a class code.'],
        sapKhoa: ['Từ ' + ngay + ', ' + ten + ' cần mã lớp của thầy cô. Gói Khám phá (Bến Phù Sa, Arcade, CVP Lab) vẫn không cần mã.', 'From ' + ngay + ', ' + ten + ' needs a class code from your instructor. The Discovery Pack (Bến Phù Sa, Arcade, CVP Lab) still needs no code.']
      };
      return (T[key] || ['', ''])[en ? 1 : 0];
    },
    ngayDep: function (iso, en) { var p = String(iso).split('-'); return p.length === 3 ? (en ? (+p[2]) + '/' + (+p[1]) + '/' + p[0] : p[2] + '/' + p[1] + '/' + p[0]) : iso; }
  };
  if (typeof module === 'object' && module.exports) { module.exports = { core: core }; return; }

  // ---------- trên trình duyệt ----------
  var doc = root.document, script = doc.currentScript;
  var game = script && script.getAttribute('data-game');
  if (!game || GAMES.indexOf(game) < 0) return;
  var goc = new URL('../', script.src).href;   // gốc trang web (tệp này nằm trong js/)
  // root.__bizonCong: 'tat' | 'bao' | 'vao' | 'cong' – cổng đã xét xong (để test và trang khác biết, không dùng để mở khóa)
  var xong = function (v) { root.__bizonCong = v; };
  var homNay = core.homNay(new Date(), location.search, location.hostname);
  if (!homNay) return xong('tat');
  var LS = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    xoa: function (k) { try { localStorage.removeItem(k); } catch (e) {} },
    entries: function () { var o = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); o.push([k, localStorage.getItem(k)]); } } catch (e) {} return o; }
  };
  var en = function () { try { return (localStorage.getItem('bizon-lang') || doc.documentElement.lang || 'vi').slice(0, 2) === 'en'; } catch (e) { return false; } };
  var cfg = LS.get(KHOA_CAU_HINH) || {}, ngayBat = cfg.ngay_bat_khoa || NGAY_BAT_MAC_DINH, hanNho = cfg.han_nho_ngay || HAN_NHO_MAC_DINH;
  var B = root.BIZON_BACKEND || {}, URL_ = (B.url || 'https://ceytblfelodpnudomccn.supabase.co').replace(/\/$/, ''), KEY = B.anonKey || 'sb_publishable_5FPpCma_dVUs05K4hvahzQ_Yeq0bLJt';

  function hoi(ma) {   // → kết quả, 'thieu-ham' (chưa áp migration) hoặc null (lỗi mạng / máy chủ)
    var ctl = root.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 5000);
    return fetch(URL_ + '/rest/v1/rpc/bizon_kiem_quyen', { method: 'POST', signal: ctl && ctl.signal, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_ma: ma }) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) {
        if (r.status === 404 || (j && /PGRST202|Could not find the function/.test(JSON.stringify(j)))) return 'thieu-ham';
        if (!r.ok || !j) return null;
        if (j.ngay_bat_khoa) { cfg = { ngay_bat_khoa: j.ngay_bat_khoa, han_nho_ngay: j.han_nho_ngay || HAN_NHO_MAC_DINH, ban: j.ban_hcsr || 0, luc: Date.now() }; LS.set(KHOA_CAU_HINH, cfg); }
        return j; }); })
      .catch(function () { return null; }).then(function (x) { clearTimeout(t); return x; });
  }
  var laMaMua = function (ma) { return /^HCSR(-[0-9A-F]{4}){3}$/.test(ma || ''); };   // mã mua lẻ (đặc tả 033)
  // Mã lớp và mã mua nhớ ở hai ngăn, để mã này không đẩy mất mã kia. Đơn đang chờ trả thì cất khóa sang ngăn đơn cũ (js/mua-game.js).
  function luu(ma, kq) {
    var v = { ma: ma, games: kq.games, het_han: kq.het_han || null, khoa_3d_tu: kq.khoa_3d_tu || null, xac_nhan: homNay }, c = LS.get(KHOA_MUA) || {};
    if (!laMaMua(ma)) return LS.set(KHOA_QUYEN, v);
    if (c.ma === ma) v.ma_don = c.ma_don; else if (c.khoa) LS.set(KHOA_MUA + '-cu', [c.khoa].concat(LS.get(KHOA_MUA + '-cu') || []));
    LS.set(KHOA_MUA, v);
  }
  var la3d = core.la3d(location.pathname);

  // ---------- giao diện (Shadow DOM: không đụng CSS, biến của trang) ----------
  var host, sr, dlg;
  var CSS = ':host{all:initial}*{box-sizing:border-box;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
    '.phu{position:fixed;inset:0;z-index:2147483000;background:rgba(3,40,44,.72);display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow:auto}' +
    '.the{margin:auto;width:100%;max-width:420px;background:#FFFBF4;color:#123B2E;border-radius:24px;padding:22px 20px;box-shadow:0 18px 40px rgba(0,0,0,.35)}' +
    'h2{margin:0 0 8px;font-size:22px;color:#033337}p{margin:0 0 12px;font-size:15px;line-height:1.5}' +
    'input{width:100%;min-height:48px;border:2px solid #9DB8B4;border-radius:14px;padding:10px 12px;font-size:17px;letter-spacing:.04em;text-transform:uppercase;background:#fff;color:#123B2E}' +
    'button.lai{background:none;color:#0B5F66;margin-top:4px;text-decoration:underline}.o-mua{margin:0 0 16px;padding:0 0 16px;border-bottom:2px dashed #C9D9D4}.o-mua:empty{display:none}h3{margin:0 0 6px;font-size:18px}' +
    'input:focus,button:focus-visible,a:focus-visible{outline:3px solid #0E7C86;outline-offset:2px}' +
    'button{width:100%;min-height:48px;margin-top:10px;border:0;border-radius:14px;background:#0E7C86;color:#fff;font-size:17px;font-weight:800;cursor:pointer}button[disabled]{opacity:.6}' +
    '.loi{color:#9B2C1F;font-weight:700;min-height:1.4em;margin:8px 0 0;font-size:14px}' +
    'a{display:flex;align-items:center;min-height:44px;color:#0B5F66;font-weight:800;font-size:15px;text-decoration:underline;text-underline-offset:3px}' +
    '.bao{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;margin:0 auto;max-width:560px;background:#033337;color:#fff;border-radius:16px;padding:10px 14px;font-size:14px;line-height:1.45;pointer-events:none;box-shadow:0 8px 20px rgba(0,0,0,.3)}' +
    '@media (prefers-color-scheme:dark){.the{background:#10292B;color:#E8F2EF}h2{color:#fff}input{background:#0B1F21;color:#E8F2EF;border-color:#3D6763}a,button.lai{color:#7FD3D9}.loi{color:#FFB4A6}}';
  // Trang đóng gói (x-dc bundler) thay cả <html> sau khi tải: cổng tự gắn lại vào trang mới chừng nào còn mở.
  var giu = null, khoaCuon = false;
  function dung() {
    if (host) return; host = doc.createElement('div'); host.id = 'bizon-cong-giay-phep'; doc.body.appendChild(host);
    sr = host.attachShadow({ mode: 'open' }); var st = doc.createElement('style'); st.textContent = CSS; sr.appendChild(st);
    giu = setInterval(function () {
      if (!host) return clearInterval(giu);
      if (!host.isConnected && doc.body) { doc.body.appendChild(host); if (khoaCuon) doc.documentElement.style.overflow = 'hidden'; }
    }, 300);
  }

  function baoSapKhoa() {
    xong('bao'); var lan = LS.get(KHOA_BAO); if (lan && homNay <= core.congNgay(lan, 6)) return;
    LS.set(KHOA_BAO, homNay); dung();
    var d = doc.createElement('div'); d.className = 'bao'; d.setAttribute('role', 'status'); d.textContent = core.cau('sapKhoa', en(), game, ngayBat); sr.appendChild(d);
    setTimeout(function () { d.remove(); if (!dlg) { clearInterval(giu); host.remove(); host = null; } }, 8000);
  }

  // Ứng dụng cài từ cửa hàng: js/bizon-lang.js đặt cờ này ở trang đầu tiên của phiên
  function trongKho() { try { return !!sessionStorage.getItem('bizon-kho-app'); } catch (e) { return false; } }
  function khoApp() { var u = root.BizOnUngDung; return u && u.trongApp() ? u : null; }
  function moCong(lyDoDau, het) {
    dung(); var E = en(), kho = khoApp(), app = kho || core.laApp(doc.referrer, location.search) || trongKho();
    var phu = doc.createElement('div'); phu.className = 'phu';
    phu.innerHTML = '<div class="the" role="dialog" aria-modal="true" aria-labelledby="t" aria-describedby="m"><h2 id="t"></h2><div class="o-mua" id="mua"></div><p id="m"></p>' +
      '<form novalidate><label for="o" class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></label><input id="o" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text"><p class="loi" id="l" role="alert"></p><button type="submit" id="n"></button></form>' +
      '<a id="f"></a>' + (app ? '<p id="a"></p>' : '<a id="tk"></a><a id="x"></a><a id="g"></a>') + '</div>';
    var $ = function (id) { return phu.querySelector('#' + id); };
    $('t').textContent = core.cau('tieuDe', E, game); $('m').textContent = core.cau('moDau', E, game);
    $('o').placeholder = core.cau('oNhap', E, game); phu.querySelector('label').textContent = core.cau('oNhap', E, game);
    $('n').textContent = core.cau('nut', E, game);
    $('f').textContent = core.cau('mienPhi', E, game); $('f').href = goc + 'ben-phu-sa-3d.html';
    if (kho) { $('f').textContent = kho.core.chu('dayChuyen', E); $('f').href = goc + 'durian-passport/day-chuyen-sau-rieng.html'; }
    if (app) $('a').textContent = core.cau('app', E, game); else { $('tk').textContent = core.cau('taiKhoan', E, game); $('tk').href = goc + 'tai-khoan.html' + (E ? '?lang=en' : ''); $('x').textContent = core.cau('xinMa', E, game); $('x').href = goc + 'lien-he.html?y=dung-thu'; $('g').textContent = core.cau('goi', E, game); $('g').href = goc + 'giai-phap.html'; }
    // Đang bán trên web: thêm lối mua. Không hiện trong ứng dụng cài từ cửa hàng (cửa hàng không cho dẫn sang chỗ mua khác).
    // Giá và công tắc bán có thể vừa đổi: câu trả lời cũ hơn một phút thì hỏi lại rồi mới vẽ; mất mạng thì không vẽ.
    if (game === 'hcsr' && !app) (Date.now() - (cfg.luc || 0) < 6e4 ? Promise.resolve(1) : hoi('DEMO-2026')).then(function (k) {
      if (!k || !cfg.ban || dlg !== phu) return;
      var mg = doc.createElement('a'); mg.id = 'mg'; mg.href = goc + 'mua-game.html'; mg.textContent = core.cau('mua', E, game, Number(cfg.ban).toLocaleString(E ? 'en-US' : 'vi-VN') + (E ? ' VND' : '₫')); $('f').before(mg);
    });
    if (lyDoDau) $('l').textContent = core.cau(lyDoDau, E, game, het);
    sr.appendChild(phu); dlg = phu; xong('cong'); if (kho && game === 'hcsr') kho.veMua($('mua'), E, function () { xong('da-mua'); dong(); });
    var cu = doc.documentElement.style.overflow; doc.documentElement.style.overflow = 'hidden'; khoaCuon = true;
    phu.querySelector('form').addEventListener('submit', function (ev) {
      ev.preventDefault(); var ma = core.normCode($('o').value);
      if (!ma) { $('l').textContent = core.cau($('o').value.trim() ? 'khong_co' : 'trong', E, game); return; }
      $('n').disabled = true; $('n').textContent = core.cau('dangKiem', E, game); $('l').textContent = '';
      hoi(ma).then(function (kq) {
        $('n').disabled = false; $('n').textContent = core.cau('nut', E, game);
        if (kq === 'thieu-ham') { xong('vao'); return dong(); }
        var x = core.xet(kq, game, homNay, la3d);
        if (x.vao) { luu(ma, kq); xong('vao'); return dong(); }
        $('l').textContent = core.cau(x.ly_do, E, game, x.het_han); if (x.ly_do === 'mang') $('n').textContent = core.cau('thuLai', E, game);
      });
    });
    phu.addEventListener('keydown', function (ev) {   // giữ tiêu điểm trong cổng
      if (ev.key !== 'Tab') return; var f = [].slice.call(phu.querySelectorAll('input,button,a[href]')), i = f.indexOf(sr.activeElement);
      if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
    });
    setTimeout(function () { $('o').focus(); }, 30);
    function dong() { if (!host) return; phu.remove(); dlg = null; khoaCuon = false; doc.documentElement.style.overflow = cu; clearInterval(giu); host.remove(); host = null; }
  }

  // ---------- chạy ----------
  function thuLan(ds, i, lyDoCuoi, het) {   // thử lần lượt các mã ứng viên
    if (i >= ds.length) return moCong(lyDoCuoi, het);
    hoi(ds[i]).then(function (kq) {
      if (kq === 'thieu-ham') return xong('vao');
      var x = core.xet(kq, game, homNay, la3d);
      if (x.vao) { luu(ds[i], kq); return xong('vao'); }
      if (laMaMua(ds[i]) && x.ly_do === 'khong_co') { LS.xoa(KHOA_MUA); if (i + 1 < ds.length) return thuLan(ds, i + 1, lyDoCuoi, het); }   // mã mua đã thu hồi: quên đi, xét mã lớp
      thuLan(ds, i + 1, lyDoCuoi && lyDoCuoi !== 'mang' ? lyDoCuoi : x.ly_do, x.het_han || het);
    });
  }
  var daHoiNgay = false, daXetQT = false, daXetMua = false, KHOA_GV = 'bizon-instructor-session';
  // Phiên trên máy chỉ là lời khai: hỏi Supabase Auth phiên ấy của ai, email đã xác nhận chưa. Không tự làm mới phiên (làm mới
  // đổi refresh token, tab Trang Giảng viên đang mở còn giữ token cũ sẽ bị đăng xuất): hết hạn thì gặp cổng như mọi người.
  function xacQuanTri(ph) {
    return fetch(URL_ + '/auth/v1/user', { headers: { apikey: KEY, Authorization: 'Bearer ' + ph.access } })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      .then(function (u) { return !!(u && u.email_confirmed_at && core.laQuanTri({ access: 1, email: u.email })); });
  }
  function chay() {
    if (core.moTuDo(game, homNay, null, location.pathname)) return xong('mo-tu-do');   // đợt mở tự do: vào thẳng
    if (!daXetMua && game === 'hcsr' && khoApp()) { daXetMua = true; return khoApp().daMua().then(function (ok) { ok ? xong('da-mua') : chay(); }); }
    if (!daXetQT && core.laQuanTri(LS.get(KHOA_GV))) { daXetQT = true; return xacQuanTri(LS.get(KHOA_GV)).then(function (ok) { ok ? xong('quan-tri') : chay(); }); }
    // Ngày bật có thể đã đổi trên máy chủ: cấu hình cũ (core.cauHinhCu) thì hỏi máy chủ
    // TRƯỚC (bằng mã đang có, hoặc mã mẫu DEMO-2026 không ghi nhật ký mã sai), rồi mới xét.
    if (!daHoiNgay && core.cauHinhCu(cfg, Date.now())) {
      daHoiNgay = true;
      var q0 = LS.get(KHOA_QUYEN), ds0 = core.maUngVien(location.search, LS.entries());   // hỏi bằng mã thật nếu có
      hoi(ds0[0] || (q0 && q0.ma) || 'DEMO-2026').then(function () { ngayBat = cfg.ngay_bat_khoa || ngayBat; hanNho = cfg.han_nho_ngay || hanNho; chay(); });
      return;
    }
    if (homNay < ngayBat) { baoSapKhoa(); return; }
    var q = LS.get(KHOA_QUYEN), ds = core.maUngVien(location.search, LS.entries()), dm = game === 'hcsr' && LS.get(KHOA_MUA);
    var daMuaLe = dm && laMaMua(dm.ma) && core.quyenHopLe(dm, game, homNay, hanNho, la3d);
    if (daMuaLe || (core.quyenHopLe(q, game, homNay, hanNho, la3d) && (!ds.length || ds[0] === q.ma))) {
      if (daMuaLe) q = dm;
      xong('vao'); hoi(q.ma).then(function (kq) { if (kq && kq !== 'thieu-ham') { if (kq.hop_le) luu(q.ma, kq); else if (kq.ly_do === 'het_han' || kq.ly_do === 'khong_co') LS.xoa(daMuaLe ? KHOA_MUA : KHOA_QUYEN); } });   // làm mới ngầm; mã đã tắt trên máy chủ thì bỏ quyền nhớ, lần mở sau gặp cổng
      return;
    }
    if (q && q.ma && ds.indexOf(q.ma) < 0) ds.push(q.ma);
    if (dm && laMaMua(dm.ma) && ds.indexOf(dm.ma) < 0) ds.unshift(dm.ma);
    if (!ds.length) return moCong('');
    thuLan(ds, 0, '', null);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', chay); else chay();
})(typeof window !== 'undefined' ? window : globalThis);
