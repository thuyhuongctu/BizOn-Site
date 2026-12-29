/* Hộ Chiếu Sầu Riêng – ghép lý do bằng thẻ (đặc tả 029, câu chuyện 7)
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * Mỗi vụ đội bấm ba lần: căn cứ, đánh đổi (trước khi chốt) và nguyên nhân (sau khi có kết quả). Mỗi bộ có 4 thẻ,
 * đúng 1 thẻ được điểm. Máy chấm theo dữ kiện của vụ (giá, phí, hạn mức, giấy tờ), không theo lãi lỗ.
 * Điểm lập luận tối đa 18, tách khỏi điểm của game. Hàm thuần: cùng ván, cùng quyết định thì cùng bộ thẻ, cùng điểm.
 */
(function (root) {
  'use strict';

  const nap = (ten, tep) => root[ten] || (typeof require === 'function' ? require(tep) : null);
  const engine = () => nap('DurianEngine', './ho-chieu-sau-rieng-engine.js'), lo = () => nap('DurianLots', './ho-chieu-sau-rieng-lo.js'), why = () => nap('DurianWhy', './ho-chieu-sau-rieng-vi-sao.js');
  const SO_THE = 4, TOI_DA = 18, DAT = 11;
  const GIAY = { area: ['mã vùng trồng', 'an area code'], pack: ['mã đóng gói', 'a packing code'], freezer: ['kho cấp đông', 'a freezer'], test: ['giấy kiểm nghiệm', 'a test certificate'] };
  const giay = (k, L) => L(GIAY[k][0], GIAY[k][1]);

  function rung(seed) { return engine().mulberry32(seed >>> 0); }
  function xao(ds, rnd) { const a = ds.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // Thông tin từng cửa ở vụ này, đọc từ engine ở chế độ kỳ vọng: giá bán sau thuế, phí, hạn mức, số tấn vượt.
  function cua(D, st, qd) {
    const E = engine(), Lo = lo(), ev = E.eventFor(D, st), eff = (ev && ev.options[qd.option] ? ev.options[qd.option].eff : null) || {};
    const mo = Lo.openIds(D, st, eff), f = E.forecast(D, st, qd), t = Lo.lotTons(D, st, qd), out = {};
    D.channels.forEach(c => {
      const b = f.byChannel.find(x => x.id === c.id), vuot = t.over.find(x => x.id === c.id);
      out[c.id] = { id: c.id, mo: mo.includes(c.id), gia: b.price * (1 - (c.tariff || 0)), phi: c.cost + (c.freezeCost ? c.freezeCost * f.depotEstimate : 0), han: c.id in t.caps ? t.caps[c.id] : c.cap, vuot: vuot ? vuot.t : 0, can: c.needs.slice(), thue: c.tariff || 0 };
    });
    return { cua: out, mo, moiLo: t.each, vua: f.depotEstimate };
  }

  // Cửa đội gửi nhiều nhất; bằng nhau thì lấy cửa giá cao hơn.
  function cuaChinh(lots, C) {
    const dem = {}; lots.forEach(id => { const k = id || 'DOM'; dem[k] = (dem[k] || 0) + 1; });
    return Object.keys(dem).sort((a, b) => dem[b] - dem[a] || C.cua[b].gia - C.cua[a].gia)[0];
  }

  // Dữ kiện của vụ dùng để chấm mọi thẻ. g0: xét theo một cửa khác của đội thay cho cửa chính (C0: dùng lại bảng cửa đã tính).
  function boiCanh(D, st, qd, lots, g0, C0) {
    const C = C0 || cua(D, st, qd), g = g0 || cuaChinh(lots, C), mo = C.mo.map(id => C.cua[id]);
    const tron = { gia: x => Math.round(x.gia), phi: x => Math.round(x.phi * 10) };   // so theo số đội nhìn thấy trên thẻ cửa
    // bằng nhau trên màn hình thì cửa của đội cũng tính là cao nhất hoặc thấp nhất
    const dau = (k, chieu) => { const top = mo.slice().sort((a, b) => (tron[k](b) - tron[k](a)) * chieu)[0]; return tron[k](C.cua[g]) === tron[k](top) ? g : top.id; };
    return { C, g, x: C.cua[g], giaCao: dau('gia', 1), giaThap: dau('gia', -1), phiCao: dau('phi', 1), phiThap: dau('phi', -1), don: lots.every(id => (id || 'DOM') === g), uuTien: qd.priority || 'finance', cuoi: st.n >= D.seasons.length };
  }

  const UYTIN = ['CN', 'TW', 'JP'];
  // dung(b): true / false, hoặc null khi câu chưa đủ rõ để chấm (không đưa vào bộ thẻ). vi/en đọc nối sau «vì …».
  const CAN = [
    { id: 'giacao', muc: 'profit', vi: 'bán được giá cao nhất trong các cửa đang mở', en: 'it pays the highest price of the open gates', dung: b => b.giaCao === b.g },
    { id: 'phithap', muc: 'cash', vi: 'phí vận chuyển thấp nhất trong các cửa đang mở', en: 'it has the lowest shipping cost of the open gates', dung: b => b.phiThap === b.g },
    { id: 'khonggiay', muc: 'cash', vi: 'cửa này không đòi mã, giấy kiểm nghiệm hay kho lạnh', en: 'this gate asks for no code, test certificate or freezer', dung: b => !b.x.can.length },
    { id: 'nhanhet', muc: 'profit', vi: 'cửa này nhận hết số trái đội gửi vào', en: 'this gate takes all the fruit we send', dung: b => b.x.vuot < 0.1 },
    { id: 'chinhthuc', muc: 'share', vi: 'đi đường chính thức, hạn mức không bị siết dần', en: 'it is official trade, so the limit does not shrink', dung: b => (b.g === 'CN' ? true : b.g === 'BORDER' ? false : null) },
    { id: 'giulau', muc: 'capability', vi: 'trái cấp đông giữ được lâu, không lo chín dồn', en: 'frozen fruit keeps for long, with no rush to sell', dung: b => b.g === 'FROZEN' },
    { id: 'uytin', muc: 'rep', vi: 'xuất khẩu đạt chuẩn thì uy tín của đội tăng', en: 'exporting to standard raises our reputation', dung: b => UYTIN.includes(b.g) },
    { id: 'khongkiem', muc: 'rep', vi: 'hàng không phải qua kiểm dịch ở cửa khẩu', en: 'the fruit skips quarantine at the border', dung: b => (b.g === 'DOM' ? true : b.g === 'BORDER' ? null : false) }
  ];
  // vi/en đọc nối sau «chấp nhận …»
  const DOI = [
    { id: 'siet', vi: 'hạn mức cửa này giảm dần qua từng vụ', en: 'this gate\'s limit shrinks every season', dung: b => b.g === 'BORDER' },
    { id: 'chan', vi: 'có thể bị chặn ở cửa khẩu, phải bán rẻ trong nước', en: 'the lot may be blocked and sold cheaply at home', dung: b => (b.g === 'CN' ? true : ['BORDER', 'JP'].includes(b.g) ? null : false) },
    { id: 'huy', vi: 'có thể bị tiêu hủy nếu kiểm dịch không đạt', en: 'the lot may be destroyed if it fails quarantine', dung: b => (b.g === 'JP' ? true : b.g === 'CN' ? null : false) },
    { id: 'thue', vi: 'mất một phần tiền bán vì thuế nhập khẩu', en: 'part of the sales money goes to import duty', dung: b => b.x.thue > 0 },
    { id: 'dong', vi: 'tốn thêm tiền cấp đông cho mỗi ký trái', en: 'freezing adds a cost to every kilo', dung: b => b.g === 'FROZEN' },
    { id: 'giathap', vi: 'giá bán thấp nhất trong các cửa đang mở', en: 'the lowest price of the open gates', dung: b => b.giaThap === b.g },
    { id: 'phicao', vi: 'phí vận chuyển cao nhất trong các cửa đang mở', en: 'the highest shipping cost of the open gates', dung: b => b.phiCao === b.g },
    { id: 'vuot', vi: 'gửi quá hạn mức, phần dư phải bán trong nước', en: 'shipping over the limit, with the excess sold at home', dung: b => (b.x.vuot < 0.1 ? false : b.g === 'CN' ? null : true) },
    { id: 'thieuma', vi: 'một phần trái không có mã, phải bán trong nước', en: 'some fruit has no code and must sell at home', dung: b => (b.g === 'CN' ? b.x.vuot >= 0.1 : null) },
    { id: 'don', vi: 'dồn cả ba lô vào một cửa, kẹt là kẹt cả vụ', en: 'all three lots in one gate, so one jam hits them all', dung: b => b.don },
    { id: 'giaysau', vi: 'trả tiền xin giấy vụ này, vụ sau mới dùng được', en: 'paying for papers now that only work next season', dung: b => (b.uuTien === 'finance' ? false : b.cuoi ? null : ['area', 'pack', 'freezer'].includes(b.uuTien) ? true : null) }   // vụ cuối không còn vụ sau
  ];

  // Chọn 1 thẻ đúng và 3 thẻ sai, xáo theo mã ván và số vụ. khac: dữ kiện theo các cửa khác đội cũng gửi lô; thẻ nào đúng
  // (hoặc chưa đủ rõ) với một trong các cửa ấy thì không đem làm thẻ sai, vì đội thật sự phải chịu điều đó.
  function boc(kho, b, seed, khac) {
    const rnd = rung(seed), dung = kho.filter(k => k.dung(b) === true), loc = chat => kho.filter(k => k.dung(b) === false && !(khac || []).some(o => (chat ? k.dung(o) !== false : k.dung(o) === true)));
    let sai = loc(true); if (sai.length < SO_THE - 1) sai = loc(false);   // thiếu thẻ thì mới nhận thẻ chưa rõ với cửa khác (vét 1 triệu cách gửi chưa gặp)
    if (!dung.length || sai.length < SO_THE - 1) return null;
    const d = xao(dung, rnd)[0], the = xao([d].concat(xao(sai, rnd).slice(0, SO_THE - 1)), rnd);
    return { the: the.map(k => k.id), dung: d.id };
  }
  // Hai bộ thẻ trước khi chốt. lots: 3 cửa đã gửi (id kênh, «DOM» hoặc null = chợ trong nước).
  function truocChot(D, st, qd, lots) {
    const b = boiCanh(D, st, qd, lots), goc = (st.seed + st.n * 48611) >>> 0, ma = engine().seedFrom(b.g + '|' + b.uuTien);
    const khac = [...new Set(lots.map(id => id || 'DOM'))].filter(id => id !== b.g).map(id => boiCanh(D, st, qd, lots, id, b.C));
    return { cua: b.g, can: boc(CAN, b, goc ^ ma), doi: boc(DOI, b, (goc + 977) ^ ma, khac), b };
  }
  const tim = (kho, id) => kho.find(k => k.id === id);
  const chu = (loai, id, L) => { const k = tim(loai === 'can' ? CAN : DOI, id); return k ? L(k.vi, k.en) : ''; };
  const HOA = s => s.charAt(0).toUpperCase() + s.slice(1);

  function cauGhep(ly, L) {
    const ten = why().tenCua(ly.cua, L);
    return ly.cua === 'DOM'
      ? L(`Chúng tôi bán ở ${ten} vì ${chu('can', ly.can, L)}, và chấp nhận ${chu('doi', ly.doi, L)}.`, `We sell on ${ten} because ${chu('can', ly.can, L)}, and we accept this: ${chu('doi', ly.doi, L)}.`)
      : L(`Chúng tôi gửi qua ${ten} vì ${chu('can', ly.can, L)}, và chấp nhận ${chu('doi', ly.doi, L)}.`, `We ship through ${ten} because ${chu('can', ly.can, L)}, and we accept this: ${chu('doi', ly.doi, L)}.`);
  }

  // Lời giải thích của một thẻ theo dữ kiện vụ ấy: nêu số để đội tự đối chiếu. so(x) = nghìn đ/kg.
  function giaiThich(loai, id, b, L, so) {
    const t = x => why().tenCua(x, L), x = b.x, C = b.C.cua;
    const can = x.can.map(k => giay(k, L)).join(L(' và ', ' and '));
    const G = {
      giacao: L(`Giá cao nhất là ${t(b.giaCao)}, ${so(C[b.giaCao].gia)} nghìn/kg.`, `The highest price is ${t(b.giaCao)}, ${so(C[b.giaCao].gia)}k/kg.`),
      phithap: L(`Phí thấp nhất là ${t(b.phiThap)}, ${so(C[b.phiThap].phi)} nghìn/kg.`, `The lowest cost is ${t(b.phiThap)}, ${so(C[b.phiThap].phi)}k/kg.`),
      khonggiay: x.can.length ? L(`${HOA(t(b.g))} cần ${can}.`, `${HOA(t(b.g))} needs ${can}.`) : L(`${HOA(t(b.g))} không đòi giấy tờ riêng.`, `${HOA(t(b.g))} asks for no special papers.`),
      nhanhet: x.vuot >= 0.1 && b.g === 'CN' ? L(`${so(x.vuot)} tấn không có mã vùng trồng, phải bán trong nước.`, `${so(x.vuot)} t had no area code and went to the home market.`) : x.vuot >= 0.1 ? L(`Cửa này chỉ nhận một phần, dư ${so(x.vuot)} tấn phải bán trong nước.`, `This gate took only part of it; ${so(x.vuot)} t went to the home market.`) : L('Số trái gửi vào nằm trong mức cửa này nhận.', 'What you sent is within what this gate takes.'),
      chinhthuc: b.g === 'CN' ? L('Chính ngạch không có hạn mức, miễn là hàng có mã.', 'Official trade has no limit, as long as the fruit is coded.') : L('Tiểu ngạch bị siết thêm sau mỗi vụ.', 'Border trade is tightened every season.'),
      giulau: L('Chỉ cửa đông lạnh bán trái đã cấp đông.', 'Only the frozen gate sells frozen fruit.'),
      uytin: UYTIN.includes(b.g) ? L('Hàng qua cửa này mà đạt thì uy tín tăng.', 'Clean lots through this gate raise reputation.') : L('Uy tín chỉ tăng khi hàng đạt ở chính ngạch, Đài Loan hoặc Nhật Bản.', 'Reputation rises only with clean lots to official China, Taiwan or Japan.'),
      khongkiem: b.g === 'DOM' ? L('Bán trong nước thì không qua cửa khẩu.', 'Home sales never cross the border.') : L('Hàng xuất khẩu qua cửa này phải kiểm dịch.', 'Exports through this gate go through quarantine.'),
      siet: b.g === 'BORDER' ? L('Tiểu ngạch bị siết thêm sau mỗi vụ.', 'Border trade is tightened every season.') : L('Chỉ tiểu ngạch bị siết dần.', 'Only border trade is being tightened.'),
      chan: b.g === 'CN' ? L('Lô chính ngạch không đạt kiểm tra thì bị chặn, bán trong nước còn nửa giá.', 'Official lots that fail inspection are blocked and sell at home for half price.') : L('Rủi ro bị chặn rồi bán rẻ là của chính ngạch.', 'Being blocked and sold cheaply is the official-trade risk.'),
      huy: b.g === 'JP' ? L('Nhật Bản tiêu hủy lô không đạt kiểm dịch.', 'Japan destroys lots that fail quarantine.') : L('Chỉ Nhật Bản tiêu hủy lô không đạt.', 'Only Japan destroys failed lots.'),
      thue: x.thue ? L(`Đài Loan đánh thuế ${Math.round(x.thue * 100)}%.`, `Taiwan charges a ${Math.round(x.thue * 100)}% duty.`) : L('Trong game, chỉ Đài Loan đánh thuế nhập khẩu.', 'In this game, only Taiwan charges import duty.'),
      dong: L('Chỉ cửa đông lạnh phải trả tiền cấp đông.', 'Only the frozen gate pays for freezing.'),
      giathap: L(`Giá thấp nhất là ${t(b.giaThap)}, ${so(C[b.giaThap].gia)} nghìn/kg.`, `The lowest price is ${t(b.giaThap)}, ${so(C[b.giaThap].gia)}k/kg.`),
      phicao: L(`Phí cao nhất là ${t(b.phiCao)}, ${so(C[b.phiCao].phi)} nghìn/kg.`, `The highest cost is ${t(b.phiCao)}, ${so(C[b.phiCao].phi)}k/kg.`),
      thieuma: x.vuot >= 0.1 ? L(`${so(x.vuot)} tấn không có mã vùng trồng.`, `${so(x.vuot)} t had no area code.`) : L('Trái gửi chính ngạch đều có mã.', 'All fruit sent to official trade was coded.'),
      vuot: x.vuot >= 0.1 ? L(`Đội gửi dư ${so(x.vuot)} tấn so với hạn mức.`, `You sent ${so(x.vuot)} t over the limit.`) : L('Vụ này đội không gửi quá hạn mức cửa ấy.', 'You did not exceed that gate\'s limit this season.'),
      don: b.don ? L('Cả ba lô vào cùng một cửa.', 'All three lots went to one gate.') : L('Đội đã chia ba lô ra nhiều cửa.', 'You spread the lots over several gates.'),
      giaysau: ['area', 'pack', 'freezer'].includes(b.uuTien) ? L('Giấy xin vụ này có hiệu lực từ vụ sau.', 'Papers bought now take effect next season.') : L('Vụ này đội không xin giấy nào cho vụ sau.', 'You bought no paper for next season.')
    };
    return G[id] || '';
  }

  // Thẻ nguyên nhân sau vụ: đúng = khoản lớn nhất máy tính ra (DurianWhy.ghi). Khoản ngang với khoản chính không đưa vào.
  function sauVu(D, r, g, seed) {
    const lo_ = r.profit < 0, co = g.khoan.map(x => x.id), dung = g.chinh;
    if (!dung) return null;
    const phu = lo_ ? ['giay', 'lai', 'bienco', 'tran', 'ma', 'chan', 'tin'] : ['bienco', 'giay', 'lai', 'tin'];
    // thẻ «không có mã» chỉ đem ra khi đội có gửi chính ngạch
    const kho = co.filter(id => id.startsWith('cua:')).concat(lo_ ? co.filter(id => !id.startsWith('cua:')) : [], phu.filter(id => (id !== 'bienco' || r.eventId) && (id !== 'ma' || (r.decision.alloc.CN || 0) > 0)));
    const sai = [...new Set(kho)].filter(id => id !== dung && !g.ngang.includes(id) && (lo_ || (id !== 'tran' && id !== 'ma')));
    const rnd = rung((seed + r.n * 60013) >>> 0);
    // các cửa đã dùng luôn được đưa vào trước, rồi tới khoản khác
    const uu = sai.filter(id => id.startsWith('cua:')), con = xao(sai.filter(id => !id.startsWith('cua:')), rnd);
    return { the: xao([dung].concat(uu.concat(con).slice(0, SO_THE - 1)), rnd), dung };
  }
  function chuNguyenNhan(D, id, r, L) {
    const lo_ = r.profit < 0, ev = r.eventId && D.events.find(e => e.id === r.eventId), [k, c] = id.split(':'), cuoi = r.n >= D.seasons.length;
    if (k === 'cua') { const t = why().tenCua(c, L); return lo_ ? L(`Bán qua ${t} hụt tiền nhiều nhất`, `Sales through ${t} lost the most`) : L(`Bán qua ${t} lời nhiều nhất`, `Sales through ${t} earned the most`); }
    const A = {
      tran: lo_ ? L('Gửi quá hạn mức, phần dư bán rẻ trong nước', 'Over the limit, the excess sold cheaply at home') : L('Phần vượt hạn mức bán trong nước có lời', 'The excess sold at home made money'),
      ma: L('Trái gửi chính ngạch không có mã, phải bán trong nước', 'Fruit sent to official trade had no code and sold at home'),
      chan: L('Lô hàng bị chặn hoặc bị tiêu hủy ở cửa khẩu', 'A lot was blocked or destroyed at the border'),
      giay: lo_ ? (cuoi ? L('Tiền xin giấy ở vụ cuối', 'Money spent on papers in the last season') : L('Tiền xin giấy, đầu tư cho vụ sau', 'Money spent on papers and investment')) : L('Giấy vừa xin đã sinh lời ngay vụ này', 'The new papers paid off this very season'),
      tin: lo_ ? L('Tiền mua tin thị trường', 'Money spent on market information') : L('Tin đã mua giúp bán được giá cao hơn', 'Bought information raised our selling price'),
      lai: lo_ ? L('Tiền lãi vay ngân hàng', 'Bank loan interest') : L('Đội không phải trả nhiều lãi vay', 'We paid little loan interest'),
      bienco: ev ? L(`Biến cố «${ev.vi.replace(/[«»]/g, '')}»`, `The event “${ev.en}”`) : ''
    };
    return A[k] || '';
  }

  // Quy về mã nguyên nhân của nhật ký cũ (DurianCore.causes) để tệp dữ liệu giữ nguyên cột journal_cause
  const maCu = id => { const k = String(id).split(':')[0]; return { bienco: 'event', chan: 'inspection', cua: 'price' }[k] || 'other'; };
  const mucTieu = id => (tim(CAN, id) || { muc: 'profit' }).muc;

  // Điểm một vụ (0–3) và cả ván (tối đa 18). ly = { cua, can, canDung, doi, doiDung, nn, nnDung }
  const diemVu = ly => (ly ? (ly.can && ly.can === ly.canDung ? 1 : 0) + (ly.doi && ly.doi === ly.doiDung ? 1 : 0) + (ly.nn && ly.nn === ly.nnDung ? 1 : 0) : 0);
  const diemVan = ds => ds.reduce((a, x) => a + diemVu(x), 0);

  const api = { SO_THE, TOI_DA, DAT, GIAY, CAN, DOI, cua, cuaChinh, boiCanh, truocChot, sauVu, chu, chuNguyenNhan, cauGhep, giaiThich, maCu, mucTieu, diemVu, diemVan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DurianReason = api;
})(typeof window !== 'undefined' ? window : globalThis);
