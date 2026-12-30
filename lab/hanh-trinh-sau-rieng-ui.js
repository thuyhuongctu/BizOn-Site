/* Hành Trình Một Trái Sầu Riêng – giao diện cuộn. © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
   Dựng 8 thẻ chặng từ hanh-trinh-sau-rieng-data.js, ghi tiến độ cuộn vào window.__htTien cho cảnh 3D,
   dải chặng ở đáy màn hình (đặc tả 025, câu chuyện 1; tên lớp ht-ga trong mã): bấm chặng thì cuộn mượt tới nơi, máy quay
   đi theo cuộn nên tự «bay» theo; phím ←/→, nút «Chặng trước», «Chặng sau».
   ô «Dữ kiện có nguồn» đọc DurianData (Hộ Chiếu, chỉ đọc), 🔊 đọc bằng js/durian-voice.js. */
(function () {
  'use strict';
  const H = window.HanhTrinhData, DD = window.DurianData;
  const $ = s => document.querySelector(s);
  const lang = () => ((window.clayCurrentLang ? window.clayCurrentLang() : 'vi') === 'en' ? 'en' : 'vi');
  const L = (vi, en) => (lang() === 'en' ? en : vi);
  const el = (tag, attrs, ...kids) => {
    const n = document.createElement(tag);
    for (const k in attrs || {}) {
      if (attrs[k] == null) continue;
      if (k === 'class') n.className = attrs[k];
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    for (const c of kids) if (c != null) n.append(c);
    return n;
  };
  const noi = t => { const v = window.DurianVoice; if (v && v.canSpeak) { v.stop(); v.say(t.replace(/−(?=\d)/g, L('âm ', 'minus ')), 'NAR', lang()); } };

  function veDk(keys) {
    if (!DD) return null;
    const l = lang(), src = l === 'en' ? Object.assign({}, DD.sources, DD.sourcesEn) : DD.sources;
    const li = keys.filter(k => DD.facts[k]).map(k => { const f = DD.facts[k];
      return el('li', null, (f.v ? (l === 'en' && f.vEn ? f.vEn : f.v) + ' · ' : '') + (l === 'en' ? f.en : f.vi), el('small', null, L('Nguồn: ', 'Source: ') + (src[f.src] || f.src))); });
    return li.length ? el('details', { class: 'ht-dk' }, el('summary', null, L('📚 Dữ kiện có nguồn (', '📚 Sourced facts (') + li.length + ')'), el('ul', null, ...li)) : null;
  }

  function veChang() {
    const box = $('#ht-chang'); box.innerHTML = '';
    const ds = $('#ht-tuyen .ht-ga-ds'); ds.innerHTML = '';
    $('#ht-tuyen').setAttribute('aria-label', L('Tám chặng của trái sầu riêng', 'The eight stages of a durian'));
    const truoc = $('#ht-tuyen .ht-truoc'), sau = $('#ht-tuyen .ht-sau');
    truoc.setAttribute('aria-label', L('Chặng trước', 'Previous stage')); truoc.title = truoc.getAttribute('aria-label');
    sau.setAttribute('aria-label', L('Chặng sau', 'Next stage')); sau.title = sau.getAttribute('aria-label');
    H.CHANG.forEach((c, i) => {
      const t = H.tl(c, lang());
      const nghe = (window.DurianVoice && window.DurianVoice.canSpeak)
        ? el('button', { type: 'button', class: 'ht-loa', title: L('Nghe chặng này', 'Listen to this stage'), 'aria-label': L('Nghe chặng này', 'Listen to this stage'), onclick: () => noi(t.ten + '. ' + t.loi) }, '🔊') : null;
      box.append(el('section', { class: 'ht-buoc', id: 'chang-' + (i + 1), 'data-i': String(i), 'aria-labelledby': 'ht-h-' + i },
        el('article', { class: 'ht-the' },
          el('img', { class: 'ht-anh', src: '../assets/hc/' + c.anh, alt: t.tranh, width: '688', height: '384', loading: 'lazy', decoding: 'async' }),
          el('span', { class: 'clay-eyebrow' }, L('Chặng ', 'Stage ') + (i + 1) + ' / ' + H.CHANG.length),
          el('h2', { id: 'ht-h-' + i }, t.ten + ' ', nghe),
          el('p', null, t.loi),
          veDk(c.dk),
          c.lienKet ? el('a', { class: 'hc-nut phu ht-nut', href: c.lienKet }, t.nut) : null)));
      ds.append(el('button', { type: 'button', class: 'ht-ga', 'data-i': String(i), 'aria-label': (i + 1) + '. ' + t.ten, title: t.ten, onclick: () => toiGa(i) },
        el('span', { class: 'ht-ga-so', 'aria-hidden': 'true' }, String(i + 1)), el('span', { class: 'ht-ga-ten', 'aria-hidden': 'true' }, H.tl(c.ngan, lang()))));
    });
    capNhat();
  }

  // Tiến độ: chặng có tâm gần giữa màn hình nhất; nội suy giữa hai chặng kề nhau để máy quay trôi mượt.
  let hen = 0, ngoai = 0;
  function capNhat() {
    hen = 0;
    const ds = [...document.querySelectorAll('.ht-buoc')]; if (!ds.length) return;
    const giua = innerHeight / 2, tam = ds.map(s => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
    let t = 0;
    if (giua <= tam[0]) t = 0;
    else if (giua >= tam[tam.length - 1]) t = tam.length - 1;
    else for (let i = 0; i < tam.length - 1; i++) if (giua >= tam[i] && giua <= tam[i + 1]) { t = i + (giua - tam[i]) / (tam[i + 1] - tam[i]); break; }
    window.__htTien = t;
    // Máy quay vẫn kẹp ở chặng đầu/cuối, nhưng dải chặng thì biết khách đang ở màn mở đầu (trước chặng 1) hay ở phần
    // «Đến lượt bạn» (sau chặng 8): khi ấy không chặng nào là «đang xem», và «Chặng sau» từ màn mở đầu là chặng 1 chứ không phải chặng 2.
    const n = ds.length, r0 = ds[0].getBoundingClientRect(), rN = ds[n - 1].getBoundingClientRect();
    ngoai = giua < r0.top ? -1 : giua > rN.bottom ? 1 : 0;
    const dang = Math.round(t);
    const cu = gaDang; gaDang = dang;
    document.querySelectorAll('#ht-tuyen .ht-ga').forEach((a, i) => {
      if (i === dang && !ngoai) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
      a.classList.toggle('qua', ngoai > 0 || (!ngoai && i < dang));
    });
    ds.forEach((s, i) => s.classList.toggle('dang', i === dang && !ngoai));
    const tr = $('#ht-tuyen .ht-truoc'), sa = $('#ht-tuyen .ht-sau');
    if (tr) tr.disabled = ngoai < 0 || (!ngoai && dang <= 0);
    if (sa) sa.disabled = ngoai > 0 || (!ngoai && dang >= n - 1);
    if (cu !== dang) hienGa(dang);
  }

  // Chặng đang xem luôn nằm trong phần nhìn thấy của dải (ở 360 px dải cuộn ngang bên trong, không đẩy cả trang)
  function hienGa(i) {
    const hop = $('#ht-tuyen .ht-ga-ds'), a = hop && hop.children[i]; if (!a) return;
    // đo bằng toạ độ màn hình, không phụ thuộc phần tử nào là offsetParent
    const trai = a.getBoundingClientRect().left - hop.getBoundingClientRect().left + hop.scrollLeft, phai = trai + a.offsetWidth;
    if (trai - 8 < hop.scrollLeft) hop.scrollLeft = trai - 8;
    else if (phai + 8 > hop.scrollLeft + hop.clientWidth) hop.scrollLeft = phai - hop.clientWidth + 8;
  }

  // Tới chặng i: cuộn sao cho tâm chặng nằm giữa màn hình (đúng điều capNhat dùng để chọn chặng), nhưng thẻ không lọt
  // xuống dưới dải chặng. Giảm chuyển động thì nhảy thẳng.
  let gaDang = -1;
  const giam = matchMedia('(prefers-reduced-motion: reduce)');
  function toiGa(i) {
    const ds = document.querySelectorAll('.ht-buoc'); if (!ds.length) return;
    i = Math.max(0, Math.min(ds.length - 1, i));
    const s = ds[i], r = s.getBoundingClientRect(), the = s.querySelector('.ht-the');
    let y = scrollY + r.top + r.height / 2 - innerHeight / 2;
    if (the) {
      const rt = the.getBoundingClientRect(), tuyen = $('#ht-tuyen').getBoundingClientRect();
      const day = scrollY + rt.bottom - (tuyen.top - 8);   // cuộn ít nhất tới đây thì đáy thẻ ở trên tuyến
      const dinh = scrollY + rt.top - 8;                     // cuộn nhiều nhất tới đây thì đầu thẻ còn trong khung
      if (y < day) y = Math.min(day, dinh);
      if (y > dinh) y = dinh;
    }
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
    dich = i; dichY = y; clearTimeout(boDich); boDich = setTimeout(() => { dich = null; }, 1500);
    scrollTo({ top: y, behavior: giam.matches ? 'instant' : 'smooth' });
  }
  // Bấm › hai lần liền: lần hai bước tiếp từ ĐÍCH của lần một, không từ chỗ trang đang trôi qua (chưa tới nửa đường).
  // `scrollend` của lần cuộn TRƯỚC có thể tới muộn, ngay sau khi vừa bấm phím mới (hoặc bắn sớm giữa đường): chỉ coi là
  // xong khi trang đã ở đúng đích. Khách tự cuộn bằng tay thì bỏ đích ngay, lần bấm sau tính từ chỗ đang xem.
  let dich = null, dichY = 0, boDich = 0;
  addEventListener('scrollend', () => { if (Math.abs(scrollY - dichY) <= 2) dich = null; });
  ['wheel', 'touchmove'].forEach(k => addEventListener(k, () => { dich = null; }, { passive: true }));
  function buoc(d) {
    const n = document.querySelectorAll('.ht-buoc').length;
    if (dich !== null) return toiGa(dich + d);
    if (ngoai < 0) return d > 0 ? toiGa(0) : undefined;
    if (ngoai > 0) return d < 0 ? toiGa(n - 1) : undefined;
    toiGa((gaDang < 0 ? 0 : gaDang) + d);
  }
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    if (e.defaultPrevented) return;
    // e.target bị đổi thành host khi phím gõ trong shadow DOM (ô mã giấy phép của cong-giay-phep.js): lấy đích thật
    const t = (e.composedPath && e.composedPath()[0]) || e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable], details, .ht-dk')) return;
    const cong = document.getElementById('bizon-cong-giay-phep');
    if (cong && cong.shadowRoot && cong.shadowRoot.querySelector('.phu')) return;   // cổng đang mở: trang sau nó đứng yên
    e.preventDefault();
    buoc(e.key === 'ArrowRight' ? 1 : -1);
  });
  document.addEventListener('click', e => {
    const n = e.target.closest && e.target.closest('#ht-tuyen .ht-truoc, #ht-tuyen .ht-sau'); if (!n) return;
    buoc(n.classList.contains('ht-sau') ? 1 : -1);
  });
  addEventListener('scroll', () => { if (!hen) hen = requestAnimationFrame(capNhat); }, { passive: true });
  addEventListener('resize', capNhat);
  window.addEventListener('bizon:langchange', veChang);
  veChang();
  window.HanhTrinh = { tien: () => window.__htTien, toiGa };
})();
