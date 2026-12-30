/* Hộ Chiếu Sầu Riêng – một ván, hai cách xem: cảnh 3D và chế độ nhẹ (đặc tả 030)
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * Cảnh 3D lưu ở «hsr3d_save_v1», chế độ nhẹ (và bản lớp học) lưu ở «durian_class_v2». Mỗi lần một bên lưu thì dong() đổi ván sang
 * dạng của bên kia và lưu luôn, nên mở bên nào cũng là đúng ván ấy. Ván nhận nhau bằng mã «session».
 * Bản lớp học chơi tiếp một ván chung thì cũng ghi qua đây, nên bản đôi không bị tụt lại.
 * Chỉ ván mang nhãn lean-2 mới có bản đôi. Ván nào bị ván khác chiếm chỗ thì vào danh sách «durian_van_cat» (tối đa 6 ván), không mất.
 */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, lay = (ten, tep) => () => root[ten] || (node ? require('./ho-chieu-sau-rieng-' + tep + '.js') : undefined);
  const D = lay('DurianData', 'data'), E = lay('DurianEngine', 'engine');
  const NHE = 'durian_class_v2', BA_D = 'hsr3d_save_v1', CAT = 'durian_van_cat', TOI_DA = 6, NHAN = 'lean-2', LOP0 = 'BIZON-01';
  const chep = x => JSON.parse(JSON.stringify(x));

  // Cùng mã lớp, cùng vai thì cùng một ván; không có mã lớp thì mỗi lần mỗi khác
  const hatGiong = (cls, vai) => { const c = String(cls || '').trim().toUpperCase(); return c && c !== LOP0 ? E().seedFrom(c + '|' + vai) : (Date.now() >>> 0); };
  const maMoi = () => 'S' + (Date.now() >>> 0).toString(36).toUpperCase();
  const laNhe = a => !!(a && a.game && a.roleId && a.edition === NHAN), la3D = s => !!(s && s.v === 1 && s.st && s.choi && s.choi.vu);
  const NK = ['cause', 'next', 'good', 'bad', 'debrief'];

  // Ván của cảnh 3D → dạng của chế độ nhẹ
  function sangNhe(s) {
    const st = s.st, cls = String(s.classCode || '').trim().toUpperCase(), a = {
      cls: cls === LOP0 ? '' : cls, team: s.teamName || '', roleId: st.roleId, avatarId: 'basaulanh', seed: st.seed, timerMin: 0, lean: true, edition: NHAN, game: st,
      dec: s.dec ? { priority: s.dec.priority || 'finance', linked: (s.dec.linked || 0) / 100, induce: s.dec.induce !== false, alloc: s.dec.alloc || {}, intel: s.dec.intel || [], option: s.dec.option == null ? null : s.dec.option } : null,
      operator: 'ceo', session: s.session, roundStart: Date.now(), events: s.events || [], whatifs: {}, lumina: {}, sheets: {}, journals: {}, debriefs: {}, flags: [], timing: {}, tangGiam: {} };
    if (s.recorded) a.ba = { recorded: true };   // đã lên bảng xếp hạng của cảnh 3D: mở lại từ danh sách thì không ghi lần nữa
    if (st.journey) a.journey = st.journey;
    Object.keys(s.choi.vu).forEach(n => { a.sheets[n] = Object.assign({}, s.choi.vu[n]); });
    (s.log || []).forEach(e => {
      if (e.fc != null) a.sheets[e.n] = Object.assign({ forecastWhatIf: null }, a.sheets[e.n], { forecastFinal: e.fc });
      if (e.cause) { a.journals[e.n] = { deviation: e.profit - (e.fc || 0) }; NK.forEach(k => { if (e[k] !== undefined) a.journals[e.n][k] = e[k]; }); }
      if (e.tg) a.tangGiam[e.n] = e.tg;
    });
    return a;
  }

  // Ván của chế độ nhẹ → dạng của cảnh 3D. cu: ván 3D đang lưu, để giữ tên thành viên và chỗ đứng
  function sang3D(a, cu, lang) {
    const d = D(), st = a.journey ? Object.assign({}, a.game, { journey: Object.assign({}, a.journey, { creditLimitAdj: (a.game.journey || {}).creditLimitAdj || 0 }) }) : a.game,   // giảm hạn mức vốn: chỉ còn khi vụ 1 chưa chốt, như trong chế độ nhẹ
      r = st.history, cung = cu && cu.session === a.session ? cu : {}, doiThu = E().rivalsRun(d, st.roleId, st.seed);
    const vu = {}; Object.keys(a.sheets || {}).forEach(n => { vu[n] = a.sheets[n]; });
    const log = r.map(h => {
      const q = h.decision || {}, sh = (a.sheets || {})[h.n] || {}, j = (a.journals || {})[h.n], win = E().flagFor(doiThu, h).win, al = {};
      Object.keys(q.alloc || {}).forEach(k => { al[k] = q.alloc[k] * 100; });
      const e = { n: h.n, ev: h.eventId || null, opt: h.option, intel: (q.intel || []).slice(), pri: q.priority || 'finance', linked: (q.linked || 0) * 100, alloc: al, goal: sh.goal || null, assume: sh.assume || '', risk: sh.risk || '', why: sh.ceo || '',
        revenue: h.revenue, profit: h.profit, win, blocked: !!h.blockedCN, audit: h.audit || null, jp: !!h.jpDestroyed, over: (h.notes || []).includes('over_credit'), notes: (h.notes || []).slice(), fc: sh.forecastFinal == null ? null : sh.forecastFinal };
      if ((a.tangGiam || {})[h.n]) e.tg = a.tangGiam[h.n];
      if (j) NK.forEach(k => { if (j[k] !== undefined) e[k] = j[k]; });
      return e;
    }), z = r[r.length - 1], zl = log[log.length - 1];
    const last = z ? { n: z.n, revenue: z.revenue, profit: z.profit, win: zl.win, finance: z.finance || 0, over: zl.over, blocked: zl.blocked, audit: zl.audit, jp: zl.jp, notes: zl.notes, got: null,
      top: ((z.byChannel || []).filter(c => c.qty > 0.5).sort((x, y) => (y.revenue || 0) - (x.revenue || 0))[0] || {}).id || null } : null;
    return { v: 1, phase: st.n > d.seasons.length ? 'summary' : 'play', roleId: st.roleId, names: cung.names || {}, st, dec: a.dec ? Object.assign({}, a.dec, { linked: (a.dec.linked || 0) * 100, chOk: true }) : null, lang: lang || cung.lang || 'vi', last,
      teamName: a.team || '', classCode: (a.cls || '').trim().toUpperCase() || LOP0, recorded: !!(cung.recorded || (a.ba && a.ba.recorded)), log, pos: cung.pos || 'ceo', fcLeft: 2, fcRes: {}, fcN: st.n, events: a.events || [], session: a.session, choi: { ed: NHAN, vu } };
  }

  const kho = () => { try { return root.localStorage; } catch (e) { return null; } };
  const doc = k => { try { return JSON.parse(kho().getItem(k) || 'null'); } catch (e) { return null; } };
  const maVan = x => (x ? x.session || null : null);
  const van = x => (x && (x.game || x.st) ? x : null), soVu = x => (x.game || x.st).history.length, xong = x => (x.game || x.st).n > D().seasons.length;
  const cung = (a, b) => !!(van(a) && van(b)) && (maVan(a) || maVan(b) ? maVan(a) === maVan(b) : JSON.stringify(a) === JSON.stringify(b));

  // Danh sách ván cất: mới nhất đứng đầu. Quá 6 ván thì bỏ ván đã xong cũ nhất trước, rồi mới tới ván dở cũ nhất.
  const dsCat = () => { const x = doc(CAT); return Array.isArray(x) ? x.filter(e => e && van(e.van)) : []; };
  const ghiCat = ds => { const o = kho(); if (ds.length) o.setItem(CAT, JSON.stringify(ds)); else o.removeItem(CAT); };
  function cat(k, x) {
    if (!van(x)) return;
    const co = dsCat(), cu = maVan(x) && co.find(e => cung(e.van, x)), ds = co.filter(e => !cung(e.van, x)); if (cu && buoc(cu.van) > buoc(x)) { k = cu.k; x = cu.van; }   // danh sách đang giữ bản chơi xa hơn thì không thay bằng bản cũ
    ds.unshift({ k, id: maVan(x) || 'C' + (Date.now() >>> 0).toString(36) + ds.length, van: x });
    while (ds.length > TOI_DA) { let i = ds.length - 1; while (i > 0 && !xong(ds[i].van)) i--; ds.splice(i > 0 ? i : ds.length - 1, 1); }
    ghiCat(ds);
  }
  // Ghi ván của chính bên này; chỗ ấy đang giữ ván khác (thẻ trình duyệt khác vừa mở) thì cất ván ấy trước
  // Trả về true khi KHÔNG ghi: chính ván này đã được chơi xa hơn ở thẻ khác (hay ở bản lớp học), trang phải gọi mo(<mã ván>) rồi tải lại để mở bản mới
  function ghi(ben, x) { const k = ben === '3d' ? BA_D : NHE, cu = doc(k); if (maVan(x) && [cu, doc(k === NHE ? BA_D : NHE)].concat(dsCat().map(e => e.van)).some(y => van(y) && maVan(y) === maVan(x) && buoc(y) > buoc(x))) return true; try { if (van(cu) && !cung(cu, x) && maVan(cu)) cat(k, cu); } catch (e) {} kho().setItem(k, JSON.stringify(x)); return false; }
  // Ghi ván của một bên sang chỗ của bên kia. Chỗ ấy đang giữ một ván khác thì cất ván đó, không xóa; cất không được thì thôi không ghi.
  function dong(ben, x, lang, goc) {
    try {
      const o = kho(), toi = ben === '3d' ? NHE : BA_D; if (!o || !(ben === '3d' ? la3D(x) : laNhe(x)) || !x.session) return false;
      const cu = doc(toi), minh = van(cu) && maVan(cu) === x.session;
      if (minh) { if (buoc(cu) > buoc(x) || (ben === '3d' && !phieuDu(cu) && soVu(cu) >= soVu(x))) return false; }   // thẻ trình duyệt mở từ trước không ghi lùi ván đã chơi xa hơn
      else if (van(cu)) cat(toi, cu);
      const moi = ben === '3d' ? sangNhe(x) : sang3D(x, minh ? cu : goc, lang);
      // giữ những gì chỉ bên nhẹ biết: thời gian từng vụ, vai người thao tác
      if (ben === '3d' && minh) ['timing', 'timerMin', 'avatarId', 'roundStart', 'whatifs', 'lumina', 'debriefs'].forEach(k => { if (cu[k] !== undefined) moi[k] = cu[k]; });
      o.setItem(toi, JSON.stringify(moi)); return true;
    } catch (e) { return false; }
  }
  const phieuDu = x => { const h = x.game.history.length; return !h || !!(x.journals || {})[h] || !!((x.sheets || {})[h] || {}).g; };   // vụ đang chờ đoán nguyên nhân phải có phiếu kiểu mới
  // Ván của bên kia, đổi sang dạng của bên này
  function nhan(ben, lang) {
    const x = doc(ben === '3d' ? NHE : BA_D);
    try { return ben === '3d' ? (laNhe(x) && x.session && phieuDu(x) ? chep(sang3D(x, null, lang)) : null) : la3D(x) && x.session ? chep(sangNhe(x)) : null; } catch (e) { return null; }
  }
  // Đã chơi tới đâu: số vụ đã chốt, rồi tới số vụ đã đoán xong nguyên nhân
  const buoc = x => { const st = x.game || x.st; return st.history.length + (x.game ? Object.keys(x.journals || {}).filter(k => /^\d+$/.test(k)).length : (x.log || []).filter(e => e.cause).length); };
  // Mở ván: ván đang lưu ở bên này; chưa có, hoặc bên kia (kể cả bản lớp học) đã chơi tiếp chính ván ấy xa hơn, thì lấy ván của bên kia
  function chon(ben, cua, lang) {
    const kia = nhan(ben, lang); if (!cua || !(cua.game || cua.st)) return kia || cua;
    return kia && kia.session === cua.session && buoc(kia) > buoc(cua) ? Object.assign({}, cua, kia) : cua;
  }
  // Từ bên kia bấm nút sang (?tiep=<mã ván>): lấy đúng ván ấy, kể cả khi bên này đang giữ một ván khác (ván khác thì cất)
  function sang(ben, cua, ma, lang) {
    const kia = ma && ma !== '1' && !(cua && maVan(cua) === ma) ? nhan(ben, lang) : null; if (!kia || kia.session !== ma) return chon(ben, cua, lang);
    try { if (van(cua)) cat(ben === '3d' ? BA_D : NHE, cua); } catch (e) { return chon(ben, cua, lang); } return kia;
  }
  // Ván này đã được bản lớp học chốt thêm vụ và còn chờ nhật ký kiểu lớp học: cảnh 3D không đọc được, phải làm xong ở chế độ nhẹ
  const choLop = s => { const h = s.st.history.length, e = (s.log || [])[h - 1]; return !!(h && e && !e.cause && !((s.choi.vu || {})[h] || {}).g); };
  function choNhatKy(cua) { if (la3D(cua) && cua.session && choLop(cua)) return true; const x = doc(NHE); return !!(van(cua) && laNhe(x) && maVan(x) && maVan(x) === maVan(cua) && !phieuDu(x) && soVu(x) >= soVu(cua)); }
  // Chế độ nhẹ hỏi: ván này sang được cảnh 3D ngay bây giờ không? (nút không được dẫn tới chỗ bị trả về)
  const vao3D = a => laNhe(a) && phieuDu(a);
  // Cảnh 3D vừa mở lại ván của mình có được chép sang bên nhẹ chưa? Bên ấy đang giữ ván khác thì đợi tới khi đội thật sự chơi.
  const chepNgay = x => { const c = van(doc(NHE)); return !c || maVan(c) === maVan(x); };
  // Bỏ hẳn một ván: xóa ở mọi chỗ đang giữ nó
  function bo(ma) { const o = kho(); if (!o || !ma) return; try { [NHE, BA_D].forEach(k => { const x = doc(k); if (x && x.session === ma) o.removeItem(k); }); ghiCat(dsCat().filter(e => maVan(e.van) !== ma)); } catch (e) {} }
  // Những ván khác máy còn giữ, trừ ván `nay` (ván trang đang hiện; bỏ trống thì là ván ở chỗ của chế độ nhẹ).
  // noi: trang mở được ván ấy ('nhe' | 'lop' | '3d'); id '3d': ván 3D kiểu cũ đang ở chỗ của cảnh 3D
  function dsKhac(nay) {
    const ba = doc(BA_D), ds = dsCat().filter(e => !cung(e.van, nay)).map(e => ({ id: e.id, van: e.van }));
    if (van(ba) && ba.phase !== 'role' && !cung(ba, nay) && !(maVan(ba) && ds.some(e => cung(e.van, ba)))) ds.unshift({ id: la3D(ba) && ba.session ? ba.session : '3d', van: ba });
    return ds.map(e => { const x = e.van, st = x.game || x.st, cu3d = !x.game && !la3D(x), lop = !!x.game && !x.lean; return { van: x, id: e.id, noi: cu3d ? '3d' : lop ? 'lop' : 'nhe', roleId: st.roleId, vu: Math.min(st.n, D().seasons.length), xong: xong(x), cls: (x.cls || x.classCode || '').replace(LOP0, ''), team: x.team || x.teamName || '' }; });
  }
  const vanCat = nay => dsKhac(nay === undefined ? doc(NHE) : nay).map(e => { const v = Object.assign({}, e); delete v.van; return v; });
  // Mở lại một ván cất: đặt nó vào chỗ đang chơi, ván đang ở đó thì cất. Trả về { noi, van } (van theo dạng của chế độ nhẹ), hoặc null
  function mo(id, lang) {
    if (id === '3d') return { noi: '3d' };
    const v = dsKhac(null).find(x => x.id === id); if (!v) return null;
    const o = kho(), truoc = o.getItem(CAT);
    try {
      let tot = v.van; if (v.noi !== '3d') [NHE, BA_D].forEach(z => { const y = doc(z); if (van(y) && maVan(y) && maVan(y) === maVan(tot) && buoc(y) > buoc(tot)) tot = y; });   // nơi khác giữ bản chơi xa hơn thì mở bản ấy
      const k = v.noi === '3d' ? BA_D : NHE, x = v.noi === '3d' || tot.game ? tot : sangNhe(tot), dang = doc(k);
      ghiCat(dsCat().filter(z => z.id !== id)); if (van(dang) && !cung(dang, x) && !(k === BA_D && cung(dang, doc(NHE)))) cat(k, dang);
      o.setItem(k, JSON.stringify(x)); if (k === NHE) dong('nhe', x, lang, v.van.st ? v.van : null); return { noi: v.noi, van: x };
    } catch (err) { try { if (truoc) o.setItem(CAT, truoc); } catch (e) {} return null; }
  }

  // Đường sang cách xem kia; giữ ?journey=, mã lớp và nhánh hộp đen trên địa chỉ. tiep: mã ván đang chơi
  function duong(ben, tiep) {
    const q = new URLSearchParams(), cu = new URLSearchParams(root.location ? root.location.search : ''); ['journey', 'lop', 'thu', 'explain'].forEach(k => { if (cu.get(k)) q.set(k, cu.get(k)); }); if (tiep) q.set('tiep', tiep === true ? '1' : tiep);
    const s = q.toString(); return 'ho-chieu-sau-rieng-' + (ben === '3d' ? '3d' : 'v2') + '.html' + (s ? '?' + s : '');
  }
  const tiep = () => { const m = /[?&]tiep=([A-Za-z0-9]+)/.exec(root.location ? root.location.search : ''); return m ? m[1] : null; };
  // Mở được cảnh 3D: trình duyệt có WebGL, và mã lớp đang dùng không chỉ mở bản nhẹ (cùng luật với js/cong-giay-phep.js)
  const co3D = () => { try { const q = doc('bizon-quyen-v1'), mua = doc('bizon-don-mua'), z = new Date(), t = (/[?&]cong_ngay=(\d{4}-\d{2}-\d{2})/.exec(root.location.search) || [])[1] || z.getFullYear() + '-' + ('0' + (z.getMonth() + 1)).slice(-2) + '-' + ('0' + z.getDate()).slice(-2); if (!(mua && mua.ma && new Date(t) - new Date(mua.xac_nhan) <= 864e6) && q && q.khoa_3d_tu && t >= q.khoa_3d_tu) return false; const c = root.document.createElement('canvas'); return !!(root.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } };

  const api = { NHE, BA_D, CAT, hatGiong, maMoi, sangNhe, sang3D, ghi, dong, nhan, chon, sang, choNhatKy, vao3D, chepNgay, vanCat, mo, bo, duong, tiep, co3D };
  if (node) module.exports = api;
  root.DurianMotVan = api;
})(typeof window !== 'undefined' ? window : globalThis);
