/* BizOn – «Dòng phù sa đất nặn» trên trang chủ (đặc tả 026, 19/12/2026), đi cùng css/dong-phu-sa.css.
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
 *
 * Ý từ Atlas of Global Development 2026 (World Bank): mỗi con số là một vòng đo, con số lớn ở giữa, cung tô dần khi cuộn
 * tới và hạt bắn ra như bụi ở đầu cung; phần chưa tô là bụi xám; nền trống, nhiều khoảng thở. Ở đây hạt là hạt phù sa
 * nặn bằng đất sét (tròn, có điểm sáng và bóng đổ). Chặng 0: phù sa trôi theo dòng Mê Kông. Chặng 1–3: vòng đo chia khúc
 * cho 4 game, 5 vai trong một đội, 7 thị trường mục tiêu giả tưởng (host). Chặng 4: bản đồ chấm lưới Việt Nam có quần
 * đảo Hoàng Sa và Trường Sa (js/vn-shape.js), sáng ở Cần Thơ. Mọi con số đọc từ js/dong-phu-sa-so.js.
 *
 * Khung (sân dính, tiến độ theo vị trí cuộn, chỉ vẽ khi mục trong màn hình, nút dừng, giảm chuyển động, bản tĩnh) phỏng
 * theo assets/js/song-ngan-so.js của kho Je-mappelle-Huong (cùng tác giả, PR #318).
 */
(function () {
  'use strict';
  var khoi = document.getElementById('dong-phu-sa');
  if (!khoi) return;
  var D = window.BZ_DPS;
  var san = null, chayLai = null;   // chayLai: dựng lại hạt khi mục hiện ra từ giao diện cổ điển (gán ở dưới, nếu có canvas)
  /* nút chọn giao diện: mới (mặc định) ⇄ cổ điển. Gắn trước mọi lần thoát sớm để cả bản tĩnh cũng đổi được. */
  var nutBc = document.getElementById('dps-bo-cuc'), root = document.documentElement;
  function coDien() { return root.getAttribute('data-bo-cuc') === 'co-dien'; }
  function ghiNutBc() { if (nutBc) nutBc.setAttribute('aria-expanded', String(!coDien())); }
  if (nutBc) {
    ghiNutBc();
    nutBc.addEventListener('click', function () {
      var cd = !coDien();
      if (cd) root.setAttribute('data-bo-cuc', 'co-dien'); else root.removeAttribute('data-bo-cuc');
      try { localStorage.setItem('bizon-bo-cuc', cd ? 'co-dien' : 'moi'); } catch (e) {}
      ghiNutBc();
      if (!cd && chayLai) chayLai();
    });
  }
  var cv = khoi.querySelector('.dps-cv');
  var g = cv && cv.getContext && cv.getContext('2d');
  var tietKiem = !!(navigator.connection && navigator.connection.saveData);
  if (!g || !D || tietKiem) { khoi.classList.add('dps-tinh'); return; }
  var giam = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  san = khoi.querySelector('.dps-san');
  var buoc = [].slice.call(khoi.querySelectorAll('.dps-buoc'));
  var tam = khoi.querySelector('.dps-tam');
  var so = [].slice.call(khoi.querySelectorAll('.dps-so'));
  var nut = khoi.querySelector('.dps-dung');
  var tuong = [].slice.call(khoi.querySelectorAll('.dps-tuong img'));   // tượng đất sét Lumina, thầy Tú (loading=lazy)
  var S = buoc.length;

  /* bảng màu đất sét (khớp --clay-* của css/bizon-clay.css). Như Atlas: mỗi chặng một sắc, hạt còn lại là bụi xám đất. */
  var PHU_SA = ['#C98A55', '#D99A62', '#B57846'], XANH = '#1E7E8C', NGOC = '#7FD3DC', VANG = '#FDA127', XAM = '#B9AE9F';
  var SAC = { 1: ['#E8762D', '#F4A261'], 2: ['#1E7E8C', '#5FB3BF'], 3: ['#B04F17', '#D9824F'] };
  var TEN_QD = { vi: ['Quần đảo Hoàng Sa', 'Quần đảo Trường Sa'], en: ['Hoang Sa (Paracel) Archipelago', 'Truong Sa (Spratly) Archipelago'] };

  /* ---- hạt đất sét: mỗi màu một tấm vẽ sẵn (tròn, sáng trên trái, sẫm ở rìa, bóng đổ nhẹ) ---- */
  var TAM = {}, CO_TAM = 40;
  function tamHat(mau) {
    if (TAM[mau]) return TAM[mau];
    var c = document.createElement('canvas'); c.width = c.height = CO_TAM;
    var x = c.getContext('2d'), r = CO_TAM * 0.34, o = CO_TAM / 2;
    x.fillStyle = 'rgba(60,35,15,.22)'; x.beginPath(); x.ellipse(o + r * 0.2, o + r * 0.38, r * 0.95, r * 0.7, 0, 0, 6.2832); x.fill();
    var gr = x.createRadialGradient(o - r * 0.4, o - r * 0.45, r * 0.1, o, o, r);
    gr.addColorStop(0, 'rgba(255,255,255,.7)'); gr.addColorStop(0.3, mau); gr.addColorStop(1, mau);
    x.fillStyle = gr; x.beginPath(); x.arc(o, o, r, 0, 6.2832); x.fill();
    var vien = x.createRadialGradient(o, o, r * 0.55, o, o, r);
    vien.addColorStop(0, 'rgba(0,0,0,0)'); vien.addColorStop(1, 'rgba(40,20,5,.25)');
    x.fillStyle = vien; x.beginPath(); x.arc(o, o, r, 0, 6.2832); x.fill();
    TAM[mau] = c; return c;
  }

  var W = 0, H = 0, dpr = 1, hat = [], N = 0, diemVN = [], quanDao = [null, null], canTho = [268 / 1129, 1020 / 1129], tlVN = 1000 / 1129, oVN = 4;
  var dung = false, tDung = 0, hien = false, raf = 0, P = 0, bDang = -1;
  var px = new Float32Array(0), py = new Float32Array(0);

  function rnd(a) { var x = Math.sin(a * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function gauss(a) { return (rnd(a) + rnd(a + 17.3) + rnd(a + 41.9) - 1.5) / 1.5; }
  function tron(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function ngonNgu() { return document.documentElement.lang === 'vi' ? 'vi' : 'en'; }

  /* bản đồ chấm lưới (như quả địa cầu chấm của Atlas): điểm lưới so le trong hình Việt Nam, cộng chùm điểm hai quần đảo.
     [x, y, loại, đảo]: loại 0 = đất liền, 2 = Hoàng Sa, 3 = Trường Sa; toạ độ chia cho chiều cao hình. */
  function taoDiemVN(soDiem) {
    var V = window.VN_SHAPE; diemVN = [];
    if (!V || !V.rings) return;
    var rings = V.rings, w = V.w, h = V.h;
    function trong(x, y) {
      var c = false;
      for (var r = 0; r < rings.length; r++) {
        var p = rings[r];
        for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
          if (((p[i][1] > y) !== (p[j][1] > y)) && (x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0])) c = !c;
        }
      }
      return c;
    }
    var ds = V.dao || [];
    ds.forEach(function (d, k) {
      for (var m = 0; m < 5; m++) diemVN.push([(d[0] + gauss(m * 3.7 + d[0]) * d[2] * 0.5) / h, (d[1] + gauss(m * 5.1 + d[1]) * d[2] * 0.5) / h, k < 4 ? 2 : 3, k]);
    });
    function tamCum(a) { var x = 0, y = 0; a.forEach(function (d) { x += d[0]; y += d[1]; }); return a.length ? [x / a.length / h, y / a.length / h] : null; }
    quanDao = [tamCum(ds.slice(0, 4)), tamCum(ds.slice(4))];
    // diện tích đất liền ước bằng lấy mẫu, rồi chọn bước lưới cho vừa số hạt
    var trung = 0; for (var q = 0; q < 1500; q++) if (trong(rnd(q * 1.7) * w, rnd(q * 2.3 + 9) * h)) trung++;
    var can = Math.max(50, soDiem - diemVN.length), buocL = Math.sqrt(trung / 1500 * w * h / can);
    var luoi = [];
    for (var y = buocL / 2, hang = 0; y < h; y += buocL * 0.866, hang++) {
      for (var x = (hang % 2 ? buocL / 2 : 0) + buocL / 4; x < w; x += buocL) if (trong(x, y)) luoi.push([x / h, y / h, 0, -1]);
    }
    var nhay = Math.max(1, luoi.length / can);
    for (var t = 0; t < luoi.length && diemVN.length < soDiem; t += nhay) diemVN.push(luoi[Math.floor(t)]);
    canTho = [268 / h, 1020 / h]; tlVN = w / h; oVN = buocL / h;
  }

  function taoHat() {
    N = W < 700 ? 700 : Math.min(1600, Math.round(W * H / 700));
    hat = [];
    for (var i = 0; i < N; i++) {
      hat.push({
        u: rnd(i * 3.1), lan: gauss(i * 5.7), toc: 0.01 + rnd(i * 7.9) * 0.016,
        g: rnd(i * 1.37), rr: Math.abs(gauss(i * 4.3)), tre: rnd(i * 8.3) * 0.28,
        co: 0.7 + rnd(i * 6.1) * 0.6, mau: PHU_SA[i % 3], pha: rnd(i * 9.7) * 6.2832
      });
    }
    px = new Float32Array(N); py = new Float32Array(N);
    taoDiemVN(N);
  }

  function doCo() {
    var r = san.getBoundingClientRect();
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    doThe();
    taoHat();
  }
  /* chiều cao thẻ của từng chặng: đo lại khi đổi cỡ và khi đổi ngôn ngữ (bản EN dài hơn bản VI) */
  var caoThe = [], dem = 0, phaiThe = 0;
  function doThe() {
    caoThe = buoc.map(function (el) { var t = el.querySelector('.dps-the'); return t ? t.offsetHeight : 0; });
    dem = parseFloat(getComputedStyle(buoc[0]).paddingBottom) || 0;
    var t0 = buoc[0].querySelector('.dps-the');
    phaiThe = t0 ? t0.getBoundingClientRect().right : 0;   // máy tính: mép phải thẻ, tượng không đứng lấn vào
  }
  // con số lớn nằm giữa vòng đo, như Atlas
  function datTam(k) {
    if (!tam) return;
    tam.style.left = k.cx + 'px'; tam.style.top = k.cy + 'px';
    tam.style.setProperty('--dps-r', Math.round(k.R) + 'px');
  }

  /* tâm, bán kính, khung bản đồ. Điện thoại: thẻ chữ nằm ở đáy, nên hình chỉ dùng phần màn hình phía trên thẻ, dưới
     thanh đầu trang; nếu không thẻ che mất miền Nam và Trường Sa. Chiều cao thẻ nội suy theo P giữa hai chặng kề nhau,
     nên hình co giãn êm khi cuộn. Không đặt cỡ tối thiểu: màn thấp thì hình nhỏ đi, chứ không chui xuống dưới thẻ. */
  function hinh() {
    var dt = W <= 860, cx, cy, R, mh, oy, tren = dt ? 72 : 80, day = H;
    if (dt) {
      var k0 = Math.floor(P), k1 = Math.min(S - 1, k0 + 1), f = P - k0;
      var the = caoThe.length ? caoThe[k0] + ((caoThe[k1] || 0) - caoThe[k0]) * f : H * 0.4;
      day = H - dem - the - 10; var cao = Math.max(1, day - tren);
      R = Math.max(6, Math.min(W * 0.27, cao / 2.7)); cx = W * 0.5; cy = tren + cao / 2;
      mh = Math.max(20, Math.min(day - tren - 6, (W - 12) / tlVN)); oy = tren + 2;
    } else {
      cx = W * 0.64; cy = H * 0.54; R = Math.min(H * 0.27, W * 0.17); mh = H * 0.82; oy = H * 0.1;
    }
    return { dt: dt, cx: cx, cy: cy, R: R, mh: mh, ox: cx - tlVN * mh / 2, oy: oy, tren: tren, day: day };
  }

  /* các khúc của vòng đo ở chặng b: số khúc và nhãn */
  function khuc(b, ng) {
    if (b === 1) return D.game.map(function (x) { return x[ng]; });
    if (b === 2) return D.vai.slice();
    return D.thiTruong.slice();
  }
  /* tượng của chặng j: đứng góc dưới phải (bến đầu, vòng đo) hoặc phía tây đồng bằng (bản đồ), không đè nhãn vòng */
  function choTuong(j, im, k) {
    var tl = (+im.getAttribute('width') || 1) / (+im.getAttribute('height') || 2), h, x, y;
    if (k.dt) {   // điện thoại: nhỏ, sát mép phải ngay trên thẻ, dưới các nhãn vòng; bản đồ đã kín bề ngang nên không đặt tượng
      h = j === S - 1 ? 0 : Math.max(0, Math.min((k.day - k.tren) * 0.3, 120, k.day - (k.cy + k.R * 1.05)));   // đầu tượng dưới hàng nhãn thấp nhất
      x = W - h * tl - 4; y = k.day - 4;
    } else if (j === S - 1 && diemVN.length) {   // giữa thẻ chữ và nhãn «Cần Thơ» (nhãn vẽ ở bên trái quầng, ~70 px); chật quá thì thu nhỏ
      var gx = k.ox + canTho[0] * k.mh, chuCT = gx - 12 - 70 - 10, rong = chuCT - (phaiThe + 16);
      h = Math.min(H * 0.34, rong / tl); if (h < 90) h = 0;
      x = chuCT - h * tl; y = k.oy + canTho[1] * k.mh + h * 0.5;
    } else if (j === 0) {
      h = H * 0.5; x = W - h * tl - 24; y = H - 12;
    } else {   // góc dưới phải: đầu tượng nằm dưới nhãn thấp nhất ở nửa phải vòng đo
      var n = khuc(j, 'en').length, thap = k.cy;
      for (var q = 0; q < n; q++) { var am = -Math.PI / 2 + 6.2832 * (q + 0.5) / n; if (Math.cos(am) > 0.3) thap = Math.max(thap, k.cy + Math.sin(am) * (k.R * 1.16 + 14) + 14); }
      h = Math.min(H * 0.34, H - 12 - thap); if (h < 90) h = 0;
      x = W - h * tl - 24; y = H - 12;
    }
    return { x: x, y: Math.min(H - 4, y), h: Math.max(0, h) };
  }
  function veTuong(k) {
    tuong.forEach(function (im) {
      var j = +im.getAttribute('data-buoc'), c = choTuong(j, im, k);
      var op = giam ? (j === Math.round(P) ? 1 : 0) : Math.max(0, 1 - Math.abs(P - j) * 2.2);
      im.style.height = Math.round(c.h) + 'px';
      im.style.transform = 'translate(' + Math.round(c.x) + 'px,' + Math.round(c.y - c.h + (1 - op) * 18) + 'px)';
      im.style.opacity = op.toFixed(2);
      im.style.visibility = op > 0.01 ? 'visible' : 'hidden';
    });
  }

  // vòng đo tô dần khi cuộn tới chặng (giảm chuyển động: tô đủ ngay)
  function to(b) { return giam ? 1 : tron(b - 0.6, b - 0.08, P); }

  /* vị trí, màu, cỡ của hạt i ở chặng b */
  function viTri(i, b, t, o, k) {
    var h = hat[i], song = giam || dung ? 0 : 1;
    if (b <= 0) {   // dòng Mê Kông uốn khúc, chảy từ trên trái xuống dưới phải
      var u = (h.u + (giam ? 0 : t * h.toc)) % 1;
      var x = W * (-0.06 + 1.12 * u);
      var y = H * (0.3 + 0.44 * u) + Math.sin(u * 6.6 + 0.6) * H * 0.1;
      var be = H * (k.dt ? 0.045 : 0.06) * (1 + 0.5 * Math.sin(u * 5 + 1));
      o.x = x + h.lan * be * 0.35; o.y = y + h.lan * be;
      o.m = Math.abs(h.lan) > 0.75 ? XAM : h.mau; o.a = 0.5 + 0.5 * (1 - Math.min(1, Math.abs(h.lan))); o.s = (k.dt ? 1.7 : 2.1) + h.co * 1.1;
      return;
    }
    if (b >= 4 && !diemVN.length) b = 3;   // js/vn-shape.js chưa tải (ngoại tuyến): đứng ở vòng đo chặng 3
    if (b >= 4) {
      var d = diemVN[i % diemVN.length], s0 = oVN * k.mh;
      o.x = k.ox + d[0] * k.mh; o.y = k.oy + d[1] * k.mh;
      var gx = k.ox + canTho[0] * k.mh, gy = k.oy + canTho[1] * k.mh;
      var gan = Math.max(0, 1 - Math.hypot(o.x - gx, o.y - gy) / (k.mh * 0.06));
      o.m = gan > 0 ? XANH : d[2] >= 2 ? VANG : h.mau; o.a = 1;
      o.s = d[2] >= 2 ? Math.max(3, s0 * 0.75) : Math.max(1.1, s0 * 0.36) * (0.9 + h.co * 0.2);
      return;
    }
    var n = khuc(b, 'en').length, mau = SAC[b], s = to(b), R = k.R, sz = k.dt ? 1.7 : 2.1;
    var a = -Math.PI / 2 + 6.2832 * h.g, j = Math.floor(h.g * n);
    if (i < N * 0.62) {
      if (h.g <= s) {   // hạt nằm trên cung đã tô; gần đầu cung thì bắn ra như bụi
        var dau = s - h.g, bui = dau < 0.07 && s < 1 ? (0.07 - dau) / 0.07 : 0;
        var r = R * (1.01 + h.rr * 0.035) + bui * R * (0.08 + 0.4 * rnd(i * 2.1)) + (h.rr > 1 ? song * Math.sin(t * 1.4 + h.pha) * 1.5 : 0);
        o.x = k.cx + Math.cos(a + bui * 0.12) * r; o.y = k.cy + Math.sin(a + bui * 0.12) * r;
        o.m = mau[j % 2]; o.a = 1; o.s = sz + h.co * 0.9;
      } else {   // phần chưa tô: bụi xám tản ngoài vành
        var r2 = R * (1.03 + h.rr * 0.12) + song * Math.sin(t * 0.9 + h.pha) * 1.2;
        o.x = k.cx + Math.cos(a) * r2; o.y = k.cy + Math.sin(a) * r2;
        o.m = XAM; o.a = 0.55; o.s = sz * 0.8 + h.co * 0.5;
      }
      return;
    }
    // bụi nền: thưa, mờ, lệch về phía trái vòng như trong Atlas
    var a3 = Math.PI * (0.55 + 0.9 * h.g), r3 = R * (1.12 + h.rr * 0.3) + song * Math.sin(t * 0.7 + h.pha) * 2;
    o.x = k.cx + Math.cos(a3) * r3; o.y = k.cy + Math.sin(a3) * r3;
    o.m = XAM; o.a = 0.3; o.s = sz * 0.7 + h.co * 0.4;
  }

  /* chữ trên canvas, có viền nền để đọc được trên hạt; neo trái/phải/giữa và không tràn khỏi khung */
  function chu(txt, x, y, mau, co, dam, neo) {
    g.font = (dam ? '700 ' : '600 ') + co + 'px "Be Vietnam Pro",system-ui,sans-serif';
    var w = g.measureText(txt).width, x0 = neo === 'left' ? x : neo === 'right' ? x - w : x - w / 2;
    x0 = Math.max(4, Math.min(W - 4 - w, x0));
    g.textAlign = 'left';
    nhanVe.push([x0, y - co / 2 - 2, x0 + w, y + co / 2 + 2]);
    g.lineWidth = 4; g.strokeStyle = mau[1]; g.strokeText(txt, x0, y);
    g.fillStyle = mau[0]; g.fillText(txt, x0, y);
  }

  var A = {}, B = {}, nhanVe = [];   // khung các nhãn vẽ trong khung hình vừa rồi (cho test: tượng không đè nhãn)
  function ve(t) {
    g.clearRect(0, 0, W, H); nhanVe = [];
    var k0 = Math.floor(P), f = P - k0, k1 = Math.min(S - 1, k0 + 1);
    if (giam) { k0 = Math.round(P); k1 = k0; f = 0; }
    var k = hinh(), cs = getComputedStyle(document.documentElement);
    datTam(k); veTuong(k);
    var mauChu = [cs.getPropertyValue('--clay-ink').trim() || '#033337', cs.getPropertyValue('--clay-bg').trim() || '#FBF4E8'];
    var ng = ngonNgu(), co = k.dt ? 11 : 13;
    g.textBaseline = 'middle'; g.lineJoin = 'round';

    // lòng sông ở chặng 0
    var w0 = Math.max(0, 1 - P * 1.6);
    if (w0 > 0) {
      g.strokeStyle = 'rgba(30,126,140,' + (0.1 * w0) + ')'; g.lineWidth = H * (k.dt ? 0.12 : 0.15); g.lineCap = 'round';
      g.beginPath();
      for (var s = 0; s <= 40; s++) { var u = s / 40, xx = W * (-0.06 + 1.12 * u), yy = H * (0.3 + 0.44 * u) + Math.sin(u * 6.6 + 0.6) * H * 0.1; if (s) g.lineTo(xx, yy); else g.moveTo(xx, yy); }
      g.stroke();
    }
    // vòng đo chặng 1–3: vành mờ, vành khuyên tô nhạt, cung đậm chia khúc (khe hở nhỏ giữa các khúc)
    for (var b = 1; b <= 3; b++) {
      var wb = Math.max(0, 1 - Math.abs(P - b) * 1.8);
      if (!wb) continue;
      var n = khuc(b, ng).length, sb = to(b), mau = SAC[b], khe = Math.min(0.035, 0.3 / n);
      g.lineWidth = 1; g.strokeStyle = 'rgba(150,135,115,' + (0.35 * wb) + ')';
      g.beginPath(); g.arc(k.cx, k.cy, k.R, 0, 6.2832); g.stroke();
      for (var j = 0; j < n; j++) {
        var a0 = -Math.PI / 2 + 6.2832 * j / n + khe / 2, a1 = Math.min(-Math.PI / 2 + 6.2832 * (j + 1) / n - khe / 2, -Math.PI / 2 + 6.2832 * sb);
        if (a1 <= a0) continue;
        g.globalAlpha = 0.18 * wb; g.fillStyle = mau[j % 2];   // vành khuyên nhạt bên trong cung, không tô kín cả đĩa
        g.beginPath(); g.arc(k.cx, k.cy, k.R * 0.99, a0, a1); g.arc(k.cx, k.cy, k.R * 0.8, a1, a0, true); g.closePath(); g.fill();
        g.globalAlpha = wb; g.strokeStyle = mau[0]; g.lineWidth = k.dt ? 5 : 7; g.lineCap = 'butt';
        g.beginPath(); g.arc(k.cx, k.cy, k.R * 0.985, a0, a1); g.stroke();
      }
      g.globalAlpha = 1;
    }

    for (var i = 0; i < N; i++) {
      var h = hat[i];
      viTri(i, k0, t, A, k);
      var e = 0;
      if (k1 !== k0) { e = tron(0.18 + h.tre, 0.62 + h.tre, f); if (e > 0) viTri(i, k1, t, B, k); }
      var x = A.x, y = A.y, m2 = A.m, a = A.a, sz = A.s;
      if (e > 0) {
        var xo = Math.sin(e * Math.PI) * (h.lan * 40 + 18) * (i % 2 ? 1 : -1);
        x = A.x + (B.x - A.x) * e + xo * 0.5; y = A.y + (B.y - A.y) * e - Math.sin(e * Math.PI) * 26 * rnd(i * 1.3);
        m2 = e > 0.5 ? B.m : A.m; a = A.a + (B.a - A.a) * e; sz = A.s + (B.s - A.s) * e;
      }
      px[i] = x; py[i] = y;
      g.globalAlpha = a;
      g.drawImage(tamHat(m2), x - sz * 1.47, y - sz * 1.47, sz * 2.94, sz * 2.94);
    }
    g.globalAlpha = 1;

    // nhãn từng khúc, đặt ngoài vành ở giữa khúc; điện thoại: tên dài ngắt hai dòng
    for (var b2 = 1; b2 <= 3; b2++) {
      var w2 = Math.max(0, 1 - Math.abs(P - b2) * 1.8);
      if (w2 < 0.45) continue;
      var nh = khuc(b2, ng), n2 = nh.length, s2 = to(b2);
      for (var j2 = 0; j2 < n2; j2++) {
        if ((j2 + 0.5) / n2 > s2 + 0.02) continue;
        var am = -Math.PI / 2 + 6.2832 * (j2 + 0.5) / n2, c = Math.cos(am), sn = Math.sin(am), rl = k.R * 1.16 + (k.dt ? 10 : 14);
        var lx = k.cx + c * rl, ly = k.cy + sn * rl, neo = c > 0.3 ? 'left' : c < -0.3 ? 'right' : 'center';
        var tu = nh[j2].split(' ');
        if (k.dt && tu.length > 3) {
          var nua = Math.ceil(tu.length / 2), d2 = (co + 3) / 2;
          chu(tu.slice(0, nua).join(' '), lx, ly - d2, mauChu, co, b2 === 2, neo); chu(tu.slice(nua).join(' '), lx, ly + d2, mauChu, co, b2 === 2, neo);
        } else chu(nh[j2], lx, ly, mauChu, co, b2 === 2, neo);
      }
    }
    // chặng cuối: quầng Cần Thơ, nhãn hai quần đảo
    var w4 = Math.max(0, 1 - Math.abs(P - (S - 1)) * 1.6);
    if (w4 > 0 && diemVN.length) {
      var gx = k.ox + canTho[0] * k.mh, gy = k.oy + canTho[1] * k.mh, rq = 8 + (giam || dung ? 4 : 4 * (1 + Math.sin(t * 2)));
      var gr = g.createRadialGradient(gx, gy, 0, gx, gy, rq * 2.4);
      gr.addColorStop(0, 'rgba(255,255,255,' + (0.9 * w4) + ')'); gr.addColorStop(0.35, 'rgba(127,211,220,' + (0.6 * w4) + ')'); gr.addColorStop(1, 'rgba(127,211,220,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, rq * 2.4, 0, 6.2832); g.fill();
      if (w4 > 0.4) {
        chu('Cần Thơ', gx - 12, gy, mauChu, co + 1, true, 'right');
        var ten = TEN_QD[ng];
        quanDao.forEach(function (qd, j) { if (qd) chu(ten[j], k.ox + qd[0] * k.mh, k.oy + qd[1] * k.mh - (k.dt ? 18 : 22), mauChu, co, true, 'center'); });
      }
    }
  }

  function tienDo() {
    // đo theo đáy chặng: thẻ j nằm sát đáy sân đúng lúc P = j, kể cả khi chặng thấp hơn màn hình (điện thoại, 29/12/2026)
    var dau = buoc[0].getBoundingClientRect().bottom, cuoi = buoc[S - 1].getBoundingClientRect().bottom;
    P = Math.max(0, Math.min(S - 1, (san.getBoundingClientRect().height - dau) / Math.max(1, cuoi - dau) * (S - 1)));
    var bn = Math.round(P);
    if (bn !== bDang) { bDang = bn; buoc.forEach(function (el, j) { el.classList.toggle('dang', j === bn); }); }
    so.forEach(function (el) {
      var j = +el.getAttribute('data-buoc');
      el.style.opacity = (giam ? (j === bn ? 1 : 0) : Math.max(0, 1 - Math.abs(P - j) * 2.4)).toFixed(2);
    });
  }

  function vong(ts) {
    raf = 0;
    if (!hien || document.hidden) return;
    tienDo();
    if (!dung) tDung = ts / 1000;
    ve(tDung);
    if (!giam && !dung) raf = requestAnimationFrame(vong);
  }
  function chay() { if (!raf && hien) raf = requestAnimationFrame(vong); }

  // con số lớn đọc từ nguồn chung
  [].forEach.call(khoi.querySelectorAll('[data-so]'), function (el) {
    var v = D[el.getAttribute('data-so')]; if (v != null) el.textContent = Array.isArray(v) ? v.length : v;
  });

  if (giam) { if (nut) nut.hidden = true; }
  else if (nut) nut.addEventListener('click', function () {
    dung = !dung;
    nut.setAttribute('aria-pressed', String(dung));   // biểu tượng ❚❚ / ▶ do CSS vẽ theo aria-pressed
    chay();
  });

  doCo(); tienDo(); ve(0);
  chayLai = function () { doCo(); tienDo(); ve(tDung); chay(); };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { hien = es[es.length - 1].isIntersecting; chay(); }, { rootMargin: '100px 0px' }).observe(khoi);
  } else { hien = true; chay(); }
  addEventListener('scroll', function () { if (giam || dung) chay(); }, { passive: true });
  var hen = 0;
  addEventListener('resize', function () { clearTimeout(hen); hen = setTimeout(function () { doCo(); tienDo(); ve(tDung); chay(); }, 150); });
  document.addEventListener('visibilitychange', chay);
  function doiChu() { doThe(); tienDo(); ve(tDung); chay(); }
  addEventListener('bizon:langchange', doiChu);
  // phông web (font-display:swap) về sau làm thẻ cao thêm: đo lại khi phông xong, và mỗi khi thẻ đổi cỡ
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(doiChu);
  if (window.ResizeObserver) { var roHen = 0, ro = new ResizeObserver(function () { clearTimeout(roHen); roHen = setTimeout(doiChu, 60); }); khoi.querySelectorAll('.dps-the').forEach(function (el) { ro.observe(el); }); }
  if (window.MutationObserver) new MutationObserver(doiChu).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'lang'] });
  // nút «Ẩn tuyết» (js/tuyet-roi.js) gắn vào body muộn, rồi đổi thành nút ❄: đo lại khoảng đệm đáy của thẻ
  if (window.MutationObserver) new MutationObserver(function (ds) {
    for (var i = 0; i < ds.length; i++) {
      var ns = [].slice.call(ds[i].addedNodes).concat([].slice.call(ds[i].removedNodes));
      for (var j = 0; j < ns.length; j++) if (ns[j].classList && (ns[j].classList.contains('tuyet-an') || ns[j].classList.contains('tuyet-bat'))) { doiChu(); return; }
    }
  }).observe(document.body, { childList: true });

  // cho test: đếm điểm hai quần đảo, nhãn đang vẽ, độ tản của hạt
  window.__dps = {
    nhan: function () { return nhanVe.slice(); },
    banDo: function () {
      var hs = {}, ts = {};
      diemVN.forEach(function (d, i) { if (i < N && d[2] === 2) hs[d[3]] = 1; if (i < N && d[2] === 3) ts[d[3]] = 1; });
      return { hoangSa: Object.keys(hs).length, truongSa: Object.keys(ts).length, nhan: diemVN.length ? TEN_QD[ngonNgu()] : [] };
    },
    doTan: function () {
      var mx = 0, my = 0, v = 0, i;
      for (i = 0; i < N; i++) { mx += px[i]; my += py[i]; }
      mx /= N; my /= N;
      for (i = 0; i < N; i++) v += (px[i] - mx) * (px[i] - mx) + (py[i] - my) * (py[i] - my);
      return Math.sqrt(v / N);
    }
  };
})();

/* Vòng đo nhỏ kiểu Atlas trong thẻ game của giao diện cũ (19/12/2026): nhãn «5 tuần», «6 vòng», «7 thị trường», «Đội 5 vai»
 * có thêm một vòng chia đúng số khúc bằng con số, tự tô khi thẻ cuộn vào màn hình. Không đổi bố cục thẻ. Vòng vẽ bằng
 * ::before của chính thẻ <li>, vì bizon-clay-i18n.js thay textContent khi đổi ngôn ngữ (thẻ con sẽ mất). */
(function () {
  'use strict';
  var ds = [].slice.call(document.querySelectorAll('#cong .hp-game-meta li'));
  ds.forEach(function (li) {
    var m = /(\d+)/.exec(li.textContent || ''), n = m ? +m[1] : 0;
    if (n < 2 || n > 12) return;   // «Một mình hoặc nhóm» không có số: để nguyên
    li.classList.add('wb-vong'); li.style.setProperty('--wb-n', n);
  });
  var giam = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function to(el) { el.classList.add('wb-day'); }
  if (giam || !('IntersectionObserver' in window)) { ds.forEach(to); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { to(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.6 });
  ds.forEach(function (li) { if (li.classList.contains('wb-vong')) io.observe(li); });
})();
