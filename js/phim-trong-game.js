/* Phim hướng dẫn nhỏ trong game (28/12/2026): mỗi quyết định có một nút «🎬 Phim: …» mở đúng tập phim hoạt hình nói về việc ấy.
 *
 * - Bật Nghiệp (game.html, bản 3D, bản gọn): nạp từ js/ly-do-quyet-dinh.js và js/bn2-ui.js. Bến Phù Sa (2D, v8, 3D, bản gọn):
 *   nạp từ js/game3d-login-gate.js (ns 'bps') và js/bps2-ui.js. Các tệp thuộc hồ sơ quyền tác giả không đổi.
 *   Hộ Chiếu Sầu Riêng (2D, bản gọn, 3D): ba trang trong lab/ tự nạp bằng thẻ script.
 * - Chỉ là lời gợi ý: không đọc, không ghi điểm số, không đổi quyết định, không tự phát. Video chỉ tải khi người chơi bấm xem.
 * - Không hiện: lớp «hộp đen» (BizOnExplain.hidden, xem docs/architecture/NHANH-HOP-DEN.md), lúc đang trong giờ thi của lớp,
 *   và bản hồ sơ ?giao-dien=goc. Trang không có mô-đun thi (các bản gọn, Bến Phù Sa 2D) không biết giờ thi nên vẫn hiện.
 * - Thêm tập mới: thêm một dòng vào BN, BP hoặc SR, và một dòng vào CHO nếu có chỗ gắn riêng.
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú. */
(function () {
  'use strict';
  /* Trang Hộ Chiếu Sầu Riêng nằm trong lab/: lấy gốc trang từ địa chỉ của chính tệp này. */
  var TU = '', LA_SR = false;
  try { LA_SR = /\/ho-chieu-sau-rieng/.test(location.pathname); if (LA_SR) TU = document.currentScript.src.replace(/js\/phim-trong-game\.js.*$/, ''); } catch (e) {}
  var V = TU + 'assets/video/';
  function f(ten, hau, bia) { return { v: V + ten + hau + '-720p.mp4', p: V + ten + (bia || '') + '-poster.webp' }; }
  function bn(so, vi, en, nhoVi, nhoEn) { var s = 'bat-nghiep-tap-' + (so < 10 ? '0' : '') + so, h = so === 1 || so === 3 ? '-v2' : '';
    return { id: 'bn' + so, neo: 'tap-' + (so + 4), ten: { vi: vi, en: en }, nho: { vi: nhoVi, en: nhoEn }, tep: { vi: f(s + '-vi', h), en: f(s + '-en', h) } }; }
  /* nho: điều nên thử trước khi chốt, viết theo đúng luật của engine, không cho sẵn đáp án. */
  var BN = [
    bn(1, 'Năm cái ghế', 'Five seats', 'Mỗi ghế lo một quyết định. Nghe đủ năm ghế rồi CEO mới khóa.', 'Each seat looks after one decision. Hear all five before the CEO locks it in.'),
    bn(2, 'Hai lượt Nếu–Thì', 'Two What-If runs', 'Lượt chạy có hạn. Đổi một con số giữa hai lượt rồi so, và đọc cả dòng lợi nhuận.', 'Runs are limited. Change one number between two runs, compare them, and read the profit line too.'),
    bn(3, 'Kho đầy, kho trống', 'Too full, too empty', 'So sản lượng với số khách dự kiến. Dư thì tốn kho, thiếu thì mất khách.', 'Match output to expected demand. Too much costs storage; too little loses customers.'),
    bn(4, 'Giá nào mới vừa?', 'Just the right price', 'Thử một giá thấp, một giá cao rồi so lợi nhuận, đừng chỉ nhìn số khách.', 'Try a low price and a high one, then compare profit, not just the size of the crowd.'),
    bn(5, 'Vay hay không vay?', 'To borrow or not to borrow?', 'Vay thì phải trả lãi mỗi vòng. Chỉ vay phần thật thiếu, cho món thật cần.', 'A loan costs interest every round. Borrow only what you are short of, for what you really need.'),
    bn(6, 'Loa to hay hàng đẹp?', 'Louder or better?', 'Marketing kéo khách ngay nhưng càng thêm càng ít tác dụng. R&D tích lũy cho các vòng sau.', 'Marketing works at once, but each extra đồng does less. R&D builds up for later rounds.'),
    bn(7, 'Thuê mấy người thì đủ?', 'How many workers?', 'Lấy sản lượng chia cho số món mỗi người làm được là ra số người cần.', 'Divide output by what one worker can make: that is how many people you need.'),
    bn(8, 'Cắm được cờ chưa?', 'Can we plant the flag?', 'Muốn có cờ phải đủ hai điều: thị phần cao nhất và có lời.', 'The flag takes two things: the top market share and a profit.'),
    bn(9, 'Đọc tin chưa?', 'Did you read the news?', 'Đọc tin của vòng này trước, rồi mới chỉnh sản lượng và giá.', 'Read this round’s news first, then adjust output and price.'),
    bn(10, 'Cho trả chậm không?', 'Buy now, pay later?', 'Trả chậm kéo thêm khách mà cũng tốn thêm chi phí. Coi mình có đủ hàng bán không đã.', 'Longer terms bring more customers and more cost. Check that you have the goods to sell them.'),
    bn(11, 'Bên kia làm gì vậy?', 'What are they up to?', 'Xem giá và thị phần của ba công ty kia trước khi hạ giá theo.', 'Look at the other three firms’ prices and shares before you follow them down.'),
    bn(12, 'Bật khiên chưa?', 'Is the shield on?', 'Khiên chỉ đỡ được ở vòng ghi «Cảnh báo khẩn cấp». Đọc tin rồi mới bật.', 'The shield only works in a round marked “Urgent warning”. Read the news, then switch it on.'),
    bn(13, 'Máy to cỡ nào?', 'How big a machine?', 'Sản lượng vượt công suất là mua máy to hơn. Khấu hao trả ở mọi vòng sau, đông hay vắng khách.', 'Output above capacity buys a bigger machine. You pay its depreciation every round after, busy or not.'),
    bn(14, 'Còn mấy vòng nữa?', 'How many rounds are left?', 'Đầu tư cho sau này thì hỏi trước: còn mấy vòng để hưởng?', 'Before you invest for later, ask how many rounds are left to enjoy it.'),
    bn(15, 'Ai hạng nhất?', 'Who comes first?', 'Xếp hạng trong game đếm cờ trước, bằng cờ mới so tiền lời. Chọn vòng nào đáng giành, vòng nào nên nhường.', 'The game ranks teams by flags first; profit only breaks a tie. Choose which rounds are worth fighting for and which to let go.'),
    bn(16, 'Bán mấy cái mới hết lỗ?', 'How many to break even?', 'Cộng các khoản phải trả, nhớ cả khấu hao máy, rồi chia cho phần mỗi món góp vào (giá bán trừ giá vốn).', 'Add up the costs you must pay, machine depreciation included, then divide by what each unit brings in (price minus unit cost).'),
    bn(17, 'Tăng giá được không?', 'Can we raise the price?', 'Tìm dòng «Độ nhạy giá của khách» trong tin. Tăng giá thì chạy thử với sản lượng ít lại, rồi so tiền lời và thị phần.', 'Find the “Customer price sensitivity” line in the news. If you raise the price, test it with less output, then compare profit and market share.'),
    bn(18, 'Lỡ mua rồi thì sao?', 'We already bought it!', 'Khấu hao máy như nhau, chạy nhiều hay ít. Đừng chạy hết cỡ chỉ vì máy đã mua: làm thêm một món tốn bao nhiêu, có ai mua không?', 'Machine depreciation is the same, busy or idle. Do not run flat out just because you own the machine: what does one more unit cost, and will anyone buy it?'),
    bn(19, 'Nhờ đâu mà đông khách?', 'What brought the customers?', 'Đổi giá và quảng cáo cùng lúc thì khó biết thứ nào kéo khách. Chạy thử riêng từng thứ, thứ kia giữ nguyên, sản lượng theo số khách, rồi so tiền lời.', 'Change price and ads together and you cannot tell which one brought the customers. Test each on its own, keep the other the same, match output to demand, then compare profit.'),
    bn(20, 'Điểm mười mà sao lỗ?', 'Ten out of ten, so why the loss?', 'Trước khi khóa vòng, cả đội cùng trả lời: khách chừng bao nhiêu, xưởng làm được mấy cái, ví còn bao nhiêu? Ai sửa số nào thì nói cho cả đội biết; mỗi người một máy thì gửi đề xuất cho CEO.', 'Before you lock the round, answer together: how many customers, how many units can you make, how much money is left? Whoever changes a number tells the whole team; on separate devices, send your proposal to the CEO.'),
    bn(21, 'Biết trước rồi mà!', 'I knew it!', 'Trước khi khóa vòng, ghi ra giấy: đoán bao nhiêu khách, vì sao. Có kết quả rồi thì so, coi trật bao nhiêu và lý do nào sai.', 'Before you lock the round, write on paper how many customers you expect, and why. When the results come in, compare: how far off were you, and which reason was wrong?'),
    bn(22, 'Kẹt ở chỗ nào?', 'Where is it stuck?', 'Khách có, hàng có mà đơn vẫn chưa giao đủ thì lần theo món hàng, tìm khâu hẹp nhất. Chi thêm tiền vào khâu khác chỉ làm dồn thêm.', 'If you have the customers and the goods but orders still go undelivered, follow one item along the way and find the narrowest step. Spending more on the other steps only adds to the pile.'),
    bn(23, 'Gật thiệt hay gật theo?', 'Nodding along?', 'Trước khi khóa vòng, mỗi người tự ghi ra giấy mình chọn số nào và vì sao, rồi lật lên cùng lúc. Nghe lý do, đừng nghe ai nói lớn nhất. Mỗi người một máy thì CMO, COO, CFO gửi đề xuất phần mình cho CEO trước khi bàn.', 'Before you lock the round, each write down the number you would choose and why, then flip the cards over together. Listen to the reasons, not the loudest voice. On separate devices, the CMO, COO and CFO send their own numbers to the CEO before you talk.')
  ];
  function bp(so, neo, vi, en, nhoVi, nhoEn, tep) { return { id: 'bp' + so, neo: neo, ten: { vi: vi, en: en }, nho: { vi: nhoVi, en: nhoEn }, tep: tep }; }
  var BP = [
    bp(0, 'lam-quen', 'Làm quen ba bé', 'Meet the three', 'Tèo làm liền, Khéo tính trước, Mùi hỏi thêm một câu.', 'Tèo jumps in, Khéo counts first, Mùi asks one more question.', { vi: f('ba-be-gioi-thieu-vi', '-v2'), en: f('ba-be-gioi-thieu-en', '-v2') }),
    bp(1, 'tap-1', 'Chuyến ghe của Tèo', 'Tèo’s boat trip', 'Ghe bán được nhiều hơn gánh mà cũng tốn phí hơn. Chưa biết khách muốn gì thì thử nhỏ trước.', 'A boat sells more than a street cart, and costs more too. Test small until you know what customers want.', { vi: f('ba-be-tap-01-vi', '-v3', '-v3'), en: f('ba-be-tap-01-en', '-v2', '-v2') }),
    bp(2, 'tap-2', 'Đông vui, hao khách', 'Busy spot, shared customers', 'Bán trùng chỗ với đối thủ thì chia nhau khách. Xem họ hay đi đâu trước khi chọn.', 'Sell where a rival sells and you share the customers. See where they tend to go before you choose.', { vi: f('ba-be-tap-02-vi', '-v2', '-v2'), en: f('ba-be-tap-02-en', '-v2', '-v2') }),
    bp(3, 'tap-3', 'Cuốn sổ mùa trước', 'Last season’s notebook', 'Sổ cũ kể chuyện mùa trước. Nghe khách tuần này rồi hãy tin.', 'The old notebook tells last season’s story. Listen to this week’s customers before you trust it.', { vi: f('ba-be-tap-03-vi', '-v2'), en: f('ba-be-tap-03-en', '-v2') }),
    bp(4, 'tap-4', 'Mã lớp của Tèo', 'Tèo’s class code', 'Chép mã lớp đúng từng ký tự. Coi kỹ số 0 và chữ O.', 'Copy the class code character by character. Watch for the digit 0 and the letter O.', { vi: f('ba-be-tap-04-vi', ''), en: f('ba-be-tap-04-en', '') })
  ];
  /* Hộ Chiếu Sầu Riêng: tập 24 cho thấy nên xin hai mã sớm, nên chỉ gợi từ vụ 2, khi đội đã tự chọn ưu tiên một lần. */
  var SR = [
    { id: 'sr1', neo: 'tap-28', ten: { vi: 'Trái sầu riêng có số báo danh', en: 'The durian with an ID number' },
      nho: { vi: 'Cửa chính ngạch đòi đủ hai mã. Coi vai của đội mình đang có mã nào, còn thiếu mã nào. Xin vụ này thì vụ sau mới dùng được, nên phải tính trước một vụ.', en: 'The official gate asks for both codes. Check which codes your role already holds and which one is missing. A code you apply for this season only works next season, so plan one season ahead.' },
      tep: { vi: f('trai-sau-rieng-so-bao-danh-vi', ''), en: f('trai-sau-rieng-so-bao-danh-en', '') } }
  ];
  var MOI = {}; BN.concat(BP, SR).forEach(function (t) { MOI[t.id] = t; });
  var api = { BN: BN, BP: BP, SR: SR };
  if (typeof window === 'undefined') { if (typeof module !== 'undefined') module.exports = api; return; }
  if (window.BizonPhim) return;
  window.BizonPhim = api;
  if (typeof document === 'undefined' || !document.createElement) return;

  /* Ván Sầu Riêng đang lưu: { ma: mã lớp, vu: vụ mấy, en }. Bản 2D và bản gọn dùng chung một khóa, bản 3D khóa riêng. */
  var SR3D = /ho-chieu-sau-rieng-3d/.test(location.pathname);
  function vanSR() {
    try {
      var k = /[?&]test=1/.test(location.search) ? 'hsr3d_test_' : 'hsr3d_', j = JSON.parse(localStorage.getItem(SR3D ? k + 'save_v1' : 'durian_class_v2') || 'null') || {}, g = (SR3D ? j.st : j.game) || {};
      return { ma: (SR3D ? j.classCode : j.cls) || '', vu: g.n || 0, en: SR3D && localStorage.getItem(k + 'lang') };
    } catch (e) { return { ma: '', vu: 0 }; }
  }
  function isEn() { try { return (localStorage.getItem('bizon-lang') || LA_SR && vanSR().en) === 'en'; } catch (e) { return false; } }
  function L(vi, en) { return isEn() ? en : vi; }
  function chu(o) { return isEn() ? o.en : o.vi; }
  function trangThai() { try { return typeof S !== 'undefined' && S && S.round ? S : null; } catch (e) { return null; } }   // biến toàn cục `let S` của Bật Nghiệp
  function so(id) { var e = document.getElementById(id); return e ? +e.value : 0; }

  /* Trang ngoài khi Bật Nghiệp nằm trong khung 3D (cùng nguồn), không thì chính trang này; null ở bản hồ sơ. */
  var goc = false, H = document;
  try { if (window.parent !== window && window.parent.document.getElementById('gf')) H = window.parent.document; } catch (e) { H = document; }
  try { goc = /[?&]giao-dien=goc\b/.test(location.search) || /[?&]giao-dien=goc\b/.test(H.defaultView.location.search); } catch (e) {}
  if (goc) return;

  /* Lịch thi: đọc từ mô-đun thi của trang (js/bn-exam.js 6 vòng, js/bps-exam.js 5 tuần). Tự tính giờ vì trang Bến Phù Sa
     không nạp js/exam-clock.js. Trang không có mô-đun thi (các bản gọn, Bến Phù Sa 2D) không dùng để thi. */
  function dangThi() {
    var bps = window.BizOnBpsExam, x = window.BizOnBnExam || bps, ex = x && x.exam; if (!ex || !ex.active || !ex.start_at) return false;
    var vong = x === bps ? 5 : 6, phut = (Date.now() - Date.parse(ex.start_at)) / 60000;
    return phut >= 0 && phut < (+ex.setup_min || 0) + vong * Math.max(1, +ex.round_min || (x === bps ? 5 : 8));
  }
  /* Cờ lớp «hộp đen»: chờ đọc xong cờ rồi mới gắn nút, để lớp hộp đen không thấy nút lóe lên. Bến Phù Sa đọc cờ lúc tải trang,
     còn mã lớp gõ ở cổng vào sau đó, nên ở đây đọc lại khi mã đổi; trang nào chưa có js/explain-mode.js thì nạp thêm. */
  var BPS = !LA_SR && !document.getElementById('app-shell') && !document.getElementById('bn2-app'), lop = null, docCo = null, xong = false, nap = false;
  function hopDen() {
    var x = window.BizOnExplain;
    if (!x) {
      if (!nap) { nap = true; var s = document.createElement('script'); s.src = TU + 'js/explain-mode.js'; s.onload = gan; s.onerror = function () { xong = true; docCo = 0; gan(); }; document.head.appendChild(s); }
      return docCo !== 0;
    }
    if (BPS || LA_SR) { var c = ''; try { c = LA_SR ? vanSR().ma : localStorage.getItem('bps-class') || ''; } catch (e) {} if (c !== lop) { if (lop !== null || c) x.init({ classCode: c }); lop = c; } }
    var p = x.ready();
    if (p !== docCo) { docCo = p; xong = false; var het = function () { if (docCo === p) { xong = true; gan(); } }; Promise.resolve(p).then(het, het); }
    return !xong || x.hidden;
  }
  function an() { return hopDen() || dangThi(); }

  /* ---- Gợi ý theo tình huống: trả về mã tập ---- */
  /* Vòng 1 ai cũng phải mua thêm máy (công suất ban đầu 1.500), nên chỉ nhắc từ vòng 2. */
  function vuotMay() {   // máy chỉ lớn thêm theo số món làm ra thật: không quá số người × 70 (js/engine.js)
    var s = trangThai(), nguoi = so('in-workers') || so('bn2-workers'); if (!s || s.round < 2) return false;
    return Math.min(so('in-prod') || so('bn2-production'), nguoi ? nguoi * 70 : 1e9) > (s.machineCapacity || 1e9);
  }
  function tapMay() { return !vuotMay() ? '' : trangThai().round >= 6 ? 'bn14' : 'bn13'; }
  /* Vòng nào tin có dòng «Độ nhạy giá của khách» (thường là vòng 3 và 6; lớp có thể đổi sự kiện của vòng) thì gợi tập 17. */
  function tapGia() { var s = trangThai(), e = null; try { e = s && currentEvent(s); } catch (x) {} return e && (e.impacts || []).some(function (i) { return /độ nhạy giá|price sensitivity/i.test(i.label); }) ? 'bn17' : 'bn4'; }
  /* Từ vòng 3, sản lượng thật (người làm nổi bao nhiêu thì tính bấy nhiêu) sát công suất của chiếc máy đã nới, từ 95% trở lên, thì gợi tập 18; còn lại gợi tập 3. */
  function tapSL() { var s = trangThai(), m = s && s.machineCapacity || 0, nguoi = so('in-workers') || so('bn2-workers'), q = Math.min(so('in-prod') || so('bn2-production') || 0, nguoi ? nguoi * 70 : 1e9); return s && s.round >= 3 && m > 1500 && q >= .95 * m && q <= m ? 'bn18' : 'bn3'; }
  /* Từ vòng 2, đội đổi cả giá lẫn quảng cáo so với vòng trước thì chỗ Nếu–Thì gợi tập 19; còn lại gợi tập 2. */
  function tapNT() { var s = trangThai(), h = s && s.history || [], d = h.length && h[h.length - 1].decisions; return d && so('in-price') !== +d.price && so('in-mkt') !== +d.marketing ? 'bn19' : 'bn2'; }
  /* Họp đội: vòng 1 gợi tập 1 (năm cái ghế), từ vòng 2 gợi tập 20 (bàn chung rồi mới khóa), vòng 5 gợi tập 21 (ghi lại số đoán), vòng 6 gợi tập 22 để nhìn lại vụ hàng kẹt.
   * Tập 22 cho thấy một cách xử lý ở cảng nên KHÔNG gợi trong vòng 5: ô chọn ở Cái Mép để cả đội tự bàn (specs/005-cang-cai-mep, FR-008). */
  function tapHop() { var s = trangThai(), v = s ? s.round : 1; return v >= 6 ? 'bn22' : v >= 5 ? 'bn21' : v >= 2 ? 'bn20' : 'bn1'; }
  /* Khung «Ghi nhận đóng góp» gợi tập 23 (tự ghi ý mình trước rồi mới bàn). Phim cho thấy giá nào đỡ lỗ hơn ở vòng 4 nên chỉ gợi từ vòng 5; khung trống (đã khóa vòng) thì ẩn. */
  function tapGop() { var s = trangThai(), e = document.getElementById('member-panel'); return s && s.round >= 5 && e && e.firstElementChild ? 'bn23' : ''; }
  function goiYBN() {
    var s = trangThai(); if (!s) return 'bn4';
    if (s.round >= 6) return 'bn14';
    if (vuotMay()) return 'bn13';
    try { if (decFunding === 'loan') return 'bn5'; } catch (e) {}
    if (so('in-term') > 30) return 'bn10';
    return ['bn2', 'bn4', 'bn3', 'bn9', 'bn6'][s.round - 1] || 'bn4';
  }
  var tuan = null;   // kết quả tuần vừa rồi ở Bến Phù Sa: { m, rev, clash }
  function docTuan(A) {   // A = ftTest của engine 2D (trang này, hoặc khung ẩn của bản gọn)
    try { var h = A.state().history, k = h[h.length - 1]; tuan = k ? { m: k.m, rev: k.net, clash: k.m !== 2 && k.loc != null ? A.rivals().filter(function (r) { return r.lastLoc === k.loc; }).length : 0 } : null; } catch (e) {}
  }
  function goiYBP() { if (window.BPS2 && BPS2.engine && BPS2.engine()) docTuan(BPS2.engine().ftTest); if (!tuan) return 'bp1'; return tuan.m === 2 ? 'bp3' : tuan.clash > 0 ? 'bp2' : 'bp1'; }

  function tapSR() { return vanSR().vu >= 2 ? 'sr1' : ''; }

  /* ---- Chỗ gắn: [chọn phần tử, trước hay sau, mã tập hoặc hàm] ----
     Gắn làm ANH EM của phần tử (không chèn vào trong), nên game vẽ lại nội dung bên trong thì nút vẫn còn. */
  function moTa(id) { return function (d) { var e = d.getElementById(id); if (!e) return null; var n = e.nextElementSibling; return n && n.tagName === 'P' ? n : e; }; }
  function theoId(id) { return function (d) { return d.getElementById(id); }; }
  function chon(q) { return function (d) { return d.querySelector(q); }; }
  function hang(id) { return function (d) { var e = d.getElementById(id); return e && e.closest('.row') || e; }; }
  var CHO = [
    // Bật Nghiệp 2D (game.html)
    ['gia', moTa('in-price'), 'sau', tapGia], ['mkt', moTa('in-mkt'), 'sau', 'bn6'], ['co', theoId('mf-verdict'), 'sau', 'bn8'], ['hv', theoId('fc-be'), 'sau', 'bn16'],
    ['sl', moTa('in-prod'), 'sau', tapSL], ['may', chon('.ptg[data-cho=sl]'), 'sau', tapMay],
    ['nguoi', moTa('in-workers'), 'sau', 'bn7'], ['han', moTa('in-term'), 'sau', 'bn10'],
    ['vay', function (d) { var e = d.getElementById('fund-loan'); e = e && e.parentNode; var n = e && e.nextElementSibling; return n && n.tagName === 'P' ? n : e; }, 'sau', 'bn5'],
    ['rd', moTa('in-rd'), 'sau', function () { var s = trangThai(); return s && s.round >= 6 ? 'bn14' : 'bn6'; }],
    ['nt', function (d) { var e = d.getElementById('whatif-result'); return e && e.previousElementSibling; }, 'truoc', tapNT], ['tin', theoId('event-banner'), 'sau', 'bn9'], ['doi-thu', theoId('opponents-card'), 'sau', 'bn11'],
    ['hop', theoId('team-meeting'), 'truoc', tapHop], ['gop', theoId('member-panel'), 'sau', tapGop], ['tiem', theoId('shop-list'), 'truoc', 'bn12'],
    // Bật Nghiệp 3D (thẻ trong phòng và thẻ sự kiện)
    ['r-qd', hang('dcMeet'), 'truoc', goiYBN], ['r-mua', function (d) { var h = d.querySelector('#rmCard h3'); return h && /khiên|shield/i.test(h.textContent) ? d.getElementById('rmBuy') : null; }, 'truoc', 'bn12'],
    ['e-tin', theoId('evGo'), 'truoc', 'bn9'], ['e-hop', theoId('tmClose'), 'truoc', tapHop], ['e-kq', theoId('rsGo'), 'truoc', 'bn8'],
    // Bật Nghiệp bản gọn (bat-nghiep-v2.html)
    ['g-gia', theoId('bn2-h-price'), 'sau', tapGia], ['g-mkt', theoId('bn2-h-marketing'), 'sau', 'bn6'], ['g-sl', theoId('bn2-h-production'), 'sau', tapSL], ['g-may', chon('.ptg[data-cho=g-sl]'), 'sau', tapMay],
    ['g-nguoi', theoId('bn2-h-workers'), 'sau', 'bn7'], ['g-han', theoId('bn2-term'), 'sau', 'bn10'], ['g-tin', chon('.bn2-event'), 'sau', 'bn9'],
    ['g-vay', function (d) { var e = d.querySelector('[data-act=fund]'); return e && e.parentNode; }, 'sau', 'bn5'],
    // Bến Phù Sa 2D, v8, 3D
    ['b-cach', theoId('ft-methods'), 'sau', 'bp1'], ['b-cho', theoId('bps3d-pick'), 'truoc', 'bp2'], ['b-cho2', theoId('ft-matrix'), 'sau', 'bp2'],
    ['b-kq', theoId('ft-log'), 'sau', function () { return tuan ? goiYBP() : ''; }], ['b-ma', theoId('g3d-class'), 'sau', 'bp4'],
    // Bến Phù Sa bản gọn (ben-phu-sa-v2.html)
    ['v-cach', chon('.bps2-methods'), 'sau', 'bp1'], ['v-cho', chon('.bps2-locs'), 'sau', 'bp2'], ['v-kq', chon('.bps2-result [data-act=next]'), 'truoc', goiYBP],
    // Hộ Chiếu Sầu Riêng 2D và bản gọn: cạnh ô «Một ưu tiên đầu tư». Bản 3D tự vẽ nút trong khung của nó (api.nut3d)
    ['s-uu-tien', chon('#app [data-pri]'), 'truoc', tapSR], ['s-gon', chon('#dp2-app .dp2-pri'), 'sau', tapSR]
  ];

  var CSS = 'button.ptg{display:flex;align-items:center;gap:6px;width:fit-content;max-width:100%;min-height:40px;margin:8px 0 2px;padding:6px 14px;border:2px solid #f3cf9a;border-radius:999px;background:#fff6e6;color:#7a3f00;font:700 13px/1.25 "Be Vietnam Pro","Plus Jakarta Sans",system-ui,sans-serif;text-align:left;cursor:pointer}' +
    '.ptg:hover{background:#ffe9c7}.ptg:focus-visible{outline:3px solid #006687;outline-offset:2px}.bps-tour-on .ptg{display:none}button.ptg[data-cho=b-ma]{margin:-8px 0 14px}#rmCard .ptg,#evc .ptg{flex:none;align-self:flex-start;margin:4px 0}' +
    '#ptg-hop{box-sizing:border-box;width:min(420px,calc(100vw - 20px));max-width:none;max-height:calc(100dvh - 20px);margin:auto;padding:16px;overflow-y:auto;border:4px solid #e6d6bf;border-radius:24px;background:#fffaf0;color:#033337;font:500 15px/1.5 "Be Vietnam Pro","Plus Jakarta Sans",system-ui,sans-serif;text-align:left}' +
    '#ptg-hop::backdrop{background:rgba(3,30,34,.72)}#ptg-hop *{box-sizing:border-box}#ptg-hop h2{margin:0;font:800 20px/1.25 "Baloo 2","Be Vietnam Pro",sans-serif;color:#033337}#ptg-hop .dau{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;margin-bottom:10px}' +
    '#ptg-hop video{display:block;width:auto;max-width:100%;height:min(56dvh,560px);aspect-ratio:9/16;margin:0 auto;border-radius:16px;background:#033337}#ptg-hop .nho{margin:12px 0;padding:10px 14px;border-radius:16px;background:#e3f3ef}#ptg-hop label{display:block;font-weight:700;font-size:13px;margin-bottom:4px}' +
    '#ptg-hop select{width:100%;min-height:44px;padding:8px 12px;border:2px solid #e6d6bf;border-radius:14px;background:#fff;color:#033337;font:inherit}#ptg-hop button{min-width:44px;min-height:44px;padding:8px 14px;border:0;border-radius:14px;background:#f0e4cf;color:#033337;font:700 15px/1 inherit;font-family:inherit;cursor:pointer}' +
    '#ptg-hop button.chinh{width:100%;margin-top:12px;background:#006687;color:#fff}#ptg-hop a{display:inline-flex;align-items:center;min-height:40px;color:#005a77;font-weight:700}#ptg-hop :focus-visible{outline:3px solid #fda127;outline-offset:2px}';
  function css(d) { if (d.getElementById('ptg-css')) return; var s = d.createElement('style'); s.id = 'ptg-css'; s.textContent = CSS; d.head.appendChild(s); }

  function capNhat(b, id) {
    var t = MOI[id]; if (!t) { b.style.display = 'none'; b.dataset.tap = ''; return; }
    var s = '🎬 ' + L('Phim: ', 'Film: ') + chu(t.ten); b.style.display = '';
    if (b.textContent !== s) b.textContent = s;
    b.dataset.tap = id;
  }
  var cho = false;
  function gan() {
    if (cho) return; cho = true;
    try {
      var tat = an();
      (H === document ? [document] : [document, H]).forEach(function (d) {
        CHO.forEach(function (c) {
          var neo = tat ? null : c[1](d), cu = d.querySelector('.ptg[data-cho="' + c[0] + '"]');
          if (!neo || !neo.parentNode) { if (cu) cu.remove(); return; }
          var id = typeof c[3] === 'function' ? c[3]() : c[3], dung = cu && (c[2] === 'sau' ? cu.previousElementSibling === neo : cu.nextElementSibling === neo);
          if (!dung) {
            if (cu) cu.remove(); css(d);
            cu = d.createElement('button'); cu.type = 'button'; cu.className = 'ptg bz-explain'; cu.dataset.cho = c[0];
            capNhat(cu, id); neo.parentNode.insertBefore(cu, c[2] === 'sau' ? neo.nextSibling : neo);
          } else capNhat(cu, id);
        });
      });
      if (tat) dong();
    } finally { cho = false; }
  }

  /* ---- Khung xem phim ---- */
  var hop = null, nhac = null;
  function dungNhac() {
    try { if (typeof bgm !== 'undefined' && bgm && !bgm.paused) { nhac = bgm; bgm.pause(); } } catch (e) {}
    try { if (typeof stopVoice === 'function') stopVoice(); } catch (e) {}
    [window, H.defaultView].forEach(function (w) { try { if (w.BizonDock && w.BizonDock.isPlaying()) { w.BizonDock.pause(); } } catch (e) {} });   // nhạc nền của trang: dừng hẳn, người chơi tự bật lại
  }
  function dong() { if (hop && hop.open) hop.close(); }
  function mo(id) {
    var t = MOI[id]; if (!t || an()) return; css(H);
    var ds = { bn: BN, bp: BP, sr: SR }[id.slice(0, 2)];
    if (!hop) {
      hop = H.createElement('dialog'); hop.id = 'ptg-hop'; hop.setAttribute('aria-labelledby', 'ptg-ten');
      hop.addEventListener('click', function (e) { if (e.target === hop) hop.close(); });
      ['keydown', 'keyup', 'pointerdown', 'wheel'].forEach(function (n) { hop.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });   // phím và chạm trong khung không lọt xuống cảnh 3D
      hop.addEventListener('close', function () { hop.textContent = ''; if (nhac) { nhac.play().catch(function () {}); nhac = null; } });
      H.body.appendChild(hop);
    }
    function the(ten, thuoc, chuoi) { var e = H.createElement(ten); for (var k in thuoc) e.setAttribute(k, thuoc[k]); if (chuoi != null) e.textContent = chuoi; return e; }
    hop.textContent = '';
    var dau = the('div', { class: 'dau' }), x = the('button', { type: 'button', 'aria-label': L('Đóng phim', 'Close the film') }, '✕');
    dau.append(the('h2', { id: 'ptg-ten' }, chu(t.ten)), x); x.onclick = dong;
    var tep = isEn() ? t.tep.en : t.tep.vi, v = the('video', { src: tep.v, poster: tep.p, preload: 'none', controls: '', playsinline: '', 'aria-label': chu(t.ten) });
    v.addEventListener('play', dungNhac);
    var nhan = the('label', { for: 'ptg-chon' }, L('Xem phim khác', 'Watch another film')), sel = the('select', { id: 'ptg-chon' });
    ds.forEach(function (k) { var o = the('option', { value: k.id }, chu(k.ten)); o.selected = k === t; sel.appendChild(o); });
    sel.onchange = function () { mo(sel.value); };
    var a = the('a', { href: TU + 'phim-ba-be.html#' + t.neo, target: '_blank', rel: 'noopener' }, L('Mở trang phim, có câu hỏi thảo luận ↗', 'Open the film page, with discussion questions ↗'));
    var ve = the('button', { type: 'button', class: 'chinh' }, L('Quay lại ván chơi', 'Back to the game')); ve.onclick = dong;
    hop.append(dau, v, the('p', { class: 'nho' }, '💡 ' + chu(t.nho))); if (ds.length > 1) hop.append(nhan, sel); hop.append(a, ve);
    if (!hop.open) hop.showModal(); hop.scrollTop = 0; x.focus({ preventScroll: true });
  }
  /* Bản 3D của Hộ Chiếu Sầu Riêng: React quản lý khung, chèn nút từ ngoài vào thì có lúc React báo «removeChild … not a child» rồi sập cả trang
     (đo 29/12/2026). Nên khung tự vẽ nút, ở đây chỉ trả chữ; chuỗi rỗng là không vẽ. */
  api.nut3d = function (vu, ng) { if (vu < 2 || an()) return ''; css(document); return (ng === 'en' ? '🎬 Film: ' : '🎬 Phim: ') + SR[0].ten[ng === 'en' ? 'en' : 'vi']; };
  api.mo = mo; api.gan = gan; api.dong = dong; api.goiY = function () { return trangThai() ? goiYBN() : goiYBP(); };

  /* ---- Theo dõi ---- */
  function theoDoi(d) {
    /* Bắt cú bấm ở cấp trang: dùng chung cho nút mô-đun gắn và nút bản 3D tự vẽ. */
    if (!d.__ptgBam) { d.__ptgBam = 1; d.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('button.ptg'); if (!b) return; e.preventDefault(); e.stopPropagation(); mo(b.dataset.tap); }, true); }
    ['rmCard', 'evc', 'bn2-app', 'bps2-app'].concat(LA_SR ? ['app', 'dp2-app'] : []).forEach(function (id) { var e = d.getElementById(id); if (e && !e.__ptg) { e.__ptg = 1; new d.defaultView.MutationObserver(gan).observe(e, { childList: true, subtree: true }); } });
  }
  function nhip() { theoDoi(document); if (H !== document) theoDoi(H); gan(); }
  document.addEventListener('input', function (e) { if (e.target && /^(in-|bn2-)/.test(e.target.id || '')) gan(); });
  if (LA_SR) document.addEventListener('click', function () { setTimeout(gan, 80); });   // bản 3D: đổi thẻ, sang vụ mới
  document.addEventListener('bizon:explain', gan);
  window.addEventListener('bizon:langchange', gan);
  window.addEventListener('bps-result', function (e) { tuan = e.detail || null; gan(); });
  document.addEventListener('click', function (e) {   // Bến Phù Sa 2D không phát sự kiện bps-result: đọc nhật ký tuần sau khi chốt
    if (window.__bps || !e.target.closest || !e.target.closest('#ft-commit')) return;
    setTimeout(function () { docTuan(window.ftTest); gan(); }, 60);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', nhip); else nhip();
  setInterval(nhip, 1500);   // cờ lớp, giờ thi, cổng vào vẽ lại
})();
