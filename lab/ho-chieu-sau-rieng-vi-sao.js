/* Hộ Chiếu Sầu Riêng – vì sao vụ này lãi hay lỗ (đặc tả 029)
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * Đọc kết quả engine đã tính, không đổi công thức: tách lãi lỗ thành các dòng tiền cộng khớp, tìm khoản lớn nhất
 * làm đội lãi hoặc lỗ, và nói vì sao điểm tăng hay giảm. Hàm thuần, không đụng DOM, cùng dữ liệu thì cùng kết quả.
 * Dùng chung cho bản gọn và bản 3D.
 */
(function (root) {
  'use strict';

  const engine = () => root.DurianEngine || (typeof require === 'function' ? require('./ho-chieu-sau-rieng-engine.js') : null);
  const GAN = 0.85;   // khoản thứ hai đạt từ 85% khoản lớn nhất thì coi là ngang nhau: không đưa vào thẻ
  const kenh = (D, id) => D.channels.find(c => c.id === id);
  const nganTen = { CN: ['chính ngạch', 'official trade'], BORDER: ['tiểu ngạch', 'border trade'], FROZEN: ['đông lạnh', 'frozen'], TW: ['Đài Loan', 'Taiwan'], JP: ['Nhật Bản', 'Japan'], DOM: ['chợ trong nước', 'the home market'] };
  const tenCua = (id, L) => L(nganTen[id][0], nganTen[id][1]);

  // Làm tròn từng dòng về d chữ số sao cho tổng các dòng đúng bằng tổng đã làm tròn (phần dư lớn nhất).
  function tronKhop(ds, tong, d) {
    const m = Math.pow(10, d == null ? 2 : d), dich = Math.round(tong * m);
    const tho = ds.map(x => x * m), nguyen = tho.map(x => Math.floor(x + 1e-9));
    let thua = dich - nguyen.reduce((a, b) => a + b, 0);
    const thuTu = tho.map((x, i) => [x - nguyen[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]);
    for (let k = 0; thua > 0 && thuTu.length; k++, thua--) nguyen[thuTu[k % thuTu.length]]++;
    for (let k = thuTu.length - 1; thua < 0 && thuTu.length; k--, thua++) nguyen[thuTu[(k + thuTu.length * 9) % thuTu.length]]--;
    return nguyen.map(x => x / m);
  }

  // Các dòng tiền của một vụ. Tổng các dòng = lãi lỗ, kể cả sau khi làm tròn 2 chữ số.
  function dongTien(D, r) {
    const ds = [];
    r.byChannel.filter(c => c.qty > 0.05).forEach(c => ds.push({ id: 'ban:' + c.id, v: c.revenue, tan: c.qty, tt: c.status }));
    if (r.fraudRev) ds.push({ id: 'nhan', v: r.fraudRev });
    ds.push({ id: 'mua', v: -r.purchase }, { id: 'cho', v: -r.logistics });
    if (r.priorityCost) ds.push({ id: 'giay', v: -r.priorityCost, loai: r.decision.priority });
    if (r.intelCost) ds.push({ id: 'tin', v: -r.intelCost });
    if (r.eventCash) ds.push({ id: 'bienco', v: r.eventCash });
    if (r.finance) ds.push({ id: 'lai', v: -r.finance });
    // phần tiền nằm ngoài các dòng trên (kênh gần như không có hàng) dồn vào dòng chở
    const lech = r.profit - ds.reduce((a, x) => a + x.v, 0);
    if (Math.abs(lech) > 1e-9) ds.find(x => x.id === 'cho').v += lech;
    const tron = tronKhop(ds.map(x => x.v), r.profit, 2);
    ds.forEach((x, i) => { x.v = tron[i]; });
    return { ds, tong: Math.round(r.profit * 100) / 100 };
  }

  // Tác động của biến cố: lãi kỳ vọng với cách đội chọn trừ lãi kỳ vọng nếu không có tác động nào (cùng giá vựa thật).
  function tacDongBienCo(D, truoc, qd, r) {
    const E = engine(), ev = E.eventFor(D, truoc);
    if (!ev) return 0;
    const D2 = Object.assign({}, D, { events: D.events.map(e => (e.id === ev.id ? Object.assign({}, e, { options: e.options.map(o => Object.assign({}, o, { eff: {} })) }) : e)) });
    const lai = d => { const h = E.playSeason(d, truoc, qd, { expected: true, depotEstimate: r.depot }).history; return h[h.length - 1].profit; };
    return lai(D) - lai(D2);
  }

  // Từng khoản làm đội lãi (dương) hoặc lỗ (âm). Lời của một cửa = bán − chở − phần tiền mua trái của số hàng ấy.
  // Trái về chợ trong nước ngoài ý đội tách hai khoản: «ma» = gửi chính ngạch mà không có mã vùng trồng (chính ngạch không có
  // hạn mức), «tran» = phần vượt hạn mức của các cửa khác.
  function cacKhoan(D, truoc, qd, r) {
    const tong = r.volume * (1 - r.loss), muaMoiTan = tong > 0 ? r.purchase / tong : 0, ds = [];
    r.byChannel.forEach(c => {
      if (c.qty <= 0.05) return;
      const ch = kenh(D, c.id), dung = c.qty * c.price / 1000 * (1 - (ch.tariff || 0));
      if (c.id === 'DOM') {
        const tuChon = Math.min(c.qty, r.sellable * (r.decision.alloc.DOM || 0)), du = c.qty - tuChon, moiTan = (c.revenue - c.cost) / c.qty - muaMoiTan;
        const cn = r.byChannel.find(x => x.id === 'CN'), ma = Math.min(du, Math.max(0, r.sellable * (r.decision.alloc.CN || 0) - (cn ? cn.qty : 0))), tran = du - ma;
        if (tuChon > 0.05) ds.push({ id: 'cua:DOM', v: tuChon * moiTan, tan: tuChon });
        if (ma > 0.05) ds.push({ id: 'ma', v: ma * moiTan, tan: ma });
        if (tran > 0.05) ds.push({ id: 'tran', v: tran * moiTan, tan: tran });
        return;
      }
      ds.push({ id: 'cua:' + c.id, v: dung - c.cost - c.qty * muaMoiTan, tan: c.qty });
      if (c.status !== 'ok') ds.push({ id: 'chan', v: c.revenue - dung, cua: c.id, kq: c.status });
    });
    if (r.priorityCost) ds.push({ id: 'giay', v: -r.priorityCost });
    if (r.intelCost) ds.push({ id: 'tin', v: -r.intelCost });
    if (r.finance) ds.push({ id: 'lai', v: -r.finance });
    if (r.eventId) { const v = tacDongBienCo(D, truoc, qd, r); if (Math.abs(v) > 0.005) ds.push({ id: 'bienco', v }); }
    return ds;
  }

  const CHO = ['cua:DOM', 'ma', 'tran'];   // ba khoản nằm chung một dòng «Bán · Chợ trong nước» trên bảng tiền
  // Vụ lãi: gộp theo đúng dòng tiền đội nhìn thấy. Tiền mất vì lô bị chặn hay tiêu hủy trừ vào chính cửa ấy (không khen
  // cửa vừa bị chặn bằng số tiền giả định); trái thiếu mã và phần vượt hạn mức nhập vào chợ trong nước.
  function gopVuLai(ds) {
    const out = [], cong = (id, x) => { const c = out.find(y => y.id === id); if (c) { c.v += x.v; if (x.tan) c.tan = (c.tan || 0) + x.tan; } else out.push({ id, v: x.v, tan: x.tan || 0 }); };
    ds.forEach(x => { if (x.id === 'chan') cong('cua:' + x.cua, { v: x.v }); else if (x.id === 'ma' || x.id === 'tran') cong('cua:DOM', x); else if (x.id.startsWith('cua:')) cong(x.id, x); else out.push(Object.assign({}, x)); });
    out.forEach(x => { x.v = Math.round(x.v * 1000) / 1000; });
    return out;
  }
  // Khoản chính: khoản lớn nhất cùng chiều với lãi lỗ của vụ. ngang = các khoản không đem làm thẻ sai: khoản gần bằng khoản
  // chính; ở vụ lỗ, khoản âm nằm chung dòng chợ trong nước với khoản chính; và cửa đứng đầu các cửa khi khoản chính không
  // phải một cửa (thẻ «bán qua … nhiều nhất» của cửa ấy đọc riêng vẫn đúng).
  function khoanChinh(ds, profit) {
    const lo = profit < 0, chieu = lo ? -1 : 1, hop = (lo ? ds : gopVuLai(ds)).filter(x => x.v * chieu > 0).sort((a, b) => b.v * chieu - a.v * chieu);
    if (!hop.length) return { chinh: null, ngang: [] };
    const c = hop[0], ngang = hop.slice(1).filter(x => x.v * chieu >= GAN * c.v * chieu).map(x => x.id), them = id => { if (id && id !== c.id && !ngang.includes(id)) ngang.push(id); };
    if (lo && CHO.includes(c.id)) hop.forEach(x => { if (CHO.includes(x.id)) them(x.id); });
    if (!c.id.startsWith('cua:')) them((hop.find(x => x.id.startsWith('cua:')) || {}).id);
    if (c.id === 'chan' && c.cua) them('cua:' + c.cua);   // lô bị chặn là nguyên nhân chính: dòng tiền của chính cửa ấy cũng hụt nhiều nhất, nên thẻ cửa ấy không đem làm thẻ sai
    return { chinh: c, ngang };
  }

  // Bản ghi một vụ, tính lúc chốt (khi còn đủ trạng thái trước vụ) rồi lưu trong phiếu.
  function ghi(D, truoc, qd, sau) {
    const E = engine(), r = sau.history[sau.history.length - 1], S0 = E.summary(D, truoc), S1 = E.summary(D, sau);
    const khoan = cacKhoan(D, truoc, qd, r).map(x => Object.assign(x, { v: Math.round(x.v * 1000) / 1000 })), k = khoanChinh(khoan, r.profit);
    const phan = Object.keys(D.scoreWeights).map(id => ({ id, v: Math.round((S1.parts[id] - S0.parts[id]) * D.scoreWeights[id]) / 100 }));
    return { khoan, chinh: k.chinh ? k.chinh.id : null, chinhV: k.chinh ? k.chinh.v : null, ngang: k.ngang, diem: [Math.round(S0.total * 10) / 10, Math.round(S1.total * 10) / 10], phan };
  }

  const PHAN = { profit: ['lợi nhuận', 'profit'], reputation: ['uy tín', 'reputation'], capability: ['năng lực', 'capability'], adaptation: ['ứng phó biến cố', 'shock response'], sustainability: ['bền vững', 'sustainability'] };

  // Câu «Vì …»: một câu về tiền, thêm một câu về điểm. so(x) định dạng tỷ đồng, dạng số dương.
  function cauVi(D, g, r, L, so) {
    // số của khoản chính lấy từ chinhV (vụ lãi đã gộp); phiếu lưu trước đây không có chinhV thì đọc trong khoan như cũ
    const lo = r.profit < 0, k0 = g.khoan.find(x => x.id === g.chinh), k = g.chinh && (k0 || g.chinhV != null) ? Object.assign({ id: g.chinh }, k0, g.chinhV != null ? { v: g.chinhV } : null) : null, ev = r.eventId && D.events.find(e => e.id === r.eventId), tenBC = ev ? `«${ev.vi.replace(/[«»]/g, '')}»` : '', out = [];
    if (k) {
      const s = so(Math.abs(k.v)), id = k.id.split(':')[0], cua = k.id.split(':')[1];
      if (id === 'cua') out.push(lo ? L(`Vì trái bán qua ${tenCua(cua, L)} không bù nổi tiền mua và tiền chở, hụt ${s}.`, `Because fruit sold through ${tenCua(cua, L)} did not cover buying and shipping: ${s} short.`)
        : L(`Vì trái bán qua ${tenCua(cua, L)} lời ${s}, nhiều nhất vụ này.`, `Because fruit sold through ${tenCua(cua, L)} earned ${s}, the most this season.`));
      else if (id === 'tran') out.push(lo ? L(`Vì đội gửi quá hạn mức: phần dư bán trong nước, hụt ${s}.`, `Because you shipped over the limit: the excess sold at home, ${s} short.`)
        : L(`Vì phần vượt hạn mức bán trong nước vẫn lời ${s}.`, `Because the excess sold at home still earned ${s}.`));
      else if (id === 'ma') out.push(L(`Vì trái gửi chính ngạch không có mã vùng trồng, phải bán trong nước, hụt ${s}.`, `Because fruit sent to official trade had no area code and sold at home: ${s} short.`));   // chỉ gặp ở vụ lỗ
      else if (id === 'chan') out.push(L(`Vì lô đi ${tenCua(k.cua, L)} ${k.kq === 'destroyed' ? 'bị tiêu hủy' : 'bị chặn, phải bán rẻ trong nước'}, mất ${s}.`, `Because the ${tenCua(k.cua, L)} lot was ${k.kq === 'destroyed' ? 'destroyed' : 'blocked and sold cheaply at home'}: ${s} lost.`));
      else if (id === 'giay') out.push(L(`Vì đội chi ${s} xin giấy, là khoản hụt lớn nhất vụ này.`, `Because you spent ${s} on papers, the largest drain this season.`));
      else if (id === 'tin') out.push(L(`Vì đội chi ${s} mua tin.`, `Because you spent ${s} on information.`));
      else if (id === 'lai') out.push(L(`Vì đội trả ${s} tiền lãi vay.`, `Because you paid ${s} in loan interest.`));
      else if (id === 'bienco') out.push(lo ? L(`Vì biến cố ${tenBC} làm đội mất ${s}.`, `Because “${ev ? ev.en : ''}” cost you ${s}.`) : L(`Vì biến cố ${tenBC} đem thêm ${s}.`, `Because “${ev ? ev.en : ''}” brought ${s} more.`));
    }
    const d = g.diem[1] - g.diem[0], up = d > 0.05, down = d < -0.05, theo = g.phan.slice().sort((a, b) => (up ? b.v - a.v : a.v - b.v))[0];
    if (theo && (up || down)) {
      const ten = L(PHAN[theo.id][0], PHAN[theo.id][1]), nguoc = (lo && up) || (!lo && down);
      out.push(up ? (nguoc ? L(`Tiền giảm nhưng điểm vẫn tăng, nhờ ${ten} tăng.`, `Money fell but the score still rose, thanks to ${ten}.`) : L(`Điểm tăng nhiều nhất nhờ ${ten}.`, `The score rose mostly through ${ten}.`))
        : (nguoc ? L(`Có lãi nhưng điểm vẫn giảm, vì ${ten} giảm.`, `You made a profit but the score fell, because ${ten} dropped.`) : L(`Điểm giảm nhiều nhất vì ${ten}.`, `The score fell mostly through ${ten}.`)));
    }
    return out.join(' ');
  }

  const api = { GAN, tenCua, tronKhop, dongTien, cacKhoan, gopVuLai, khoanChinh, ghi, cauVi, PHAN };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DurianWhy = api;
})(typeof window !== 'undefined' ? window : globalThis);
