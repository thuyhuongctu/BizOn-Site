/* BizOn – Màn hình gian trưng bày CASTID 2026 (trung-bay-hieu-ung.html).
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú.
 *
 * Dùng HTML-in-Canvas (Chrome, Edge 157 trở lên): trình duyệt dàn chữ HTML như mọi trang, chụp lại thành ảnh,
 * WebGL dán ảnh ấy lên hai mặt:
 *   - tấm lụa (#lua): khẩu hiệu BizOn treo ở mép trên, bay trong gió, thỉnh thoảng có cơn gió mạnh;
 *   - dòng sông (#song): ô nhập tên đội thật; mỗi chữ gõ vào làm một gợn sóng lan ra.
 * Chữ vẫn là HTML: chọn, gõ, xóa, dán, hoàn tác, trình đọc màn hình đều dùng được. Thẻ QR nằm ngoài canvas, không gợn.
 * Máy không có tính năng này, người dùng chọn giảm chuyển động, hoặc thêm #tinh vào địa chỉ: trang thường, không hiệu ứng.
 * Khi không ai gõ, màn hình tự gõ thử một dòng rồi xóa, để khách đi ngang thấy sóng.
 */
(function () {
  'use strict';
  var doc = document, canvas = doc.getElementById('c'), lua = doc.getElementById('lua'), song = doc.getElementById('song');
  var o = doc.getElementById('ten'), tinh = doc.getElementById('tinh');

  // ---------- nhận diện: chỉ dò chính tính năng, không xét tên hay số phiên bản trình duyệt ----------
  function hoTro() {
    try {
      var c = doc.createElement('canvas'); c.setAttribute('content', 'drawable');
      var gl2 = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype;
      return c.content === 'drawable' && typeof HTMLCanvasElement.prototype.requestPaint === 'function' &&
        typeof HTMLCanvasElement.prototype.updateElementGeometry === 'function' && !!gl2 && 'texElementSubImage2D' in gl2;
    } catch (e) { return false; }
  }
  function veTinh(lyDo) {   // trang thường: đưa hai khối ra khỏi canvas
    if (doc.body.classList.contains('tinh')) return;
    tinh.appendChild(lua); tinh.appendChild(song); doc.body.classList.add('tinh');
    window.__bizonHieuUng = 'tinh:' + lyDo;
  }
  var giam = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (/[#&]tinh\b/.test(location.hash)) return veTinh('hash');
  if (giam) return veTinh('giam-chuyen-dong');
  if (!hoTro()) return veTinh('khong-ho-tro');

  var gl = canvas.getContext('webgl2', { premultipliedAlpha: false, antialias: true });
  if (!gl) return veTinh('khong-webgl2');

  // ---------- shader ----------
  var VS = [
    '#version 300 es',
    'precision highp float;',
    'in vec2 aUv;',
    'uniform vec2 uRes; uniform vec4 uRect; uniform float uT, uGio, uMode, uU;',
    'out vec2 vUv; out float vSang;',
    // Độ lệch của tấm lụa theo chiều sâu (px): mép trên đứng yên, càng xuống càng bay.
    'float z(vec2 p) {',
    '  float v = pow(p.y, 1.25);',
    '  float a = uU * (3.2 + 6.0 * uGio) * v;',
    '  return a * (0.65 * sin(5.2 * p.x - 1.7 * uT - 2.4 * p.y) + 0.35 * sin(11.0 * p.x + 2.3 * uT + 1.3 * p.y) + 0.25 * uGio * sin(3.0 * p.x - 4.0 * uT));',
    '}',
    'void main() {',
    '  vUv = aUv; vec2 p = uRect.xy + aUv * uRect.zw; vSang = 0.0;',
    '  if (uMode < 0.5) {',
    '    float h = z(aUv), e = 0.004;',
    '    float dx = (z(aUv + vec2(e, 0.0)) - h) / (e * uRect.z), dy = (z(aUv + vec2(0.0, e)) - h) / (e * uRect.w);',
    '    vSang = clamp(-dx * 2.4 + dy * 0.8, -1.0, 1.0);',
    '    p.x += h * 0.18 * aUv.y; p.y -= abs(h) * 0.06;',
    '    vec2 tam = uRect.xy + uRect.zw * 0.5; float k = 1400.0 / (1400.0 - h);',
    '    p = tam + (p - tam) * k;',
    '  }',
    '  vec2 ndc = p / uRes * 2.0 - 1.0; gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);',
    '}'
  ].join('\n');
  var FS = [
    '#version 300 es',
    'precision highp float;',
    'in vec2 vUv; in float vSang;',
    'uniform sampler2D uTex; uniform float uMode, uT; uniform vec4 uRect; uniform vec4 uR[16]; uniform float uU;',
    'out vec4 mau;',
    // Mặt sông: sóng nền nhẹ cộng các gợn từ chữ vừa gõ (tâm px, lúc gõ, độ mạnh).
    'float cao(vec2 px) {',
    '  float h = 0.35 * sin(px.x * 0.018 + uT * 1.1) * sin(px.y * 0.05 - uT * 0.7);',
    '  for (int i = 0; i < 16; i++) {',
    '    vec4 r = uR[i]; if (r.w <= 0.0) continue;',
    '    float t = uT - r.z; if (t < 0.0 || t > 4.0) continue;',
    '    float d = distance(px, r.xy), song = d - t * uU * 22.0;',
    '    h += r.w * 4.5 * sin(song * 0.09) * exp(-song * song / (uU * uU * 40.0)) * exp(-t * 0.9);',
    '  }',
    '  return h;',
    '}',
    'void main() {',
    '  if (uMode < 0.5) {',
    '    vec4 c = texture(uTex, vUv);',
    '    float s = 0.92 + 0.3 * vSang; vec3 rgb = c.rgb * s + vec3(1.0, 0.96, 0.86) * max(vSang, 0.0) * 0.12;',
    '    mau = vec4(rgb, c.a);',
    '  } else {',
    '    vec2 px = uRect.xy + vUv * uRect.zw;',
    '    float h = cao(px), hx = cao(px + vec2(2.0, 0.0)) - h, hy = cao(px + vec2(0.0, 2.0)) - h;',
    '    vec2 lech = vec2(hx, hy) * 7.0 / uRect.zw;',
    '    vec4 c = texture(uTex, vUv + lech);',
    '    vec3 nuoc = mix(vec3(0.02, 0.17, 0.18), vec3(0.04, 0.33, 0.35), vUv.y);',
    '    float bong = clamp(hx * 0.9 - hy * 0.5, 0.0, 1.0);',
    '    vec3 rgb = mix(nuoc, c.rgb, c.a) + vec3(0.75, 0.92, 0.9) * bong * 0.85;',
    '    float vien = smoothstep(0.0, 0.08, vUv.y);',
    '    mau = vec4(rgb, vien);',
    '  }',
    '}'
  ].join('\n');
  function dich(loai, nguon) {
    var s = gl.createShader(loai); gl.shaderSource(s, nguon); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var ct;
  try {
    ct = gl.createProgram(); gl.attachShader(ct, dich(gl.VERTEX_SHADER, VS)); gl.attachShader(ct, dich(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(ct);
    if (!gl.getProgramParameter(ct, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(ct));
  } catch (e) { return veTinh('shader'); }
  gl.useProgram(ct);
  var U = {}; ['uRes', 'uRect', 'uT', 'uGio', 'uMode', 'uU', 'uTex', 'uR'].forEach(function (k) { U[k] = gl.getUniformLocation(ct, k); });

  // lưới 96 × 64 ô cho tấm lụa (mặt sông dùng chung lưới, không xô lệch đỉnh)
  var NX = 96, NY = 64, dinh = [], chiSo = [];
  for (var j = 0; j <= NY; j++) for (var i = 0; i <= NX; i++) dinh.push(i / NX, j / NY);
  for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var a = j * (NX + 1) + i, b = a + 1, c2 = a + NX + 1, d = c2 + 1; chiSo.push(a, b, c2, b, d, c2); }
  var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  var vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dinh), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(ct, 'aUv'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(chiSo), gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  // ---------- bố cục ----------
  var W = 0, H = 0, dpr = 1, u = 10, khoi = [
    { el: lua, mode: 0, tex: null, w: 0, h: 0, x: 0, y: 0, tw: 0, th: 0 },
    { el: song, mode: 1, tex: null, w: 0, h: 0, x: 0, y: 0, tw: 0, th: 0 }
  ];
  function doCho() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); u = Math.min(W * 0.5625, H) / 100;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    khoi.forEach(function (k) { k.w = k.el.offsetWidth; k.h = k.el.offsetHeight; });
    khoi[0].x = 7.4 * u; khoi[0].y = 5.5 * u;
    khoi[1].x = 0; khoi[1].y = H - khoi[1].h;
    khoi.forEach(function (k) {   // cho trình duyệt biết chữ được vẽ ở đâu, để bấm, chọn, gõ đúng chỗ
      try { canvas.updateElementGeometry(k.el, { canvasTransform: new DOMMatrix([1, 0, 0, 1, k.x, k.y]) }); } catch (e) {}
    });
    canvas.requestPaint();
  }

  // ---------- chụp ảnh HTML lên kết cấu ----------
  var tuyChon = null, soLanChup = 0;
  function chup(k) {
    var w = Math.max(1, Math.round(k.w * dpr)), h = Math.max(1, Math.round(k.h * dpr));
    if (!k.tex || k.tw !== w || k.th !== h) {
      if (k.tex) gl.deleteTexture(k.tex);
      k.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, k.tex);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      k.tw = w; k.th = h;
    }
    gl.bindTexture(gl.TEXTURE_2D, k.tex);
    if (tuyChon !== false) {   // xin ảnh đúng cỡ kết cấu; lần đầu dò xem trình duyệt có nhận tùy chọn cỡ không
      try {
        while (gl.getError()) {}
        gl.texElementSubImage2D(gl.TEXTURE_2D, 0, 0, 0, k.el, { width: w, height: h });
        tuyChon = gl.getError() === 0; if (tuyChon) { soLanChup++; return; }
      } catch (e) { tuyChon = false; }
    }
    var co = canvas.getElementImageDefaultSize(k.el), dw = Math.max(1, Math.round(co.width)), dh = Math.max(1, Math.round(co.height));
    if (dw !== k.tw || dh !== k.th) { gl.deleteTexture(k.tex); k.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, k.tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, dw, dh); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); k.tw = dw; k.th = dh; }
    gl.texElementSubImage2D(gl.TEXTURE_2D, 0, 0, 0, k.el); soLanChup++;
  }
  canvas.addEventListener('paint', function () {
    try { khoi.forEach(chup); } catch (e) { veTinh('chup'); }
  });
  ['input', 'focusin', 'focusout', 'keyup', 'click'].forEach(function (t) { doc.addEventListener(t, function () { canvas.requestPaint(); }, true); });
  doc.addEventListener('selectionchange', function () { canvas.requestPaint(); });

  // ---------- gợn sóng theo chữ gõ ----------
  var gon = [], t0 = performance.now(), doDo = doc.createElement('canvas').getContext('2d');
  function gonTaiCon() {
    var cs = getComputedStyle(o); doDo.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var r = o.getBoundingClientRect(), s = song.getBoundingClientRect();
    var tw = doDo.measureText(o.value.slice(0, o.selectionStart == null ? o.value.length : o.selectionStart)).width;
    var x = khoi[1].x + (r.left - s.left) + Math.min(tw, r.width), y = khoi[1].y + (r.top - s.top) + r.height * 0.55;
    gon.push([x, y, (performance.now() - t0) / 1000, 1]); if (gon.length > 16) gon.shift();
  }
  o.addEventListener('input', gonTaiCon);

  // ---------- gió ----------
  var gio = 0, gioDich = 0, lanGio = 0;
  lua.addEventListener('pointerdown', function () { gioDich = 1; lanGio = performance.now(); });

  // ---------- tự gõ thử khi không ai dùng ----------
  var MAU = ['Đội Phù Sa', 'Đội Sầu Riêng', 'Team Mekong', 'Đội Cảng Cái Mép'], luot = 0, ranh = 0, nguoiDung = 0;
  o.addEventListener('keydown', function () { nguoiDung = performance.now(); });
  o.addEventListener('focus', function () { nguoiDung = performance.now(); });
  function tuGo() {
    var bay = performance.now();
    if (doc.activeElement === o || bay - nguoiDung < 20000 || (o.value && !o.dataset.tu)) return setTimeout(tuGo, 3000);
    var chu = MAU[luot++ % MAU.length], i = 0;
    o.dataset.tu = '1';
    (function go() {
      if (doc.activeElement === o) { delete o.dataset.tu; return setTimeout(tuGo, 3000); }
      if (i <= chu.length) { o.value = chu.slice(0, i++); gonTaiCon(); canvas.requestPaint(); return setTimeout(go, 160 + Math.random() * 120); }
      setTimeout(function () { if (o.dataset.tu) { o.value = ''; delete o.dataset.tu; canvas.requestPaint(); } setTimeout(tuGo, 6000); }, 3500);
    })();
  }
  setTimeout(tuGo, 4000);

  // ---------- vẽ ----------
  var mangR = new Float32Array(64);
  function ve(bay) {
    var t = (bay - t0) / 1000;
    if (bay - lanGio > 9000 + 5000 * Math.sin(t * 0.37)) { gioDich = 1; lanGio = bay; }   // cơn gió tự đến sau mỗi 9–14 giây
    gioDich *= 0.985; gio += (gioDich - gio) * 0.04;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uT, t); gl.uniform1f(U.uGio, gio); gl.uniform1f(U.uU, u); gl.uniform1i(U.uTex, 0);
    mangR.fill(0); gon.forEach(function (g, i) { mangR.set(g, i * 4); }); gl.uniform4fv(U.uR, mangR);
    gl.activeTexture(gl.TEXTURE0);
    for (var n = khoi.length - 1; n >= 0; n--) {   // sông trước, lụa sau (lụa nằm trên)
      var k = khoi[n]; if (!k.tex) continue;
      gl.bindTexture(gl.TEXTURE_2D, k.tex); gl.uniform1f(U.uMode, k.mode); gl.uniform4f(U.uRect, k.x, k.y, k.w, k.h);
      gl.drawElements(gl.TRIANGLES, chiSo.length, gl.UNSIGNED_INT, 0);
    }
    window.__bizonHieuUng = soLanChup ? 'chay' : 'cho';
    requestAnimationFrame(ve);
  }

  addEventListener('resize', doCho);
  doCho();
  if (doc.fonts) doc.fonts.ready.then(doCho);
  requestAnimationFrame(ve);
  setTimeout(function () { if (!soLanChup) veTinh('khong-co-anh'); }, 4000);   // không nhận được ảnh nào: trang thường
})();
