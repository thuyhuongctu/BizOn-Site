/* Hộ Chiếu Sầu Riêng 3D – chuyện kể quanh phiếu vụ (đặc tả 029, câu chuyện 9)
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * Cách chơi hai màn «Chọn → Kết quả» giữ nguyên các việc phải làm. Tệp này trả lại phần chuyện của bản 3D đầu tiên và để ở chỗ
 * đọc thêm: chuyện của từng vụ kèm nguồn, thành viên phụ trách từng việc, ảnh bốn doanh nghiệp, tranh kết quả, huy hiệu mã số,
 * 8 chặng, 8 bước, đối thủ, và lời nói của mọi nhân vật trong cảnh.
 *
 * Tệp chỉ đọc trạng thái ván. Lựa chọn làm trong lời thoại đi qua đúng hàm bam() của phiếu, nên cùng luật, cùng nhật ký.
 *   chu(app, C)            các hàm vẽ thêm cho phiếu: dau, nguoi, vai, huyHieu, them, tenThem, di
 *   hoiThoai(app, C, k)    khung thoại của nhân vật k.id ở cách chơi mới
 *   viecToi(app), cho(app) việc kế tiếp, và nhân vật đang chờ đội
 */
(function (root) {
  'use strict';
  const D = () => root.DurianData, E = () => root.DurianEngine, Y = () => root.DurianReason, A = () => root.DurianAtlas, CH = () => root.DurianChain, C0 = () => root.DurianCore;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const HC = 'assets/hc/';
  const ANH_VU = ['', '22-hai-quan-trung-quoc-tiep-nhan', '10-khai-hai-quan-vnaccs', '35-cho-ban-le-trung-quoc', '05-kiem-nghiem-chung-thu', '38-sieu-thi-gia-dinh', '33-kho-lanh-che-bien'];
  const ANH_VAI = { htx: 'htx-cai-lay', packer: 'packer-dak-lak', exporter: 'exporter-tphcm', frozen: 'frozen-tien-giang' };
  const PHU_TRACH = { bienco: 'basau', tin: 'trader', lo: 'cmo', nguon: 'coo', giay: 'cfo', lydo: 'ceo' };

  const TIP = {
    break: ['Nhà vườn bẻ kèo khi giá lên. Hợp đồng bao tiêu tốn tiền nhưng giữ được hàng cho vụ sau.', 'Growers break deals when prices rise. Forward contracts cost money but secure next season’s supply.'],
    rain: ['Mưa trái mùa: phun thuốc mạnh cứu được trái nhưng dễ dính dư lượng, cẩn thận cửa Nhật và cửa chính ngạch.', 'Unseasonal rain: heavy spraying saves fruit but risks residues. Careful with Japan and official China.'],
    salinity: ['Hạn mặn: trữ nước, đắp đê tốn tiền nhưng giữ sản lượng và điểm bền vững.', 'Salinity: storing water and building dykes costs money but protects volume and sustainability.'],
    fake: ['Dán nhãn Thái lời nhanh, nhưng bị phát hiện là mất uy tín và có thể bị đóng cửa bán.', 'Relabelling as Thai pays fast, but getting caught costs reputation and can close a gate.'],
    pest: ['Rệp sáp: xử lý kỹ để lô chính ngạch không bị trả về.', 'Mealybugs: treat carefully so official lots aren’t rejected.'],
    glut: ['Hàng dồn, người mua ép giá: chuyển bớt sang Đài Loan, Nhật hoặc trữ lạnh chờ giá.', 'Glut and buyer pressure: divert some to Taiwan and Japan, or hold in cold storage.'],
    residue: ['Cảnh báo dư lượng: kiểm nghiệm từng lô để giữ các cửa giá cao.', 'Residue warning: test every lot to keep the high-price gates open.'],
    thaidrought: ['Thái Lan hạn hán: cơ hội để sầu riêng Việt bán giá tốt. Đẩy mạnh chính ngạch!', 'Drought in Thailand: a chance for Vietnamese durian to sell high. Push official trade!']
  };
  // Người làm việc trong cảnh: tên theo số thứ tự, lời theo việc đang làm (dùng chung cho cách chơi cũ và mới)
  const TEN_CN = 'Anh Tám,Chị Năm,Anh Út,Cô Bảy,Anh Sáu,Chị Mười,Anh Hai,Chị Ba,Chị Thơm,Anh Lộc,Cô Hoa,Anh Phát,Anh Tài,Chú Bảo,Chú Vệ,Cô Lài,Chị Hạnh,Anh Quý,Bé Na,Cô Mai,Anh Khoa,Chị Duyên,Ông Tư,Bà Chín,Anh Hậu,Chị Ngân,Anh Thịnh,Cô Thảo,Chú Lâm,Anh Vũ,Chị Kiều,Anh Đạt,Cô Nhung,Chị Yến,Chị Trang,Chú Sơn,Anh Bình,Chị Liên'.split(',');
  const VIEC_CN = {
    harvest: ['Công nhân thu hoạch', 'Harvester', 'Mình chỉ cắt trái khi đủ độ già. Trái non bị trả về là cả đội mất tiền.', 'I only cut fruit once it’s mature. Unripe fruit gets sent back and the team loses money.'],
    carry: ['Công nhân vận chuyển', 'Porter', 'Mình chở trái từ vườn ra sạp và ra đường lớn. Hao hụt dọc đường là mất lời đó.', 'I carry fruit from the orchards to the stalls and the main road. Every fruit lost on the way is lost profit.'],
    pack: ['Nhân viên đóng gói', 'Packer', 'Phân loại, đóng thùng, dán nhãn đúng chuẩn thì lô chính ngạch mới đi trót lọt.', 'Grade, box and label to standard, or official lots won’t clear.'],
    load: ['Nhân viên kho lạnh', 'Cold-store worker', 'Trái tươi cần kho lạnh khoảng 13,5°C để giữ lâu. Container lạnh chạy suốt ngày đêm.', 'Fresh fruit needs cold storage around 13.5°C to keep. The reefer containers run day and night.'],
    guard: ['Bảo vệ cổng', 'Gate guard', 'Chào bạn! Cổng mở rồi, chúc đội một mùa bội thu.', 'Hello! The gate is open. Wishing your team a great harvest.'],
    stroll: ['Khách đi chợ', 'Market visitor', 'Mùa này sầu riêng thơm quá! Mình đi coi giá ở mấy sạp, trái nào cơm vàng hạt lép là mua liền.', 'The durian smells amazing this season! I’m checking prices at the stalls. Golden flesh and small seeds and I’ll buy right away.'],
    sell: ['Tiểu thương', 'Stall vendor', 'Sầu riêng Ri6, Monthong đây! Hàng đẹp đi chính ngạch, hàng rớt mình bán nội địa giá mềm hơn.', 'Ri6 and Monthong here! Top fruit goes to official export; seconds I sell at home for less.'],
    clean: ['Nhân viên quảng trường', 'Plaza staff', 'Quảng trường sạch thì khách mua mới vui. Cố lên nha!', 'A clean plaza keeps buyers happy. Good luck!']
  };
  const meo = (id, lang) => (TIP[id] || [])[lang === 'en' ? 1 : 0] || '';
  const congNhan = (i, viec, lang) => { const v = VIEC_CN[viec] || VIEC_CN.stroll, e = lang === 'en' ? 1 : 0; return { ten: TEN_CN[i] || (e ? 'Worker' : 'Công nhân'), viec: v[e], loi: v[2 + e] }; };

  // Mọi thứ hay dùng, gom một lần cho mỗi lần vẽ
  function bo(app, C) {
    const s = app.state, en = s.lang === 'en', L = (a, b) => (en ? b : a), d = D(), lc = en ? 'en-US' : 'vi-VN';
    const so = (x, k) => (Number.isFinite(x) ? x : 0).toLocaleString(lc, { maximumFractionDigits: k == null ? 1 : k }), tien = x => (Number.isFinite(x) ? x : 0).toLocaleString(lc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + L(' tỷ', ' bn');
    const nm = o => (o ? (en ? o.en : o.vi) : ''), gon = o => nm(o).split(' (')[0];
    const nguon = k => { const f = k && d.facts && d.facts[k], sk = f ? f.src : d.sources && d.sources[k] ? k : null, r = sk && ((en && d.sourcesEn && d.sourcesEn[sk]) || d.sources[sk]); return r ? L('Nguồn: ', 'Source: ') + r : ''; };
    return { app, C, s, en, L, d, so, tien, nm, gon, nguon, den: !!(root.BizOnExplain && root.BizOnExplain.hidden), P: root.DurianPlay };
  }
  const tenVu = (b, n) => b.nm(b.d.seasons[n - 1]).replace(/^NHIỆM VỤ · |^MISSION · /, '');
  const chuyenVu = (b, n) => { const v = b.d.seasons[n - 1]; return b.en ? v.textEn : v.textVi; };
  const coViec = (k, v) => !!(k && k.viec && k.viec.includes(v));
  const phieu = app => { try { return app._choi ? app._choi.doc() : null; } catch (e) { return null; } };

  /* ---------- phần thêm của phiếu ---------- */
  const anh = (src, alt, cls) => `<img src="${esc(src)}" alt="${esc(alt || '')}" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ''}>`;

  // Đầu phiếu: tranh và chuyện của vụ (màn Chọn), tranh nơi lô bán được nhiều tiền nhất (màn Kết quả)
  function dau(b, pha) {
    const { s, L, d } = b, st = s.st; if (!st) return '';
    if (pha === 'chon') {
      const n = st.n, v = d.seasons[n - 1], k = phieu(b.app), ev = E().eventFor(d, st), chuyen = esc(chuyenVu(b, n));
      const may = ev && k && !coViec(k, 'bienco');   // vụ đội chưa phải chọn cách xử lý: kể biến cố ở đây, việc tương ứng do máy đặt sẵn
      return `<details class="hck-chuyen" data-giu="chuyen-${n}" data-md="0"><summary>${anh(HC + 'chain2/' + ANH_VU[n] + '.webp')}<span><b>${L('Chuyện vụ này', 'This season’s story')}</b><small aria-hidden="true">${chuyen}</small></span></summary>
        <p>${chuyen}</p><p class="ng">${esc(b.nguon(v.anchor))}</p>
        ${may ? `<p class="bc">${anh('assets/' + (b.C.EVIMG[ev.id] || 'hc/event/betray.webp'))}<span><b>${esc(b.nm(ev))}.</b> ${esc(b.en ? ev.textEn : ev.textVi)}</span></p><p class="ng">${esc(b.nguon(ev.src))}</p>` : ''}</details>`;
    }
    if (pha === 'ketqua') {
      const r = st.history[st.history.length - 1]; if (!r) return '';
      const top = (r.byChannel || []).filter(c => c.qty > 0.5).sort((x, y) => (y.revenue || 0) - (x.revenue || 0))[0], hong = (r.byChannel || []).some(c => c.status === 'blocked' || c.status === 'destroyed'), sc = top && b.C.SCENE[top.id];
      const tranh = hong ? 'assets/hc/chain2/16-kiem-tra-nhiet-do-cont.webp' : sc ? HC + 'scene/' + (Array.isArray(sc) ? sc[r.n % sc.length] : sc) + '.webp' : '', win = E().flagFor(s.rivals || [], r).win;
      const g = (r.decision || {}).priority, giay = tenGiay(b, g), huy = giay && (b.C.badge(g, true, true) || b.C.tool('kinh-lup')), cuoi = r.n >= d.seasons.length;
      return `<div class="hck-tranh">${tranh ? anh(tranh) : ''}${anh(b.C.dimg(b.C.pose({ blocked: hong, win, profit: r.profit })), 'Tèo Soi', 'teo')}</div>${huy ? `<p class="hck-huy">${anh(huy)}<span>${L('Vừa xin được: ', 'Just earned: ')}<b>${esc(tenGiay(b, g))}</b>. ${cuoi ? L('Giấy này cộng vào điểm năng lực.', 'It adds to your capability score.') : L('Dùng được từ vụ sau.', 'It works from next season.')}</span></p>` : ''}`;
    }
    return '';
  }
  const tenGiay = (b, id) => { const g = { area: ['mã vùng trồng', 'area code'], pack: ['mã đóng gói', 'packing code'], test: ['giấy kiểm nghiệm', 'test certificate'], trace: ['mã truy xuất', 'traceability code'], freezer: ['kho cấp đông', 'freezer'] }[id]; return g ? b.L(g[0], g[1]) : ''; };

  // Người phụ trách việc đang mở, nói một câu có số liệu của ván
  function nguoi(b, v, k) {
    const { L, C, s, d } = b, st = s.st, id = PHU_TRACH[v]; if (!id || !st) return '';
    const vai = d.roles[st.roleId], loi = {
      bienco: () => L('Con tính sao?', 'What will you do?'),
      tin: () => L('Thương lái hay thổi giá, đối tác Trung Quốc hay nói giảm.', 'Traders talk prices up, Chinese importers talk them down.'),
      lo: () => L('Mình coi giá và phí từng cửa, đội quyết giúp nơi gửi.', 'I watch prices and costs at each gate; you choose where to send.'),
      nguon: () => (vai.ownFarm ? L(`Sức khỏe vườn đang ${b.so(st.treeHealth, 0)}/100.`, `Orchard health is ${b.so(st.treeHealth, 0)}/100.`) : L('Mình lo nguồn trái và hao hụt dọc đường.', 'I handle sourcing and losses on the way.')),
      giay: () => (st.cash < 0 ? L(`Đội đang vay ${b.tien(-st.cash)}.`, `We owe the bank ${b.tien(-st.cash)}.`) : L(`Đội còn ${b.tien(st.cash)}.`, `We have ${b.tien(st.cash)}.`)),
      lydo: () => L('Nói rõ lý do rồi mình chốt vụ.', 'State the reason, then I commit.')
    }[v], ten = tenNguoi(b, id);
    const hinh = v === 'bienco' ? anh('assets/' + (C.EVIMG[k.q.ev.id] || 'hc/event/betray.webp'), '', 'canh') : '';
    return `<div class="hck-nguoi">${anh(C.npcFace(id, s))}<p><b>${esc(ten)}:</b> ${esc(loi())}</p></div>${hinh}${v === 'bienco' ? `<p class="hck-ng">${esc(b.nguon(k.q.ev.src))}</p>` : ''}`;
  }
  function tenNguoi(b, id) {
    const m = b.d.team.find(x => x.id === id); if (m) return m.id.toUpperCase() + ' ' + m.name;
    return { basau: 'Bà Bảy Hiền', trader: b.L('Chị Tư thương lái', 'Ms Tư, trader'), tuphan: 'Tu Phan', huong: 'Lumina (Hương)', dragon: 'Tèo Soi' }[id] || '';
  }
  // Ảnh, người đại diện và tiền ban đầu của một doanh nghiệp ở màn bắt đầu
  function vai(b, id) {
    const r = b.d.roles[id], rep = b.C.REP[id];
    return `<span class="hck-vai">${anh(HC + 'roles/' + ANH_VAI[id] + '-mo-hinh.webp')}<small>${esc(rep[0])} · ${b.L('vốn ', 'starts with ')}${b.so(b.d.params.cash0 + r.cashAdj)}${b.L(' tỷ', ' bn')}</small></span>`;
  }
  const huyHieu = (b, id) => { const x = b.C.badge(id, false) || (id === 'trace' ? b.C.tool('kinh-lup') : ''); return x ? anh(x, '', 'hck-hh') : ''; };

  // «Xem thêm»: bản đồ giao thương, 8 chặng, 8 bước, đối thủ; ở màn kết quả là chỉ số, hành trình của trái, đấu trường
  const dai = (b, ds, loai) => `<ol class="hck-dai${loai === 'step' ? ' tron' : ''}">${ds.map((x, i) => `<li><button type="button" data-di="${loai}-${i + 1}">${anh('assets/' + x.img)}<span><b>${i + 1}</b> ${esc(x.ten)}</span></button></li>`).join('')}</ol>`;
  function them(b, pha, n) {
    const { L, d, s } = b, st = s.st; if (!st) return '';
    const h = t => `<h3>${esc(t)}</h3>`;
    if (pha === 'chon') {
      const k = phieu(b.app), eff = k && k.q.ev && k.q.option != null ? k.q.ev.options[k.q.option].eff : null, tt = k && A() ? A().atlasState(d, st, k.q.alloc, eff || {}) : null;
      return `<div class="hck-them">${tt ? h(L('Bản đồ giao thương', 'Trade map')) + `<div class="hck-atlas">${A().atlasSvg(d, tt, s.lang)}</div>` : ''}
        ${h(L('8 chặng của trái sầu riêng', '8 stages of a durian'))}<p>${L('Bấm một chặng để tới xem trong cảnh 3D.', 'Tap a stage to visit it in the 3D scene.')}</p>${dai(b, C0().chang(d).map(x => ({ img: x.img, ten: b.nm(x) })), 'stage')}
        ${h(L('8 bước đi chính ngạch', '8 steps of official trade'))}${dai(b, d.eightSteps.steps.map(x => ({ img: x.img || 'hc/chain2/14-xe-lanh-sac-dien.webp', ten: b.nm(x) })), 'step')}
        ${h(L('Ba đối thủ của ván này', 'Your three rivals'))}${doiThu(b, n)}</div>`;
    }
    if (pha !== 'ketqua') return '';
    const r = st.history[n - 1], tg = ((s.log || []).find(e => e.n === n) || {}).tg, F = { money: b.tien, nf: b.so, esc }, bang = tg && C0().bangTangGiam ? C0().bangTangGiam(tg, n, L, F) : '';
    if (CH()) CH().injectCss();
    return `<div class="hck-them">${bang ? h(L('Vụ này thay đổi gì', 'What this season changed')) + bang : ''}${CH() ? CH().journeyHtml(d, r, st.roleId, s.lang) : ''}${h(L('Đấu trường: lợi nhuận vụ', 'Arena: season profit'))}${dauTruong(b, n)}</div>`;
  }
  const hoSo = (b, r) => b.d.rivals.find(x => x.id === r.id);
  function doiThu(b, n) {
    return `<ul class="hck-dt">${(b.s.rivals || []).map(r => { const x = hoSo(b, r), h = r.state.history[n - 1]; return `<li>${anh('assets/character/' + x.img)}<p><b>${esc(b.nm(x))}</b> · ${esc(x.hub)}<br>${esc(b.en ? x.styleEn : x.styleVi)}.${h ? ` <i>${b.L('Vụ trước', 'Last season')}: ${b.tien(h.profit)}</i>` : ''}</p></li>`; }).join('')}</ul>`;
  }
  function dauTruong(b, n) {
    const r = b.s.st.history[n - 1], ds = [{ t: b.s.teamName || b.L('Đội của bạn', 'Your team'), p: r.profit, me: 1 }].concat((b.s.rivals || []).map(x => ({ t: b.nm(hoSo(b, x)), p: x.state.history[n - 1].profit }))), mx = Math.max(...ds.map(x => Math.abs(x.p)), 0.01);
    return `<div class="hck-dtr">${ds.map(x => `<div class="${x.me ? 'me' : ''}"><span>${esc(x.t)}</span><i><u style="width:${Math.max(2, 100 * Math.abs(x.p) / mx)}%" class="${x.p < 0 ? 'am' : ''}"></u></i><b>${b.tien(x.p).replace('-', '−')}</b></div>`).join('')}</div>`;
  }

  function chu(app, C) {
    injectCss(); const b = () => bo(app, C);
    return { dau: pha => dau(b(), pha), nguoi: (v, k) => nguoi(b(), v, k), vai: id => vai(b(), id), huyHieu: id => huyHieu(b(), id), them: (pha, n) => them(b(), pha, n),
      tenThem: pha => { const { L } = b(); return pha === 'chon' ? L('Xem thêm: bản đồ, 8 chặng, 8 bước, đối thủ', 'More: map, 8 stages, 8 steps, rivals') : L('Xem thêm: chỉ số, hành trình của trái, đối thủ', 'More: indicators, fruit journey, rivals'); },
      di: id => app.focusOn(id), dangNoi: () => !!app.state.talk };
  }

  /* ---------- nhân vật trong cảnh ---------- */
  const VIEC = { bienco: ['Xử lý biến cố của vụ này', 'Handle this season’s event'], tin: ['Mua tin, hoặc bỏ qua', 'Buy information, or skip it'], lo: ['Gửi 3 lô trái tới các cửa', 'Send the 3 lots to the gates'], nguon: ['Chọn nguồn trái', 'Choose where the fruit comes from'], giay: ['Chọn giấy xin cho vụ sau', 'Choose a paper for next season'], lydo: ['Ghép lý do rồi chốt vụ', 'Build your reason and commit'] };
  const daDoan = k => { const p = (k.vu || {})[k.st.history.length]; return !(p && p.nn) || !!(p.ly && p.ly.nn); }, hetVu = k => k.st.history.length >= D().seasons.length;
  function viecToi(app) {
    const en = app.state.lang === 'en' ? 1 : 0, k = phieu(app); if (!k) return '';
    if (k.pha === 'dau') return ['Chọn doanh nghiệp rồi bắt đầu vụ 1', 'Choose a firm and start season 1'][en];
    if (k.pha === 'ketqua') return !daDoan(k) ? ['Xem kết quả và đoán nguyên nhân trên phiếu', 'Read the result and pick its cause on the sheet'][en] : hetVu(k) ? ['Bấm «Xem tổng kết» trên phiếu', 'Tap “See the summary” on the sheet'][en] : [`Bấm «Sang vụ ${k.st.n}» trên phiếu`, `Tap “Go to season ${k.st.n}” on the sheet`][en];
    if (k.pha !== 'chon') return '';
    // đã làm trong lời thoại, chỉ còn bấm «Xong» trên phiếu
    if (k.con[0] === 'lo' && k.p.lots.every(Boolean)) return ['Xem lại ba lô trên phiếu rồi bấm «Xong ba lô»', 'Check the 3 lots on the sheet and tap “Lots done”'][en];
    if (k.con[0] === 'tin' && k.q.intel.length) return ['Đã có tin. Mở phiếu, bấm «Xong phần tin»', 'You have your information. Open the sheet and tap “Done with information”'][en];
    return k.con[0] ? VIEC[k.con[0]][en] : ['Chốt vụ trên phiếu', 'Commit the season on the sheet'][en];
  }
  // Dấu «!» trên đầu nhân vật: người phụ trách những việc còn lại của vụ
  function cho(app) { const k = phieu(app), o = {}; if (k && k.pha === 'chon') { k.con.forEach(v => { o[PHU_TRACH[v]] = true; }); if (!k.con.length) o.ceo = true; } return o; }

  // Câu hỏi thảo luận: ở cách chơi mới không có dự báo «Nếu – Thì», nên hỏi theo lý do đội đã ghép
  const CAU_HOI = {
    what: ['Đội đã quyết định gì, và kết quả ra sao?', 'What did the team decide, and what happened?'],
    why: ['Vì sao kết quả khác, hoặc đúng, với lý do đội đã ghép?', 'Why did the result differ from, or match, the reason you built?'],
    sowhat: ['Chuyện này liên quan tới lý thuyết nào: rào cản kỹ thuật và kiểm dịch, phương thức thâm nhập, hay nâng cấp chuỗi giá trị?', 'Which theory does this relate to: technical and plant-health barriers, entry modes, or value-chain upgrading?'],
    nowhat: ['Đội sẽ thay đổi điều gì ở lần quyết định tới?', 'What will the team change in its next decision?']
  };

  function hoiThoai(app, C, k) {
    const b = bo(app, C), { s, L, d, nm, gon, tien, so } = b, id = k.id, st = s.st, t = C.TX[s.lang];
    const dong = () => app.setState({ talk: null }), xong = { l: t.dDone, fn: dong }, noi = x => app.setState({ talk: Object.assign({}, app.state.talk, { reply: x }) }, () => setTimeout(() => {   // nút vừa bấm biến mất thì tiêu điểm bàn phím về câu chọn đầu
      const o = root.document, e = o && app.state.talk && (!o.activeElement || o.activeElement === o.body) && o.querySelector('[data-tl]'); if (e) e.focus({ preventScroll: true }); }, 0));
    const mo = (v, l) => ({ l: l || ({ dau: L('📋 Mở màn bắt đầu', '📋 Open the start screen'), ketqua: L('📋 Mở kết quả', '📋 Open the result'), het: L('📋 Mở tổng kết', '📋 Open the summary') }[(phieu(app) || {}).pha] || L('📋 Mở phiếu vụ', '📋 Open the season sheet')), fn: () => app.choiMo(v || '') }), toi = (x, l) => ({ l, fn: () => app.setState({ talk: null }, () => app.focusOn(x)) });
    const tam = d.team.find(m => m.id === id), cua = id[0] === 'b' && id !== 'basau' ? d.channels.find(c => c.id === id.slice(1)) : null, rep = id.indexOf('r_') === 0 ? id.slice(2) : null;
    const o = { name: tenNguoi(b, id), role: '', img: C.npcFace(id, s), text: '', choices: [] };
    if (/^w\d+$/.test(id)) { const i = Number(id.slice(1)), w = congNhan(i, app.workers[i].job, s.lang); return Object.assign(o, { name: w.ten, role: w.viec, img: null, text: w.loi, choices: [xong] }); }
    o.role = id === 'ceo' ? L('điều phối, chốt vụ', 'coordinates, commits') : tam ? (b.en ? tam.en : tam.vi).split(/ – | - /).slice(1).join(' – ') : cua ? (b.den ? '' : nm(d.entryModes[cua.entryMode])) : rep ? nm(d.roles[rep]) : { basau: L('Nhà vườn · cố vấn', 'Grower · advisor'), trader: L('Sạp thương lái', 'Traders’ stall'), tuphan: L('Giảng viên · Trường Kinh tế, ĐH Cần Thơ', 'Lecturer · CTU School of Economics'), huong: L('Cố vấn BizOn', 'BizOn advisor'), dragon: L('Bạn đồng hành', 'Companion') }[id] || '';
    if (tam) o.name = tam.name + ' · ' + tam.id.toUpperCase(); if (cua) o.name = L('Người mua · ', 'Buyer · ') + gon(cua); if (rep) o.name = C.REP[rep][0];
    if (k.reply) { o.text = k.reply; o.choices = [{ l: id === 'tuphan' ? L('Hỏi thầy thêm', 'Ask another question') : L('Nói tiếp', 'Keep talking'), fn: () => app.setState({ talk: { id, reply: null } }) }, xong]; if (id === 'dragon') o.img = C.dimg(app.dragonMood()); return o; }
    const p = phieu(app) || { pha: '', viec: [], con: [] }, bam = (act, v, loi) => { app._choi.bam(act, v); noi(typeof loi === 'function' ? loi() : loi); };
    const xem = [toi('stage-1', L('Đi xem 8 chặng của trái', 'Tour the 8 stages of a durian')), toi('step-1', L('Đi xem 8 bước chính ngạch', 'Tour the 8 steps of official trade'))];

    if (id === 'dragon') {
      o.img = C.dimg(app.dragonMood()); const ngu = k.woke; if (ngu) { o.img = 'assets/hc/duo/' + (ngu === 1 ? 'dap-non' : 'dap-la') + '.webp'; o.pw = s.mobile ? '110px' : '190px'; }
      else if (C.TD_MAC.includes(app.dragonMood()) && C.tdOn()) { o.td = 'assets/character/tranh-dong/teo-noi-v2.webp'; o.img = null; }
      o.text = (ngu ? L('Ư… mình ngủ quên mất! Cảm ơn bạn đắp cho mình nha. ', 'Mmm… I dozed off! Thanks for tucking me in. ') : '') + (!st ? L('Xin chào! Mình là Tèo Soi, bạn đồng hành của đội. Bốn doanh nghiệp đang chờ ở cổng, đi gặp từng người nhé!', 'Hi! I’m Tèo Soi, your team’s companion. Four firms are waiting at the gate. Go meet them!')
        : p.pha === 'het' ? app.nhe ? L('Sáu vụ đã xong! Xem đội đứng thứ mấy ngay bên dưới nhé.', 'Six seasons done! See just below where you placed.') : L('Sáu vụ đã xong! Ghé bảng tổng kết trên quảng trường xem đội đứng thứ mấy nhé.', 'Six seasons done! Check the summary on the plaza to see where you placed.')
          : p.pha === 'ketqua' ? L(`Kết quả vụ ${st.history.length} đang ở trên phiếu. Đội còn ${tien(st.cash)}. Bạn cần gì nào?`, `Season ${st.history.length}’s result is on the sheet. We have ${tien(st.cash)}. What do you need?`)
          : L(`Vụ ${st.n}. Đội còn ${tien(st.cash)}. Bạn cần gì nào?`, `Season ${st.n}. We have ${tien(st.cash)}. What do you need?`));
      if (!st) o.scene = 'assets/hc/scene/vuon-teo-chay.webp';
      const v = viecToi(app); if (v) o.choices.push({ l: L('Việc tiếp theo là gì?', 'What should I do next?'), fn: () => noi(v + '.') });
      if (p.pha === 'chon') {
        const ev = p.q.ev; if (ev && !b.den) o.choices.push({ l: L('Mẹo xử lý biến cố', 'Tip for this event'), fn: () => noi(nm(ev) + '. ' + (coViec(p, 'bienco') ? meo(ev.id, s.lang) : L('Vụ này máy đặt sẵn cách xử lý, đội chưa phải lo.', 'The response is already set for you this season.'))) });
        o.choices.push(...xem);
      }
      o.choices.push(mo(''), { l: L('Tạm biệt', 'Bye'), fn: dong }); return o;
    }
    if (id === 'tuphan') {
      o.text = !st ? L('Chào bạn! Thầy là Tu Phan, giảng viên Trường Kinh tế, Đại học Cần Thơ. Trò chơi này dựa trên tư liệu thật về xuất khẩu sầu riêng.', 'Hello! I’m Tu Phan, a lecturer at the CTU School of Economics. This game is built on real data about durian exports.')
        : p.pha === 'het' ? L('Sáu vụ xong rồi. Giờ là lúc nhìn lại: đội đã học được gì về kinh doanh quốc tế?', 'Six seasons done. Time to look back: what did the team learn about international business?')
          : p.pha === 'ketqua' ? L(`Kết quả vụ ${st.history.length} đã có. Đội đọc kỹ rồi thử trả lời mấy câu hỏi của thầy nhé.`, `The result of season ${st.history.length} is in. Read it closely, then try my questions.`)
          : L(`Chào cả đội! Vụ ${st.n} rồi. Trước khi CEO chốt, đội thử trả lời mấy câu hỏi của thầy nhé.`, `Hello team! Season ${st.n} already. Before the CEO commits, try my questions.`);
      o.choices = [{ l: L('Câu hỏi thảo luận của thầy', 'Your discussion questions'), fn: () => noi(d.debrief.map(q => '• ' + (CAU_HOI[q.id] ? L(CAU_HOI[q.id][0], CAU_HOI[q.id][1]) : nm(q))).join('\n')) }];
      if (!b.den) o.choices.push({ l: L('Phương thức thâm nhập ngay trong nước?', 'Home-country entry mode?'), fn: () => noi(nm(d.sourcingTheory) + ' ' + nm(d.formalization)) }, { l: L('Mỗi cửa thuộc phương thức nào?', 'Which entry mode is each gate?'), fn: () => noi(d.channels.map(c => '• ' + gon(c) + ': ' + nm(d.entryModes[c.entryMode])).join('\n')) });
      o.choices.push({ l: L('Thầy chấm điểm thế nào?', 'How are we graded?'), fn: () => noi(d.rubric.map(r => '• ' + r.w + '% ' + nm(r)).join('\n')) }, xong); return o;
    }
    if (rep) {
      const r = d.roles[rep]; o.text = (b.en ? r.descEn : r.descVi) + ' ' + L(`Sản lượng ${so(r.volume, 0)} tấn, tiền ban đầu ${so(d.params.cash0 + r.cashAdj)} tỷ.`, `Volume ${so(r.volume, 0)} t, starting cash ${so(d.params.cash0 + r.cashAdj)} bn.`);
      o.choices = st ? [xong] : [{ l: L('Chọn ', 'Choose ') + nm(r), fn: () => { app._choi.bam('vai', rep); app.choiMo(''); } }, { l: L('Xem doanh nghiệp khác', 'Look at another firm'), fn: dong }]; return o;
    }
    if (id === 'huong') {
      o.text = !st ? L('Chào bạn! Bốn người đại diện doanh nghiệp đang chờ quanh cổng. Nghe từng người giới thiệu, ưng doanh nghiệp nào thì chọn.', 'Hi! Four firm representatives are waiting around the gate. Hear each pitch and pick the one you like.') : L('Sáu vụ đã xong. Xem bảng tổng kết trên quảng trường nhé.', 'All six seasons are done. See the summary on the plaza.');
      o.choices = [{ l: L('📘 Đọc cách chơi', '📘 Read how to play'), fn: () => app.setState({ talk: null, hp: true }) }].concat(st ? [{ l: L('📊 Xem báo cáo sau 6 vụ', '📊 See the six-season report'), fn: () => app.setState({ talk: null, rp: true }) }] : [], [mo(''), xong]); return o;
    }
    if (!st) { o.text = L('Chọn doanh nghiệp xong là đội mình vào vụ 1.', 'Once you choose a firm, we start season 1.'); o.choices = [mo('', L('📋 Mở màn bắt đầu', '📋 Open the start screen')), xong]; return o; }
    if (p.pha === 'het') { o.text = L('Cảm ơn cả đội đã cùng đi hết sáu vụ!', 'Thank you for playing all six seasons with me!'); o.choices = [{ l: L('📊 Xem báo cáo sau 6 vụ', '📊 See the six-season report'), fn: () => app.setState({ talk: null, rp: true }) }, xong]; return o; }
    if (p.pha !== 'chon') { const n = st.history.length; o.text = L(`Kết quả vụ ${n} đang ở trên phiếu. `, `Season ${n}’s result is on the sheet. `) + (!daDoan(p) ? L('Đội đoán nguyên nhân trước đã.', 'Pick its cause first.') : hetVu(p) ? L('Bấm «Xem tổng kết» để xem cả sáu vụ.', 'Tap “See the summary” to look at all six seasons.') : L(`Bấm «Sang vụ ${st.n}» là mình bàn tiếp.`, `Tap “Go to season ${st.n}” and we carry on.`)); o.choices = [mo('', L('📋 Mở kết quả', '📋 Open the result')), xong]; return o; }

    const q = p.q, tuVu = v => (b.P.MO_TU[v] || 1), chua = v => L(`Từ vụ ${tuVu(v)} đội mới phải lo việc này.`, `You take this on from season ${tuVu(v)}.`);
    if (id === 'basau') {
      const ev = q.ev; o.text = ev ? nm(ev) + '. ' + (b.en ? ev.textEn : ev.textVi) + ' ' : L('Vụ này yên ổn. ', 'A quiet season. ');
      if (ev && coViec(p, 'bienco')) { o.text += L('Con tính sao?', 'What will you do?'); o.choices = ev.options.map((x, i) => ({ l: nm(x), on: p.qd.option === i, fn: () => bam('bienco', i, L('Được, bà ghi lại: ', 'Good, I’ll note it: ') + nm(x) + '.') })); } else if (ev) o.text += L(`Vụ này máy đặt sẵn: ${nm(ev.options[q.option]).toLowerCase()}.`, `Already set for you: ${nm(ev.options[q.option]).toLowerCase()}.`);
      o.choices.push(xong);
    } else if (id === 'sec') {
      const h = st.history; o.text = tenVu(b, st.n) + '. ' + chuyenVu(b, st.n);
      if (h.length) o.choices.push({ l: L('Sổ đội: các vụ đã qua', 'Team log: past seasons'), fn: () => noi(h.map(r => L(`Vụ ${r.n}: ${r.profit < 0 ? 'lỗ' : 'lãi'} ${tien(Math.abs(r.profit))}, ${E().flagFor(s.rivals || [], r).win ? 'hơn cả ba đối thủ' : 'chưa vượt hết đối thủ'}`, `Season ${r.n}: ${r.profit < 0 ? 'loss' : 'profit'} ${tien(Math.abs(r.profit))}, ${E().flagFor(s.rivals || [], r).win ? 'ahead of all three rivals' : 'not ahead of every rival'}`)).join('\n')) });
      o.choices.push(...xem, mo(''), xong);
    } else if (id === 'trader') {
      const canh = d.intel.filter(i => i.warnVi).map(i => nm(i) + ': ' + (b.en ? i.warnEn : i.warnVi).toLowerCase()).join('. ') + '.';
      if (coViec(p, 'tin')) {
        o.text = L('Muốn biết giá vựa thì mua tin, mỗi vụ tối đa 2 nguồn. ', 'Want the depot price? Buy information, at most 2 sources a season. ') + canh;
        const muc = ['thấp', 'vừa', 'cao', 'rất cao'], mucE = ['low', 'medium', 'high', 'very high'];
        o.choices = d.intel.map(i => { const on = q.intel.includes(i.id); return { l: nm(i) + ' · ' + (i.cost ? tien(i.cost) : L('0 đồng', 'no cost')), on, fn: () => { if (!on && q.intel.length >= 2) return noi(L('Đủ 2 nguồn rồi. Bỏ bớt một nguồn trước nhé.', 'You already have 2. Drop one first.'));
          bam('tin', i.id, () => { if (on) return L('Đã bỏ nguồn này.', 'Source dropped.'); const g = E().intelSignals(d, st, [i.id])[0]; return nm(i) + ': ' + (g.price == null ? L('rủi ro ' + muc[g.risk || 0], mucE[g.risk || 0] + ' risk') : L('giá trái khoảng ', 'fruit price about ') + so(g.price, 0) + L(' nghìn/kg', 'k/kg')) + '. ' + (b.en ? i.warnEn || '' : i.warnVi || ''); }); } }; });
      } else o.text = L('Từ vụ 5 đội mới cần mua tin. Nói trước cho biết: ', 'You buy information from season 5. A word in advance: ') + canh;
      o.choices.push(xong);
    } else if (id === 'cfo') {
      const han = d.params.creditLimit + ((st.journey && Number(st.journey.creditLimitAdj)) || 0), hoa = x => x.charAt(0).toUpperCase() + x.slice(1);   // chơi theo hành trình: còn nợ ở bậc 2 thì hạn mức thấp hơn
      o.text = (st.cash < 0 ? L(`Đội đang vay ngân hàng ${tien(-st.cash)} (hạn mức ${so(han)} tỷ, lãi 8% mỗi vụ; vượt hạn mức thì lãi 15% và mất uy tín). `, `We owe the bank ${tien(-st.cash)} (${so(han)} bn limit, 8% interest a season; above it 15% and lower reputation). `) : L(`Đội còn ${tien(st.cash)}. `, `We have ${tien(st.cash)}. `));
      if (coViec(p, 'giay')) { o.text += L('Vụ này xin giấy gì?', 'Which paper this season?'); o.choices = b.P.giayConXin(st, p.p.som).map(g => { const x = d.priorities.find(z => z.id === g), gia = d.params.priorityCost[g]; return { l: (g === 'finance' ? L('Chưa xin, giữ tiền', 'Not now, keep the money') : hoa(tenGiay(b, g))) + ' · ' + (gia ? tien(gia) : L('0 đồng', 'no cost')), on: !!p.p.da.giay && q.priority === g, fn: () => bam('giay', g, st.n >= d.seasons.length && g !== 'finance' ? L('Đã ghi. Vụ cuối rồi nên giấy này chỉ cộng vào điểm năng lực.', 'Noted. This is the last season, so it only adds to the capability score.') : b.en ? x.effEn : x.effVi) }; }); } else o.text += st.n < 3 ? (ds => L(`Vụ này chưa có giấy mới để xin. Từ vụ 3 có thêm: ${ds}.`, `No new paper to apply for this season. From season 3 you can add: ${ds}.`))(['test', 'trace', 'freezer'].filter(g => !(st.assets || {})[g]).map(g => tenGiay(b, g)).join(', ')) : L('Đội đã có đủ giấy.', 'We hold every paper.');
      o.choices.push(xong);
    } else if (id === 'coo') {
      if (!coViec(p, 'nguon')) o.text = d.roles[st.roleId].ownFarm && st.n >= tuVu('nguon') ? L('HTX tự trồng. Chính vụ thì vườn tự cho trái, không cần xử lý ra hoa.', 'Our co-op grows its own fruit. In the main season the orchard bears on its own.') : L('Mình lo nguồn trái. ', 'I handle fruit sourcing. ') + chua('nguon');
      else if (d.roles[st.roleId].ownFarm) { o.text = L(`Nghịch vụ. Sức khỏe vườn đang ${so(st.treeHealth, 0)}/100. Cho vườn ra trái hay để vườn nghỉ?`, `Off-season. Orchard health is ${so(st.treeHealth, 0)}/100. Make it fruit, or rest it?`); o.choices = [['ra', L('Cho vườn ra trái nghịch vụ', 'Make the orchard fruit off-season')], ['nghi', L('Để vườn nghỉ', 'Rest the orchard')]].map(([v, l]) => ({ l, on: !!p.p.da.nguon && !!p.p.nghi === (v === 'nghi'), fn: () => bam('nguon', v, L('Mình làm theo ý đội: ', 'As you wish: ') + l.toLowerCase() + '.') })); }
      else { const pt = Math.round(d.params.linkedPremium * 100); o.text = L(`Trái từ vùng có mã đắt hơn ${pt}% nhưng ít rủi ro dư lượng, và chỉ hàng này mới đi được chính ngạch. Đội lấy trái ở đâu?`, `Fruit from coded areas costs ${pt}% more but carries less residue risk, and only it can go official. Where do we buy?`);
        const cn = p.p.lots.filter(x => x === 'CN').length, ds = (cn && cn < 3 ? [['du', L('Vùng có mã cho lô chính ngạch, còn lại mua thương lái', 'Coded areas for official lots, traders for the rest')]] : []).concat([['het', L('Tất cả từ vùng có mã', 'All from coded areas')], ['lai', L('Tất cả qua thương lái', 'All from traders')]]);
        o.choices = ds.map(([v, l]) => ({ l, on: !!p.p.da.nguon && (p.p.nguon || 'du') === v, fn: () => bam('nguon', v, L('Đã ghi: ', 'Noted: ') + l.toLowerCase() + '.') })); }
      o.choices.push(xong);
    } else if (id === 'cmo') {
      const dem = {}; p.p.lots.forEach(x => { if (x) dem[x] = (dem[x] || 0) + 1; }); const co = Object.keys(dem);
      o.text = (co.length ? L('Đang gửi: ', 'Sending: ') + co.map(x => dem[x] + L(' lô ', dem[x] > 1 ? ' lots ' : ' lot ') + tenCua(b, x)).join('; ') + '. ' : L('Chưa gửi lô nào. ', 'No lots sent yet. ')) + (p.moi.length ? L('Cửa mới mở: ', 'Just opened: ') + p.moi.map(x => tenCua(b, x)).join('; ') + '. ' : '') + L('Muốn hỏi người mua ở cửa nào?', 'Which buyer do you want to meet?');
      o.choices = q.open.map(x => toi('board-' + x, tenCua(b, x))).concat([mo('lo', L('📋 Gửi lô trên phiếu', '📋 Send lots on the sheet')), xong]);
    } else if (cua) {
      const mc = q.open.includes(cua.id), c = Y().cua(d, st, q).cua[cua.id], co = p.p.lots.filter(x => x === cua.id).length, day = p.p.lots.every(Boolean);
      if (!mc) { o.text = L('Cửa này chưa mở cho đội: ', 'This gate is not open to you yet: ') + lyDong(b, cua.id, st, q) + '.'; o.choices = [{ l: L('Trái đi đường nào tới người mua?', 'How does the fruit reach buyers?'), fn: () => noi(duongDi(b, cua)) }, xong]; return o; }
      o.text = L(`Tôi mua khoảng ${so(c.gia, 0)} nghìn/kg${thue(b, c)}, phí tới đây ${so(c.phi)} nghìn/kg${c.han == null ? '' : `, nhận tối đa ${so(c.han, 0)} tấn`}. ${co ? `Đội đang gửi ${co} lô cho tôi.` : 'Đội chưa gửi lô nào cho tôi.'}`, `I pay about ${so(c.gia, 0)}k/kg${thue(b, c)}, getting here costs ${so(c.phi)}k/kg${c.han == null ? '' : `, and I take up to ${so(c.han, 0)} t`}. ${co ? `You are sending me ${co} lot${co === 1 ? '' : 's'}.` : 'You have sent me no lots yet.'}`);
      const nay = () => { const z = phieu(app), m = z.p.lots.filter(x => x === cua.id).length; return L(`Giờ đội gửi ${m} lô cho tôi.`, `You now send me ${m} lot${m === 1 ? '' : 's'}.`); };
      if (!day) o.choices.push({ l: L('Gửi một lô tới đây', 'Send one lot here'), fn: () => bam('gui', cua.id, nay) }); else o.text += L(' Ba lô đã gửi hết.', ' All 3 lots are sent.');
      if (co) o.choices.push({ l: L('Rút một lô về', 'Take one lot back'), fn: () => bam('rut', p.p.lots.lastIndexOf(cua.id), nay) });
      o.choices.push({ l: L('Trái đi đường nào tới người mua?', 'How does the fruit reach buyers?'), fn: () => noi(duongDi(b, cua)) }, mo('lo'), xong);
    } else if (id === 'ceo') {
      const v = viecToi(app); o.text = p.con.length ? L(`Còn ${p.con.length} việc trước khi mình chốt vụ ${st.n}. Việc tới: ${v.toLowerCase()}.`, `${p.con.length} task${p.con.length > 1 ? 's' : ''} left before I commit season ${st.n}. Next: ${v.toLowerCase()}.`) : L(`Đủ việc rồi. Mở phiếu để chốt vụ ${st.n}.`, `All set. Open the sheet to commit season ${st.n}.`);
      o.choices = [mo(''), xong];
    } else o.choices = [xong];
    return o;
  }
  const thue = (b, c) => (c.thue > 0 ? b.L(` (đã trừ thuế ${b.so(c.thue * 100, 0)}%)`, ` (after the ${b.so(c.thue * 100, 0)}% duty)`) : '');
  const tenCua = (b, id) => { const t = b.P.TEN[id]; return b.L(t[0], t[1]); };
  function lyDong(b, id, st, q) {
    const r = A() && A().lockReason(b.d, st, id, (q.ev && q.ev.options[q.option] ? q.ev.options[q.option].eff : null) || {}), c = b.d.channels.find(x => x.id === id), a = st.assets || {};
    if (r && ['code', 'freezer', 'test'].includes(r.code)) return b.L('cần ', 'you need the ') + c.needs.filter(z => (z === 'test' ? !(a.test > 0) : !a[z])).map(z => tenGiay(b, z)).join(b.L(' và ', ' and the '));
    const k = r && phieu(b.app);   // biến cố đội chưa xử lý: cửa đóng chỉ là theo cách máy đặt tạm
    if (k && k.pha === 'chon' && coViec(k, 'bienco') && k.con.includes('bienco') && !A().lockReason(b.d, st, id, {})) return b.L('tùy cách đội xử lý biến cố vụ này', 'it depends on how you handle this season’s event');
    return r && r.code === 'suspended' ? b.L('mã đang bị tạm dừng', 'codes are suspended') : b.L('đóng vụ này', 'closed this season');
  }
  // Đường đi của trái qua một cửa, theo dữ liệu có nguồn của trò chơi
  // Hai chặng nói khác luật chơi thì sửa lời ở đây: cửa Nhật không phải lúc nào cũng trả giá cao nhất, và từ vụ 6 nghị định thư đông lạnh đã ký
  const chang = (b, c) => (c.pipeline || []).map(x => (c.id === 'JP' && x.id === 'retail' ? b.L('Bán ở phân khúc trái cây cao cấp.', 'Sold in the premium fruit segment.')
    : c.id === 'FROZEN' && x.id === 'distribute' && b.s.st && (b.d.seasons[b.s.st.n - 1] || {}).frozenProtocol ? b.L('Vào kho lạnh phân phối. Nghị định thư đông lạnh đã ký ngày 19/8/2024.', 'Enters cold-storage distribution. The frozen protocol was signed on 19 August 2024.') : b.nm(x)));
  const duongDi = (b, c) => chang(b, c).map((x, i) => (i + 1) + '. ' + x).join('\n');
  function keCua(b, id, g) {
    // Bảng cao 500 px: phí, sức nhận, rồi các chặng cuối của đường đi, bao nhiêu vừa chỗ thì bấy nhiêu (đủ cả thì hỏi người mua)
    const c = b.d.channels.find(x => x.id === id), p = chang(b, c), hien = []; let dai = 0;
    for (let i = p.length - 1; i >= 0 && dai + p[i].length < 250; i--) { hien.unshift('→ ' + p[i]); dai += p[i].length; }
    return (!g ? '' : (g.thue > 0 ? b.L(`Giá đã trừ thuế ${b.so(g.thue * 100, 0)}%. `, `Price after the ${b.so(g.thue * 100, 0)}% duty. `) : '') + b.L(`Phí tới đây ${b.so(g.phi)} nghìn/kg. `, `Getting here costs ${b.so(g.phi)}k/kg. `)) + (!g || g.han == null ? '' : b.L(`Nhận tối đa ${b.so(g.han, 0)} tấn mỗi vụ. `, `Takes up to ${b.so(g.han, 0)} t a season. `)) + '\n' + hien.join('\n');
  }
  // Bảng đọc ở từng cửa trong cảnh: số lô đang gửi và giá giống hệt trên phiếu
  function bangCua(app, C) {
    const b = bo(app, C), p = phieu(app);
    // đang xem kết quả vụ trước: chưa có giá vụ mới, bảng chỉ kể đường đi của trái
    const kin = b.den ? { mode: '' } : {};   // lớp hộp đen: bảng không ghi phương thức thâm nhập
    if (!p || p.pha !== 'chon') return id => Object.assign({ price: '—', pct: '—', sua: false, warn: '', locked: false, need: '', ke: keCua(b, id, null), gui: '' }, kin);
    const g = Y().cua(b.d, b.s.st, p.q).cua;
    return id => { const m = p.p.lots.filter(x => x === id).length, mc = p.q.open.includes(id); return Object.assign({ price: mc ? b.so(g[id].gia, 0) + b.L(' nghìn', 'k') : '—', pct: m + b.L('/3 lô', '/3 lots'), sua: false, warn: '', locked: !mc, need: mc ? '' : lyDong(b, id, b.s.st, p.q), ke: keCua(b, id, g[id]), gui: mc ? b.L('📋 Gửi lô trên phiếu', '📋 Send lots on the sheet') : '', guiGo: () => app.choiMo('lo') }, kin); };
  }

  const CSS = `.hck-chuyen{margin:0 0 8px;border-radius:12px;background:#FBF0DC;font-size:14px;line-height:1.5;clear:both}
.hck-chuyen>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;min-height:76px;color:#22522C;border-radius:12px;position:relative}.hck-chuyen>summary::-webkit-details-marker{display:none}
.hck-chuyen>summary::after{content:'▾';flex:none;padding:0 12px 0 0;font-size:15px}.hck-chuyen[open]>summary::after{content:'▴'}.hck-chuyen>summary:focus-visible,.hck-dai button:focus-visible{outline:3px solid #C9731F;outline-offset:2px}
.hck-chuyen>summary img{width:112px;height:76px;object-fit:cover;border-radius:12px 0 0 12px;flex:none}.hck-chuyen>summary span{flex:1;min-width:0}.hck-chuyen>summary b{display:block;font-size:14px}.hck-chuyen>summary small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;line-height:1.4;font-weight:500;color:#4A5A4E}
.hck-chuyen[open]>summary{flex-wrap:wrap}.hck-chuyen[open]>summary small{display:none}.hck-chuyen[open]>summary img{width:100%;height:140px;border-radius:12px 12px 0 0}.hck-chuyen[open]>summary span{padding:0 0 4px 12px}
.hck-chuyen p{margin:0;padding:0 12px 8px}.hck-chuyen .ng,.hck-ng{font-size:12px;color:#4A5A4E}.hck-chuyen .bc{display:flex;gap:10px;align-items:flex-start;border-top:1px dashed #C9B48F;padding-top:8px}.hck-chuyen .bc img{width:76px;height:56px;object-fit:cover;border-radius:10px;flex:none}
.hck-tranh{position:relative;clear:both;margin:0 0 8px}.hck-tranh>img:first-child{display:block;width:100%;height:112px;object-fit:cover;border-radius:12px;background:#F1E2C6}.hck-tranh .teo{position:absolute;right:8px;bottom:-6px;height:88px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.3))}
.hck-huy{display:flex;gap:10px;align-items:center;margin:0 0 8px;font-size:14px;background:#DDEFD9;border-radius:12px;padding:6px 10px}.hck-huy img{width:44px;height:44px;object-fit:contain;flex:none}
.hck-nguoi{display:flex;gap:8px;align-items:center;margin:0 0 8px}.hck-nguoi img{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:50% 0;background:#DDEFD9;flex:none}.hck-nguoi p{font-size:13.5px;line-height:1.4;min-width:0}
.hcc .canh{display:block;width:100%;height:96px;object-fit:cover;border-radius:12px;margin:0 0 8px}
.hcc-o:has(>.hck-vai){display:grid;grid-template-columns:minmax(0,1fr) 116px;gap:0 10px;align-content:center}.hcc-o:has(>.hck-vai)::before{display:none}.hcc-o .hck-vai{grid-column:2;grid-row:1/9;position:relative;text-align:center}.hcc-o:has(>.hck-vai)>*{grid-column:1}.hcc-o:has(>.hck-vai) .hang{display:block!important;width:auto!important}.hcc-o:has(>.hck-vai) .hang b{display:block}
.hcc-o>.hck-vai{grid-column:2!important}.hck-vai img{display:block;width:116px;height:66px;object-fit:cover;border-radius:8px}.hck-vai small{font-size:12px!important}.hcc-o[aria-pressed=true]>.hck-vai::before{content:'✓';position:absolute;left:4px;top:4px;width:22px;height:22px;border-radius:50%;background:#2E6B3A;color:#fff;font-weight:800;font-size:13px;line-height:22px}
.hck-hh{float:left;width:40px;height:40px;object-fit:contain;margin:0 10px 0 0}.hcc-o:has(>.hck-hh){display:flow-root}.hcc-o[aria-pressed=true]:has(>.hck-hh) .hang{width:calc(100% - 74px)}
.hck-them{font-size:14px;line-height:1.5}.hck-them h3{font-size:15px;font-weight:800;margin:14px 0 6px}.hck-them p{margin:0 0 6px}.hck-atlas svg{display:block;width:100%;height:auto;border-radius:10px;border:1px solid #C9B48F}
.hck-dai{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.hck-dai button{display:block;width:100%;height:100%;border:0;border-radius:10px;background:#FBF0DC;padding:0 0 6px;font:inherit;font-size:12.5px;line-height:1.35;color:#1E2A22;text-align:left;cursor:pointer}.hck-dai img{display:block;width:100%;height:76px;object-fit:cover;border-radius:10px 10px 0 0;margin-bottom:5px}.hck-dai.tron img{object-fit:contain;height:96px;background:#F1E2C6}.hck-dai span{display:block;padding:0 8px}.hck-dai b{color:#2E6B3A}
.hck-dt{list-style:none;margin:0;padding:0;display:grid;gap:8px}.hck-dt li{display:flex;gap:10px;align-items:center}.hck-dt img{width:52px;height:60px;object-fit:contain;object-position:50% 0;flex:none}.hck-dt p{font-size:13px;line-height:1.45;margin:0}.hck-dt i{font-style:normal;font-weight:700}
.hck-dtr{display:grid;gap:6px;font-size:13px}.hck-dtr div{display:grid;grid-template-columns:104px 1fr auto;gap:8px;align-items:center}.hck-dtr i{height:12px;border-radius:999px;background:#F1E2C6;overflow:hidden}.hck-dtr u{display:block;height:100%;background:#2E6B3A}.hck-dtr .me u{background:#C9731F}.hck-dtr u.am{background:#B3261E}.hck-dtr .me span{font-weight:800}
.hck-them .tg-bang{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}.hck-them .tg-bang caption{text-align:left;font-size:12.5px;font-weight:700;padding:0 0 6px}.hck-them .tg-bang th,.hck-them .tg-bang td{padding:6px 3px;border-bottom:1px solid rgba(110,90,60,.2);text-align:right}.hck-them .tg-bang th[scope=row],.hck-them .tg-bang thead th:first-child{text-align:left}.hck-them .tg-tang{color:#1f6b3a;font-weight:800;white-space:nowrap}.hck-them .tg-giam{color:#b3261e;font-weight:800;white-space:nowrap}
html.bz-blackbox .hck-them .dc-mode,html.bz-blackbox .hck-them .dc-why{display:none}
@media(max-height:480px){.hcc+.hck-chuyen{margin:10px 0 0}.hck-nguoi{display:none}.hcc .canh{height:64px}}`;
  function injectCss() { const o = root.document; if (!o || o.getElementById('hck-css')) return; const s = o.createElement('style'); s.id = 'hck-css'; s.textContent = CSS; o.head.appendChild(s); }

  const api = { TIP, meo, congNhan, chu, hoiThoai, viecToi, cho, bangCua, PHU_TRACH, ANH_VU };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DurianStory = api;
})(typeof window !== 'undefined' ? window : globalThis);
