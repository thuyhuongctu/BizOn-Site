/* Hộ Chiếu Sầu Riêng – chế độ nhẹ có đủ chuyện như cảnh 3D (đặc tả 030)
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * nhe(k) dựng một «cảnh» không có 3D cho DurianStory (ho-chieu-sau-rieng-ke-chuyen.js), để cùng lời nhân vật, cùng tranh, cùng
 * 8 chặng, 8 bước và sáu cửa bán hiện trong một khung đọc. Chỉ chế độ nhẹ nạp tệp này.
 */
(function (root) {
  'use strict';
  const D = () => root.DurianData;

  // Bảng ảnh giống hệt lớp Component của cảnh 3D (test/sau-rieng-mot-game.test.js so từng mục)
  const C = {
    EVIMG: { break: 'hc/event/betray.webp', pest: 'hc/event/defect.webp', glut: 'hc/durian/an-duoi-goc-cay.webp', residue: 'hc/event/held.webp', fake: 'hc/event/copy.webp', rain: 'hc/durian/tau-bao.webp', salinity: 'hc/scene/vuon-sau-rieng-v2.webp', thaidrought: 'hc/scene/xep-hang-mua.webp' },
    SCENE: { CN: 'cang-chao-don', BORDER: 'xe-ra-cang', FROZEN: ['nha-may-cap-dong-qa', 'nha-may-cap-dong-teo'], TW: 'tau-ra-khoi', JP: 'cat-bang-gian-hang', DOM: 'xep-hang-mua' },
    REP: { htx: ['Bác Ba', '#B9C24A'], packer: ['Anh Tư', '#E0954A'], exporter: ['Quốc Huy', '#6FAE8F'], frozen: ['Ngọc Diệp', '#6FA3C9'] },
    BADGE: { area: ['ma-puc', 'ma-puc-chung-nhan'], pack: ['ma-phc', 'ma-phc-chung-nhan'], test: ['gap', 'vietgap-dat-chuan'], freezer: ['chuoi-lanh', 'chuoi-lanh-chung-nhan'] },
    NPC: { huong: 'hc/cast/huong-aodai-bang-cut.webp', basau: 'hc/cast/ba-sau-lanh-v4-cut.webp', ceo: 'character/csuite/sr-ceo.webp', cmo: 'character/csuite/sr-cmo.webp', coo: 'character/csuite/sr-coo.webp', cfo: 'character/csuite/sr-cfo.webp', sec: 'character/csuite/sr-sec.webp', trader: 'hc/chain2/cast-thuong-nhan-nu-v3.webp', bCN: 'hc/chain2/cast-bo-ba-hai-quan-v3.webp', bBORDER: 'hc/chain2/cast-thuong-nhan-nam-v3.webp', bFROZEN: 'hc/chain2/cast-kiem-nghiem-vien-nu-v3.webp', bTW: 'hc/chain2/cast-co-truong-logistics-v3.webp', bJP: 'hc/chain2/cast-kiem-dich-vien-v3.webp', bDOM: 'hc/cast/chi-nhan-vien-tablet-cut.webp', tuphan: 'character/advisors/tu-phan-cut-v4.webp', r_htx: 'hc/cast/bac-ba-v4-cut.webp', r_packer: 'hc/cast/anh-tu-htx-cut-v2.webp', r_exporter: 'hc/cast/minh-khang-hop-dong-cut.webp', r_frozen: 'hc/cast/an-nhien-qa-dong-lanh-cut.webp' }, NPCD: { huong: 'hc/cast/huong-aodai-ho-chieu-cut.webp', r_packer: 'hc/cast/anh-tu-vietgap-cut.webp', r_exporter: 'hc/cast/minh-khang-chao-cut.webp', r_frozen: 'hc/cast/an-nhien-qa-brix-cut.webp', bDOM: 'hc/cast/chi-nhan-vien-quet-cut.webp' }, NPCM: { cmo: 1 },
    VA2: ['market', 'champion', 'frozen', 'hold-durian', 'fly', 'water', 'magnifier', 'duo-san-sang', 'ts-angry', 'ts-bravo', 'ts-countdown', 'ts-cry', 'ts-eat', 'ts-good-job', 'ts-high-five', 'ts-inspect', 'ts-nap', 'ts-party', 'ts-passport-show', 'ts-point-l', 'ts-podium', 'ts-surprised', 'ts-thank-you', 'ts-think', 'ts-time-record', 'ts-trophy', 'ts-walk', 'ts-wave', 'ts-whistle', 'ts-yawn'], TD_MAC: [], tdOn: () => false, TX: { vi: { dDone: 'Được rồi' }, en: { dDone: 'OK' } },
    npcFace(id, s) { if (C.NPCD[id]) return 'assets/' + C.NPCD[id]; if (!C.NPCM[id]) return 'assets/' + C.NPC[id]; const r = s.last; return 'assets/character/csuite/sr-' + id + '-' + (!r ? 'think' : r.blocked ? 'surprised' : r.profit >= 0 ? 'cheer' : 'worried') + '.webp'; },
    pose: r => (r.blocked ? 'ts-whistle' : r.win && r.profit >= 0 ? 'ts-bravo' : r.win || r.profit >= 0 ? 'ts-good-job' : 'ts-cry'),
    dimg(k) { if (C.VA2.includes(k)) k += '-v2'; return k.indexOf('hc-') === 0 ? 'assets/hc/stamp/' + k.slice(3) + '.webp' : k.indexOf('ts-') === 0 ? 'assets/dragon/teo-soi-v2/' + k.slice(3) + '.webp' : 'assets/dragon/v2/' + k + '.webp'; },
    tool: k => (k ? 'assets/hc/tool/' + k + '.webp' : ''),
    badge(id, own, big) { const b = C.BADGE[id]; return b ? 'assets/hc/stamp/' + (big ? b[1] : own ? b[0] : b[0] + '-khoa') + '.webp' : ''; }
  };
  const DOI = ['ceo', 'cmo', 'coo', 'cfo', 'sec', 'basau', 'trader', 'tuphan', 'dragon'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lui = h => String(h || '').replace(/(["(])assets\//g, '$1../assets/');   // trang nằm trong lab/

  /* k: { lang(), van() → { st, vu, log, rivals, last, team, vai, pha }, choi() → phiếu, mo(viec), huongDan(), baoCao() } */
  function nhe(k) {
    const S = root.DurianStory; if (!S) return null;
    const L = (a, b) => (k.lang() === 'en' ? b : a); let khung = null, moLuc = 0, veDau = null, noi = null, bang = null;
    const app = {
      nhe: true,   // không có cảnh: lời nhân vật đừng chỉ ra quảng trường
      get state() { const v = k.van(); return { lang: k.lang(), phase: !v.st ? 'role' : v.pha === 'het' ? 'summary' : 'play', st: v.st, log: v.log, rivals: v.rivals, last: v.last, teamName: v.team, roleId: v.vai, pos: 'ceo', choi: { vu: v.vu }, talk: noi, mobile: root.innerWidth < 760 }; },
      get _choi() { return k.choi(); },
      dragonMood() { const s = app.state; return s.phase === 'summary' ? 'ts-thank-you' : noi && noi.reply ? 'ts-think' : s.last ? C.pose(s.last) : 'ts-wave'; },
      setState(o, xong) { if ('talk' in o) { noi = o.talk; if (noi) bang = null; if (!noi && !bang) dong2(); } if (o.hp) { dong2(); k.huongDan(); } if (o.rp) { dong2(); k.baoCao(); } if (noi) ve(); if (xong) xong(); },
      choiMo(v) { dong2(true); k.mo(v || ''); return true; },
      focusOn(id) { noi = null; bang = id; ve(); }
    };
    const goc = S.chu(app, C);
    const tenCua = id => { const t = root.DurianPlay.TEN[id]; return L(t[0], t[1]); };   // cùng tên với phiếu

    function dong2(boTieuDiem) { noi = bang = null; if (!khung) return; khung.remove(); khung = null; root.document.body.style.overflow = ''; const v = veDau; veDau = null; if (!boTieuDiem) { const o = root.document, e = v && (v.isConnected ? v : v.dataset && (v.dataset.di || v.dataset.mgNoi) ? o.querySelector(v.dataset.di ? `[data-di="${v.dataset.di}"]` : `[data-mg-noi="${v.dataset.mgNoi}"]`) : null); if (e) e.focus({ preventScroll: true }); } }
    function noiDung() {
      const d = D(), en = k.lang() === 'en', nm = o => (en ? o.en : o.vi);
      if (noi) {
        const o = S.hoiThoai(app, C, noi), h = [o.img, o.td].find(Boolean);
        return { ten: o.name, html: `<div class="mg-nguoi">${h ? `<img src="${esc(h)}" alt="">` : ''}<div><h2 id="mg-h" tabindex="-1">${esc(o.name)}</h2>${o.role ? `<p class="mg-vai">${esc(o.role)}</p>` : ''}</div></div><p class="mg-loi">${esc(o.text)}</p>
          <div class="mg-chon">${o.choices.map((c, i) => `<button type="button" data-tl="1" data-mg-c="${i}"${c.on == null ? '' : ` aria-pressed="${!!c.on}"`}>${c.on ? '✓ ' : ''}${esc(c.l)}</button>`).join('')}</div>`, chon: o.choices };
      }
      const [loai, so] = [bang.slice(0, bang.indexOf('-')), bang.slice(bang.indexOf('-') + 1)], i = Number(so);
      const dieu = (n, t) => `<div class="mg-dieu"><button type="button" data-mg-di="${loai}-${Math.max(1, i - 1)}"${i <= 1 ? ' disabled' : ''}>← ${L('Trước', 'Back')}</button><span>${i}/${n}</span><button type="button" data-mg-di="${loai}-${Math.min(n, i + 1)}"${i >= n ? ' disabled' : ''}>${L('Tiếp', 'Next')} →</button></div>`;
      if (loai === 'stage') { const ds = root.DurianCore.chang(d), x = ds[i - 1], n = ds.length;   // cùng 8 chặng với sa bàn
        return { html: `<h2 id="mg-h" tabindex="-1">${L('Chặng', 'Stage')} ${i}: ${esc(nm(x))}</h2><p class="mg-vai" style="margin:-8px 0 10px">${esc(en ? x.phuEn : x.phuVi)}</p>${dieu(n)}<div class="mg-anh">${x.items.map(z => `<figure><img src="assets/${esc(z.img)}" alt="" loading="lazy" decoding="async"><figcaption>${esc(nm(z))}</figcaption></figure>`).join('')}</div>` }; }
      if (loai === 'step') { const x = d.eightSteps.steps[i - 1], n = d.eightSteps.steps.length;
        return { html: `<h2 id="mg-h" tabindex="-1">${L('Bước', 'Step')} ${i}/${n}</h2>${dieu(n)}<img class="mg-buoc" src="assets/${esc(x.img)}" alt=""><p class="mg-loi">${esc(nm(x))}</p>` }; }
      const c = d.channels.find(z => z.id === so), b = S.bangCua(app, C)(so), sc = C.SCENE[so], a = 'assets/hc/scene/' + (Array.isArray(sc) ? sc[0] : sc) + '.webp';
      return { html: `<h2 id="mg-h" tabindex="-1">${esc(tenCua(c.id))}</h2><img class="mg-buoc rong" src="${a}" alt=""><p class="mg-gia"><span>${L('Giá ước, đ/kg', 'Estimated price, VND/kg')} <b>${esc(b.price)}</b></span><span>${L('Đang gửi', 'Sending')} <b>${esc(b.pct)}</b></span></p>${b.need ? `<p class="mg-khoa">🔒 ${esc(b.need)}</p>` : ''}<p class="mg-loi">${esc(b.ke)}</p>
        <div class="mg-chon"><button type="button" data-mg-noi="b${so}">${L('Nói chuyện với người mua', 'Talk to the buyer')}</button>${b.gui ? `<button type="button" data-mg-gui="1">${esc(b.gui)}</button>` : ''}</div>` };
    }
    let chon = [];
    function ve() {
      css(); const o = root.document; if (!khung) { moLuc = Date.now(); veDau = o.activeElement; khung = o.createElement('div'); khung.className = 'mg-nen'; khung.addEventListener('click', bam); khung.addEventListener('keydown', phim); o.body.appendChild(khung); o.body.style.overflow = 'hidden'; }
      const x = noiDung(); chon = x.chon || [];
      khung.innerHTML = lui(`<div class="mg-khung" role="dialog" aria-modal="true" aria-labelledby="mg-h"><button type="button" class="mg-dong" data-mg-dong="1" aria-label="${L('Đóng', 'Close')}">✕</button>${x.html}</div>`);
      const h = khung.querySelector('#mg-h'); if (h) h.focus({ preventScroll: true }); khung.scrollTop = 0;
    }
    // Bấm đúp vào nút đóng khung: cú thứ hai không được rơi xuống phiếu bên dưới mà gửi nhầm một lô
    let dongLuc = 0;
    root.document.addEventListener('click', e => { if (e.detail && !khung && Date.now() - dongLuc < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
    function bam(e) { bamTrong(e); if (!khung) dongLuc = Date.now(); }
    function bamTrong(e) {
      if (e.detail && Date.now() - moLuc < 350) return;   // bấm đúp vào gương mặt: cú thứ hai không được chọn giúp đội
      if (e.target === khung || e.target.closest('[data-mg-dong]')) { dong2(); return; }
      const c = e.target.closest('[data-mg-c]'); if (c) { const f = chon[Number(c.dataset.mgC)]; if (f) f.fn(); return; }
      const di = e.target.closest('[data-mg-di]'); if (di) { app.focusOn(di.dataset.mgDi); return; }
      const n = e.target.closest('[data-mg-noi]'); if (n) { noiVoi(n.dataset.mgNoi); return; }
      if (e.target.closest('[data-mg-gui]')) app.choiMo('lo');
    }
    function phim(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dong2(); return; }
      if (e.key !== 'Tab') return; const f = [...khung.querySelectorAll('button:not(:disabled)')], a = root.document.activeElement; if (!f.length) return;
      if (e.shiftKey && (a === f[0] || !f.includes(a))) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    const noiVoi = id => { bang = null; noi = { id, reply: null }; ve(); };
    const TEN = { ceo: 'CEO', cmo: 'CMO', coo: 'COO', cfo: 'CFO', sec: 'SEC', basau: 'Bà Bảy Hiền', trader: L('Chị Tư', 'Ms Tư'), tuphan: 'Tu Phan', dragon: 'Tèo Soi' };
    // Hàng gương mặt trên phiếu: bấm vào ai thì nói chuyện với người ấy; chấm cam là người đang chờ đội
    function hang() { const s = app.state, w = S.cho(app); return lui(`<div class="mg-hang" role="group" aria-label="${L('Hỏi mọi người', 'Ask the team')}">${DOI.map(id => `<button type="button" data-mg-noi="${id}"${w[id] ? ' class="cho"' : ''}><img src="${esc(id === 'dragon' ? C.dimg('ts-wave') : C.npcFace(id, s))}" alt="" loading="lazy"><span>${TEN[id]}</span></button>`).join('')}</div>`); }
    root.document.addEventListener('click', e => { const n = e.target.closest && e.target.closest('.mg-hang [data-mg-noi]'); if (n) noiVoi(n.dataset.mgNoi); });
    // Sáu cửa bán, kể cả cửa chưa mở, để hỏi người mua ở từng cửa
    function cuaBan() { const mo = ((k.choi() && k.choi().doc().q) || {}).open; return `<div class="mg-cua"><p><b>${L('Sáu cửa bán', 'The six gates')}</b></p><div>${D().channels.map(c => `<button type="button" data-di="board-${c.id}">${mo && !mo.includes(c.id) ? '🔒 ' : ''}${esc(tenCua(c.id))}</button>`).join('')}</div></div>`; }
    // Nút 🔊 cạnh chuyện của vụ: đọc cả đoạn thành tiếng, bấm lần nữa thì dừng. Máy không có giọng đọc thì không hiện
    const nghe = (p, h) => (p === 'chon' && h && root.DurianVoice && root.DurianVoice.canSpeak ? `<div class="mg-chuyen">${h}<button type="button" class="mg-nghe" data-nghe="1" aria-label="${L('Nghe chuyện vụ này', 'Listen to this season’s story')}" title="${L('Nghe', 'Listen')}"></button></div>` : h);
    root.document.addEventListener('click', e => {
      const n = e.target.closest && e.target.closest('[data-nghe]'), V = root.DurianVoice, o = n && n.parentNode.querySelector('.hck-chuyen p'); if (!o || !V) return;
      const dang = root.speechSynthesis.speaking; V.stop(); if (dang) return;
      const t = root.document.getElementById('durian-voice-btn'); try { if (t && root.localStorage.getItem('bizon-hcsr-voice') === 'off') t.click(); } catch (x) {}   // đang tắt tiếng mà bấm «Nghe» là muốn nghe: bật lại
      V.say(o.textContent, 'NAR', k.lang());
    });
    css();
    return { app, hang, noiVoi, xem: id => app.focusOn(id), dong: dong2, dangMo: () => !!khung,
      host: { dau: p => nghe(p, lui(goc.dau(p))) + (p === 'chon' || p === 'ketqua' ? hang() : ''), nguoi: (v, q) => lui(goc.nguoi(v, q)), vai: id => lui(goc.vai(id)), huyHieu: id => lui(goc.huyHieu(id)), them: (p, n) => (p === 'chon' || p === 'ketqua' ? cuaBan() : '') + lui(goc.them(p, n)).replace(L('Bấm một chặng để tới xem trong cảnh 3D.', 'Tap a stage to visit it in the 3D scene.'), L('Bấm một chặng để xem ảnh và lời kể.', 'Tap a stage for its pictures and notes.')), tenThem: goc.tenThem, di: id => app.focusOn(id), dangNoi: () => !!khung } };
  }

  const CSS = `.mg-nen{position:fixed;inset:0;z-index:120;background:rgba(3,51,55,.6);overflow-y:auto;display:flex;align-items:flex-start;justify-content:center;padding:20px 12px}
.mg-khung{position:relative;width:100%;max-width:620px;background:#FFF9EE;color:#1E2A22;border:3px solid #7A4A2A;border-radius:20px;padding:18px 16px;font-size:15px;line-height:1.55}.mg-khung h2{font-size:20px;line-height:1.3;margin:4px 48px 12px 0;color:#22522C;outline:0}
.mg-dong{position:sticky;top:0;float:right;z-index:2;margin:-6px -4px 0 8px;width:44px;height:44px;border:0;border-radius:12px;background:#F1E2C6;color:#1E2A22;font-size:18px;cursor:pointer}
.mg-nguoi{display:flex;gap:12px;align-items:center;margin-bottom:8px}.mg-nguoi img{width:84px;height:96px;object-fit:contain;object-position:50% 0;flex:none}.mg-vai{margin:0;font-size:13.5px;color:#4A5A4E}.mg-loi{margin:0 0 12px;white-space:pre-line}
.mg-chon{display:grid;gap:8px}.mg-chon button,.mg-dieu button{min-height:46px;border:1.5px solid rgba(110,70,30,.3);border-radius:12px;background:#FBF0DC;color:#1E2A22;font:inherit;font-weight:700;padding:8px 12px;text-align:left;cursor:pointer}.mg-chon button[aria-pressed=true]{background:#F2C867;border-color:#C9731F}
.mg-dieu{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}.mg-dieu button:disabled{opacity:.45;cursor:default}
.mg-anh{display:grid;gap:14px}.mg-anh figure{margin:0}.mg-anh img{display:block;width:100%;height:auto;border-radius:12px;background:#F1E2C6}.mg-anh figcaption{font-size:14px;margin-top:6px}
.mg-buoc{display:block;width:100%;max-height:300px;object-fit:contain;background:#F1E2C6;border-radius:12px;margin:0 0 10px}.mg-buoc.rong{height:170px;object-fit:cover}
.mg-gia{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}.mg-gia span{flex:1 1 140px;background:#F1E2C6;border-radius:10px;padding:6px 10px;font-size:13px}.mg-gia b{display:block;font-size:17px}.mg-khoa{margin:0 0 8px;background:#FDE1CE;color:#5A2608;border-radius:10px;padding:8px 10px;font-weight:700}
.mg-chuyen{position:relative;clear:both}.mg-chuyen .hck-chuyen>summary{padding-right:52px}.mg-nghe{position:absolute;right:8px;top:16px;width:44px;height:44px;border:0;border-radius:50%;background:#FFFBF4;box-shadow:inset 0 0 0 1.5px rgba(110,70,30,.3);font-size:18px;line-height:1;cursor:pointer}.mg-nghe::before{content:'🔊'}.mg-nghe:focus-visible{outline:3px solid #C9731F;outline-offset:2px}
.mg-hang{display:flex;gap:6px;overflow-x:auto;margin:0 0 10px;padding:2px 2px 6px;clear:both;scrollbar-width:thin}.mg-hang button{position:relative;flex:0 0 64px;border:0;border-radius:12px;background:#FBF0DC;color:#1E2A22;font:inherit;font-size:11.5px;font-weight:700;line-height:1.2;padding:4px 2px 6px;cursor:pointer;min-height:70px}.mg-hang img{display:block;width:44px;height:44px;margin:0 auto 3px;border-radius:50%;object-fit:cover;object-position:50% 0;background:#DDEFD9}
.mg-hang .cho::after{content:'';position:absolute;right:8px;top:4px;width:12px;height:12px;border-radius:50%;background:#C9731F;border:2px solid #FFF9EE}
.mg-cua p{margin:8px 0 6px}.mg-cua div{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.mg-cua button{min-height:46px;border:0;border-radius:12px;background:#FBF0DC;color:#1E2A22;font:inherit;font-size:14px;font-weight:700;padding:8px 10px;text-align:left;cursor:pointer}
.mg-khung button:focus-visible,.mg-hang button:focus-visible{outline:3px solid #C9731F;outline-offset:2px}`;
  function css() { const o = root.document; if (!o || o.getElementById('mg-css')) return; const s = o.createElement('style'); s.id = 'mg-css'; s.textContent = CSS; o.head.appendChild(s); }

  const api = { C, nhe };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DurianNhe = api;
})(typeof window !== 'undefined' ? window : globalThis);
