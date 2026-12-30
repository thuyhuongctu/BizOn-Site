/* BizOn – thuật ngữ gạch chân, chạm là hiểu (đặc tả 023, câu chuyện 1).
 *
 * Cách gắn vào một trang (nạp sau js/thuat-ngu-data.js, kèm css/thuat-ngu.css):
 *   1. Tự quét: đặt data-tn-quet lên phần tử gốc của màn chơi. Chữ khớp bảng thuật ngữ được bọc thành
 *      <button class="tn" data-tn="<id>">; mỗi thuật ngữ chỉ gạch chân lần đầu ở mỗi khối (thẻ, bảng, mục…).
 *      Không quét trong nút, liên kết, nhãn, ô nhập, tiêu đề trang (h1, h2) và phần tử có data-tn-khong.
 *      KHÔNG đặt data-tn-quet lên vùng do React hay khung khác tự vẽ lại: bọc chữ sẽ làm khung đó lỗi.
 *   2. Gắn tay: viết sẵn <button type="button" class="tn" data-tn="<id>">chữ</button> (dùng cho bản 3D).
 *   3. BizOnThuatNguUI.dl(ids) trả về các cặp <dt>/<dd> để vẽ một bảng từ điển từ cùng dữ liệu.
 *   4. Phần tử có data-tn-bang mở bảng đủ mọi thuật ngữ (data-tn-bang="id1,id2" thì chỉ các mục đó).
 *
 * Ô giải thích là một hộp role="dialog" không chặn trang: cuộn, bấm nút khác vẫn được. Đóng bằng Esc,
 * nút ×, chạm ra ngoài hoặc mở thuật ngữ khác. Không có dữ liệu thì tệp này không làm gì: chữ vẫn là chữ thường.
 *
 * Vùng chạm: chữ gạch chân thường thấp hơn 44 px, nên một cú chạm rơi vào chữ thường trong khoảng 22 px
 * quanh tâm thuật ngữ cũng mở ô. Phần tử bấm được khác nằm trong khoảng đó thì vẫn được ưu tiên.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.BizOnThuatNguUI) return;
  var DATA = window.BizOnThuatNgu;
  var api = { san: false, quet: function () {}, dong: function () {}, mo: function () {}, dl: function () { return ''; }, ngonNgu: ngonNgu };
  window.BizOnThuatNguUI = api;
  if (!DATA || !DATA.ds || !DATA.ds.length || !document.createTreeWalker) return;

  var CHAM = 44;
  var BO_QUA = 'button,a,label,summary,select,option,textarea,input,script,style,noscript,code,pre,kbd,h1,h2,svg,canvas,' +
    '[contenteditable],[data-tn],[data-tn-khong],[data-act],[onclick],[role=button],[role=tab],[role=option],[role=link],[aria-hidden=true],.tn-o';
  var KHOI = '[data-tn-khoi],.card,section,article,details,table,dl,ul,ol,dialog,[role=dialog]';
  var BAM_DUOC = 'button,a,input,select,textarea,label,summary,[role=button],[role=tab],[role=link],[data-act],[onclick],[contenteditable],.tn-o';
  var CHU = {
    vi: { vd: 'Ví dụ', nguon: 'Nguồn', dong: 'Đóng', bang: 'Thuật ngữ kinh doanh quốc tế', ghiChu: 'Chạm vào một từ để xem định nghĩa, ví dụ và nguồn.' },
    en: { vd: 'Example', nguon: 'Source', dong: 'Close', bang: 'International business terms', ghiChu: 'Tap a term to see its definition, an example and the source.' }
  };

  function ngonNgu() {
    var l = '';
    try { l = window.localStorage.getItem('bizon-lang') || ''; } catch (e) {}
    if (l !== 'vi' && l !== 'en') l = String(document.documentElement.lang || 'vi').slice(0, 2);
    return l === 'en' ? 'en' : 'vi';
  }
  function chuan(s) { s = String(s).replace(/\s+/g, ' '); return s.normalize ? s.normalize('NFC') : s; }
  function thoat(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---- bảng tra: chữ thường → id; chữ viết tắt (đúng hoa thường) → id ---- */
  var theoChu = {}, theoKyHieu = {}, mau = [], RE = null;
  DATA.ds.forEach(function (m) {
    var tu = m.tu || {};
    (tu.vi || []).concat(tu.en || []).forEach(function (t) { var k = chuan(t).toLowerCase(); if (!theoChu[k]) { theoChu[k] = m.id; mau.push(chuan(t)); } });
    (tu.kyHieu || []).forEach(function (t) { if (!theoKyHieu[t]) { theoKyHieu[t] = m.id; mau.push(t); } });
  });
  mau.sort(function (a, b) { return b.length - a.length; });
  try {
    RE = new RegExp('(^|[^\\p{L}\\p{N}])(' + mau.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&').replace(/ /g, '\\s+'); }).join('|') + ')(?![\\p{L}\\p{N}])', 'giu');
  } catch (e) { RE = null; } /* trình duyệt quá cũ: bỏ tự quét, thuật ngữ gắn tay vẫn chạy */
  function idCua(chu) { return theoKyHieu[chu] || theoChu[chuan(chu).toLowerCase()] || null; }

  /* ---- tự quét ---- */
  var dangGhi = false;
  function taoNut(id, chu) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tn'; b.setAttribute('data-tn', id);
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-haspopup', 'dialog');
    b.textContent = chu;
    return b;
  }
  function nangCap(el) { /* thuật ngữ gắn tay không phải <button> */
    if (!DATA.tim(el.getAttribute('data-tn'))) return;
    if (!el.classList.contains('tn')) el.classList.add('tn');
    if (el.tagName !== 'BUTTON') { if (!el.hasAttribute('role')) el.setAttribute('role', 'button'); if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0'); }
    if (!el.hasAttribute('aria-expanded')) el.setAttribute('aria-expanded', 'false');
    if (!el.hasAttribute('aria-haspopup')) el.setAttribute('aria-haspopup', 'dialog');
  }
  /* Khối đã có thuật ngữ này chưa. Trang hay viết một câu hai bản (bản dài cho máy tính, bản ngắn cho điện thoại) và ẩn một
     bản: chỉ tính những chỗ cùng trạng thái hiện/ẩn với chữ đang xét, để bản đang hiện vẫn được gạch chân. */
  function hien(el) { return el.getClientRects().length > 0; }
  function daCo(khoi, id, cha) {
    var ds = khoi.querySelectorAll('[data-tn="' + id + '"]');
    if (!ds.length) return false;
    var h = hien(cha);
    for (var i = 0; i < ds.length; i++) if (hien(ds[i]) === h) return true;
    return false;
  }
  function quetChu(nut, goc) {
    var cha = nut.parentElement, s = nut.nodeValue;
    if (!cha || !s || s.length < 2 || cha.closest(BO_QUA)) return;
    RE.lastIndex = 0;
    var m, cuoi = 0, manh = null, khoi = null;
    while ((m = RE.exec(s))) {
      var chu = m[2], dau = m.index + m[1].length, id = idCua(chu);
      if (!id) { RE.lastIndex = dau + 1; continue; }
      khoi = khoi || cha.closest(KHOI) || goc;
      if (daCo(khoi, id, cha) || (manh && manh.querySelector('[data-tn="' + id + '"]'))) continue;
      manh = manh || document.createDocumentFragment();
      if (dau > cuoi) manh.appendChild(document.createTextNode(s.slice(cuoi, dau)));
      manh.appendChild(taoNut(id, chu));
      cuoi = dau + chu.length;
    }
    if (!manh) return;
    if (cuoi < s.length) manh.appendChild(document.createTextNode(s.slice(cuoi)));
    cha.replaceChild(manh, nut);
  }
  function quetCay(el, goc) {
    var tay = el.querySelectorAll ? el.querySelectorAll('[data-tn]:not(.tn)') : [];
    for (var i = 0; i < tay.length; i++) nangCap(tay[i]);
    if (!RE || !goc || (el.closest && el !== goc && el.closest(BO_QUA))) return;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), ds = [], n;
    while ((n = w.nextNode())) ds.push(n);
    for (var j = 0; j < ds.length; j++) quetChu(ds[j], goc);
  }
  function quet(el) {
    dangGhi = true;
    try {
      if (el && el.nodeType === 1) {
        var gocEl = el.closest('[data-tn-quet]');
        quetCay(el, gocEl);
        if (!gocEl) { var con = el.querySelectorAll('[data-tn-quet]'); for (var c = 0; c < con.length; c++) quetCay(con[c], con[c]); }
      } else {
        var goc = document.querySelectorAll('[data-tn-quet]');
        for (var i = 0; i < goc.length; i++) quetCay(goc[i], goc[i]);
        var tay = document.querySelectorAll('[data-tn]:not(.tn)');
        for (var k = 0; k < tay.length; k++) nangCap(tay[k]);
      }
    } finally {
      if (quanSat) quanSat.takeRecords();
      dangGhi = false;
    }
    if (dangMo && !document.contains(dangMo)) dong(false);
  }

  /* ---- ô giải thích ---- */
  var o = null, dangMo = null, henVe = 0;
  function taoO() {
    if (o) return o;
    o = document.createElement('div');
    o.className = 'tn-o'; o.id = 'tn-o'; o.hidden = true; o.tabIndex = -1;
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-labelledby', 'tn-o-ten');
    o.innerHTML = '<div class="tn-o-dau"><p class="tn-o-ten" id="tn-o-ten"></p><button type="button" class="tn-o-dong">×</button></div><p class="tn-o-dn"></p>' +
      '<p class="tn-o-vd"><b></b><span></span></p><p class="tn-o-nguon"><span></span><a target="_blank" rel="noopener noreferrer"></a></p>';
    o.querySelector('.tn-o-dong').addEventListener('click', function () { dong(true); });
    document.body.appendChild(o);
    return o;
  }
  function datCho() {
    henVe = 0;
    if (!dangMo || !o) return;
    if (!document.contains(dangMo)) { dong(false); return; }
    var r = dangMo.getBoundingClientRect(), vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight;
    if (r.bottom < 0 || r.top > vh || (!r.width && !r.height)) { dong(false); return; }
    var w = Math.min(340, vw - 16);
    o.style.width = w + 'px'; o.style.maxHeight = Math.max(120, vh - 16) + 'px';
    var h = o.offsetHeight, top = r.bottom + 8;
    if (top + h > vh - 8) top = (r.top - 8 - h >= 8) ? r.top - 8 - h : Math.max(8, vh - 8 - h);
    o.style.top = Math.round(top) + 'px';
    o.style.left = Math.round(Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - 8 - w)) + 'px';
  }
  function henDatCho() { if (dangMo && !henVe) henVe = window.requestAnimationFrame ? window.requestAnimationFrame(datCho) : setTimeout(datCho, 16); }
  function mo(nut, layTieuDiem) {
    var m = nut && DATA.tim(nut.getAttribute('data-tn'));
    if (!m) return;
    if (dangMo) dangMo.setAttribute('aria-expanded', 'false');
    taoO();
    var l = ngonNgu(), c = CHU[l], ten = m.nguon && m.nguon.ten;
    o.lang = l; o.setAttribute('data-tn-id', m.id);
    o.querySelector('.tn-o-dong').setAttribute('aria-label', c.dong);
    o.querySelector('.tn-o-ten').textContent = m[l] || m.vi;
    o.querySelector('.tn-o-dn').textContent = (m.dn && (m.dn[l] || m.dn.vi)) || '';
    o.querySelector('.tn-o-vd b').textContent = c.vd;
    o.querySelector('.tn-o-vd span').textContent = (m.vd && (m.vd[l] || m.vd.vi)) || '';
    o.querySelector('.tn-o-nguon span').textContent = c.nguon;
    var a = o.querySelector('.tn-o-nguon a');
    a.textContent = (ten && (ten[l] || ten.vi)) || (m.nguon && m.nguon.url) || '';
    if (m.nguon && /^https?:\/\//.test(m.nguon.url || '')) a.href = m.nguon.url; else a.removeAttribute('href');
    dangMo = nut;
    nut.setAttribute('aria-expanded', 'true'); nut.setAttribute('aria-controls', 'tn-o');
    o.hidden = false; o.scrollTop = 0;
    datCho();
    if (layTieuDiem !== false) { try { o.focus({ preventScroll: true }); } catch (e) { o.focus(); } }
  }
  function dong(traTieuDiem) {
    if (!dangMo) return;
    var nut = dangMo; dangMo = null;
    nut.setAttribute('aria-expanded', 'false');
    if (o) o.hidden = true;
    if (traTieuDiem && document.contains(nut)) { try { nut.focus({ preventScroll: true }); } catch (e) { nut.focus(); } }
  }

  /* ---- bảng thuật ngữ: mở bằng phần tử có data-tn-bang (dùng ở bản 3D, nơi không tự quét được) ---- */
  var bang = null, nutBang = null;
  function moBang(nut) {
    var l = ngonNgu(), c = CHU[l];
    dong(false);
    if (!bang) {
      bang = document.createElement('div');
      bang.className = 'tn-bang'; bang.hidden = true;
      bang.innerHTML = '<div class="tn-bang-hop" role="dialog" aria-modal="true" aria-labelledby="tn-bang-ten" tabindex="-1"><div class="tn-bang-dau"><h2 id="tn-bang-ten"></h2>' +
        '<button type="button" class="tn-bang-dong">×</button></div><div class="tn-bang-ds"></div></div>';
      bang.querySelector('.tn-bang-dong').addEventListener('click', dongBang);
      bang.addEventListener('click', function (e) { if (e.target === bang) dongBang(); });
      document.body.appendChild(bang);
    }
    var chon = nut && nut.getAttribute && (nut.getAttribute('data-tn-bang') || '').split(',').filter(Boolean);
    var ds = chon && chon.length ? chon.map(function (id) { return DATA.tim(id.trim()); }).filter(Boolean) : DATA.ds;
    bang.lang = l;
    bang.querySelector('h2').textContent = c.bang;
    bang.querySelector('.tn-bang-dong').setAttribute('aria-label', c.dong);
    bang.querySelector('.tn-bang-ds').innerHTML = '<p class="tn-bang-chu">' + thoat(c.ghiChu) + '</p>' + ds.map(function (m) {
      var ten = m.nguon && m.nguon.ten, url = m.nguon && /^https?:\/\//.test(m.nguon.url || '') ? m.nguon.url : '';
      return '<details data-tn-id="' + thoat(m.id) + '"><summary>' + thoat(m[l] || m.vi) + '</summary><p class="tn-o-dn">' + thoat(m.dn[l] || m.dn.vi) + '</p>' +
        '<p class="tn-o-vd"><b>' + c.vd + '</b><span>' + thoat(m.vd[l] || m.vd.vi) + '</span></p><p class="tn-o-nguon"><span>' + c.nguon + '</span>' +
        (url ? '<a target="_blank" rel="noopener noreferrer" href="' + thoat(url) + '">' + thoat((ten && (ten[l] || ten.vi)) || url) + '</a>' : thoat((ten && (ten[l] || ten.vi)) || '')) + '</p></details>';
    }).join('');
    nutBang = nut || null;
    bang.hidden = false; bang.querySelector('.tn-bang-ds').scrollTop = 0;
    var hop = bang.querySelector('.tn-bang-hop');
    try { hop.focus({ preventScroll: true }); } catch (e) { hop.focus(); }
  }
  function dongBang() {
    if (!bang || bang.hidden) return;
    bang.hidden = true;
    var n = nutBang; nutBang = null;
    if (n && document.contains(n) && n.focus) { try { n.focus({ preventScroll: true }); } catch (e) { n.focus(); } }
  }
  function giuTieuDiem(e) { /* Tab không ra khỏi bảng đang mở */
    var ds = bang.querySelectorAll('button,summary,a[href]'), dau = ds[0], cuoi = ds[ds.length - 1], a = document.activeElement;
    if (!bang.contains(a)) { e.preventDefault(); dau.focus(); }
    else if (e.shiftKey && (a === dau || a === bang.querySelector('.tn-bang-hop'))) { e.preventDefault(); cuoi.focus(); }
    else if (!e.shiftKey && a === cuoi) { e.preventDefault(); dau.focus(); }
  }

  /* ---- chạm, bàn phím ---- */
  function ganDiem(x, y) { /* thuật ngữ có vùng 44 px quanh tâm chứa điểm chạm */
    var ds = document.querySelectorAll('.tn[data-tn]'), tot = null, gan = Infinity;
    for (var i = 0; i < ds.length; i++) {
      var r = ds[i].getBoundingClientRect();
      if (!r.width && !r.height) continue;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2, rx = Math.max(r.width, CHAM) / 2, ry = Math.max(r.height, CHAM) / 2;
      if (Math.abs(x - cx) > rx || Math.abs(y - cy) > ry) continue;
      var d = Math.abs(x - cx) + Math.abs(y - cy);
      if (d < gan) { gan = d; tot = ds[i]; }
    }
    return tot;
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentElement);
    if (!t || !t.closest || t.id === 'bizon-cong-giay-phep') return;   // cổng mã lớp che trang: cú bấm là của cổng, không phải của thuật ngữ nằm dưới
    if (bang && !bang.hidden && bang.contains(t)) return;
    var mb = t.closest('[data-tn-bang]');
    if (mb) { e.preventDefault(); e.stopPropagation(); moBang(mb); return; }
    var nut = t.closest('.tn[data-tn]');
    if (!nut && !t.closest(BAM_DUOC) && (e.clientX || e.clientY)) nut = ganDiem(e.clientX, e.clientY);
    if (nut && DATA.tim(nut.getAttribute('data-tn'))) {
      e.preventDefault(); e.stopPropagation();
      if (dangMo === nut) dong(false); else mo(nut);
      return;
    }
    if (dangMo && o && !o.contains(t)) dong(false);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (bang && !bang.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dongBang(); }
      else if (e.key === 'Tab') giuTieuDiem(e);
      return;
    }
    if (e.key === 'Escape' && dangMo) { e.preventDefault(); e.stopPropagation(); dong(true); return; }
    var t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.matches && t.matches('[data-tn-bang]:not(button):not(a)')) { e.preventDefault(); moBang(t); return; }
    if ((e.key === 'Enter' || e.key === ' ') && t && t.matches && t.matches('.tn[data-tn]:not(button)')) { e.preventDefault(); if (dangMo === t) dong(true); else mo(t); }
  }, true);
  window.addEventListener('scroll', henDatCho, true);
  window.addEventListener('resize', henDatCho);

  /* ---- theo dõi màn chơi vẽ lại ---- */
  var quanSat = null, cho = [], hen = 0;
  function xuLy() {
    hen = 0;
    var ds = cho; cho = [];
    for (var i = 0; i < ds.length; i++) if (document.contains(ds[i])) quet(ds[i]);
    if (dangMo && !document.contains(dangMo)) dong(false);
  }
  function batDau() {
    quet();
    if (!window.MutationObserver) return;
    quanSat = new MutationObserver(function (ms) {
      if (dangGhi) return;
      for (var i = 0; i < ms.length; i++) {
        var t = ms[i].target; if (t && t.nodeType !== 1) t = t.parentElement;
        if (!t || !t.closest || (o && o.contains(t))) continue;
        if (!t.closest('[data-tn-quet]') && !(ms[i].addedNodes && ms[i].addedNodes.length)) continue;
        if (cho.indexOf(t) < 0) cho.push(t);
      }
      if (cho.length && !hen) hen = setTimeout(xuLy, 60);
    });
    quanSat.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  api.san = true; api.quet = quet; api.mo = mo; api.dong = dong; api.moBang = moBang; api.dongBang = dongBang;
  api.dl = function (ids, l) {
    l = l === 'en' || l === 'vi' ? l : ngonNgu();
    return (ids || DATA.ds.map(function (m) { return m.id; })).map(function (id) {
      var m = DATA.tim(id);
      return m ? '<dt>' + thoat(m[l] || m.vi) + '</dt><dd>' + thoat((m.dn && (m.dn[l] || m.dn.vi)) || '') + '</dd>' : '';
    }).join('');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', batDau); else batDau();
})();
