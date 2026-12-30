/* Hộ Chiếu Sầu Riêng – hai màn Chọn và Kết quả (đặc tả 029)
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * Bản gọn và bản 3D dùng chung tệp này nên cùng câu chữ, cùng thứ tự mở việc, cùng cách chấm. Tệp chỉ vẽ và nhận bấm;
 * tính toán nằm ở DurianEngine (không đổi), DurianLots, DurianWhy, DurianReason. Mỗi việc hiện một lần, làm xong thì
 * thu lại còn một dòng có nút «Đổi».
 *
 * Trang gọi đưa vào một «chủ» (host):
 *   lang()                'vi' | 'en'
 *   doc()                 { st, qd, vu, pha } – st: trạng thái engine; qd: quyết định dạng engine (option có thể null);
 *                         vu: { [số vụ]: phiếu vụ }; pha: 'dau' | 'chon' | 'ketqua' | 'het'
 *   ghi(qd, n, phieu)     lưu quyết định và phiếu vụ n rồi vẽ lại
 *   chot(n, qd, phieu)    chốt vụ (gọi engine), xong thì gọi ve() với pha 'ketqua'
 *   tiep(n, phieu)        sang vụ sau hoặc tổng kết
 *   hang(n)               { rank, of } sau vụ n, hoặc null
 *   phim(n)               HTML nút phim gợi ý cạnh việc xin giấy (bản 3D tự vẽ), có thể thiếu
 *   batDau, xemVai, cuoi  chỉ cho pha 'dau' và 'het' của bản 3D
 *   them(cho, n)          HTML phụ: cho = 'chon' | 'ketqua' (gập trong «Xem thêm»), có thể rỗng; tenThem(cho): tên khối ấy
 *   dau(cho), nguoi(viec, k), vai(id), huyHieu(id), di(noi)   chỉ bản 3D: chuyện của vụ, người phụ trách, ảnh, đi xem trong cảnh
 *                         (lab/ho-chieu-sau-rieng-ke-chuyen.js); thiếu thì phiếu vẽ như bản gọn
 */
(function (root) {
  'use strict';

  const BAN = 'lean-2', N = 3;
  const node = typeof module !== 'undefined' && module.exports, lay = (ten, tep) => () => root[ten] || (node ? require('./ho-chieu-sau-rieng-' + tep + '.js') : undefined);
  const D = lay('DurianData', 'data'), E = lay('DurianEngine', 'engine'), Lo = lay('DurianLots', 'lo'), W = lay('DurianWhy', 'vi-sao'), Y = lay('DurianReason', 'ly-do');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const TEN = { CN: ['Trung Quốc, chính ngạch', 'China, official trade'], BORDER: ['Trung Quốc, tiểu ngạch', 'China, border trade'], FROZEN: ['Hàng đông lạnh', 'Frozen fruit'], TW: ['Đài Loan', 'Taiwan'], JP: ['Nhật Bản', 'Japan'], DOM: ['Chợ trong nước', 'Home market'] };
  const BIEU = { CN: '🇨🇳', BORDER: '🛻', FROZEN: '❄️', TW: '🇹🇼', JP: '🇯🇵', DOM: '🏪' };
  const GIAY = {
    area: ['Mã vùng trồng', 'Area code', 'cần cho chính ngạch', 'needed for official trade'],
    pack: ['Mã đóng gói', 'Packing code', 'cần cho chính ngạch', 'needed for official trade'],
    test: ['Giấy kiểm nghiệm', 'Test certificate', 'mở Nhật Bản, hàng ít bị chặn hơn', 'opens Japan, fewer blocked lots'],
    trace: ['Mã truy xuất', 'Traceability code', 'trái ít hao hơn, qua kiểm tra dễ hơn', 'less fruit lost, easier audits'],
    freezer: ['Kho cấp đông', 'Freezer', 'mở cửa đông lạnh', 'opens the frozen gate'],
    finance: ['Chưa xin', 'Not now', 'giữ tiền; đang vay thì lãi giảm nửa', 'keep the money; loan interest is halved']
  };
  const CAN_GIAY = { area: ['mã vùng trồng', 'area code'], pack: ['mã đóng gói', 'packing code'], freezer: ['kho cấp đông', 'freezer'], test: ['giấy kiểm nghiệm', 'test certificate'] };
  // Vụ đội chưa học cách xử lý biến cố thì máy chọn cách không làm gì thêm: không tốn tiền, không gian lận.
  const DAT_BIEN_CO = { break: 1, rain: 2, salinity: 2, fake: 0, pest: 0, glut: 0, residue: 1, thaidrought: 1 };
  const MO_TU = { bienco: 2, nguon: 4, tin: 5, giaythem: 3 };

  const datBienCo = ev => (ev ? Math.min(DAT_BIEN_CO[ev.id] || 0, ev.options.length - 1) : 0);
  const effCua = (ev, opt) => (ev && ev.options[opt] ? ev.options[opt].eff : null) || {};

  // Lượng mua từ vùng có mã vừa đủ cho các lô đi chính ngạch (đã trừ phần liên kết có sẵn)
  function linkedDu(st, lots) { const k = lots.filter(id => id === 'CN').length / N; return Math.max(0, Math.min(1, k - (st.linkedBonus || 0))); }

  // Quyết định đầy đủ dạng engine từ quyết định đang đặt và phiếu vụ: chỗ đội chưa quyết thì máy đặt sẵn.
  function dayDu(st, qd, p) {
    const d = D(), ev = E().eventFor(d, st), option = qd.option == null ? datBienCo(ev) : qd.option;
    const open = Lo().openIds(d, st, effCua(ev, option)), lots = (p.lots || [null, null, null]).map(id => (id && open.includes(id) ? id : null));
    const linked = p.nguon === 'het' ? 1 : p.nguon === 'lai' ? 0 : linkedDu(st, lots);
    return { priority: qd.priority || 'finance', linked, induce: p.nghi ? false : true, alloc: Lo().lotsToAlloc(d, lots, open), intel: (qd.intel || []).slice(), option, lots, open, ev };
  }
  const goi = q => ({ priority: q.priority, linked: q.linked, induce: q.induce, alloc: q.alloc, intel: q.intel, option: q.option });

  // Giấy còn xin được ở vụ này. som: đội tự mở sớm phần nâng cao.
  function giayConXin(st, som) {
    const a = st.assets || {}, thieu = id => (id === 'test' ? !(a.test >= 2) : !a[id]);
    const ds = ['area', 'pack'].concat(st.n >= MO_TU.giaythem || som ? ['test', 'trace', 'freezer'] : []).filter(thieu);
    return ds.length ? ds.concat(['finance']) : [];
  }

  // Danh sách việc của vụ, theo thứ tự làm
  function viecCuaVu(st, q, p) {
    const n = st.n, som = !!p.som, vai = D().roles[st.roleId], off = D().seasons[n - 1].season === 'off', ds = [];
    if (q.ev && (n >= MO_TU.bienco || som)) ds.push('bienco');
    if (n >= MO_TU.tin || som) ds.push('tin');
    ds.push('lo');
    if ((n >= MO_TU.nguon || som) && (!vai.ownFarm || off)) ds.push('nguon');
    if (giayConXin(st, som).length) ds.push('giay');
    ds.push('lydo');
    return ds;
  }

  // Lời báo về đoàn kiểm tra lô chính ngạch. Engine xét kiểm tra trước khi cộng giấy vừa xin, nên giấy xin đúng vụ kiểm tra
  // chưa có tác dụng: phải báo từ vụ trước, và ở vụ kiểm tra thì nói rõ xin bây giờ chưa kịp.
  function loiKiemTra(st, L) {
    const S = D().seasons, n = st.n, a = st.assets || {}, co = !!(a.trace || a.test >= 1), kt = i => !!(S[i] && S[i].mission === 'audit');
    if (kt(n - 1)) return co ? L('Vụ này có đoàn kiểm tra. Đội đã có giấy kiểm nghiệm hoặc mã truy xuất nên lô chính ngạch qua được đợt kiểm tra.', 'Auditors come this season. You already hold a test certificate or a traceability code, so official lots pass the audit.')
      : L('Vụ này có đoàn kiểm tra. Lô chính ngạch chỉ qua nếu đội đã có giấy kiểm nghiệm hoặc mã truy xuất từ vụ trước; xin bây giờ thì chưa kịp.', 'Auditors come this season. Official lots pass only if you already hold a test certificate or a traceability code from an earlier season; getting one now is too late.');
    if (kt(n) && !co) return L(`Vụ sau có đoàn kiểm tra lô chính ngạch. Muốn qua thì xin giấy kiểm nghiệm hoặc mã truy xuất ngay vụ này; sang vụ ${n + 1} mới xin thì không kịp.`, `Auditors check official lots next season. To pass, get a test certificate or a traceability code this season; season ${n + 1} is too late.`);
    return '';
  }

  // Câu chữ màn mở đầu và bảng «Cách chơi», chung cho hai bản
  const LUAT = L => [
    L('Bán sầu riêng qua <b>6 vụ</b>, từ năm 2022 đến 2025.', 'Sell durian over <b>6 seasons</b>, 2022 to 2025.'),
    L('Mỗi vụ: gửi <b>3 lô trái</b> tới các cửa, rồi xin <b>một loại giấy</b> cho vụ sau.', 'Each season: send <b>3 lots</b> to the gates, then get <b>one paper</b> for next season.'),
    L('Giấy mở thêm cửa: có mã vùng trồng và mã đóng gói thì bán được chính ngạch. Việc mới mở dần theo từng vụ.', 'Papers open more gates: an area code and a packing code open official trade. New tasks unlock season by season.'),
    L('Hết 6 vụ, đội <b>nhiều điểm hơn</b> 3 đối thủ do máy chơi thì thắng.', 'After 6 seasons, you win if your <b>score beats</b> 3 computer rivals.')];
  const VAI = { htx: ['trồng trên vườn nhà, 250 tấn, chưa có mã', 'grows its own fruit, 250 t, no codes yet'], packer: ['mua trái về đóng gói, 500 tấn, đã có mã đóng gói', 'buys and packs fruit, 500 t, has a packing code'],
    exporter: ['nhiều vốn, 700 tấn, chưa có mã nào', 'well funded, 700 t, no codes yet'], frozen: ['350 tấn, có kho cấp đông và mã đóng gói', '350 t, has a freezer and a packing code'] };
  const huongDan = L => [{ title: L('Cách chơi', 'How to play'), lines: [
    [L('Gửi 3 lô trái', 'Send 3 lots'), L('Mỗi cửa ghi giá bán, phí và số tấn nhận tối đa. Gửi nhiều lô vào một cửa cũng được, nhưng quá mức nhận thì phần dư bán trong nước.', 'Each gate shows price, cost and maximum tonnes. Several lots can share a gate, but anything over the maximum sells at home.')],
    [L('Xin một loại giấy', 'Get one paper'), L('Giấy nào cũng dùng được từ vụ sau. Có đủ mã vùng trồng (PUC, cấp cho vườn) và mã đóng gói (PHC, cấp cho cơ sở đóng gói) thì cửa chính ngạch mở. Ngoài đời, lô chính ngạch nào cũng phải có giấy kiểm nghiệm; trong game, thiếu giấy này thì lô dễ bị chặn hơn.', 'Every paper works from next season. An area code (PUC, for the orchard) and a packing code (PHC, for the packing house) open official trade. In real life every official lot needs a test certificate; in the game, a lot without one is blocked more easily.')],
    [L('Ghép lý do', 'Build your reason'), L('Mỗi vụ bấm ba thẻ: căn cứ, đánh đổi, nguyên nhân. Mỗi thẻ đúng được 1 điểm lập luận, tối đa 18, tách khỏi điểm của ván.', 'Tap three cards each season: ground, trade-off, cause. Each right card earns 1 reasoning point, up to 18, separate from the game score.')],
    [L('Điểm của ván', 'The game score'), L('Từ 0 đến 100, gồm lợi nhuận, uy tín, năng lực, ứng phó biến cố và bền vững. Vì vậy có vụ lỗ mà điểm vẫn tăng.', 'From 0 to 100: profit, reputation, capability, shock response and sustainability. So a losing season can still raise it.')],
    [L('Việc mở dần', 'Tasks unlock'), L('Vụ 2 xử lý biến cố, vụ 3 thêm loại giấy, vụ 4 chọn nguồn trái, vụ 5 mua tin.', 'Season 2 events, season 3 more papers, season 4 fruit source, season 5 market information.')]] }];

  function tao(host) {
    const ui = { mo: null, o: null, bao: '', n: 0, vai: null, cls: null, team: null };
    let el = null, giu = null, luc = 0, dauMan = '', chuoi = 0;   // chặn bấm đúp: luc = lúc màn vừa đổi sang việc khác, dauMan = dấu của việc đang hiện, chuoi = lúc bắt đầu chuỗi bấm liền nhau
    const L = (vi, en) => (host.lang() === 'en' ? en : vi);
    const loc = () => (host.lang() === 'en' ? 'en-US' : 'vi-VN');
    const so = (x, d) => (Number.isFinite(x) ? x : 0).toLocaleString(loc(), { maximumFractionDigits: d == null ? 1 : d });
    const tien = x => (Number.isFinite(x) ? x : 0).toLocaleString(loc(), { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + L(' tỷ', ' bn');
    const dau = x => (x > 0 ? '+' : x < 0 ? '−' : '') + tien(Math.abs(x));
    const ten = id => L(TEN[id][0], TEN[id][1]);
    const giay = id => L(GIAY[id][0], GIAY[id][1]);
    const nut = (act, v, trong, them) => `<button type="button" data-hc="${act}"${v == null ? '' : ` data-v="${esc(v)}"`} ${them || ''}>${trong}</button>`;

    // Mọi thứ màn Chọn cần, tính một lần cho mỗi lần vẽ hoặc bấm
    function doc() {
      const x = host.doc(), st = x.st;
      if (x.pha !== 'chon') return Object.assign({ viec: [], con: [] }, x);
      const p = Object.assign({ lots: [null, null, null], da: {} }, x.vu[st.n]);
      if (!x.vu[st.n]) {   // vào vụ mới: giữ ba lô của vụ trước, lô ở cửa đã đóng thì để trống
        const cu = (x.vu[st.n - 1] || {}).lots; if (cu) p.lots = cu.slice();
      }
      const q = dayDu(st, x.qd, p);
      // Biến cố còn chờ đội chọn thì chưa rút lô nào: cửa mới chỉ đóng theo cách máy đặt sẵn, đội còn có thể chọn cách giữ cửa.
      const cho = !!q.ev && x.qd.option == null && (st.n >= MO_TU.bienco || !!p.som), rut = cho ? [] : p.lots.filter((id, i) => id && !q.lots[i]);
      if (!cho) p.lots = q.lots;
      // nhớ cửa vừa đóng ngay trong phiếu, để lưu ở việc khác (mua tin…) không làm mất lời báo «hãy gửi lại lô đó»
      if (rut.length) { p.da = Object.assign({}, p.da, { lo: false }); p.tra = [...new Set((p.tra || []).concat(rut))]; }
      const tra = p.lots.includes(null) ? (p.tra || []).filter(id => !q.open.includes(id)) : [];
      // cửa «vừa mở» chỉ tính được khi vụ trước có ghi danh sách cửa (vụ chốt ở bản lớp học thì không ghi)
      const viec = viecCuaVu(st, q, p), daMo = moTruoc(x.vu, st.n), moi = (x.vu[st.n - 1] || {}).open ? q.open.filter(id => id !== 'DOM' && !daMo.includes(id)) : [];
      const the = p.lots.every(Boolean) ? Y().truocChot(D(), st, goi(q), p.lots) : null;
      // Thẻ đã chọn chỉ còn hợp khi câu hỏi y nguyên (cùng cửa, cùng bốn thẻ, cùng thẻ được điểm). Đổi lô, đổi giấy… làm câu hỏi
      // khác đi thì bỏ cả hai thẻ: thẻ trùng mã nhưng nay sai không bị giữ lại để chấm lặng lẽ.
      const khi = the ? dauThe(the) : null, ly = Object.assign({}, p.ly);
      if (the && ly.khi !== khi) ly.can = ly.doi = null;
      // «vùng có mã cho lô chính ngạch» chỉ còn nghĩa khi đội gửi 1 hoặc 2 lô chính ngạch; đổi lô xong thì hỏi lại nguồn trái
      const cn = p.lots.filter(id => id === 'CN').length, nguonHop = D().roles[st.roleId].ownFarm || (p.nguon || 'du') !== 'du' || (cn > 0 && cn < N);
      const xong = { bienco: x.qd.option != null, tin: !!p.da.tin, lo: p.lots.every(Boolean) && !!p.da.lo, nguon: !!p.da.nguon && nguonHop, giay: !!p.da.giay, lydo: !!(the && ly.can && ly.doi) };
      const con = viec.filter(v => !xong[v]);
      return Object.assign({}, x, { p, q, tra, viec, moi, the, khi, ly, xong, con });
    }
    // Dấu của câu hỏi lý do đang hiện: đổi khi cửa chính, bộ thẻ hoặc thẻ được điểm đổi. Lưu dạng số băm, không lưu thẻ đúng.
    const dauThe = t => E().seedFrom([t.cua].concat(['can', 'doi'].map(l => (t[l] ? t[l].the.join() + '>' + t[l].dung : ''))).join('|'));
    const moTruoc = (vu, n) => { const ds = []; for (let i = 1; i < n; i++) ((vu[i] || {}).open || []).forEach(id => { if (!ds.includes(id)) ds.push(id); }); return ds; };
    const dangMo = k => (ui.mo && k.viec.includes(ui.mo) ? ui.mo : k.con[0] || null);

    /* ---------- màn mở đầu (cảnh 3D; chế độ nhẹ có khung riêng, cùng câu chữ) ---------- */
    function manDau(k) {
      const vai = ui.vai || k.vai || 'htx', nm = o => L(o.vi, o.en);
      return `<div class="hcc-dau"><h2 tabindex="-1" data-hc-h>${L('Hộ Chiếu Sầu Riêng', 'Durian Passport')}</h2></div><ul class="hcc-luat">${LUAT(L).map(x => `<li>${x}</li>`).join('')}</ul>
        <h3 class="hcc-hoi">${L('Đội điều hành doanh nghiệp nào?', 'Which firm will you run?')}</h3>
        <div class="hcc-the mot">${Object.keys(D().roles).map(id => { const v = D().roles[id]; return nut('vai', id, `${host.vai ? host.vai(id) : ''}<span class="hang"><b>${v.emoji} ${esc(nm(v))}</b>${id === 'htx' ? `<i class="de">${L('dễ nhất', 'easiest')}</i>` : ''}</span><small>${esc(L(VAI[id][0], VAI[id][1]))}</small>`, `class="hcc-o" aria-pressed="${vai === id}"`); }).join('')}</div>
        <div class="hcc-ma"><label>${L('Mã lớp (nếu có)', 'Class code (if any)')}<input data-hc-o="cls" maxlength="24" autocomplete="off" value="${esc(ui.cls == null ? k.cls : ui.cls)}"></label><label>${L('Mã đội (không ghi họ tên)', 'Team code (no names)')}<input data-hc-o="team" maxlength="16" autocomplete="off" value="${esc(ui.team == null ? k.team : ui.team)}"></label></div>${host.duoiDau ? host.duoiDau() : ''}
        <div class="hcc-chan">${nut('chinh', null, L('Chơi vụ 1', 'Play season 1') + ' →', 'class="hcc-chinh san" id="hcc-chinh"')}</div>`;
    }
    const hangDiem = (t, ds) => { const h = 1 + ds.filter(x => x > t).length; return h === 1 ? L(`thắng, hạng 1/${ds.length + 1}`, `you win, rank 1/${ds.length + 1}`) : L(`hạng ${h}/${ds.length + 1} theo điểm`, `rank ${h}/${ds.length + 1} by score`); };
    function manHet(k) {
      const S = E().summary(D(), k.st);
      return `<div class="hcc-dau"><span>${L('Hết 6 vụ', 'After 6 seasons')}</span><h2 tabindex="-1" data-hc-h>${L('Điểm của ván', 'Game score')} ${so(S.total, 0)}/100</h2><p class="hcc-diem">${L('Tổng lợi nhuận', 'Total profit')} ${tien(S.profit)}${k.doiThu ? ` · <b>${hangDiem(S.total, k.doiThu)}</b>` : ''}</p></div>${bangCuoi(true)}
        ${(k.nutCuoi || []).length ? `<div class="hcc-the mot hcc-cuoi">${k.nutCuoi.map(([v, t]) => nut('cuoi', v, esc(t), v === 'bao' ? 'class="hcc-chinh san"' : 'class="hcc-o"')).join('')}</div>` : ''}${host.duoiCuoi ? host.duoiCuoi() : ''}`;
    }

    /* ---------- màn Chọn ---------- */
    const TEN_VIEC = { bienco: () => L('Xử lý biến cố', 'Handle the event'), tin: () => L('Mua tin thị trường', 'Buy market information'), lo: () => L('Gửi 3 lô trái đi đâu?', 'Where do the 3 lots go?'), nguon: () => L('Lấy trái ở đâu?', 'Where does the fruit come from?'), giay: () => (host.doc().st.n >= D().seasons.length ? L('Vụ cuối: có xin thêm giấy để tăng điểm năng lực không?', 'Last season: get one more paper to raise your capability score?') : L('Xin giấy gì cho vụ sau?', 'Which paper for next season?')), lydo: () => L('Ghép lý do', 'Build your reason') };

    function giaCua(k) { return Y().cua(D(), k.st, goi(k.q)).cua; }
    function veLo(k) {
      const C = giaCua(k), n = k.st.n, khoa = D().channels.map(c => c.id).filter(id => !k.q.open.includes(id)), t = Lo().lotTons(D(), k.st, goi(k.q)), day = k.p.lots.every(Boolean);
      const A = root.DurianAtlas, eff = effCua(k.q.ev, k.q.option);
      const lyKhoa = id => { const r = A && A.lockReason(D(), k.st, id, eff); if (r && ['code', 'freezer', 'test'].includes(r.code)) { const c = D().channels.find(x => x.id === id), a = k.st.assets || {}; return L('cần ', 'needs ') + c.needs.filter(z => (z === 'test' ? !(a.test > 0) : !a[z])).map(z => L(CAN_GIAY[z][0], CAN_GIAY[z][1])).join(L(' và ', ' and ')); } return r ? (r.code === 'suspended' ? L('mã đang bị tạm dừng', 'codes are suspended') : L('đóng vụ này', 'closed this season')) : L('đóng vụ này', 'closed this season'); };
      const cu = truoc(k);
      return `${k.moi.length ? `<p class="hcc-moi">${esc(L(`${k.moi.map(ten).join(', ')} vừa mở. Đội có chuyển lô nào sang đó không?`, `${k.moi.map(ten).join(', ')} just opened. Will you move any lot there?`))}</p>` : ''}
        ${k.tra.length ? `<p class="hcc-moi">${esc(L(`Cửa ${k.tra.map(ten).join(', ')} đóng vụ này, hãy gửi lại lô đó.`, `${k.tra.map(ten).join(', ')} is closed this season; send that lot again.`))}</p>` : ''}
        <div class="hcc-lots">${k.p.lots.map((id, i) => nut('rut', i, `<b>${L('Lô', 'Lot')} ${i + 1}</b><span>${id ? BIEU[id] + ' ' + esc(HOA(W().tenCua(id, L).replace(/^the /, ''))) : L('chưa gửi', 'not sent')}</span>`, `class="hcc-lot ${id ? 'co' : ''}" ${id ? `aria-label="${esc(L(`Rút lô ${i + 1} khỏi ${ten(id)}`, `Take lot ${i + 1} back from ${ten(id)}`))}"` : 'disabled'}`)).join('')}</div>
        <p class="hcc-nho">${day ? L('Bấm lô để rút lại.', 'Tap a lot to take it back.') : L(`Mỗi lô ${so(t.each, 0)} tấn. Bấm cửa để gửi. Giá là ước tính.`, `Each lot is ${so(t.each, 0)} t. Tap a gate to send. Prices are estimates.`)}</p>
        <div class="hcc-cuas">${k.q.open.slice().sort((a, b) => (a === 'DOM') - (b === 'DOM')).map(id => { const c = C[id], dem = k.p.lots.filter(x => x === id).length;
          return nut('gui', id, `<span class="ic" aria-hidden="true">${BIEU[id]}</span><span class="nd"><b>${esc(ten(id))}${k.moi.includes(id) ? ` <i>${L('mới', 'new')}</i>` : ''}</b><small>${L('phí', 'cost')} ${so(c.phi)}${c.han == null ? '' : ' · ' + L('tối đa ', 'max ') + so(c.han, 0) + L(' tấn', ' t')}${c.thue ? L(' · đã trừ thuế', ' · after duty') : ''}${cu[id] == null ? '' : ` · ${L('vụ trước', 'last season')} ${cu[id] < 0 ? L('lỗ', 'lost') : L('lời', 'earned')} ${so(Math.abs(cu[id]))}/kg`}</small></span><span class="gia"><b>${so(c.gia, 0)}</b><small>${L('nghìn/kg', 'k VND/kg')}</small></span>${dem ? `<span class="dem">×${dem}</span>` : ''}`, `class="hcc-cua" aria-pressed="${dem > 0}"${day ? ' aria-disabled="true"' : ''}`); }).join('')}</div>
        ${khoa.length ? `<ul class="hcc-khoa">${khoa.map(id => `<li>🔒 ${esc(ten(id))}: ${esc(lyKhoa(id))}</li>`).join('')}</ul>` : ''}
        ${t.over.length ? `<p class="hcc-luu">${esc(L('Phải bán trong nước: ', 'Will sell at home: ') + t.over.map(cauVuot).join('; '))}.</p>` : ''}`;
    }
    // Phần trái một cửa không nhận, gộp một dòng cho đỡ chữ (FR-003). Chính ngạch thiếu mã thì nói thiếu mã, không gọi là dư.
    const cauVuot = x => (x.id === 'CN' ? L(`${ten('CN')} ${so(x.t, 0)} tấn chưa có mã vùng trồng`, `${ten('CN')} ${so(x.t, 0)} t with no area code`)
      : L(`${ten(x.id)} dư ${so(x.t, 0)} tấn`, `${ten(x.id)} ${so(x.t, 0)} t over the limit`));
    // Lời mỗi ký ở vụ trước, theo cửa (nghìn đồng), chỉ những cửa đội đã đi. Lô bị chặn hay tiêu hủy thì trừ tiền đã mất
    // (khoản «chan»), không ghi số lời giả định như lô đi trót lọt.
    function truoc(k) { const g = (k.vu[k.st.n - 1] || {}).g, out = {}; if (g) g.khoan.forEach(x => { if (x.id.startsWith('cua:') && x.tan > 0.5) { const c = x.id.slice(4); out[c] = (x.v + g.khoan.filter(y => y.id === 'chan' && y.cua === c).reduce((a, y) => a + y.v, 0)) / x.tan * 1000; } }); return out; }

    function veBienCo(k) {
      const ev = k.q.ev;
      return `<p class="hcc-chu"><b>${esc(L(ev.vi, ev.en))}.</b> ${esc(L(ev.textVi, ev.textEn))}</p><div class="hcc-the">${ev.options.map((o, i) => nut('bienco', i, esc(L(o.vi, o.en)), `class="hcc-o" aria-pressed="${k.qd.option === i}"`)).join('')}</div>`;
    }
    function veTin(k) {
      const mua = k.q.intel, sig = E().intelSignals(D(), k.st, mua);
      return `<p class="hcc-nho">${L('Mua tối đa 2 nguồn, hoặc bỏ qua. Có nguồn hay nói sai giá.', 'Buy up to 2 sources, or skip. Some sources misstate prices.')}</p><div class="hcc-the">${D().intel.map(i => { const s = sig.find(x => x.id === i.id), on = mua.includes(i.id);
        return nut('tin', i.id, `${esc(L(i.vi, i.en))} <small>${i.cost ? tien(i.cost) : L('0 đồng', 'no cost')}${on && s ? ' · ' + (s.price != null ? L('giá trái khoảng ', 'fruit price about ') + so(s.price, 0) + L(' nghìn/kg', 'k/kg') : L('rủi ro kiểm dịch: ', 'quarantine risk: ') + esc(s.risk)) : ''}</small>`, `class="hcc-o" aria-pressed="${on}"${!on && mua.length >= 2 ? ' aria-disabled="true"' : ''}`); }).join('')}</div>`;
    }
    function veNguon(k) {
      const vai = D().roles[k.st.roleId], P = D().params;
      if (vai.ownFarm) return `<div class="hcc-the">${nut('nguon', 'ra', `${L('Cho vườn ra trái nghịch vụ', 'Make the orchard fruit off-season')} <small>${L(`nhiều trái hơn, vườn mệt đi ${P.treeHealthCost} điểm`, `more fruit, orchard health −${P.treeHealthCost}`)}</small>`, `class="hcc-o" aria-pressed="${!!k.p.da.nguon && !k.p.nghi}"`)}${nut('nguon', 'nghi', `${L('Để vườn nghỉ', 'Rest the orchard')} <small>${L('ít trái hơn, vườn không mệt thêm', 'less fruit, no extra strain on the orchard')}</small>`, `class="hcc-o" aria-pressed="${!!k.p.nghi}"`)}</div>`;
      const cn = k.p.lots.filter(x => x === 'CN').length, chon = k.p.da.nguon ? (k.p.nguon || 'du') : '', dat = Math.round(P.linkedPremium * 100);
      const ds = (cn && cn < N ? [['du', L(`Vùng có mã cho ${cn} lô chính ngạch, còn lại mua thương lái`, `Coded areas for the ${cn} official lot${cn > 1 ? 's' : ''}, traders for the rest`), L('vừa đủ mã', 'just enough codes')]] : [])
        .concat([['het', L('Tất cả từ vùng có mã', 'All from coded areas'), L(`đắt hơn ${dat}%, trái kiểm soát được`, `${dat}% dearer, fruit under control`)], ['lai', L('Tất cả qua thương lái', 'All from traders'), cn ? L('rẻ hơn, nhưng không có mã đi chính ngạch', 'cheaper, but no code for official trade') : L('rẻ hơn, khó biết trái phun thuốc gì', 'cheaper, but spraying is hard to trace')]]);
      return `<div class="hcc-the">${ds.map(([v, t, s]) => nut('nguon', v, `${esc(t)} <small>${esc(s)}</small>`, `class="hcc-o" aria-pressed="${chon === v}"`)).join('')}</div>`;
    }
    function veGiay(k) {
      return `<div class="hcc-the dp2-pri" data-phim="uu-tien">${giayConXin(k.st, k.p.som).map(id => nut('giay', id, `${host.huyHieu ? host.huyHieu(id) : ''}<span class="hang"><b>${esc(giay(id))}</b><i>${D().params.priorityCost[id] ? tien(D().params.priorityCost[id]) : L('0 đồng', 'no cost')}</i></span><small>${esc(L(GIAY[id][2], GIAY[id][3]))}</small>`, `class="hcc-o" aria-pressed="${!!k.p.da.giay && k.q.priority === id}"`)).join('')}</div>${host.phim ? host.phim(k.st.n) : ''}`;
    }
    const oTrong = (id, loai, k, moLoai) => nut('o', loai, id ? esc(Y().chu(loai, id, L)) : '…', `class="hcc-tr ${moLoai === loai ? 'dang' : ''}" aria-label="${esc((loai === 'can' ? L('Căn cứ', 'Ground') : L('Đánh đổi', 'Trade-off')) + (id ? ': ' + Y().chu(loai, id, L) : L(', chưa chọn', ', not chosen')))}"`);
    function veLyDo(k) {
      if (!k.the) return `<p class="hcc-nho">${L('Gửi đủ 3 lô rồi mới ghép lý do.', 'Send all 3 lots first.')}</p>`;
      const loai = ui.o || (!k.ly.can ? 'can' : 'doi'), bo = k.the[loai], t = W().tenCua(k.the.cua, L);
      return `<p class="hcc-cau">${k.the.cua === 'DOM' ? L(`Chúng tôi bán ở <b>${t}</b> vì`, `We sell on <b>${t}</b> because`) : L(`Chúng tôi gửi qua <b>${t}</b> vì`, `We ship through <b>${t}</b> because`)} ${oTrong(k.ly.can, 'can', k, loai)}${L(' và chấp nhận', ' and we accept this:')} ${oTrong(k.ly.doi, 'doi', k, loai)}.</p>
        <p class="hcc-nho">${loai === 'can' ? L('Căn cứ: chọn câu đúng về cửa này ở vụ này.', 'Ground: pick the statement that is true of this gate this season.') : L('Đánh đổi: chọn điều đội thật sự phải chịu.', 'Trade-off: pick what you really have to bear.')}</p>
        <div class="hcc-the">${bo.the.map(id => nut('the', loai + ':' + id, esc(HOA(Y().chu(loai, id, L))), `class="hcc-o" aria-pressed="${k.ly[loai] === id}"`)).join('')}</div>`;
    }
    const HOA = s => s.charAt(0).toUpperCase() + s.slice(1);
    const VE = { bienco: veBienCo, tin: veTin, lo: veLo, nguon: veNguon, giay: veGiay, lydo: veLyDo };

    // Dòng tóm tắt của một việc đã xong
    function tomTat(v, k) {
      if (v === 'bienco') return L(k.q.ev.options[k.qd.option].vi, k.q.ev.options[k.qd.option].en);
      if (v === 'tin') return k.q.intel.length ? k.q.intel.map(id => { const i = D().intel.find(x => x.id === id); return L(i.vi, i.en); }).join(', ') : L('không mua', 'none');
      if (v === 'lo') { const dem = {}; k.p.lots.forEach(id => { dem[id] = (dem[id] || 0) + 1; }); return Object.keys(dem).map(id => `${dem[id]} ${L('lô', dem[id] > 1 ? 'lots' : 'lot')} ${BIEU[id]} ${ten(id)}`).join(', '); }
      if (v === 'nguon') return D().roles[k.st.roleId].ownFarm ? (k.p.nghi ? L('để vườn nghỉ', 'rest the orchard') : L('ra trái nghịch vụ', 'off-season fruit')) : k.p.nguon === 'het' ? L('tất cả từ vùng có mã', 'all from coded areas') : k.p.nguon === 'lai' ? L('tất cả qua thương lái', 'all from traders') : L('vùng có mã cho lô chính ngạch', 'coded areas for official lots');
      if (v === 'giay') return giay(k.q.priority);
      return Y().cauGhep({ cua: k.the.cua, can: k.ly.can, doi: k.ly.doi }, L);
    }
    const TOM = { bienco: ['Biến cố', 'Event'], tin: ['Tin', 'Information'], lo: ['Đã gửi', 'Sent'], nguon: ['Nguồn trái', 'Fruit source'], giay: ['Xin giấy', 'Paper'], lydo: ['Lý do', 'Reason'] };

    // «Máy đang đặt sẵn»: việc chưa học tới mà vẫn có tác dụng ở vụ này. Hiện trước nút chốt; ở việc gửi lô chỉ hiện khi có lô chính ngạch
    // (nguồn trái đi theo lô ấy, FR-007), để màn đầu của vụ 1 không quá 150 chữ ở mọi vai (FR-003).
    function datSan(k) {
      if (k.p.som) return '';
      const ds = [], vai = D().roles[k.st.roleId], off = D().seasons[k.st.n - 1].season === 'off';
      if (k.q.ev && !k.viec.includes('bienco')) ds.push(`${L(k.q.ev.vi, k.q.ev.en)} → ${L(k.q.ev.options[k.q.option].vi, k.q.ev.options[k.q.option].en).toLowerCase()}`);
      if (!k.viec.includes('nguon') && vai.ownFarm && off) ds.push(L('cho vườn ra trái nghịch vụ', 'orchard fruits off-season'));
      if (!k.viec.includes('nguon') && !vai.ownFarm) ds.push(k.p.lots.includes('CN') ? L('lô chính ngạch mua từ vùng có mã, còn lại mua thương lái', 'coded areas for official lots, traders for the rest') : L('mua qua thương lái', 'fruit from traders'));
      if (!ds.length) return '';
      return `<p class="hcc-san"><span>⚙ ${L('Máy đang đặt sẵn:', 'Already set for you:')} ${esc(ds.join('; '))}.</span>${nut('som', null, L('Đổi', 'Change'), 'class="hcc-doi"')}</p>`;
    }

    function nhanNut(k, mo) {
      const n = k.st.n, thieu = k.p.lots.filter(x => !x).length;
      if (!mo) return L(`Chốt vụ ${n}`, `Commit season ${n}`);
      if (mo === 'lo') return thieu ? L(`Còn ${thieu} lô chưa gửi`, `${thieu} lot${thieu > 1 ? 's' : ''} not sent yet`) : k.xong.lo ? L('Giữ ba lô này', 'Keep these lots') : L('Xong ba lô, làm việc tiếp theo', 'Lots done, next step');
      if (mo === 'tin') return k.q.intel.length ? L('Xong phần tin', 'Done with information') : L('Không mua tin', 'Skip information');
      if (k.xong[mo]) return L('Giữ lựa chọn này', 'Keep this choice');   // việc đã xong, mở lại bằng «Đổi»: không thiếu gì
      if (mo === 'bienco') return L('Còn chưa xử lý biến cố', 'Event not handled yet');
      if (mo === 'nguon') return L('Còn chưa chọn nguồn trái', 'Fruit source not chosen yet');
      if (mo === 'giay') return L('Còn chưa chọn giấy', 'Paper not chosen yet');
      return L('Còn thiếu lý do', 'Reason not finished yet');
    }
    const LOI = { bienco: () => L('Chọn một cách xử lý biến cố.', 'Pick one response to the event.'), lo: () => L('Bấm một cửa để gửi lô còn lại.', 'Tap a gate to send the remaining lot.'), nguon: () => L('Chọn nơi lấy trái.', 'Pick where the fruit comes from.'), giay: () => L('Chọn một loại giấy, hoặc «Chưa xin».', 'Pick a paper, or “Not now”.'), lydo: () => L('Bấm một thẻ để điền vào câu.', 'Tap a card to complete the sentence.') };

    // Việc đã xong thu lại một dòng. Câu lý do dài nên chỉ hiện đủ ở bước chốt; đang mở việc khác thì ghi «đã ghép» (FR-003).
    function manChon(k) {
      const n = k.st.n, s = D().seasons[n - 1], mo = dangMo(k), tong = k.viec.length;
      return `<div class="hcc-dau"><span>${L('Vụ', 'Season')} ${n}/${D().seasons.length} · ${s.season === 'off' ? L('nghịch vụ', 'off-season') : L('chính vụ', 'main season')}</span><h2 tabindex="-1" data-hc-h>${esc(L(s.vi, s.en).replace(/^NHIỆM VỤ · |^MISSION · /, ''))}</h2></div>
        ${loiKiemTra(k.st, L) ? `<p class="hcc-chu">${loiKiemTra(k.st, L)}</p>` : ''}
        <ol class="hcc-viec">${k.viec.map((v, i) => v === mo ? `<li class="mo" data-viec="${v}"><h3><span>${i + 1}</span>${TEN_VIEC[v]()}</h3>${host.nguoi ? host.nguoi(v, k) : ''}${VE[v](k)}</li>`
          : k.xong[v] ? `<li class="xong" data-viec="${v}"><p><b>✓ ${L(TOM[v][0], TOM[v][1])}:</b> ${esc(v === 'lydo' && mo ? L('đã ghép', 'done') : tomTat(v, k))}</p>${nut('mo', v, L('Đổi', 'Change'), `class="hcc-doi" aria-label="${esc(L('Đổi: ', 'Change: ') + TEN_VIEC[v]())}"`)}</li>` : '').join('')}</ol>
        ${!mo || (mo === 'lo' && k.p.lots.includes('CN')) ? datSan(k) : ''}
        <div class="hcc-chan">${ui.bao ? `<p class="hcc-bao" role="alert">${esc(ui.bao)}</p>` : ''}${nut('chinh', null, `${nhanNut(k, mo)}${mo ? ` <small>${k.viec.indexOf(mo) + 1}/${tong}</small>` : ' →'}`, `class="hcc-chinh ${mo ? '' : 'san'}" id="hcc-chinh"`)}</div>`;
    }

    /* ---------- màn Kết quả ---------- */
    const DONG = r => ({ nhan: L('Bán lô dán nhãn Thái', 'Relabelled lot sold'), mua: D().roles[host.doc().st.roleId].ownFarm ? L('Tiền chăm vườn', 'Orchard costs') : L('Tiền mua trái', 'Fruit purchase'), cho: L('Vận chuyển', 'Shipping'), tin: L('Mua tin', 'Information'), lai: L('Lãi vay', 'Loan interest'), bienco: L('Biến cố', 'Event') });
    function manKetQua(k) {
      const n = k.st.history.length, r = k.st.history[n - 1], p = k.vu[n] || {}, g = p.g, ly = p.ly || {}, lo = r.profit < 0, dt = W().dongTien(D(), r), nh = DONG(r), hang = host.hang ? host.hang(n) : null, cuoi = n >= D().seasons.length;
      const d = g.diem, bo = p.nn, chon = ly.nn;
      const tin = [];
      r.byChannel.forEach(c => { if (c.status === 'blocked') tin.push(['xau', L(`Lô đi ${ten(c.id)} bị chặn, phải bán rẻ trong nước.`, `The ${ten(c.id)} lot was blocked and sold cheaply at home.`)]); if (c.status === 'destroyed') tin.push(['xau', L('Lô đi Nhật Bản bị tiêu hủy.', 'The Japan lot was destroyed.')]); });
      if (r.audit === 'pass') tin.push(['tot', L('Đội qua được đợt kiểm tra.', 'You passed the audit.')]);
      if (r.audit === 'fail') tin.push(['xau', L('Đội không qua kiểm tra, mã bị dừng vụ sau.', 'You failed the audit; codes are suspended next season.')]);
      if ((r.notes || []).includes('fraud_exposed')) tin.push(['xau', L('Việc dán nhãn Thái bị phát hiện, mã bị dừng vụ sau.', 'The Thai relabelling was exposed; codes are suspended next season.')]);
      if ((r.notes || []).includes('fraud_hidden')) tin.push(['xau', L('Việc dán nhãn chưa bị phát hiện, nhưng điểm bền vững giảm.', 'The relabelling was not exposed, but sustainability fell.')]);
      if ((r.notes || []).includes('over_credit')) tin.push(['xau', L('Đội vay quá hạn mức, uy tín giảm.', 'You borrowed over the limit; reputation fell.')]);
      return `<div class="hcc-dau"><span>${L('Kết quả vụ', 'Season result')} ${n}/${D().seasons.length}</span><h2 tabindex="-1" data-hc-h>${lo ? L('Lỗ', 'Loss') : L('Lãi', 'Profit')} <b class="${lo ? 'am' : 'duong'}">${tien(Math.abs(r.profit))}</b></h2>
          <p class="hcc-diem">${L('Điểm', 'Score')} ${so(d[0], 0)} → <b>${so(d[1], 0)}</b>/100${hang ? ` · ${L('hạng tiền lãi', 'profit rank')} ${hang.rank}/${hang.of}` : ''}</p></div>
        <table class="hcc-tien"><tbody>${dt.ds.map(x => { const [a, b] = x.id.split(':'); return `<tr><th scope="row">${a === 'ban' ? `${L('Bán', 'Sales')} · ${esc(ten(b))} <small>${so(x.tan, 0)} ${L('tấn', 't')}</small>` : a === 'giay' ? `${L('Xin giấy', 'Paper')} · ${esc(giay(x.loai))}` : esc(nh[a])}</th><td>${dau(x.v)}</td></tr>`; }).join('')}
          <tr class="tong"><th scope="row">${lo ? L('Lỗ', 'Loss') : L('Lãi', 'Profit')}</th><td>${dau(dt.tong)}</td></tr></tbody></table>
        ${tin.map(([c, t]) => `<p class="hcc-tin ${c}">${esc(t)}</p>`).join('')}
        ${bo ? `<h3 class="hcc-hoi" tabindex="-1">${lo ? L('Theo đội, điều gì làm vụ này lỗ nhiều nhất?', 'What cost you the most this season, in your view?') : L('Theo đội, điều gì giúp vụ này lãi nhiều nhất?', 'What earned you the most this season, in your view?')}</h3>
        <div class="hcc-the" data-viec="nn">${bo.the.map(id => nut('nn', id, esc(Y().chuNguyenNhan(D(), id, r, L)), `class="hcc-o" aria-pressed="${chon === id}"${chon ? ' disabled' : ''}`)).join('')}</div>` : ''}
        ${chon || !bo ? traLoi(k, n, r, p) : ''}
        <div class="hcc-chan">${ui.bao ? `<p class="hcc-bao" role="alert">${esc(ui.bao)}</p>` : ''}${nut('chinh', null, chon || !bo ? (cuoi ? L('Xem tổng kết', 'See the summary') : L(`Sang vụ ${n + 1}`, `Go to season ${n + 1}`)) + ' →' : L('Còn chưa chọn nguyên nhân', 'Cause not chosen yet'), `class="hcc-chinh ${chon || !bo ? 'san' : ''}" id="hcc-chinh"`)}</div>`;
    }
    // Sau khi đội đã chọn nguyên nhân: câu «Vì …» và lời chấm ba thẻ. Lớp hộp đen chỉ thấy dòng «đã ghi».
    function traLoi(k, n, r, p) {
      const g = p.g;
      return `<div class="bz-explain hcc-vi"><p><b>${esc(W().cauVi(D(), g, r, L, tien))}</b></p></div>
        <div class="bz-explain">${bangVu(n, p, r, true)}</div>
        <p class="hcc-nho bz-blackbox-note">${L('Đã ghi lựa chọn. Cuối ván đội sẽ biết đúng hay chưa.', 'Your choice is saved. You will see at the end whether it was right.')}</p>`;
    }
    // Ba thẻ của một vụ: đội chọn gì, đúng hay chưa, vì sao
    function bangVu(n, p, r, moi) {
      const ly = p.ly || {}, gt = ly.gt || {}, ten3 = { can: L('Căn cứ', 'Ground'), doi: L('Đánh đổi', 'Trade-off'), nn: L('Nguyên nhân', 'Cause') };
      const chu = (loai, id) => (loai === 'nn' ? Y().chuNguyenNhan(D(), id, r, L) : HOA(Y().chu(loai, id, L)));
      const dong = ['can', 'doi', 'nn'].filter(l => ly[l + 'Dung']).map(l => { const dung = ly[l] === ly[l + 'Dung'], x = gt[ly[l]];
        const sai = dung ? '' : `${L('Đúng hơn:', 'Better:')} ${esc(chu(l, ly[l + 'Dung']))}.`;
        return `<li class="${dung ? 'dung' : 'chua'}"><b>${dung ? '✓' : '✗'} ${ten3[l]}${dung ? L(': đúng', ': right') : L(': chưa đúng', ': not quite')}</b> <span>${ly[l] ? esc(chu(l, ly[l])) + '.' : L('Không chọn.', 'Not chosen.')} ${x && l !== 'nn' ? esc(L(x[0], x[1])) : ''} ${sai}</span></li>`; }).join('');
      const v = r.profit < 0 ? L('lỗ', 'loss') : L('lãi', 'profit');
      return `<div class="hcc-cham"><h4>${moi ? L('Điểm lập luận vụ này', 'Reasoning points this season') : `${L('Vụ', 'Season')} ${n} (${v} ${tien(Math.abs(r.profit))})`}: ${Y().diemVu(ly)}/3</h4><ul>${dong}</ul></div>`;
    }
    // Bảng cuối ván, hiện ở mọi lớp kể cả hộp đen. Vụ chốt ở bản lớp học không có thẻ được chấm (thiếu canDung): không tính, không vẽ.
    function bangCuoi(trong) {
      const k = host.doc(), H = k.st.history, cham = n => { const ly = (k.vu[n] || {}).ly; return ly && ly.canDung ? ly : null; }, ds = H.map(r => cham(r.n)).filter(Boolean), t = Y().diemVan(ds);
      if (!ds.length) return '';
      return `<div class="${trong ? '' : 'hcc'}"><div class="hcc-dau"><h2>${L('Điểm lập luận', 'Reasoning score')} ${t}/${Y().TOI_DA}</h2><p class="hcc-diem">${t >= Y().DAT ? L('Đạt', 'Pass') : L('Chưa đạt', 'Not yet a pass')} · ${L(`mức đạt là ${Y().DAT} điểm. Điểm này tách khỏi điểm của ván.`, `the pass mark is ${Y().DAT}. This score is separate from the game score.`)}</p></div>${H.map(r => (cham(r.n) ? bangVu(r.n, k.vu[r.n], r, false) : '')).join('')}</div>`;
    }

    /* ---------- bấm ---------- */
    const chep = o => JSON.parse(JSON.stringify(o));
    function luu(k, p, qd) { const q = dayDu(k.st, qd || k.qd, p); host.ghi(Object.assign({}, qd || k.qd, { alloc: q.alloc, linked: q.linked, induce: q.induce }), k.st.n, p); }
    function bam(act, v) {
      const k = doc(); ui.bao = '';
      if (k.pha === 'dau') {
        if (act === 'vai' && D().roles[v]) { ui.vai = v; if (host.xemVai) host.xemVai(v); ve(); return true; }
        if (act === 'chinh') { const o = q => { const e = el && el.querySelector(`[data-hc-o="${q}"]`); return e ? e.value.trim() : ''; }; host.batDau({ roleId: ui.vai || k.vai || 'htx', cls: o('cls'), team: o('team') }); giu = 'h'; return true; }
        return false;
      }
      if (k.pha === 'het') { if (act === 'cuoi') { host.cuoi(v); return true; } return false; }
      const n = k.st.n;
      if (k.pha === 'ketqua') {
        const m = k.st.history.length, p = chep(k.vu[m] || {}); p.ly = p.ly || {};
        if (act === 'nn' && !p.ly.nn && p.nn && p.nn.the.includes(v)) { p.ly.nn = v; giu = '.hcc-vi, .bz-blackbox-note'; host.ghi(k.qd, m, p); return true; }
        if (act === 'chinh') { if (p.nn && !p.ly.nn) { ui.bao = L('Bấm một thẻ nguyên nhân.', 'Tap one cause card.'); giu = '[data-hc="nn"]'; ve(); return true; } ui.mo = null; ui.o = null; giu = 'h'; host.tiep(m, p); return true; }
        return false;
      }
      if (k.pha !== 'chon') return false;
      const p = chep(k.p), qd = chep(k.qd); p.da = p.da || {}; p.ly = chep(k.ly);
      const tiep = () => { ui.mo = null; ui.o = null; giu = 'viec'; };
      if (act === 'mo') { ui.mo = v; ui.o = null; giu = 'viec'; ve(); return true; }
      if (act === 'som') { p.som = true; ui.mo = null; giu = 'viec'; luu(k, p); return true; }
      if (act === 'gui') {
        const i = p.lots.indexOf(null);
        if (i < 0) { ui.bao = L('Đã gửi đủ 3 lô, rút một lô trước.', 'All 3 lots are sent; take one back first.'); ve(); return true; }
        if (!k.q.open.includes(v)) return false;
        p.lots[i] = v; ui.mo = 'lo'; if (p.lots.every(Boolean)) delete p.tra;
        if (n === 1 && p.lots.every(Boolean)) { p.da.lo = true; tiep(); }
        luu(k, p); return true;
      }
      if (act === 'rut') { p.lots[+v] = null; p.da.lo = false; ui.mo = 'lo'; giu = '[data-hc="gui"]'; luu(k, p); return true; }
      if (act === 'bienco') { qd.option = +v; tiep(); luu(k, p, qd); return true; }
      if (act === 'tin') { const co = (qd.intel || []).includes(v); if (!co && qd.intel.length >= 2) { ui.bao = L('Tối đa 2 nguồn. Bấm nguồn đã chọn để bỏ.', 'Two sources at most. Tap a chosen one to drop it.'); ve(); return true; } qd.intel = co ? qd.intel.filter(x => x !== v) : (qd.intel || []).concat([v]); ui.mo = 'tin'; luu(k, p, qd); return true; }
      if (act === 'nguon') { p.da.nguon = true; if (v === 'ra' || v === 'nghi') p.nghi = v === 'nghi'; else p.nguon = v; tiep(); luu(k, p); return true; }
      if (act === 'giay') { p.da.giay = true; qd.priority = v; tiep(); luu(k, p, qd); return true; }
      if (act === 'o') { ui.mo = 'lydo'; ui.o = v; giu = '[data-hc="the"]'; ve(); return true; }
      if (act === 'the') {
        const [loai, id] = v.split(':'); if (!k.the || !k.the[loai] || !k.the[loai].the.includes(id)) return false;
        p.ly[loai] = id; p.ly.khi = k.khi; ui.o = null; giu = p.ly.can && p.ly.doi ? '#hcc-chinh' : '[data-hc="the"]'; if (p.ly.can && p.ly.doi) ui.mo = null; else ui.mo = 'lydo';
        luu(k, p); return true;
      }
      if (act === 'chinh') {
        const mo = dangMo(k);
        if (!mo) { chot(k, p, qd); return true; }
        if (mo === 'tin') { p.da.tin = true; tiep(); luu(k, p); return true; }
        if (mo === 'lo' && p.lots.every(Boolean)) { p.da.lo = true; tiep(); luu(k, p); return true; }
        if (k.xong[mo]) { ui.mo = null; giu = 'viec'; ve(); return true; }
        ui.bao = LOI[mo](); giu = `[data-viec="${mo}"] button`; ve(); return true;
      }
      return false;
    }
    function chot(k, p, qd) {
      const n = k.st.n, q = goi(k.q), t = k.the, hai = f => [f((a) => a), f((a, b) => b)], ly = p.ly;
      const s1 = x => String(Math.round(x * 10) / 10), gt = {};
      ['can', 'doi'].forEach(l => [ly[l], t[l].dung].forEach(id => { gt[id] = hai(LL => Y().giaiThich(l, id, t.b, LL, x => (LL('v', 'e') === 'v' ? s1(x).replace('.', ',') : s1(x)))); }));
      p.ly = { cua: t.cua, can: ly.can, canDung: t.can.dung, doi: ly.doi, doiDung: t.doi.dung, gt };
      p.open = k.q.open.slice(); p.lots = k.p.lots.slice(); p.ban = BAN; delete p.tra;
      // tính nguyên nhân chính ngay lúc này, khi còn đủ trạng thái trước vụ; engine tất định nên trùng với lần chốt thật
      const sau = E().playSeason(D(), k.st, q); p.g = W().ghi(D(), k.st, q, sau);
      p.nn = Y().sauVu(D(), sau.history[n - 1], p.g, k.st.seed); if (p.nn) p.ly.nnDung = p.nn.dung;
      ui.mo = null; ui.o = null; giu = 'h';
      host.chot(n, Object.assign({}, qd, q), p);
    }

    /* ---------- vẽ ---------- */
    function html() { const k = doc(); return k.pha === 'chon' ? manChon(k) : k.pha === 'ketqua' ? manKetQua(k) : k.pha === 'dau' ? manDau(k) : k.pha === 'het' ? manHet(k) : ''; }
    function ve(noi) {
      if (noi) { if (noi !== el) { el = noi; el.addEventListener('click', bat); el.addEventListener('input', e => { const o = e.target.dataset && e.target.dataset.hcO; if (o) ui[o] = e.target.value; }); } }
      if (!el || !el.isConnected) return;
      const k = host.doc(), n = k.pha + (k.st ? k.st.n : ''); if (ui.n !== n) { ui.n = n; ui.mo = null; ui.o = null; ui.bao = ''; }
      const f = el.contains(document.activeElement) ? document.activeElement : null, khoa = f && f.dataset ? [f.dataset.hc, f.dataset.v] : null;
      const them = host.them && k.st ? host.them(k.pha, k.st.history.length) : '', gap = el.querySelector('.hcc-them'), daGap = gap && gap.open, giuMo = [...el.querySelectorAll('[data-giu]')].filter(x => x.open !== (x.dataset.md === '1')).map(x => [x.dataset.giu, x.open]);   // khối đọc thêm mà người chơi đã tự mở hay gập thì giữ nguyên
      const dau = host.dau && k.st ? host.dau(k.pha) : '', duoi = k.pha === 'chon' && root.innerHeight <= 480;   // điện thoại xoay ngang: chuyện của vụ xuống dưới việc phải làm
      el.innerHTML = `${duoi ? '' : dau}<section class="hcc" data-pha="${k.pha}">${html()}</section>${duoi ? dau : ''}${them ? `<details class="hcc-them"${daGap ? ' open' : ''}><summary>${host.tenThem ? host.tenThem(k.pha) : k.pha === 'chon' ? L('Xem thêm: bản đồ, xếp hạng', 'More: map, leaderboard') : L('Xem thêm: chỉ số, đối thủ', 'More: indicators, rivals')}</summary>${them}</details>` : ''}`;
      giuMo.forEach(([g, m]) => { const x = el.querySelector(`[data-giu="${g}"]`); if (x) x.open = m; });
      // việc đang mở (hoặc chỗ trống đang điền, hoặc màn) vừa đổi: ghi giờ để bat() bỏ qua lần bấm thừa của một cú bấm đúp
      const mo = el.querySelector('.hcc-viec .mo'), o = el.querySelector('.hcc-tr.dang'), d = [k.pha, k.st ? k.st.history.length : '', mo ? mo.dataset.viec : '', o ? o.dataset.v : ''].join('|');
      if (d !== dauMan) { dauMan = d; luc = Date.now(); }
      dua(khoa);
    }
    // Đưa tiêu điểm bàn phím và mắt nhìn tới chỗ vừa đổi
    function dua(khoa) {
      let d = null; const g = giu; giu = null;
      if (!khoa && host.dangNoi && host.dangNoi()) return;   // đang chọn trong khung thoại của cảnh 3D: tiêu điểm ở lại khung thoại, kẻo Enter kế tiếp chốt vụ
      if (g === 'h') d = el.querySelector('[data-hc-h]');
      else if (g === 'viec') { const m = el.querySelector('.hcc-viec .mo h3'); if (m) { m.tabIndex = -1; d = m; } else d = el.querySelector('#hcc-chinh'); }
      else if (g) d = [...el.querySelectorAll(g)].find(x => x.getClientRects().length) || null;   // phần tử đang hiện đầu tiên: lớp hộp đen ẩn câu «Vì …», chỉ hiện dòng «Đã ghi lựa chọn»
      else if (khoa && khoa[0]) d = [...el.querySelectorAll(`[data-hc="${khoa[0]}"]`)].find(x => (x.dataset.v || '') === (khoa[1] || '')) || null;
      if (!d) return;
      if (!d.matches('button,[tabindex]')) d.tabIndex = -1;
      try { d.focus({ preventScroll: true }); } catch (e) { d.focus(); }
      if (g) { const r = d.getBoundingClientRect(), hop = el.closest('[data-hc-cuon]'), tren = hop ? hop.getBoundingClientRect().top : 72; const thap = g === 'viec' && innerHeight <= 480 && d.tagName === 'H3'; if (thap || r.top < tren || r.bottom > innerHeight - 90) d.scrollIntoView({ block: g === 'h' || thap ? 'start' : 'center' }); }
    }
    // Ngay sau khi màn chuyển sang việc khác, lần bấm thứ hai của một cú bấm đúp rơi đúng vào thẻ vừa hiện ra ở chỗ ấy và máy
    // ghi luôn một lựa chọn đội chưa hề chọn. Bỏ qua: lần bấm hoặc chạm đầu chuỗi (detail = 1) trong 0,35 giây sau khi màn đổi, và
    // lần bấm nối (detail > 1) của một chuỗi đã bắt đầu từ trước khi màn đổi. Bàn phím và click() của mã có detail = 0 nên không
    // bị chặn; bấm liền ba lần vào một cửa vẫn gửi đủ ba lô vì việc đang mở chưa đổi.
    function bat(e) {
      const gio = Date.now();
      if (e.detail === 1) { if (gio - luc < 350) return; chuoi = gio; } else if (e.detail > 1 && chuoi <= luc && gio - luc < 700) return;   // quá 0,7 giây thì nhận lại, người bấm đều tay không thấy trang đơ
      const di = host.di && e.target.closest('[data-di]'); if (di) { host.di(di.dataset.di); return; }
      const b = e.target.closest('[data-hc]'); if (!b || !el.contains(b) || b.disabled) return; bam(b.dataset.hc, b.dataset.v);
    }
    return { ve, bam, doc, ui, bangCuoi, html };
  }

  // Các cột thêm vào tệp dữ liệu của giảng viên (một dòng một vụ). Vụ không chốt bằng hai màn mới (phiếu chỉ có thẻ dở, không có
  // cửa và thẻ đúng) thì chưa được chấm: để trống các cột lý do, không ghép câu.
  function cot(p, r, L) {
    const ly = (p && p.ly) || null; if (!ly || !ly.canDung) return { edition: (p && p.ban) || '', reason_gate: '', reason_ground: '', reason_ground_ok: '', reason_tradeoff: '', reason_tradeoff_ok: '', reason_cause: '', reason_cause_ok: '', reason_score: '', reason_sentence: '' };
    const ok = l => (ly[l] ? (ly[l] === ly[l + 'Dung'] ? 1 : 0) : '');
    return { edition: p.ban || BAN, reason_gate: ly.cua, reason_ground: ly.can, reason_ground_ok: ok('can'), reason_tradeoff: ly.doi, reason_tradeoff_ok: ok('doi'), reason_cause: ly.nn || '', reason_cause_ok: ok('nn'), reason_score: Y().diemVu(ly), reason_sentence: ly.can && ly.doi ? Y().cauGhep(ly, L) : '' };
  }
  // Phiếu và nhật ký dạng cũ, do máy ghép từ thẻ: tệp tải về và báo cáo cũ vẫn đủ chữ
  function phieuCu(p, L) { const c = Y().cauGhep(p.ly, L), d = Y().chu('doi', p.ly.doi, L); return { goal: Y().mucTieu(p.ly.can), assume: L('Chấp nhận: ', 'Accepts: ') + d + '.', risk: d, ceo: c }; }
  function nhatKyCu(p, r, L) { const id = p.ly.nn; return { cause: id ? Y().maCu(id) : 'other', next: id ? L('Đội cho là: ', 'The team says: ') + Y().chuNguyenNhan(D(), id, r, L) + '.' : L('Không có nguyên nhân nổi bật.', 'No clear main cause.') }; }

  // Cửa và thẻ đang khóa: bỏ nền, giữ viền, không dùng opacity cho cả khối, để dòng phí, hạn mức và lời lỗ vụ trước vẫn đủ tương phản 4,5:1.
  const CSS = `.hcc{--m:var(--clay-ink,#1E2A22);--p:var(--clay-sub,#3E5A5C);--k:var(--clay-tray,#F3E6CF);--t:var(--clay-card,#FFFBF4);--x:var(--clay-teal,#006687);--v:var(--clay-c2,#FFD58A);--c:var(--clay-orange,#E8762D);color:var(--m);font-size:15px;line-height:1.45;overflow-wrap:anywhere}
.hcc *{box-sizing:border-box}.hcc p,.hcc h2,.hcc h3,.hcc h4,.hcc ol,.hcc ul{margin:0;padding:0}.hcc button{font:inherit;color:inherit;cursor:pointer;text-align:left}
.hcc button:focus-visible{outline:3px solid var(--c);outline-offset:2px}.hcc :focus:not(:focus-visible),.hcc [tabindex="-1"]:focus{outline:none}
.hcc-dau{margin-bottom:10px}.hcc-dau span{font-size:13px;font-weight:700;color:var(--p)}.hcc-dau h2{font-size:22px;line-height:1.2;font-weight:800;color:var(--m)}
.hcc-dau h2 .am{color:#B3261E}.hcc-dau h2 .duong{color:#1D6B45}.hcc-diem{font-size:15px;margin-top:4px!important}
.hcc-viec{list-style:none;display:grid;gap:8px}.hcc-viec .xong{display:flex;gap:8px;align-items:center;justify-content:space-between;border-left:4px solid #2F8F6B;padding:0 0 0 10px}.hcc-viec .xong p{font-size:14px;min-width:0}
.hcc-doi{flex:none;border:0;background:none;color:var(--x)!important;font-weight:800!important;text-decoration:underline;text-underline-offset:3px;min-height:44px;min-width:44px;padding:0 6px}
.hcc-viec h3{font-size:17px;font-weight:800;margin:4px 0 8px;display:flex;gap:8px;align-items:center;color:var(--m)}.hcc-viec h3 span{width:26px;height:26px;border-radius:8px;background:var(--x);color:#fff;display:grid;place-items:center;font-size:14px;flex:none}
.hcc-lots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.hcc-lot{min-height:56px;border:2px dashed var(--p);border-radius:12px;background:transparent;padding:6px 8px;display:flex;flex-direction:column;justify-content:center;font-size:12.5px!important;line-height:1.25!important}
.hcc-lot b{font-size:13.5px}.hcc-lot.co{border:2px solid var(--c);background:var(--v);color:#1E2A22!important}.hcc-lot:disabled{cursor:default}
.hcc-nho{font-size:13px;color:var(--p);margin:6px 0!important}.hcc-chu{font-size:14px;margin-bottom:8px!important}
.hcc-cuas,.hcc-the{display:grid;gap:6px}.hcc-cua{display:grid;grid-template-columns:26px minmax(0,1fr) auto auto;gap:8px;align-items:center;min-height:54px;border:0;border-radius:12px;background:var(--k);padding:7px 10px}
.hcc-cua .ic{font-size:20px}.hcc-cua .nd b{display:block;font-size:14.5px;line-height:1.25}.hcc-cua .nd i{font-style:normal;font-size:11.5px;background:#1D6B45;color:#fff;border-radius:6px;padding:1px 6px}.hcc-cua small{font-size:12px;color:var(--p)}
.hcc-cua .gia{text-align:right}.hcc-cua .gia b{display:block;font-size:20px;line-height:1.05;font-variant-numeric:tabular-nums}.hcc-cua .dem{background:var(--c);color:#1E1915;font-weight:800;border-radius:8px;padding:2px 7px}
.hcc-cua[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--c)}.hcc-cua[aria-disabled=true]:not([aria-pressed=true]){background:transparent;box-shadow:inset 0 0 0 2px var(--k)}.hcc-cua[aria-disabled=true]:not([aria-pressed=true]) .ic{opacity:.6}
.hcc-khoa{list-style:none;font-size:12.5px;color:var(--p);margin-top:8px!important;display:grid;gap:2px}
.hcc-moi{background:#DDF1E4;color:#123B24;border-radius:10px;padding:8px 10px!important;font-size:14px;font-weight:700;margin-bottom:8px!important}.hcc-luu{font-size:13px;font-weight:700;color:#8A3A10;margin-top:6px!important}
.hcc-o{display:block;width:100%;min-height:48px;border:2px solid transparent;border-radius:12px;background:var(--k);padding:9px 12px;font-weight:650!important;font-size:14.5px!important;line-height:1.35!important}.hcc-o small{display:block;font-weight:500;font-size:12.5px;color:var(--p)}.hcc-o .hang{display:flex;justify-content:space-between;gap:8px}.hcc-o i{font-style:normal;font-variant-numeric:tabular-nums;white-space:nowrap}
.hcc-o[aria-pressed=true]{background:var(--v);border-color:var(--c);color:#1E2A22!important}.hcc-o[aria-pressed=true] small{color:#3D2A22}.hcc-o[aria-pressed=true]::before{content:'✓ ';font-weight:800}.hcc-o[aria-pressed=true] .hang{display:inline-flex;width:calc(100% - 22px)}.hcc-o[aria-disabled=true],.hcc-o:disabled:not([aria-pressed=true]){background:transparent;border-color:var(--k)}.hcc-o:disabled{cursor:default}
@media(hover:hover){.hcc-o:not(:disabled):hover,.hcc-cua:hover{filter:brightness(.97)}}
.hcc-cau{font-size:16px;line-height:1.75!important}.hcc-tr{display:inline-block;max-width:100%;vertical-align:middle;border:0;border-bottom:2px dashed var(--c);background:none;font-weight:800!important;padding:4px 6px;min-width:64px;min-height:44px;border-radius:6px 6px 0 0}.hcc-tr.dang{background:var(--v);color:#1E2A22!important}
.hcc-san{font-size:13px;color:var(--p);margin-top:8px!important;display:flex;align-items:center;justify-content:space-between;gap:8px}
.hcc-chan{position:sticky;bottom:0;padding:10px 0 max(8px,env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--t) 24%);z-index:2;margin-top:6px}
.hcc-chinh{width:100%;min-height:50px;border:0;border-radius:14px;background:#D9E7E3;color:#123B3A!important;font-weight:800!important;font-size:16px!important;text-align:center!important;padding:8px 12px}.hcc-chinh small{font-weight:600;font-size:12.5px}.hcc-chinh.san{background:var(--x);color:var(--clay-on-teal,#fff)!important}
.hcc-bao{background:#FDE1CE;color:#5A2608;border-radius:10px;padding:8px 10px!important;font-weight:700;font-size:14px;margin-bottom:8px!important}
.hcc-tien{width:100%;border-collapse:collapse;font-size:14.5px}.hcc-tien th{font-weight:500;text-align:left;padding:5px 0}.hcc-tien th small{color:var(--p)}.hcc-tien td{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;padding:5px 0 5px 8px}.hcc-tien .tong th,.hcc-tien .tong td{font-weight:800;border-top:2px solid var(--m);font-size:16px}
.hcc-tin{border-left:4px solid #2F8F6B;padding:2px 0 2px 10px!important;margin-top:8px!important;font-size:14px;font-weight:650}.hcc-tin.xau{border-color:#B3261E}
.hcc-hoi{font-size:17px!important;font-weight:800;margin:14px 0 8px!important;color:var(--m)}.hcc-vi{background:var(--v);color:#1E2A22;border-radius:12px;padding:10px 12px;margin-top:10px}.hcc-vi p{font-size:15px}
.hcc-cham{margin-top:12px}.hcc-cham h4{font-size:15px;font-weight:800;color:var(--m)}.hcc-cham ul{list-style:none;display:grid;gap:6px;margin-top:4px!important}.hcc-cham li{font-size:14px;border-left:4px solid #2F8F6B;padding-left:10px}.hcc-cham li.chua{border-color:#B3261E}.hcc-cham li b{display:block}
.hcc-them{margin-top:12px}.hcc-them>summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700;font-size:14px;color:var(--clay-teal,#006687)}
.hcc-luat{padding-left:20px!important;font-size:14.5px}.hcc-luat li{margin:3px 0}.hcc-o .de{background:#1D6B45;color:#fff;border-radius:6px;padding:1px 7px;font-size:12px;height:max-content}.hcc-ma{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px;align-items:end}.hcc-ma label{font-size:13px;font-weight:700}.hcc-ma input{display:block;width:100%;min-height:44px;border:1.5px solid var(--p);border-radius:10px;background:#fff;color:#1E2A22;font:inherit;font-size:16px;padding:0 10px;margin-top:4px}.hcc-cuoi{margin:14px 0 12px}
.hcc button.ptg{min-height:44px}
.hcc .bz-blackbox-note{display:none}html.bz-blackbox .hcc .bz-blackbox-note{display:block}html.bz-blackbox .hcc .bz-explain{display:none!important}
@media(min-width:640px){.hcc-the:not(.mot){grid-template-columns:repeat(2,minmax(0,1fr))}[data-hc-cuon] .hcc-the:not(.mot){grid-template-columns:1fr}}`;
  function injectCss(doc) {
    const d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || d.getElementById('hcc-css')) return;
    const s = d.createElement('style'); s.id = 'hcc-css'; s.textContent = CSS; (d.head || d.documentElement).appendChild(s);
  }

  const api = { BAN, MO_TU, TEN, LUAT, VAI, huongDan, datBienCo, linkedDu, dayDu, giayConXin, viecCuaVu, loiKiemTra, tao, cot, phieuCu, nhatKyCu, injectCss };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DurianPlay = api;
})(typeof window !== 'undefined' ? window : globalThis);
