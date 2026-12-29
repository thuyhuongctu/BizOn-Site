/* BizOn — tòa văn phòng của đội Bật Nghiệp (vẽ lại 29/12/2026) cho sa bàn ở van-phong-doi.html.
 * js/van-phong-doi-3d.js lo máy quay, nhân vật, bảng tên và bấm chọn; tệp này chỉ dựng căn nhà. Thiếu tệp này thì sa bàn tự vẽ kiểu cũ.
 * Ý thiết kế: cả tòa nhà là chữ O công tắc trong logo BizOn (assets/brand/bizon-app-icon.svg) nhìn từ trên xuống. Vòng O là sáu phòng, lòng O là hồ sen,
 * núm công tắc là trạm Lumina. Màn mở đầu: logo đang TẮT, núm trượt sang BẬT, vòng trắng mở ra thành văn phòng.
 * Chất liệu: nền gạch bông mỗi phòng một mẫu, vách gạch thông gió, cửa sổ hình chữ O, đèn nón lá, thuyền giấy chở việc theo rạch nước, sân khắc vòng trống đồng.
 * dung({ THREE, scene, nho }) → { chon, dong, nenTroi, thuyen(), veNen(), datMoDau(t), DAI, KHUNG, dispose() } */
(function () {
  'use strict';
  // Vòng O: điểm (góc g tính bằng độ, 0 = phải, 90 = phía trước; s = 0 mép hồ … 1 tường ngoài)
  const AT = 8.4, BT = 5.2, AN = 17.5, BN = 14, RAD = Math.PI / 180, SAN = .12, NUM = 4.4;
  const O = (g, s) => [Math.cos(g * RAD) * (AT + (AN - AT) * s), Math.sin(g * RAD) * (BT + (BN - BT) * s)];
  // x, z, w, d: khung để căn máy quay; dung: chỗ đứng [x, z, độ cao]; g: cung của phòng trên vòng O
  const CHO = {
    lumina: { x: NUM, z: 0, w: 6, d: 6, dung: [NUM, 1.5, .46] },
    ceo: { x: -7, z: -8.6, w: 11, d: 7, dung: [-9.7, -6.5], g: [213, 270] },
    cfo: { x: 7, z: -8.6, w: 11, d: 7, dung: [1.7, -9.2], g: [270, 327] },
    cmo: { x: -13.2, z: 0, w: 8.6, d: 8, dung: [-13, 1.9], g: [147, 213] },
    coo: { x: 13.2, z: 0, w: 8.6, d: 8, dung: [11.3, 1.5], g: [-33, 33] },
    sec: { x: -7, z: 10.6, w: 11, d: 9, dung: [-4.1, 10.5], g: [98, 147] },
    thaytu: { x: 7, z: 10.6, w: 11, d: 9, dung: [9.1, 10.2], g: [33, 82] },
  };
  // rạch nước từ hồ vào từng phòng: [góc, tới s nào]
  const RACH = [['ceo', 247, .42], ['cfo', 288, .34], ['cmo', 180, .4], ['coo', 0, .3], ['sec', 113, .4], ['thaytu', 46, .34]];
  const LOI = RACH.map(r => [[NUM + (r[0] === 'coo' ? 2.4 : 0), 0], O(r[1], -.25), O(r[1], 0), O(r[1], r[2])]);
  const kep = a => (a < 0 ? 0 : a > 1 ? 1 : a);
  const em = a => { a = kep(a); return a * a * a * (a * (a * 6 - 15) + 10); };
  const nay = a => { a = kep(a); const b = a - 1; return a <= 0 ? 0 : 1 + 2.7 * b * b * b + 1.7 * b * b; };
  const CAO = g => .8 + 2.3 * Math.pow((1 - Math.sin(g * RAD)) / 2, 1.6);   // tường ngoài: cao phía sau, thoải xuống cửa trước
  const xaNum = g => Math.abs(((g + 180) % 360 + 360) % 360 - 180) / 180;    // 0 ở bên núm công tắc, 1 ở đầu kia

  function dung(o) {
    const T = o.THREE, scene = o.scene, hinh = [], vl = [], tex = [], kho = new Map();
    const quet = { value: 99 }, moVong = { value: 1 }, nha = new T.Group(); scene.add(nha);
    const NGOC_NEN = 0x0F5C4E;   // xanh ngọc của logo
    // chưa «bật» thì mọi thứ chìm trong nền ngọc; làn sáng tỏa tròn từ núm công tắc ra tới đâu thì màu thật hiện tới đó
    function vaMau(m) {
      m.onBeforeCompile = s => {
        s.uniforms.uQuet = quet;
        s.vertexShader = 'varying vec3 vTG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTG = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        s.fragmentShader = 'varying vec3 vTG;\nuniform float uQuet;\n' + s.fragmentShader
          .replace('#include <color_fragment>', '#include <color_fragment>\nfloat chua = smoothstep(uQuet - 2.4, uQuet, distance(vTG.xz, vec2(' + NUM.toFixed(1) + ', 0.0)));\nfloat via = uQuet < 60.0 ? chua * (1.0 - chua) * 4.0 : 0.0;\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0048, 0.107, 0.077), chua);')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = totalEmissiveRadiance * (1.0 - chua) + vec3(1.0, 0.55, 0.16) * via * 0.55;');
      };
      m.customProgramCacheKey = () => 'vpbn'; vl.push(m); return m;
    }
    const mau = (c, nham, phat) => { const k = c + '|' + (nham || '') + '|' + (phat || ''); if (!kho.has(k)) kho.set(k, vaMau(new T.MeshStandardMaterial({ color: c, roughness: nham || .75, emissive: phat ? c : 0, emissiveIntensity: phat || 0 }))); return kho.get(k); };
    const TRANG = new T.MeshStandardMaterial({ color: 0xFFFFFF, roughness: .7 }); vl.push(TRANG);   // vòng O và núm: luôn trắng, như logo

    /* ---- khối dựng cơ bản: mọi khối nằm trong một «món» (nhóm) để món ấy bật lên một lượt ---- */
    const mon = []; let nhom = null;
    const them = (g, m, x, y, z) => { hinh.push(g); const k = new T.Mesh(g, m); k.position.set(x || 0, y || 0, z || 0); k.castShadow = k.receiveShadow = true; nhom.add(k); return k; };
    function hop(w, h, d, m, x, y, z, r) {   // hộp bo góc, đáy ở y
      if (!r) return them(new T.BoxGeometry(w, h, d), m, x, y + h / 2, z);
      const b = Math.min(.05, h / 4, w / 4, d / 4), a = w / 2 - b, c = d / 2 - b, s = new T.Shape(); r = Math.min(r, a, c);
      s.moveTo(-a + r, -c); s.lineTo(a - r, -c); s.quadraticCurveTo(a, -c, a, -c + r); s.lineTo(a, c - r); s.quadraticCurveTo(a, c, a - r, c);
      s.lineTo(-a + r, c); s.quadraticCurveTo(-a, c, -a, c - r); s.lineTo(-a, -c + r); s.quadraticCurveTo(-a, -c, -a + r, -c);
      const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 5 });
      g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return them(g, m, x, y, z);
    }
    const tru = (r1, r2, h, m, x, y, z, n) => them(new T.CylinderGeometry(r1, r2, h, n || 20), m, x, y + h / 2, z);
    const cau = (r, m, x, y, z) => them(new T.SphereGeometry(r, 18, 12), m, x, y, z);
    const dat = (x, z, xoay, ve, som) => { nhom = new T.Group(); nhom.position.set(x, SAN, z); nhom.rotation.y = xoay || 0; nhom.userData.som = som || 0; nha.add(nhom); mon.push(nhom); ve(); return nhom; };
    const datO = (g, s, xoay, ve, som) => { const p = O(g, s); return dat(p[0], p[1], xoay, ve, som); };

    const GO = mau(0xA9582C), GO_DAM = mau(0x5E2F1C), KEM = mau(0xFFF6E3), DEN = mau(0x0B3B36), CAM = mau(0xE8762D), VANG = mau(0xFDA127, .5), NGOC = mau(0x0E7C6B), NGOC_NHAT = mau(0x7FD3C4),
      SEN = mau(0xF07C9C), LA = mau(0x3FA66B), LA_DAM = mau(0x1F7F55), XAM = mau(0x2F6F73, .45), DAT = mau(0xC4532B), MAN = mau(0x7FE3FF, .4, .55), SANG = mau(0xFFD27A, .5, .9), NUOC = mau(0x2FB3BF, .16), LAC = mau(0x8E2B1E, .4);
    const SACH = [CAM, NGOC, VANG, SEN, LA, KEM, NGOC_NHAT];

    /* ---- nền gạch bông: mỗi phòng một mẫu, vẽ bằng nét, đối xứng bốn phía ---- */
    const MAU = {   // [nền, đậm, nhạt, điểm]
      ceo: ['#1E8FA0', '#0B5C68', '#E9F7F2', '#FDA127'], cfo: ['#FDB33F', '#B4541A', '#FFF3D2', '#0E7C6B'], cmo: ['#F0703A', '#A8321B', '#FFE7CC', '#FDCB4E'],
      coo: ['#55B383', '#17654A', '#F1FAE6', '#E8762D'], sec: ['#F08CA8', '#A93A62', '#FFF0EE', '#0E7C6B'], thaytu: ['#F6D9A0', '#A63A24', '#FFF8E6', '#1E8FA0'],
    };
    function gachBong(id) {
      const N = 192, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), [nen, dam, nhat, diem] = MAU[id], h = N / 2, V = Math.PI * 2;
      g.fillStyle = nen; g.fillRect(0, 0, N, N);
      const tron = (x, y, r, m) => { g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, V); g.fill(); };
      const canh = (x, y, n, r, w, m, lech) => { g.fillStyle = m; for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(i * V / n + (lech || 0)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -r * .55, 0, -r); g.quadraticCurveTo(-w, -r * .55, 0, 0); g.fill(); g.restore(); } };
      const goc4 = f => [[0, 0], [N, 0], [0, N], [N, N]].forEach(p => f(p[0], p[1]));
      if (id === 'ceo') { goc4((x, y) => tron(x, y, 46, dam)); canh(h, h, 8, 80, 17, nhat); canh(h, h, 8, 50, 11, dam, V / 16); tron(h, h, 11, diem); goc4((x, y) => canh(x, y, 4, 40, 12, nhat, V / 8)); }           // sao la bàn
      else if (id === 'cfo') { goc4((x, y) => { tron(x, y, 60, dam); tron(x, y, 48, nhat); tron(x, y, 32, nen); }); tron(h, h, 46, dam); tron(h, h, 36, nhat); g.fillStyle = diem; g.fillRect(h - 13, h - 13, 26, 26); }          // đồng tiền lỗ vuông
      else if (id === 'cmo') { for (let k = 5; k > 0; k--) goc4((x, y) => { if ((x === 0) === (y === 0)) tron(x, y, k * 19, k % 2 ? dam : nhat); }); canh(h, h, 4, 34, 14, diem, V / 8); }                                       // loa phát sóng
      else if (id === 'coo') { g.fillStyle = dam; g.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 4 < 2 ? 74 : 58, a = i * V / 24; g.lineTo(h + Math.cos(a) * r, h + Math.sin(a) * r); } g.fill(); tron(h, h, 42, nhat); tron(h, h, 18, diem); goc4((x, y) => tron(x, y, 24, nhat)); }   // bánh răng
      else if (id === 'sec') { goc4((x, y) => canh(x, y, 8, 74, 24, dam)); canh(h, h, 8, 62, 20, nhat); canh(h, h, 4, 36, 14, diem, V / 8); tron(h, h, 8, dam); }                                                                // con dấu hoa
      else { canh(h, h, 12, 84, 16, dam); canh(h, h, 12, 62, 13, nhat, V / 24); tron(h, h, 20, diem); tron(h, h, 10, nhat); goc4((x, y) => { tron(x, y, 30, dam); tron(x, y, 18, nhat); }); }                                      // hoa sen mười hai cánh
      g.globalAlpha = .3; g.fillStyle = nen; g.fillRect(0, 0, N, N); g.globalAlpha = 1;   // dịu mẫu gạch lại cho nhân vật nổi lên
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 3; g.strokeRect(0, 0, N, N);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; tex.push(t); return t;
    }
    // mặt cong nằm giữa hai góc và hai vòng; y có thể là hàm của góc
    function matVong(g0, g1, s0, s1, y, m, o2) {
      const n = Math.max(2, Math.ceil((g1 - g0) / 4)), k = (o2 && o2.k) || 6, vt = [], uv = [], ch = [], gocA = [], sA = [];
      for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const g = g0 + (g1 - g0) * i / n, s = s0 + (s1 - s0) * j / k, p = O(g, s); vt.push(p[0], typeof y === 'function' ? y(g) : y, p[1]); uv.push(p[0] / 2.2, p[1] / 2.2); gocA.push(xaNum(g)); sA.push(j / k); }
      for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; ch.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(vt, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      if (o2 && o2.mo) { g.setAttribute('aGoc', new T.Float32BufferAttribute(gocA, 1)); g.setAttribute('aS', new T.Float32BufferAttribute(sA, 1)); }
      ch.reverse(); g.setIndex(ch); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { ch.reverse(); g.setIndex(ch); g.computeVertexNormals(); }
      hinh.push(g); const q = new T.Mesh(g, m); q.receiveShadow = true; return q;
    }
    const chon = [];
    Object.keys(MAU).forEach(id => { const t = gachBong(id), k = matVong(CHO[id].g[0], CHO[id].g[1], .1, 1, SAN, vaMau(new T.MeshStandardMaterial({ map: t, roughness: .5 }))); k.userData.phong = id; nha.add(k); chon.push(k); });
    nha.add(matVong(82, 98, .1, 1.04, SAN, mau(0xFFF0D2)));                 // lối vào
    nha.add(matVong(0, 360, .02, .1, SAN + .02, GO, { k: 1 }));              // hiên gỗ quanh hồ
    // mặt hồ và vài gợn nước quanh núm
    { const g = new T.CircleGeometry(1, 48); g.rotateX(-Math.PI / 2); hinh.push(g); const k = new T.Mesh(g, NUOC); k.scale.set(AT * 1.03, 1, BT * 1.04); k.position.y = .045; k.receiveShadow = true; nha.add(k); }
    [[3.35, .05], [3.95, .035]].forEach(v => { const g = new T.RingGeometry(v[0], v[0] + v[1] * 2, 64, 1, 2.1, 2.2); g.rotateX(-Math.PI / 2); hinh.push(g); const k = new T.Mesh(g, mau(0xBFEDE6)); k.position.set(NUM, .06, 0); nha.add(k); });

    /* ---- tường ngoài: một vành trắng liền, chừa cửa trước ---- */
    const vanh = new T.Group(); nha.add(vanh);
    function tuongVanh(g0, g1) {
      const n = 96, vt = [], ch = [], a = .985, b = 1.045;
      for (let i = 0; i <= n; i++) { const g = g0 + (g1 - g0) * i / n, p = O(g, a), q = O(g, b), h = CAO(g); vt.push(q[0], 0, q[1], q[0], h, q[1], q[0], h, q[1], p[0], h, p[1], p[0], h, p[1], p[0], 0, p[1]); }
      for (let i = 0; i < n; i++) for (const j of [0, 2, 4]) { const u = i * 6 + j, v = u + 6; ch.push(u, u + 1, v, v, u + 1, v + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(vt, 3)); g.setIndex(ch); g.computeVertexNormals(); hinh.push(g);
      const k = new T.Mesh(g, TRANG); k.castShadow = k.receiveShadow = true; vanh.add(k);
    }
    tuongVanh(96, 444);
    // hai đầu tường ở cửa: trụ tròn trắng
    [84, 96].forEach(g => { const p = O(g, 1.015), c = new T.CylinderGeometry(.42, .42, CAO(g) + .5, 24); hinh.push(c); const k = new T.Mesh(c, TRANG); k.position.set(p[0], (CAO(g) + .5) / 2, p[1]); k.castShadow = true; vanh.add(k); });
    // nắp trắng: cùng vành tường thành chữ O dày của logo; lúc mở đầu nó rút dần ra tường, bắt đầu từ phía núm công tắc
    const mNap = new T.MeshStandardMaterial({ color: 0xFFFFFF, roughness: .7, side: T.DoubleSide }); vl.push(mNap);
    mNap.onBeforeCompile = s => { s.uniforms.uMo = moVong;
      s.vertexShader = 'attribute float aGoc; attribute float aS; varying vec2 vNap;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvNap = vec2(aGoc, aS);');
      s.fragmentShader = 'varying vec2 vNap; uniform float uMo;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (vNap.y < smoothstep(0.0, 1.0, (uMo - vNap.x * 0.55) / 0.45)) discard;'); };
    const nap = matVong(0, 360, .04, 1.03, g => CAO(g) - .01, mNap, { mo: true, k: 14 }); vanh.add(nap);

    /* ---- vách ngăn gạch thông gió ---- */
    const tGio = (() => { const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#FFF6E3'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'destination-out';
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(d => { g.beginPath(); g.ellipse(N / 2 + d[0] * 28, N / 2 + d[1] * 28, d[0] ? 24 : 15, d[0] ? 15 : 24, 0, 0, 7); g.fill(); }); [[0, 0], [N, 0], [0, N], [N, N]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 17, 0, 7); g.fill(); });
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; tex.push(t); return t; })();
    const GIO = vaMau(new T.MeshStandardMaterial({ map: tGio, alphaTest: .5, side: T.DoubleSide, roughness: .8 }));
    [33, 82, 98, 147, 213, 270, 327].forEach(g => { const a = O(g, .16), b = O(g, .985), dai = Math.hypot(b[0] - a[0], b[1] - a[1]), h = g > 180 ? 1.3 : .95;
      dat((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
        const n = Math.round(dai / .62), t = new T.PlaneGeometry(dai, h - .2); t.attributes.uv.array.forEach((v, i, m) => { m[i] = v * (i % 2 ? Math.round((h - .2) / .55) || 1 : n); }); them(t, GIO, 0, h / 2 + .02, .06); them(t.clone(), GIO, 0, h / 2 + .02, -.06);
        hop(dai, .12, .26, NGOC, 0, 0, 0); hop(dai + .1, .12, .3, NGOC, 0, h - .08, 0);
      }, -.35);
      datO(g, .1, 0, () => { tru(.17, .2, 1.75, CAM, 0, 0, 0); tru(.26, .26, .1, VANG, 0, 0, 0); cau(.3, SANG, 0, 1.98, 0); tru(.2, .2, .07, GO_DAM, 0, 1.7, 0); }, -.3); });
    // chân tường mỗi phòng một dải màu; cửa sổ là chữ O công tắc
    Object.keys(MAU).forEach(id => { const [g0, g1] = CHO[id].g, n = Math.ceil((g1 - g0) / 5), m = mau(parseInt(MAU[id][1].slice(1), 16)); for (let i = 0; i < n; i++) { const a = O(g0 + (g1 - g0) * i / n, .972), b = O(g0 + (g1 - g0) * (i + 1) / n, .972);
      dat((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]), () => hop(Math.hypot(b[0] - a[0], b[1] - a[1]) + .06, .5, .1, m, 0, 0, 0), -.4); } });
    [205, 222, 237, 253, 287, 303, 318, 335].forEach(g => { const p = O(g, .97), a = O(g - 1, .97), b = O(g + 1, .97), r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
      dat(p[0], p[1], r, () => { const y = CAO(g) * .66; const v = them(new T.TorusGeometry(.5, .13, 10, 32), CAM, 0, y, .02); v.scale.set(1.35, 1, .7); const k = them(new T.CircleGeometry(.5, 28), MAN, 0, y, .03); k.scale.x = 1.35; k.castShadow = false; cau(.17, KEM, .28, y, .08); }, -.1); });
    // dây đèn lồng căng dọc tường sau, mỗi lồng treo ở khoảng trống giữa hai cửa sổ
    { const LONG = [229.5, 245, 261.5, 278.5, 295, 310.5], cao = g => CAO(g) - .22 - .16 * Math.abs(Math.sin((g - 214) * Math.PI / 16)), diem = [];
      for (let g = 214; g <= 326; g += 2) { const p = O(g, .955); diem.push(new T.Vector3(p[0], cao(g), p[1])); }
      dat(0, 0, 0, () => them(new T.TubeGeometry(new T.CatmullRomCurve3(diem), 90, .025, 5), GO_DAM), 1.1);
      LONG.forEach((g, i) => datO(g, .955, 0, () => { const y = cao(g); tru(.02, .02, .22, GO_DAM, 0, y - .22, 0, 6); tru(.12, .12, .06, GO_DAM, 0, y - .27, 0, 12); const l = cau(.27, [SANG, mau(0xFF8A4C, .5, .7), mau(0xF58AA8, .5, .6)][i % 3], 0, y - .48, 0); l.scale.y = .85; tru(.1, .1, .05, GO_DAM, 0, y - .75, 0, 12); }, .25)); }

    /* ---- đồ đạc dùng chung ---- */
    const cay = (x, z, c) => dat(x, z, x, () => { c = c || 1; tru(.36 * c, .24 * c, .5 * c, NGOC, 0, 0, 0); tru(.38 * c, .38 * c, .08 * c, KEM, 0, .44 * c, 0); for (let i = 0; i < 7; i++) { const a = i * .9, l = them(new T.SphereGeometry(.5 * c, 10, 6), i % 2 ? LA : LA_DAM, Math.cos(a) * .3 * c, (.95 + i % 3 * .16) * c, Math.sin(a) * .3 * c); l.scale.set(.3, 1.05, .12); l.rotation.set(Math.sin(a) * .7, -a, -Math.cos(a) * .7); } });
    const denNon = (x, z) => dat(x, z, 0, () => { tru(.05, .05, 2.35, GO_DAM, 0, 0, 0, 8); tru(.3, .34, .08, GO_DAM, 0, 0, 0); const n = them(new T.ConeGeometry(.82, .56, 28), mau(0xF7DFA6, .8, .28), 0, 2.45, 0); n.castShadow = true; tru(.78, .78, .03, SANG, 0, 2.15, 0, 28); tru(.09, .09, .06, CAM, 0, 2.7, 0, 10); }, .35);
    const ghe = (x, z, xoay, m) => dat(x, z, xoay, () => { tru(.44, .4, .16, m, 0, .46, 0, 24); const l = them(new T.TorusGeometry(.42, .09, 8, 20, Math.PI), m, 0, .92, -.02); l.rotation.set(Math.PI / 2, 0, Math.PI); [-1, 0, 1].forEach(i => tru(.04, .04, .4, KEM, Math.sin(i) * .4, .56, -Math.cos(i) * .4, 6)); tru(.07, .3, .46, GO_DAM, 0, 0, 0); });
    const manHinh = (x, y, z, xoay) => { const g = nhom, k = new T.Group(); k.position.set(x, y, z); k.rotation.y = xoay || 0; g.add(k); nhom = k; hop(1.05, .7, .1, KEM, 0, .2, 0, .14); hop(.88, .54, .03, MAN, 0, .28, .05, .1); hop(.12, .22, .1, KEM, 0, 0, 0); tru(.24, .26, .05, KEM, 0, 0, 0); nhom = g; };
    // bàn hình hạt đậu bo tròn, chân sơn mài đỏ
    const ban = (w, d, m) => { hop(w, .14, d, m || KEM, 0, .8, 0, d * .48); hop(w - .16, .06, d - .16, CAM, 0, .75, 0, d * .42); [-1, 1].forEach(i => tru(.13, .22, .76, LAC, i * (w / 2 - .5), 0, 0, 16)); };
    const tham = (x, z, r, m, vien, k) => dat(x, z, 0, () => { [[1, vien, .03], [.86, m, .045], [.5, vien, .055], [.42, m, .065]].forEach(v => { const c = tru(r * v[0], r * v[0], v[2], v[1], 0, 0, 0, 44); c.scale.z = k || .72; c.castShadow = false; }); }, -.1);
    const keSach = (x, z, xoay, w, tang) => dat(x, z, xoay, () => {
      const h = tang * .62 + .1; hop(w, h, .08, NGOC, 0, 0, -.22); [-1, 1].forEach(i => hop(.12, h + .1, .56, LAC, i * w / 2, 0, 0, .05)); for (let i = 0; i <= tang; i++) hop(w, .08, .5, LAC, 0, i * .62, 0);
      for (let i = 0; i < tang; i++) { let u = -w / 2 + .14, k = i * 3; while (u < w / 2 - .22) { const r = .1 + (k * 7 % 4) * .025, c = .36 + (k * 5 % 4) * .035; if (k % 9 !== 7) hop(r, c, .32, SACH[(k * 3 + i) % 7], u + r / 2, i * .62 + .08, .02); u += r + .018; k++; } }
    });

    /* ---- hồ sen, đá bước, núm công tắc (trạm Lumina) ---- */
    const dong = [];
    [[-6.2, .4, .55], [-5.4, 1.7, .42], [-4.2, -2.4, .6], [-2.6, -3.2, .42], [-3.2, 2.9, .5], [-1.6, 1.4, .36], [-6.6, -1.2, .4], [-1.2, -1.8, .5], [7, 2.3, .34]].forEach((l, i) => dat(l[0], l[1], i, () => { const c = tru(l[2], l[2] * .9, .05, i % 2 ? LA : LA_DAM, 0, -.06, 0, 24); c.castShadow = false;
      if (i % 2 === 0) for (let k = 0; k < 11; k++) { const a = k * (k < 6 ? 1.047 : 1.257), r = k < 6 ? .2 : .1, q = them(new T.SphereGeometry(.17, 10, 8), k < 6 ? SEN : mau(0xFFD3DE), Math.cos(a) * r, .12 + (k < 6 ? 0 : .07), Math.sin(a) * r); q.scale.set(.42, 1.1, .2); q.rotation.set(Math.sin(a) * .65, -a + Math.PI / 2, -Math.cos(a) * .65); } }));
    [[.2, 4.7], [.7, 3.4], [1.5, 2.3]].forEach(p => dat(p[0], p[1], 0, () => tru(.55, .6, .12, KEM, 0, -.08, 0, 24)));
    const num = new T.Group(); num.position.x = NUM; nha.add(num); nhom = num;
    { const v = new T.CylinderGeometry(2.85, 3, .42, 64); hinh.push(v); const k = new T.Mesh(v, TRANG); k.position.y = .22; k.castShadow = k.receiveShadow = true; k.userData.phong = 'lumina'; chon.push(k); num.add(k); }
    const sen = new T.Group(); num.add(sen); nhom = sen;
    tru(2.55, 2.55, .02, NGOC, 0, .43, 0, 56); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = tru(.62, .62, .02, i % 2 ? VANG : CAM, Math.sin(a) * 1.75, .445, Math.cos(a) * 1.75, 24); c.scale.set(.46, 1, 1.15); c.rotation.y = a; } tru(1.02, 1.02, .02, KEM, 0, .46, 0, 40);
    { const v = them(new T.TorusGeometry(2.7, .055, 8, 64), SANG, 0, .46, 0); v.rotation.x = Math.PI / 2; }

    /* ---- rạch nước chở thuyền giấy vào từng phòng ---- */
    RACH.forEach(r => { const a = O(r[1], 0), b = O(r[1], r[2]), d = Math.hypot(b[0] - a[0], b[1] - a[1]); dat((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
      const q = [hop(d, .035, .74, KEM, 0, 0, 0), tru(.74, .74, .045, KEM, d / 2, 0, 0, 32), hop(d + .1, .055, .52, NUOC, 0, 0, 0), tru(.6, .6, .062, NUOC, d / 2, 0, 0, 32)]; q.forEach(k => { k.castShadow = false; }); }, -.2); });
    function thuyen() {   // hình thuyền giấy gấp, mũi quay theo chiều +x
      const D = [[-.42, .2, 0], [.42, .2, 0], [-.2, 0, 0], [.2, 0, 0], [0, .17, .19], [0, .17, -.19], [0, .46, 0]], M = [[0, 2, 4], [2, 3, 4], [3, 1, 4], [0, 5, 2], [2, 5, 3], [3, 5, 1], [4, 6, 5], [4, 5, 6], [0, 4, 6], [1, 6, 4], [0, 6, 5], [1, 5, 6]], v = [];
      M.forEach(t => t.forEach(i => v.push(...D[i]))); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); g.scale(1.45, 1.45, 1.45); return g;
    }

    /* ---- CEO: phòng chiến lược ---- */
    let kim; dat(-5.3, -8.5, 0, () => { tru(1.45, 1.45, .13, LAC, 0, .82, 0, 44); tru(.24, .6, .82, GO_DAM, 0, 0, 0); tru(1.24, 1.24, .03, KEM, 0, .95, 0, 44); tru(.8, .8, .03, NGOC_NHAT, 0, .96, 0, 40);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; hop(.1, .03, i % 2 ? .1 : .26, DEN, Math.sin(a) * 1.02, .97, Math.cos(a) * 1.02).rotation.y = a; }
      kim = new T.Group(); kim.position.y = 1.04; const g = nhom; g.add(kim); nhom = kim; [[CAM, 1], [DEN, -1]].forEach(k => { const c = them(new T.ConeGeometry(.15, .8, 4), k[0], 0, 0, k[1] * .4); c.rotation.x = k[1] * Math.PI / 2; }); nhom = g; });
    dong.push({ m: kim, quay: .5 });
    ghe(-3.3, -8.6, -Math.PI / 2, CAM); ghe(-5.4, -10.5, 0, CAM); ghe(-7.1, -9.7, .8, CAM); denNon(-1.3, -7.6); keSach(-9.8, -9.6, .72, 2.2, 3); cay(-12.2, -7.2, 1);
    /* ---- CFO: két và sổ sách ---- */
    dat(9.7, -9.4, -.55, () => { hop(2.3, 2.5, 1.4, NGOC, 0, 0, 0, .4); const c = tru(.86, .86, .16, KEM, 0, 0, 0, 36); c.rotation.x = Math.PI / 2; c.position.set(0, 1.28, .74); them(new T.TorusGeometry(.46, .07, 8, 28), VANG, 0, 1.28, .88); for (let i = 0; i < 3; i++) hop(.95, .08, .08, VANG, 0, 1.24, .86).rotation.z = i * Math.PI / 3; cau(.15, CAM, 0, 1.28, .92); });
    dat(7.6, -6.9, -.1, () => { ban(2.7, 1.2); manHinh(-.55, .94, -.1, .15); hop(.5, .06, .66, NGOC_NHAT, .45, .94, .05, .05); for (let i = 0; i < 6; i++) cau(.055, i % 2 ? CAM : LAC, .34 + (i % 3) * .12, 1.02, -.08 + Math.floor(i / 3) * .2); }); ghe(7.5, -8.3, 0, NGOC);
    [[11.7, -7.4, 5], [12.4, -7.1, 3], [11.3, -6.6, 7], [12, -6.5, 4]].forEach(c => dat(c[0], c[1], 0, () => { for (let i = 0; i < c[2]; i++) tru(.3, .3, .1, i % 2 ? VANG : mau(0xFFC85A, .4), (i % 3 - 1) * .02, i * .11, 0, 22); }));
    keSach(4.2, -11.8, -.14, 1.9, 3); denNon(5.2, -8.2); cay(6.6, -11.3, .9);
    /* ---- CMO: studio thị trường ---- */
    const cot = []; dat(-12.9, -4.6, .18, () => { hop(3.5, 1.8, .14, DEN, 0, .5, 0, .3); [-1.2, 1.2].forEach(x => tru(.07, .1, .6, LAC, x, 0, 0, 10)); [.55, .9, .7, 1.25].forEach((h, i) => { const c = hop(.42, h, .07, [NGOC_NHAT, SEN, VANG, CAM][i], -1.1 + i * .73, .7, .11); cot.push({ m: c, h, pha: i }); }); });
    cot.forEach(c => dong.push({ m: c.m, cot: c.h, y0: .7, pha: c.pha }));
    dat(-10.9, -1.7, 2.6, () => { [0, 2.1, 4.2].forEach(a => { const c = tru(.04, .04, 1.35, LAC, Math.sin(a) * .28, 0, Math.cos(a) * .28, 6); c.rotation.set(-Math.cos(a) * .4, 0, Math.sin(a) * .4); }); hop(.82, .56, .56, KEM, 0, 1.25, 0, .16); const k = tru(.2, .24, .34, NGOC, 0, 0, 0); k.rotation.x = Math.PI / 2; k.position.set(0, 1.53, .42); cau(.13, CAM, .22, 1.88, 0); [-.2, .16].forEach(x => { const c = tru(.17, .17, .1, DEN, 0, 0, 0); c.rotation.z = Math.PI / 2; c.position.set(0, 1.95, x); }); });
    dat(-15.3, -.6, Math.PI / 2, () => { ban(2.3, 1); manHinh(-.35, .94, -.05); const l = them(new T.ConeGeometry(.24, .5, 20, 1, true), CAM, .65, 1.15, 0); l.rotation.z = 1.2; cau(.1, LAC, .85, 1.08, 0); }); ghe(-14.1, -.7, -Math.PI / 2, VANG);
    denNon(-15.5, 2.1); cay(-13.2, 5, .95);
    /* ---- COO: xưởng đất sét ---- */
    dat(13.3, -1.2, 0, () => { hop(4.9, .5, 1.05, NGOC, 0, .12, 0, .5); hop(4.7, .06, .82, DEN, 0, .62, 0, .4); [-1.9, -.65, .65, 1.9].forEach(x => { const c = tru(.17, .17, 1.12, VANG, 0, 0, 0, 14); c.rotation.x = Math.PI / 2; c.position.set(x, .36, 0); }); });
    const hang = new T.Group(); hang.position.set(13.3, SAN, -1.2); hang.userData.som = 0; nha.add(hang); mon.push(hang);
    [DAT, KEM, CAM, SEN].forEach((m, i) => { const g = new T.Group(); hang.add(g); nhom = g; tru(.2, .27, .36, m, 0, .68, 0); const v = them(new T.TorusGeometry(.2, .06, 8, 18), m, 0, 1.06, 0); v.rotation.x = Math.PI / 2; if (i % 2) cau(.13, VANG, 0, 1.18, 0); g.traverse(k => { k.castShadow = false; }); dong.push({ m: g, chay: i / 4, x0: -2.1, dai: 4.2 }); });
    dat(13.5, -5.2, -.3, () => { const v = them(new T.SphereGeometry(1.15, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), DAT, 0, .35, 0); v.scale.set(1, 1.15, .95); tru(1.16, 1.2, .35, LAC, 0, 0, 0, 32); tru(.2, .28, .7, LAC, .3, 1.45, -.2); const c = cau(.5, mau(0xFFA24C, .5, 1), 0, .7, .78); c.scale.set(1, .95, .35); });   // lò nung tròn
    dat(10.4, -4.3, .35, () => { [0, .7, 1.4].forEach(y => hop(2.4, .1, .6, LAC, 0, y + .12, 0, .2)); [-1.1, 1.1].forEach(x => tru(.07, .07, 1.7, GO_DAM, x, 0, 0, 10)); for (let i = 0; i < 9; i++) { const m = [DAT, CAM, KEM, NGOC, VANG][i % 5], x = -.75 + (i % 3) * .75, y = .22 + Math.floor(i / 3) * .7; tru(.12 + i % 2 * .06, .2, .22, m, x, y, 0); tru(.15, .1, .1, m, x, y + .22, 0); } });
    dat(14.5, 3.4, .5, () => { [[-.42, -.32, 0], [.42, -.32, 0], [0, .38, 0], [0, -.05, .62]].forEach((c, i) => { hop(.78, .6, .66, [VANG, CAM, NGOC, SEN][i], c[0], c[2], c[1], .14); hop(.12, .62, .68, KEM, c[0], c[2], c[1]); }); });
    dat(12.6, 5, 0, () => { tru(.66, .66, .1, KEM, 0, .7, 0, 28); tru(.14, .36, .7, LAC, 0, 0, 0); tru(.3, .36, .3, DAT, 0, .8, 0); tru(.2, .3, .24, DAT, 0, 1.1, 0); }); denNon(15.6, 1.2);
    /* ---- Thư ký: văn thư – pháp chế ---- */
    [.36, .5, .64].forEach((s, i) => { const p = O(147, s); dat(p[0] + .4, p[1] + .66, .56, () => { hop(1.1, 1.35, .8, [SEN, KEM, SEN][i], 0, 0, 0, .18); [.14, .72].forEach(y => { hop(.86, .46, .06, i % 2 ? SEN : KEM, 0, y, .39, .1); cau(.06, CAM, 0, y + .24, .47); }); }); });
    dat(-8.6, 9.9, .06, () => { ban(3, 1.25); manHinh(.62, .94, -.1, -.1); [CAM, NGOC, VANG].forEach((m, i) => hop(.62, .08, .8, m, -.9, .94 + i * .08, 0, .05)); tru(.13, .17, .1, LAC, -.1, .94, .25); tru(.05, .07, .2, LAC, -.1, 1.04, .25); cau(.1, CAM, -.1, 1.28, .25); }); ghe(-8.5, 8.5, 0, NGOC);
    dat(-12.2, 8.1, .8, () => { hop(1.15, .75, .9, KEM, 0, .5, 0, .24); hop(1.05, .5, .8, NGOC, 0, 0, 0, .2); hop(.66, .03, .5, mau(0xFFFFFF), 0, 1.25, .2); cau(.07, LA, .38, 1.2, .38); }); denNon(-6.9, 7.3); cay(-5.6, 12.4, .85);
    /* ---- Thầy Tu Phan: phòng cố vấn học thuật ---- */
    { const p = O(33, .5); dat(p[0] - .35, p[1] + .6, -.56, () => { hop(3, 1.45, .14, LAC, 0, .62, 0, .3); hop(2.74, 1.2, .05, mau(0xFFFFFF, .4), 0, .75, .07, .22); [[.9, NGOC], [.65, NGOC], [1.05, CAM]].forEach((v, i) => hop(v[0], .07, .03, v[1], -.72 + i * .05, 1.68 - i * .24, .12)); [.3, .5, .4, .72].forEach((h, i) => hop(.18, h, .03, i === 3 ? CAM : NGOC_NHAT, .32 + i * .27, .9, .12)); [-1, 1].forEach(x => tru(.07, .1, .64, GO_DAM, x, 0, 0, 10)); }); }
    { const p = O(33, .84); keSach(p[0] - .3, p[1] + .5, -.56, 1.9, 3); }
    tham(5.4, 10.4, 2.5, mau(0x0E7C6B), mau(0xFDB33F)); dat(5.5, 10.2, 0, () => { ban(2.8, 1.25, KEM); [-.45, .25].forEach(x => hop(.66, .07, .5, NGOC_NHAT, x, .94, .1, .04)); hop(.06, .09, .5, CAM, -.1, .94, .1); [LAC, CAM, LA].forEach((m, i) => hop(.6, .12, .42, m, .95, .94 + i * .12, -.1)); }); ghe(5.4, 11.7, Math.PI, LAC); ghe(5.6, 8.9, 0, CAM);
    dat(11.6, 8.7, .4, () => { tru(.3, .38, .1, LAC, 0, 0, 0); tru(.06, .06, .5, VANG, 0, .1, 0, 8); cau(.5, mau(0x2FA3B5), 0, 1.08, 0); [[.3, .2, .3], [-.3, .05, .3], [0, -.25, .35], [.35, 0, -.2]].forEach(c => { const k = cau(.2, LA, c[0], 1.08 + c[1], c[2]); k.scale.set(1, .8, .5); k.lookAt(0, 1.08, 0); }); const v = them(new T.TorusGeometry(.6, .045, 6, 32), VANG, 0, 1.08, 0); v.rotation.z = .4; });
    denNon(3, 7.4); cay(8, 11.6, .8);
    /* ---- dừa ngoài sân ---- */
    [[-19.5, -9.5, 1.15], [-16.6, -13.6, .95], [19.6, -9.8, 1.1], [16.8, -14, .9], [-20.8, 5.5, .9], [20.8, 6, .95]].forEach((p, i) => dat(p[0], p[1], i * 1.3, () => { const c = p[2]; let x = 0; for (let k = 0; k < 5; k++) { x += .05 * k; const t = tru((.2 - k * .015) * c, (.25 - k * .015) * c, .8 * c, k % 2 ? GO : GO_DAM, x * c, k * .74 * c, 0, 12); t.rotation.z = -.06 * k; }
      for (let k = 0; k < 9; k++) { const a = k * Math.PI * 2 / 9, tang = k % 2; const l = them(new T.SphereGeometry(1, 12, 6), tang ? LA : LA_DAM, (x + Math.cos(a) * .95) * c, (3.85 + tang * .22) * c, Math.sin(a) * .95 * c); l.scale.set(1.15 * c, .09 * c, .3 * c); l.rotation.set(0, -a, -.38 + tang * .3); l.rotation.order = 'YXZ'; } [0, 2, 4].forEach(a => cau(.2 * c, CAM, (x + Math.cos(a) * .25) * c, 3.55 * c, Math.sin(a) * .25 * c)); }, .5));

    /* ---- sân: xanh ngọc của logo, khắc vòng trống đồng quanh chữ O ---- */
    const W = 72, H = 60, P = o.nho ? 22 : 34, giay = document.createElement('canvas'); giay.width = W * P; giay.height = H * P;
    const tGiay = new T.CanvasTexture(giay); tGiay.colorSpace = T.SRGBColorSpace; tGiay.anisotropy = 8; tex.push(tGiay);
    function veNen() {
      const g = giay.getContext('2d'), X = v => (v + W / 2) * P, Z = v => (v + H / 2) * P, V = Math.PI * 2;
      g.fillStyle = '#0F5C4E'; g.fillRect(0, 0, giay.width, giay.height);
      const vong = (s, net, m) => { g.strokeStyle = m; g.lineWidth = net * P; g.beginPath(); g.ellipse(X(0), Z(0), (AT + (AN - AT) * s) * P, (BT + (BN - BT) * s) * P, 0, 0, V); g.stroke(); };
      const SANG1 = 'rgba(255,214,140,.30)', SANG2 = 'rgba(127,211,196,.26)';
      const hang = (s, n, ve) => { for (let i = 0; i < n; i++) { const p = O(i * 360 / n, s), q = O(i * 360 / n + .5, s); g.save(); g.translate(X(p[0]), Z(p[1])); g.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); ve(i); g.restore(); } };
      vong(1.14, .06, SANG1); vong(1.32, .06, SANG1); g.fillStyle = SANG1; hang(1.23, 120, () => { g.beginPath(); g.moveTo(-.32 * P, .3 * P); g.lineTo(0, -.32 * P); g.lineTo(.32 * P, .3 * P); g.fill(); });          // răng cưa
      vong(1.62, .05, SANG2); g.strokeStyle = SANG2; g.lineWidth = .07 * P; hang(1.47, 84, () => { g.beginPath(); g.arc(0, 0, .3 * P, 0, V); g.stroke(); g.beginPath(); g.arc(0, 0, .08 * P, 0, V); g.stroke(); });   // vòng tròn chấm giữa
      g.fillStyle = SANG1; hang(1.86, 26, () => { g.beginPath(); g.moveTo(-1.5 * P, 0); g.quadraticCurveTo(-.4 * P, -.34 * P, .5 * P, -.1 * P); g.lineTo(1.7 * P, -.06 * P); g.lineTo(.5 * P, .16 * P); g.quadraticCurveTo(-.3 * P, .3 * P, -1.5 * P, 0); g.fill(); g.beginPath(); g.moveTo(-.3 * P, -.1 * P); g.lineTo(-.95 * P, -.95 * P); g.lineTo(.3 * P, -.14 * P); g.fill(); g.beginPath(); g.moveTo(-.2 * P, .1 * P); g.lineTo(-.7 * P, .8 * P); g.lineTo(.3 * P, .12 * P); g.fill(); });   // chim bay
      vong(2.1, .06, SANG1); vong(2.18, .06, SANG1);
      // thảm chào trước cửa
      g.fillStyle = '#E8762D'; const r = .95 * P, x0 = X(-4.4), z0 = Z(15), w = 8.8 * P; g.beginPath(); g.arc(x0 + r, z0 + r, r, Math.PI / 2, Math.PI * 1.5); g.arc(x0 + w - r, z0 + r, r, -Math.PI / 2, Math.PI / 2); g.fill();
      g.fillStyle = '#FFF6E3'; g.font = '800 ' + .92 * P + 'px "Be Vietnam Pro",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BẬT NGHIỆP', X(-.8), z0 + r * 1.06); g.beginPath(); g.arc(x0 + w - r, z0 + r, .68 * P, 0, V); g.fill();
      tGiay.needsUpdate = true;
    }
    veNen();
    const to = new T.PlaneGeometry(W, H); to.rotateX(-Math.PI / 2); hinh.push(to); const sanM = new T.Mesh(to, vaMau(new T.MeshStandardMaterial({ map: tGiay, roughness: .95 }))); sanM.receiveShadow = true; scene.add(sanM);
    const xaG = new T.PlaneGeometry(500, 500); xaG.rotateX(-Math.PI / 2); hinh.push(xaG); const xaM = vaMau(new T.MeshStandardMaterial({ color: NGOC_NEN, roughness: .95 })); const xa = new T.Mesh(xaG, xaM); xa.position.y = -.03; xa.receiveShadow = true; scene.add(xa);
    // vòng sáng nháy ra khi công tắc «tách»
    const lanG = new T.RingGeometry(.93, 1, 72); lanG.rotateX(-Math.PI / 2); hinh.push(lanG); const lanM = new T.MeshBasicMaterial({ color: 0xFFC35A, transparent: true, depthWrite: false, depthTest: false }); vl.push(lanM); const lan = new T.Mesh(lanG, lanM); lan.position.set(NUM, 3.2, 0); lan.renderOrder = 3; scene.add(lan);

    /* ---- ánh sáng cuối chiều ---- */
    const troi = new T.HemisphereLight(0xFFF1DE, 0x6FA68F, 1.6), nang = new T.DirectionalLight(0xFFE6C6, 2.3);
    nang.position.set(-19, 24, 13); nang.castShadow = true; nang.shadow.mapSize.set(o.nho ? 1024 : 2048, o.nho ? 1024 : 2048);
    const kb = nang.shadow.camera; kb.left = -26; kb.right = 26; kb.top = 24; kb.bottom = -24; kb.far = 80; nang.shadow.bias = -.001; nang.shadow.normalBias = .09; scene.add(troi, nang, nang.target);

    /* ---- gộp khối: mỗi món còn một khối cho mỗi màu (lúc bật lên), và cả nhà gộp theo màu khi đứng yên, để điện thoại vẽ ít lượt ---- */
    nha.updateMatrixWorld(true);
    const khoiCua = g => { const ds = []; (function di(k) { if (k.userData.rieng) return; if (k.isMesh) ds.push(k); k.children.forEach(di); })(g); return ds; };
    function gop(ds, nghich) {
      const theo = new Map(); ds.forEach(k => { const c = k.castShadow ? 1 : 0, ma = k.material.uuid + c; if (!theo.has(ma)) theo.set(ma, []); theo.get(ma).push(k); });
      return [...theo.values()].map(ks => {
        const m = ks[0].material, co = ['position', 'normal'].concat(m.map ? ['uv'] : []), g = new T.BufferGeometry();
        const ge = ks.map(k => (k.geometry.index ? k.geometry.toNonIndexed() : k.geometry.clone()).applyMatrix4(new T.Matrix4().multiplyMatrices(nghich, k.matrixWorld)));
        co.forEach(t => { const so = t === 'uv' ? 2 : 3, a = new Float32Array(ge.reduce((n, q) => n + q.attributes[t].array.length, 0)); let i = 0; ge.forEach(q => { a.set(q.attributes[t].array, i); i += q.attributes[t].array.length; }); g.setAttribute(t, new T.BufferAttribute(a, so)); });
        hinh.push(g); const k = new T.Mesh(g, m); k.castShadow = ks[0].castShadow; k.receiveShadow = true; return k;
      });
    }
    dong.forEach(b => { b.m.userData.rieng = true; });
    const yen = new T.Group(); scene.add(yen); gop(mon.flatMap(khoiCua), new T.Matrix4()).forEach(k => yen.add(k));
    mon.concat([sen]).forEach(g => { const cu = khoiCua(g), moi = gop(cu, g.matrixWorld.clone().invert()); cu.forEach(k => k.removeFromParent()); moi.forEach(k => { k.userData.tinh = true; g.add(k); }); });

    /* ---- màn mở đầu: đặt cả căn nhà ở giây t; t lớn (99) là trạng thái thường ---- */
    mon.forEach(g => { const p = g.position, goc = Math.atan2(p.z / BN, p.x / AN) / RAD; g.userData.t = 2.75 + xaNum(goc) * 1.35 + Math.hypot(p.x / AN, p.z / BN) * .25 + g.userData.som; });
    function datMoDau(t) {
      const xong = t >= 90, tr = kep((t - .9) / .55), e = tr * tr * (3 - 2 * tr);
      num.position.x = -NUM + 2 * NUM * (e + (t > 1.3 && t < 2 ? Math.sin((t - 1.3) * 16) * Math.exp(-(t - 1.3) * 7) * .05 : 0)); sen.visible = t > 1.5;
      quet.value = t < 1.45 ? -3 : t < 60 ? (t - 1.45) * 11 : 99; moVong.value = kep((t - 1.9) / 2); nap.visible = t < 4;
      vanh.scale.y = .3 + .7 * em((t - 2) / 1.8);
      const l = kep((t - 1.45) / 1); lan.visible = l > 0 && l < 1; lan.scale.setScalar(3 + l * 19); lanM.opacity = (1 - l) * .9;
      yen.visible = xong;
      mon.forEach(g => { const s = nay((t - g.userData.t) / .65), c = Math.max(s, .001); g.scale.setScalar(xong ? 1 : c); g.visible = xong || s > .001; g.children.forEach(k => { if (k.userData.tinh) k.visible = !xong; }); });
    }
    datMoDau(99);
    return { chon, dong, nenTroi: NGOC_NEN, thuyen, veNen, datMoDau, DAI: 7.4, NGUOI: 4.9, CHU: 6.3, KHUNG: [(AN + 1.2) * 2, (BN + 1.6) * 2],
      dispose() { hinh.forEach(g => g.dispose()); vl.forEach(m => m.dispose()); tex.forEach(t => t.dispose()); nang.shadow.dispose(); } };
  }
  window.BizOnNhaBatNghiep = { dung, CHO, LOI, SAN, em, nay };
})();
