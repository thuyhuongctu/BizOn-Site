/* BizOn — Sa bàn văn phòng 3D cho trang «Văn phòng của đội» (van-phong-doi.html).
 * Nhìn từ trên xuống: năm nhân vật và hai cố vấn, mỗi người một phòng, các phòng nối về trạm Lumina ở giữa bằng lối đi có đường sáng,
 * chấm sáng chạy dọc lối đi cho thấy việc đang chuyển giữa các phòng.
 * Nhân vật là ẢNH GỐC trong game (assets/character/solid/*-tex.webp) dựng đứng, luôn quay về máy quay; không dựng mô hình mới.
 * Cần js/vendor/three.min.js (THREE toàn cục). Dùng: BizOnVanPhong.mount(canvas, { onPick(id) {} }) → { dispose() }.
 * Bấm vào một phòng gọi onPick(id). Kéo ngang để xoay. prefers-reduced-motion: đứng yên, không tự xoay, chấm sáng không chạy.
 * Chỉ vẽ khi canvas đang trong khung nhìn và thẻ đang mở.
 * 29/12/2026: riêng đội Bật Nghiệp có tòa văn phòng vẽ lại ở js/van-phong-bat-nghiep.js (tệp ấy thiếu thì vẽ kiểu cũ) và màn mở đầu
 * «logo công tắc bật lên thành văn phòng»: mount(canvas, { moDau: true, onMoDau(dangChay) {} }) → { xemMoDau(), boMoDau() }. */
(function () {
  'use strict';
  // Ảnh tính từ gốc website (theo chỗ của chính tệp này), nên trang nằm trong thư mục con như durian-passport/ cũng tải đúng.
  const GOC_WEB = typeof document !== 'undefined' && document.currentScript && document.currentScript.src ? new URL('../', document.currentScript.src).href : '';
  const IMG = id => GOC_WEB + 'assets/character/solid/' + id + '.webp';
  // Tranh động «đứng thở» (cùng bộ tờ sprite với Bến BizOn, assets/character/tranh-dong/): ảnh gốc hiện trước, tờ sprite tải xong
  // thì thay vào đúng chỗ; tải hỏng hay «giảm chuyển động» thì giữ ảnh gốc. Thở tại chỗ, không nhún nhảy (chị dặn 14/11/2026).
  // 25/12/2026: đổi sang các tờ đã vá (vệt bóng sót dưới chân, mảng bóng cạnh giày Lumina, tờ đứng thầy Tu cùng cỡ với tờ đi).
  const TD = { ceo: 'ceo-dung-v3', cfo: 'cfo-dung-v3', cmo: 'cmo-dung-v3', coo: 'coo-dung-v3', sec: 'sec-dung-v3', lumina: 'lumina-dung-v2', thaytu: 'tu-dung-v4' };
  const TD_DIR = GOC_WEB + 'assets/character/tranh-dong/';
  const khungCua = (j, k) => { const K = j.khung; if (!j.quaLai || K < 3) return ((k % K) + K) % K; const m = k % (2 * K - 2); return m < K ? m : 2 * K - 2 - m; };
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'vi');

  // Toạ độ (x, z) trên sàn; w × d là cỡ phòng. mau: màu sàn phòng (bộ màu đất sét), sang: màu viền sáng.
  const PHONG = [
    { id: 'lumina', giua: true, do: 'vong', x: 0, z: 0, w: 6, d: 6, mau: 0xF3E6CF, sang: 0x7FD3DC, anh: 'lumina-tex-v2', tl: 218 / 720,
      ten: { vi: 'Trạm Lumina', en: 'Lumina hub' }, vai: { vi: 'Cố vấn học tập', en: 'Learning advisor' } },
    { id: 'ceo', do: 'ban-tron', x: -10, z: -7, w: 7, d: 5.5, mau: 0xD9F0F2, sang: 0x7FD3DC, anh: 'ceo-tex-v2', tl: 263 / 720,
      ten: { vi: 'Phòng chiến lược', en: 'Strategy room' }, vai: { vi: 'CEO Minh Long', en: 'CEO Minh Long' } },
    { id: 'cfo', do: 'ket', x: 10, z: -7, w: 7, d: 5.5, mau: 0xFFE6B8, sang: 0xFDA127, anh: 'cfo-tex-v2', tl: 233 / 720,
      ten: { vi: 'Két & sổ sách', en: 'Vault & ledgers' }, vai: { vi: 'CFO Thu Hà', en: 'CFO Thu Hà' } },
    { id: 'cmo', do: 'bang', x: -12, z: 4, w: 6.5, d: 5.5, mau: 0xFDE1CE, sang: 0xE8762D, anh: 'cmo-tex-v2', tl: 336 / 720,
      ten: { vi: 'Studio thị trường', en: 'Market studio' }, vai: { vi: 'CMO Mạnh Chi', en: 'CMO Mạnh Chi' } },
    { id: 'coo', do: 'bang-chuyen', x: 12, z: 4, w: 7.5, d: 5.5, mau: 0xDDF1E4, sang: 0xA9DCC4, anh: 'coo-tex-v2', tl: 245 / 720,
      ten: { vi: 'Xưởng đất sét', en: 'Clay workshop' }, vai: { vi: 'COO Bảo Ngọc', en: 'COO Bảo Ngọc' } },
    { id: 'sec', do: 'tu', x: -5, z: 11, w: 6.5, d: 5, mau: 0xF4E1E6, sang: 0xF4B6C2, anh: 'sec-tex-v2', tl: 257 / 720,
      ten: { vi: 'Văn thư – pháp chế', en: 'Records & compliance' }, vai: { vi: 'Thư ký Gia Hân', en: 'Secretary Gia Hân' } },
    { id: 'thaytu', do: 'bang-trang', cao: 4.3, x: 6, z: 11, w: 7, d: 5, mau: 0xFFF3DA, sang: 0xFFD58A, anh: 'tu-phan-tex-v4', tl: 333 / 720,
      ten: { vi: 'Phòng cố vấn học thuật', en: 'Academic advisor' }, vai: { vi: 'Thầy Tu Phan', en: 'Tu Phan' } },
  ];
  // Lối đi: từ trạm giữa ra từng phòng, gãy góc một lần (kiểu sơ đồ mạch) cho dễ đọc từ trên xuống.
  const LOI = [
    [[0, -3], [0, -7], [-6.5, -7]], [[0, -3], [0, -7], [6.5, -7]],
    [[-3, 0], [-6, 0], [-6, 4], [-8.75, 4]], [[3, 0], [6, 0], [6, 4], [8.25, 4]],
    [[-1.5, 3], [-1.5, 8.5], [-5, 8.5]], [[1.5, 3], [1.5, 8.5], [6, 8.5]],
  ];

  /* Trang của các game khác truyền danh sách phòng riêng (opts.phong) không kèm toạ độ: phòng đầu có giua: true
   * đặt ở giữa, các phòng còn lại xếp quanh một vòng elip; lối đi tự gãy góc một lần từ mép trạm giữa ra mép phòng. */
  function sapXep(ds) {
    const giua = ds.filter(p => p.giua), quanh = ds.filter(p => !p.giua), n = quanh.length;
    const rx = n > 7 ? 16.5 : 13.5, rz = n > 7 ? 12 : 10;
    giua.forEach(p => Object.assign(p, { x: 0, z: 0, w: p.w || 6, d: p.d || 6 }));
    quanh.forEach((p, i) => {
      const a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / n;
      Object.assign(p, { x: Math.round(Math.cos(a) * rx * 10) / 10, z: Math.round(Math.sin(a) * rz * 10) / 10, w: p.w || 6.4, d: p.d || 5.2 });
    });
    const loi = quanh.map(p => {
      const sx = Math.sign(p.x) || 1, sz = Math.sign(p.z) || 1;
      if (Math.abs(p.x) >= Math.abs(p.z)) {
        if (Math.abs(p.z) <= p.d / 2) return [[sx * 3, 0], [p.x - sx * p.w / 2, 0]];
        return [[sx * 3, 0], [p.x, 0], [p.x, p.z - sz * p.d / 2]];
      }
      if (Math.abs(p.x) <= p.w / 2) return [[0, sz * 3], [0, p.z - sz * p.d / 2]];
      return [[0, sz * 3], [0, p.z], [p.x - sx * p.w / 2, p.z]];
    });
    return loi;
  }

  /* Chủ đề theo từng game (opts.chuDe): trời, mặt sàn, lối đi, đế phòng và đồ trang trí quanh văn phòng.
   *   van-phong – Bật Nghiệp: văn phòng đêm, lưới sáng (như cũ)
   *   song      – Bến Phù Sa: chiều trên sông, phòng là bè gỗ trên cọc, cầu gỗ, hàng dừa, ghe trôi
   *   bien      – Hộ Chiếu Thương Hiệu: biển đêm có kinh vĩ tuyến, phòng là đảo cát, đường biển cam, tàu hàng
   *   vuon      – Hộ Chiếu Sầu Riêng: vườn cây, nền cỏ có luống, lối đất, cây sầu riêng, container lạnh */
  const CHU_DE = {
    'van-phong': { troi: ['#1A4A50', '#0B2E33'], suong: 0x0B2E33, san: 'luoi', sanMau: 0x12393F, loi: 0x2B5A60, vach: 0x7FD3DC,
                   cham: [0xFFF3DA, 0xFDA127], nen: 'khoi', vachPhong: 0xFFFBF4, troiSang: 0xFFF3DA, datSang: 0x0B2E33 },
    'song':      { troi: ['#F6C28B', '#E59A6A', '#3E7C80'], suong: 0x8DB3AE, san: 'nuoc', sanMau: 0x2F7F86, loi: 0xA8784E, vach: null,
                   cham: [0xFFD58A, 0xE8762D], nen: 'be', vachPhong: 0xD9B98A, troiSang: 0xFFE3C2, datSang: 0x2F7F86, trangTri: 'dua' },
    'bien':      { troi: ['#2A4F80', '#0E2440'], suong: 0x0E2440, san: 'bien', sanMau: 0x163B66, loi: null, vach: 0xFDA127,
                   cham: [0xFFF3DA, 0xFDA127], nen: 'dao', vachPhong: 0xFFFBF4, troiSang: 0xDDE8FF, datSang: 0x0E2440, trangTri: 'tau' },
    'vuon':      { troi: ['#D8EEF2', '#A9D6CB'], suong: 0xC4E2D8, san: 'co', sanMau: 0x7DAE66, loi: 0xC49A6C, vach: null,
                   cham: [0xFFF3DA, 0xE8762D], nen: 'luong', vachPhong: 0xEADFC8, troiSang: 0xFFF8E6, datSang: 0x5E8C4E, trangTri: 'vuon' },
  };

  /* Bảng tên phòng (sửa 25/12/2026). Trước đây bảng tên là sprite nằm trong cảnh 3D, cỡ tính theo đơn vị của cảnh:
   * trên điện thoại chữ chỉ còn 5–7 px, chữ dài bị ép hẹp (fillText có maxWidth), bảng đè lên đầu nhân vật và bị mép
   * canvas cắt. Nay bảng tên vẽ theo ĐIỂM ẢNH màn hình ở một lớp phủ riêng: cỡ chữ cố định (tên 14 px, dòng phụ 12 px;
   * cảnh nhỏ như trên điện thoại thì gọn lại còn dòng tên 11 px), khung bảng co theo bề rộng chữ.
   * Trả về { c: canvas đã vẽ, w, h: cỡ bảng theo điểm ảnh CSS, dong: từng dòng chữ kèm cỡ chữ và bề rộng đo được }. */
  const KIEU_CHU = '"Be Vietnam Pro", system-ui, sans-serif';
  function nhan(ten, vai, hex, gon, pr, toiDa) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    const kieu = d => d.dam + ' ' + d.co + 'px ' + KIEU_CHU, rong = (chu, dam, co) => { g.font = kieu({ dam, co }); return g.measureText(chu).width; };
    const dong = [];
    if (gon) {
      // tên quá dài so với canvas (gần nửa bề ngang) thì ngắt làm hai dòng ở dấu cách chia đều nhất, không ép hẹp chữ
      let ds = [ten];
      if (18 + rong(ten, 800, 11) + 9 > toiDa && ten.includes(' ')) {
        const tu = ten.split(' '); let tot = 1, dai = Infinity;
        for (let i = 1; i < tu.length; i++) { const d = Math.max(rong(tu.slice(0, i).join(' '), 800, 11), rong(tu.slice(i).join(' '), 800, 11)); if (d < dai) { dai = d; tot = i; } }
        ds = [tu.slice(0, tot).join(' '), tu.slice(tot).join(' ')];
      }
      ds.forEach(chu => dong.push({ chu, dam: 800, co: 11, mau: '#033337' }));
    } else {
      const TOI_DA = 230; let co = 14; if (rong(ten, 800, co) > TOI_DA) co = Math.max(12, Math.floor(co * TOI_DA / rong(ten, 800, co)));
      dong.push({ chu: ten, dam: 800, co, mau: '#033337' });
      // dòng phụ: bỏ tên phòng lặp lại ở đầu («Mekong Digital · Phần mềm quản trị» → «Phần mềm quản trị»); còn dài thì bỏ bớt ý cuối
      let phu = vai.indexOf(ten + ' · ') === 0 ? vai.slice(ten.length + 3) : vai, cp = 12;
      while (rong(phu, 600, cp) > TOI_DA && phu.includes(' · ')) phu = phu.slice(0, phu.lastIndexOf(' · '));
      if (rong(phu, 600, cp) > TOI_DA) cp = 11;
      if (phu) dong.push({ chu: phu, dam: 600, co: cp, mau: '#3E5A5C', phu: true });
    }
    dong.forEach(d => { d.rong = rong(d.chu, d.dam, d.co); });
    const x0 = gon ? 18 : 29, le = gon ? 9 : 14, cho = Math.ceil(Math.max.apply(null, dong.map(d => d.rong)));
    const w = x0 + cho + le, h = gon ? 6 + 14 * dong.length : 44, r = gon ? 10 : 16;
    c.width = Math.ceil(w * pr); c.height = Math.ceil(h * pr); g.scale(pr, pr);
    g.beginPath(); g.moveTo(r, .5); g.arcTo(w - .5, .5, w - .5, h - .5, r); g.arcTo(w - .5, h - .5, .5, h - .5, r); g.arcTo(.5, h - .5, .5, .5, r); g.arcTo(.5, .5, w - .5, .5, r); g.closePath();
    g.fillStyle = 'rgba(255,251,244,.95)'; g.fill(); g.strokeStyle = 'rgba(3,51,55,.2)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#' + hex.toString(16).padStart(6, '0'); g.beginPath(); g.arc(gon ? 10 : 17, h / 2, gon ? 3.5 : 5, 0, 7); g.fill();
    g.textBaseline = 'alphabetic';
    dong.forEach((d, i) => { g.fillStyle = d.mau; g.font = kieu(d); g.fillText(d.chu, x0, gon ? 14 + 14 * i : (dong.length < 2 ? 27 : i ? 35 : 19)); });
    return { c, w, h, dong: dong.map(d => ({ chu: d.chu, co: d.co, phu: !!d.phu, rong: Math.round(d.rong * 10) / 10, cho })) };
  }

  function mount(canvas, opts) {
    opts = opts || {};
    if (!window.THREE) throw new Error('Thiếu three.js');
    const NHA = !opts.phong && window.BizOnNhaBatNghiep;
    const DS = (opts.phong || PHONG).map(p => Object.assign({}, p, NHA && NHA.CHO[p.id])), LO = opts.phong ? sapXep(DS) : NHA ? NHA.LOI : LOI;
    const SAN = NHA ? NHA.SAN : .5;   // độ cao mặt sàn, chỗ chân nhân vật chạm
    // khung sàn và tâm máy quay theo đúng phạm vi các phòng
    const bien = DS.reduce((b, p) => [Math.min(b[0], p.x - p.w / 2), Math.max(b[1], p.x + p.w / 2), Math.min(b[2], p.z - p.d / 2), Math.max(b[3], p.z + p.d / 2)], [0, 0, 0, 0]);
    const tamX = (bien[0] + bien[1]) / 2, tamZ = (bien[2] + bien[3]) / 2, coSan = Math.max(1, (bien[1] - bien[0]) / 31.5, (bien[3] - bien[2]) / 23);
    const tinh = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    if (NHA) { renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; }
    renderer.autoClear = false;   // mỗi khung vẽ hai lượt: cảnh 3D rồi lớp bảng tên (25/12/2026)
    const scene = new THREE.Scene();
    const CD = CHU_DE[opts.chuDe] || CHU_DE['van-phong'];
    // trời: dải màu dọc vẽ lên canvas
    const tc = document.createElement('canvas'); tc.width = 4; tc.height = 256; const tg = tc.getContext('2d');
    const gr = tg.createLinearGradient(0, 0, 0, 256); CD.troi.forEach((c, i) => gr.addColorStop(i / (CD.troi.length - 1), c));
    tg.fillStyle = gr; tg.fillRect(0, 0, 4, 256);
    const troiTex = new THREE.CanvasTexture(tc); troiTex.colorSpace = THREE.SRGBColorSpace; scene.background = troiTex;
    scene.fog = new THREE.Fog(CD.suong, 80, 150);
    const cam = new THREE.PerspectiveCamera(30, 1, 1, 300);
    // lớp bảng tên: cảnh riêng, máy quay trực giao tính theo điểm ảnh CSS của canvas (gốc ở góc dưới trái)
    const lop = new THREE.Scene(), camLop = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
    if (!NHA) {
      scene.add(new THREE.HemisphereLight(CD.troiSang, CD.datSang, 1.1));
      const nang = new THREE.DirectionalLight(0xFFF1DC, 1.6); nang.position.set(-18, 30, 14); scene.add(nang);
    }

    const hinh = [], vatLieu = [], tex = [troiTex], dong = [];
    const giu = (o) => { if (o.geometry) hinh.push(o.geometry); if (o.material) vatLieu.push(o.material); return o; };
    const std = (c, extra) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, metalness: 0 }, extra || {})); vatLieu.push(m); return m; };
    const sang = c => { const m = new THREE.MeshBasicMaterial({ color: c }); vatLieu.push(m); return m; };
    const hop = (w, h, d, mat, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); hinh.push(g); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); scene.add(m); return m; };
    const tru = (r, h, mat, x, y, z, seg) => { const g = new THREE.CylinderGeometry(r, r, h, seg || 24); hinh.push(g); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); scene.add(m); return m; };
    // khối bo góc kiểu đất sét: hình chữ nhật bo góc đùn lên theo trục y, đáy tại y
    const phien = (w, h, d, r, mat, x, y, z) => {
      const sh = new THREE.Shape(), a = w / 2, b = d / 2; r = Math.min(r, a, b);
      sh.moveTo(-a + r, -b); sh.lineTo(a - r, -b); sh.quadraticCurveTo(a, -b, a, -b + r); sh.lineTo(a, b - r); sh.quadraticCurveTo(a, b, a - r, b);
      sh.lineTo(-a + r, b); sh.quadraticCurveTo(-a, b, -a, b - r); sh.lineTo(-a, -b + r); sh.quadraticCurveTo(-a, -b, -a + r, -b);
      const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(.01, h - .12), bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2, curveSegments: 6 });
      g.rotateX(-Math.PI / 2); g.translate(0, .06, 0); hinh.push(g);
      const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); scene.add(m); return m;
    };

    // Sàn chung + lưới mờ
    const sanW = Math.max(46, bien[1] - bien[0] + 14), sanD = Math.max(32, bien[3] - bien[2] + 10);
    let nuoc = null;
    const nha = NHA ? NHA.dung({ THREE, scene, nho: Math.min(innerWidth, innerHeight) < 600 }) : null;
    if (nha) { scene.background = new THREE.Color(nha.nenTroi); scene.fog = null; }   // sàn, tường, đồ đạc đã dựng trong js/van-phong-bat-nghiep.js
    else if (CD.san === 'luoi') {
      hop(sanW, .4, sanD, std(CD.sanMau), tamX, -.21, tamZ);
      const luoi = new THREE.GridHelper(Math.max(sanW, sanD), Math.round(Math.max(sanW, sanD)), 0x1F5560, 0x174750); luoi.position.set(tamX, .001, tamZ); scene.add(luoi); hinh.push(luoi.geometry); vatLieu.push(luoi.material);
    } else if (CD.san === 'nuoc' || CD.san === 'bien') {
      // mặt nước gợn: lưới đỉnh nhấp nhô theo hai sóng sin lệch pha
      const g = new THREE.PlaneGeometry(sanW + 40, sanD + 40, 72, 48); g.rotateX(-Math.PI / 2); hinh.push(g);
      nuoc = new THREE.Mesh(g, std(CD.sanMau, { roughness: .28, metalness: .12 })); nuoc.position.set(tamX, -.15, tamZ); scene.add(nuoc);
      nuoc.userData.goc = Float32Array.from(g.attributes.position.array);
      if (CD.san === 'bien') {   // kinh tuyến, vĩ tuyến mờ
        const lm = new THREE.LineBasicMaterial({ color: 0x5E8CC0, transparent: true, opacity: .35 }); vatLieu.push(lm);
        for (let r = 10; r < 60; r += 10) { const c = new THREE.EllipseCurve(0, 0, r * 1.3, r, 0, 2 * Math.PI); const lg = new THREE.BufferGeometry().setFromPoints(c.getPoints(96).map(q => new THREE.Vector3(q.x, 0, q.y))); hinh.push(lg); const l = new THREE.LineLoop(lg, lm); l.position.set(tamX, .02, tamZ); scene.add(l); }
        for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * 78, 0, Math.sin(a) * 60)]); hinh.push(lg); const l = new THREE.Line(lg, lm); l.position.set(tamX, .02, tamZ); scene.add(l); }
      }
    } else {   // vườn: nền cỏ + luống đất song song
      hop(sanW + 30, .4, sanD + 30, std(CD.sanMau), tamX, -.21, tamZ);
      const luong = std(0x6A9A55);
      for (let z = -sanD / 2 - 12; z < sanD / 2 + 12; z += 2.2) hop(sanW + 30, .06, .7, luong, tamX, .02, tamZ + z);
    }

    // Lối đi + vạch sáng giữa lối + đường cho chấm sáng chạy
    const duong = [];
    LO.forEach(ds => {
      const pts = ds.map(([x, z]) => new THREE.Vector3(x, NHA ? SAN + .06 : CD.san === 'nuoc' ? .45 : .14, z));
      if (!NHA) for (let i = 0; i < ds.length - 1; i++) {
        const [x1, z1] = ds[i], [x2, z2] = ds[i + 1], dai = Math.hypot(x2 - x1, z2 - z1), ngang = Math.abs(x2 - x1) > Math.abs(z2 - z1);
        const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2, W = ngang ? dai + 1.6 : 1.6, D = ngang ? 1.6 : dai + 1.6;
        if (CD.loi !== null) hop(W, CD.san === 'nuoc' ? .14 : .12, D, std(CD.loi), mx, CD.san === 'nuoc' ? .25 : .06, mz);
        if (CD.san === 'nuoc') {   // cầu gỗ: cọc hai bên mỗi 2 đơn vị
          for (let t = 0; t <= dai; t += 2) { const px = x1 + (x2 - x1) * t / Math.max(dai, .01), pz = z1 + (z2 - z1) * t / Math.max(dai, .01);
            [-1, 1].forEach(sd => tru(.07, .9, std(0x7A5A44), px + (ngang ? 0 : sd * .8), .1, pz + (ngang ? sd * .8 : 0), 8)); }
        }
        if (CD.vach !== null) {
          if (CD.san === 'bien') {   // đường biển: vạch đứt cam phát sáng
            for (let t = 0; t < dai; t += 1.2) { const len = Math.min(.7, dai - t), c = t + len / 2;
              hop(ngang ? len : .16, .03, ngang ? .16 : len, sang(CD.vach), x1 + (x2 - x1) * c / dai, .05, z1 + (z2 - z1) * c / dai); }
          } else hop(ngang ? dai : .12, .02, ngang ? .12 : dai, sang(CD.vach), mx, .13, mz);
        }
      }
      const cong = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) cong.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
      duong.push(cong);
    });
    const cham = [];
    const chamG = nha ? nha.thuyen() : new THREE.SphereGeometry(.22, 12, 8); hinh.push(chamG);
    duong.forEach((c, i) => { for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(chamG, sang(NHA ? [0xFFFFFF, 0xFFE08A][k] : CD.cham[k])); scene.add(m); cham.push({ m, c, t: (i * .17 + k * .5) % 1, v: .09 + (i % 3) * .02 }); } });

    // Phòng: nền tôn cao, viền sáng, hai vách thấp phía sau, bảng tên, nhân vật
    const loader = new THREE.TextureLoader();
    const chon = nha ? nha.chon : [], nv = [], bang = [];
    function nenPhong(p) {
      if (CD.nen === 'be') {          // bè gỗ trên cọc
        phien(p.w + .5, .3, p.d + .5, .5, std(0xA8784E), p.x, -.05, p.z);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => tru(.14, 1.2, std(0x7A5A44), p.x + a * (p.w / 2 + .05), -.2, p.z + b * (p.d / 2 + .05), 10));
      } else if (CD.nen === 'dao') {  // đảo cát: bãi cát rộng hơn nền phòng, viền bọt sóng
        phien(p.w + 2.4, .35, p.d + 2.4, 2, std(0xE9D6A8), p.x, -.15, p.z);
        phien(p.w + 2.9, .1, p.d + 2.9, 2.2, std(0xDCEBF5, { transparent: true, opacity: .55 }), p.x, -.12, p.z);
      } else if (CD.nen === 'luong') { // ô vườn: bờ đất bao quanh
        phien(p.w + 1, .35, p.d + 1, .8, std(0x8A6A4A), p.x, -.05, p.z);
      }
      const nen = phien(p.w, .5, p.d, .6, std(p.mau), p.x, 0, p.z); nen.userData.phong = p.id; chon.push(nen);
      const v = sang(p.sang), dx = p.w / 2, dz = p.d / 2;
      hop(p.w + .16, .08, .16, v, p.x, .54, p.z - dz); hop(p.w + .16, .08, .16, v, p.x, .54, p.z + dz);
      hop(.16, .08, p.d + .16, v, p.x - dx, .54, p.z); hop(.16, .08, p.d + .16, v, p.x + dx, .54, p.z);
      if (!p.giua) {
        const vach = std(CD.vachPhong);
        hop(p.w, 1.1, .2, vach, p.x, 1.05, p.z - dz + .1); hop(.2, 1.1, p.d, vach, p.x - Math.sign(p.x || 1) * (dx - .1), 1.05, p.z);
        hop(p.w, .06, .24, v, p.x, 1.62, p.z - dz + .1);
      }
      doDac(p);
    }
    DS.forEach(p => {
      if (!nha) nenPhong(p);
      // nhân vật: ảnh gốc dựng đứng, chân chạm sàn phòng
      const t = loader.load(p.anh.includes('/') ? GOC_WEB + p.anh : IMG(p.anh)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; tex.push(t);
      // 25/12/2026: tấm ảnh luôn quay về máy quay nên phần đầu ngả ra sau gần 3 đơn vị, xuyên qua đồ đặt sau lưng (bảng biểu đồ,
      // tán cây cắt ngang người). Nhân vật và viền vì vậy vẽ sau cùng, không thử độ sâu với đồ trong phòng.
      const mat = new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: .35, depthTest: false, depthWrite: false }); vatLieu.push(mat);
      const s = new THREE.Sprite(mat); const cao = p.cao || 4.0; s.renderOrder = 2;
      s.center.set(.5, 0); s.scale.set(cao * p.tl, cao, 1);
      const cho = p.dung || [p.x + (p.giua ? 0 : -p.w * .18), p.z + .6];   // chỗ đứng
      s.position.set(cho[0], cho[2] || SAN, cho[1]); s.userData.phong = p.id; scene.add(s); chon.push(s);
      // viền tối mờ quanh người để tách nhân vật khỏi sàn phòng sáng màu (áo dài trắng trên sàn kem)
      const vm = new THREE.SpriteMaterial({ map: t, color: 0x0B2E33, transparent: true, opacity: .5, depthTest: false, depthWrite: false }); vatLieu.push(vm);
      const vien = new THREE.Sprite(vm); vien.center.set(.5, .02); vien.scale.set(cao * p.tl * 1.09, cao * 1.05, 1);
      vien.position.copy(s.position); vien.renderOrder = 1; scene.add(vien); s.userData.vien = vien;
      s.userData.co = [cao * p.tl, cao];
      // chỉ thay khi phòng dùng đúng ảnh mặc định của vai (trang có bộ nhân vật riêng, như Hộ Chiếu Thương Hiệu, giữ ảnh của mình)
      if (!tinh && TD[p.id] && p.anh === (PHONG.find(q => q.id === p.id) || {}).anh) {   // tranh động đứng thở thay cho ảnh tĩnh khi tải xong
        fetch(TD_DIR + TD[p.id] + '.json').then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).then(j => loader.load(TD_DIR + TD[p.id] + '.webp', t2 => {
          if (s.userData.bo) return; t2.colorSpace = THREE.SRGBColorSpace; t2.anisotropy = 4; t2.repeat.set(1 / j.cot, 1 / j.hang); tex.push(t2);
          mat.map = t2; vm.map = t2; mat.needsUpdate = true; vm.needsUpdate = true;
          s.userData.co = [cao * j.rong / j.cao, cao]; s.userData.td = { t: t2, j, dem: Math.random() * j.khung }; datKhung(s.userData.td); khung();
        })).catch(() => {});
      }
      // bóng tròn dưới chân
      const bg = new THREE.CircleGeometry(.7, 24); hinh.push(bg);
      const bm = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .22, depthWrite: false }); vatLieu.push(bm);
      const bong = new THREE.Mesh(bg, bm); bong.rotation.x = -Math.PI / 2; bong.position.set(s.position.x, s.position.y + (NHA ? .08 : .01), s.position.z); scene.add(bong); s.userData.bong = bong;
      // bảng tên: sprite ở lớp phủ, vẽ chữ trong veNhan(), đặt chỗ từng khung hình trong datNhan()
      const n = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); lop.add(n); vatLieu.push(n.material);
      nv.push({ s, n, p, y0: s.position.y, pha: Math.random() * 6.28, nh: null, hop: { x: 0, y: 0, w: 1, h: 1 }, nvHop: { x: 0, y: 0, w: 1, h: 1 }, gx: 0, gy: 0, neX: 0, neY: 0 });
    });

    function datKhung(td) { const j = td.j, n = khungCua(j, Math.floor(td.dem)), cot = n % j.cot, hang = Math.floor(n / j.cot); td.t.offset.set(cot / j.cot, 1 - (hang + 1) / j.hang); }

    // Đồ đạc từng phòng: hình khối đơn giản, đủ để nhận ra phòng làm gì
    function doDac(p) {
      const x = p.x + p.w * .18, z = p.z, y = .5;
      const k = p.do;
      if (k === 'vong') {
        const vong = new THREE.TorusGeometry(2.1, .07, 8, 64); hinh.push(vong);
        const m = new THREE.Mesh(vong, sang(0x7FD3DC)); m.rotation.x = Math.PI / 2; m.position.set(p.x, y + .05, p.z); scene.add(m); bang.push({ m, xoay: true });
        tru(.9, .5, std(0xFFFBF4), p.x, y + .25, p.z - 1.4);
      } else if (k === 'ban-tron') {
        tru(1.3, .1, std(0xC08A5A), x, y + .9, z, 32); tru(.18, .85, std(0x8A6040), x, y + .43, z);
        tru(1.15, .02, std(0x7FD3DC, { emissive: 0x2F8A8C, emissiveIntensity: .5 }), x, y + .96, z, 32);
        const kim = hop(.12, .04, 1.6, sang(0xE8762D), x, y + .99, z); bang.push({ m: kim, quay: true });
      } else if (k === 'ket') {
        hop(1.4, 1.6, 1.2, std(0x5A6B74, { roughness: .5 }), x + .6, y + .8, z - 1);
        tru(.38, .06, std(0xFDA127), x + .6, y + .9, z - .38).rotation.x = Math.PI / 2;
        for (let i = 0; i < 3; i++) tru(.3, .12 + i * .14, std(0xFDA127, { roughness: .4 }), x - .6 + i * .45, y + (.12 + i * .14) / 2, z + 1, 20);
      } else if (k === 'bang') {
        hop(2.6, 1.6, .12, std(0x24403F), x, y + 1.5, z - 1.6);
        [.5, .9, .65, 1.2].forEach((h, i) => { const c = hop(.34, h, .04, sang(i === 3 ? 0xE8762D : 0xFFD58A), x - .8 + i * .55, y + .8 + h / 2, z - 1.52); bang.push({ m: c, cot: h, y0: y + .8, pha: i }); });
        tru(.05, 1, std(0x24403F), x, y + .5, z - 1.6);
      } else if (k === 'bang-chuyen') {
        hop(4.6, .5, .9, std(0x3E5A5C), x - .2, y + .45, z + 1.1);
        for (let i = 0; i < 4; i++) { const b = hop(.5, .45, .5, std([0xE8762D, 0xFDA127, 0xC2581B, 0xF4B6C2][i]), x - 2 + i * 1.2, y + .92, z + 1.1); bang.push({ m: b, bang: true, x0: x - 2.3, dai: 4.4, t: i / 4 }); }
        hop(.9, 1.6, .9, std(0x7FA88C), x + 1.6, y + .8, z - 1.2);
      } else if (k === 'tu') {
        for (let i = 0; i < 3; i++) hop(.8, 1.5, .7, std(0xB9A890), x + .2 + i * .9, y + .75, z - 1.5);
        hop(1.8, .1, .9, std(0xC08A5A), x + .6, y + .8, z + .6);
      } else if (k === 'bang-trang') {
        hop(2.6, 1.6, .1, std(0xFFFFFF, { roughness: .4 }), x, y + 1.6, z - 1.7);
        hop(2.8, .1, .1, std(0x8A6040), x, y + .78, z - 1.7);
        hop(1.8, .1, 1, std(0xC08A5A), x + .3, y + .8, z + .7);
      } else if (k === 'ghe') {          // ghe hàng trên bến
        hop(3.2, .45, 1.2, std(0x8A6040), x, y + .25, z + .9); hop(3.4, .12, 1.3, std(0xC08A5A), x, y + .5, z + .9);
        for (let i = 0; i < 3; i++) tru(.22, .3, std([0xE8762D, 0xA9DCC4, 0xFDA127][i]), x - .9 + i * .9, y + .7, z + .9, 16);
        tru(.04, 2.2, std(0x8A6040), x + 1.4, y + 1.1, z + .9);
      } else if (k === 'noi') {          // bếp nấu
        hop(1.6, .7, 1, std(0x7A5A44), x, y + .35, z - 1.1); tru(.5, .5, std(0x5A6B74, { roughness: .4 }), x, y + .95, z - 1.1, 20);
        hop(1.6, .1, .9, std(0xC08A5A), x + .4, y + .8, z + .9);
      } else if (k === 'cay') {          // cây trong vườn
        [[-.8, -1.2], [.9, -1.3], [1.6, .9]].forEach(([dx, dz], i) => { tru(.15, 1.1, std(0x7A5A44), x + dx, y + .55, z + dz, 10);
          const g = new THREE.SphereGeometry(.65 + i * .05, 14, 10); hinh.push(g); const c = new THREE.Mesh(g, std(0x5BAA86)); c.position.set(x + dx, y + 1.5, z + dz); scene.add(c); });
      } else if (k === 'hang') {         // kệ hàng, thùng hàng
        hop(2.4, 1.5, .5, std(0xC08A5A), x, y + .75, z - 1.5);
        for (let i = 0; i < 4; i++) hop(.5, .4, .4, std([0xE8762D, 0xA9DCC4, 0xFDA127, 0xF4B6C2][i]), x - .8 + i * .55, y + 1.0 + (i % 2) * .5, z - 1.25);
        hop(.8, .6, .8, std(0xB9A890), x + 1.3, y + .3, z + 1);
      } else {                           // bàn làm việc
        hop(1.8, .1, .9, std(0xC08A5A), x + .4, y + .8, z - .6); hop(.9, .55, .06, std(0x24403F), x + .4, y + 1.15, z - .9);
      }
    }

    // Đồ trang trí quanh văn phòng theo chủ đề, rải trên vòng ngoài các phòng
    const ngoai = (n, them, pha) => Array.from({ length: n }, (_, i) => {
      const a = (i + (pha || 0)) / n * 2 * Math.PI, rx = (bien[1] - bien[0]) / 2 + them, rz = (bien[3] - bien[2]) / 2 + them * .8;
      return [tamX + Math.cos(a) * rx, tamZ + Math.sin(a) * rz];
    });
    const la = std(CD.trangTri === 'dua' ? 0x79B25C : 0x5BAA86), than = std(0x8A6A4A);
    if (CD.trangTri === 'dua') {
      ngoai(14, 4.5, .3).forEach(([x, z], i) => {   // dừa: thân nghiêng + tán lá xoè
        const h = 3.2 + (i % 3) * .6, nghieng = (i % 2 ? .18 : -.15);
        const t = tru(.16, h, than, x, h / 2 - .1, z, 8); t.rotation.z = nghieng;
        const dinh = new THREE.Vector3(x - Math.sin(nghieng) * h / 2, h - .1, z);
        for (let k = 0; k < 6; k++) { const g = new THREE.ConeGeometry(.28, 2.2, 5); hinh.push(g); const l = new THREE.Mesh(g, la);
          l.position.copy(dinh); l.rotation.set(Math.PI / 2 - .5, k * Math.PI / 3, 0, 'YXZ'); l.translateY(1); scene.add(l); }
      });
      ngoai(3, 9, .9).forEach(([x, z], i) => {       // ghe trôi chậm quanh văn phòng
        const ghe = new THREE.Group(); ghe.position.set(x, 0, z);
        const v = new THREE.Mesh(new THREE.BoxGeometry(2.6, .4, .9), std(0x8A6040)); hinh.push(v.geometry); v.position.y = .1; ghe.add(v);
        const mui = new THREE.Mesh(new THREE.BoxGeometry(1, .7, .8), std(0xC08A5A)); hinh.push(mui.geometry); mui.position.set(.2, .6, 0); ghe.add(mui);
        [0xE8762D, 0xFDA127, 0xA9DCC4].forEach((c, k) => { const q = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), std(c)); hinh.push(q.geometry); q.position.set(-.8 + k * .3, .45, (k % 2 - .5) * .3); ghe.add(q); });
        scene.add(ghe); dong.push({ m: ghe, kieu: 'troi', a0: (i + .9) / 3 * 2 * Math.PI, v: .025 + i * .006, them: 9 });
      });
    } else if (CD.trangTri === 'tau') {
      ngoai(3, 7, .2).forEach((_, i) => {            // tàu hàng chạy vòng quanh các đảo
        const tau = new THREE.Group();
        const v = new THREE.Mesh(new THREE.BoxGeometry(3.2, .55, 1), std(i % 2 ? 0x24403F : 0xC2581B)); hinh.push(v.geometry); v.position.y = .15; tau.add(v);
        for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.6, .45, .8), std([0xFDA127, 0x7FD3DC, 0xF4B6C2, 0xA9DCC4][(k + i) % 4])); hinh.push(c.geometry); c.position.set(-1 + k * .62, .65, 0); tau.add(c); }
        const ca = new THREE.Mesh(new THREE.BoxGeometry(.5, .9, .7), std(0xFFFBF4)); hinh.push(ca.geometry); ca.position.set(1.3, .85, 0); tau.add(ca);
        scene.add(tau); dong.push({ m: tau, kieu: 'troi', a0: i / 3 * 2 * Math.PI, v: .03 + i * .005, them: 7 });
      });
      ngoai(10, 12, .5).forEach(([x, z], i) => { const g = new THREE.ConeGeometry(.9 + (i % 3) * .3, 1.6, 6); hinh.push(g); const n = new THREE.Mesh(g, std(0x2E5D8A)); n.position.set(x, .4, z); scene.add(n); });
    } else if (CD.trangTri === 'vuon') {
      ngoai(16, 4, .4).forEach(([x, z], i) => {      // cây sầu riêng: thân, tán tròn, vài trái gai
        const h = 1.6 + (i % 3) * .3; tru(.16, h, than, x, h / 2, z, 8);
        const tg = new THREE.SphereGeometry(1.15 + (i % 2) * .25, 14, 10); hinh.push(tg); const tan = new THREE.Mesh(tg, la); tan.position.set(x, h + .7, z); tan.scale.y = .85; scene.add(tan);
        for (let k = 0; k < 3; k++) { const fg = new THREE.IcosahedronGeometry(.22, 0); hinh.push(fg); const f = new THREE.Mesh(fg, std(0xB5C24A, { flatShading: true }));
          f.position.set(x + Math.cos(k * 2.1) * .9, h + .1, z + Math.sin(k * 2.1) * .9); scene.add(f); }
      });
      ngoai(3, 9, .15).forEach(([x, z], i) => {      // container lạnh xuất khẩu
        const c = hop(3, 1.3, 1.3, std(0xF4F4F0, { roughness: .5 }), x, .65, z); c.rotation.y = i * .7;
        const s2 = hop(3.02, .2, 1.32, std(0x2F7F86), x, .9, z); s2.rotation.y = i * .7;
      });
    }

    // ghe, tàu chạy vòng; giảm chuyển động thì đứng yên ở chỗ đầu
    function datDong(t) {
      dong.forEach(d => { const a = d.a0 + t * .001 * d.v, rx = (bien[1] - bien[0]) / 2 + d.them, rz = (bien[3] - bien[2]) / 2 + d.them * .8;
        d.m.position.set(tamX + Math.cos(a) * rx, Math.sin(t * .002 + d.a0) * .06, tamZ + Math.sin(a) * rz); d.m.rotation.y = -a; });
    }
    datDong(0);

    // Máy quay: nghiêng nhìn xuống, tự lắc nhẹ; kéo ngang để xoay
    const GOC0 = nha ? -.14 : -.35, KEO_TOI_DA = .5;
    // tòa chữ O: xoay quá ±.4 thì ba người đứng dồn một cột, bảng tên không còn chỗ; giữ máy quay trong khoảng này
    const GOC_NHO = nha ? -.4 : GOC0 - KEO_TOI_DA, GOC_LON = nha ? .4 : GOC0 + KEO_TOI_DA, trongKhoang = g => (nha ? Math.max(GOC_NHO, Math.min(GOC_LON, g)) : g);
    let goc = GOC0, keo = null, rong = 1, cao = 1, gon = false, tiLe = 0;
    // khung dọc (điện thoại) cần lùi xa hơn để thấy đủ bảy phòng
    const luiXa = () => 46 * coSan * Math.max(1, 1.32 / Math.min(cam.aspect, 1.32));
    function veNhan(o) {
      const k = nhan(o.p.ten[lang()], o.p.vai[lang()], o.p.sang, gon, tiLe, rong * .47);
      const t = new THREE.CanvasTexture(k.c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
      if (o.n.material.map) o.n.material.map.dispose();
      o.n.material.map = t; o.n.material.needsUpdate = true; o.n.scale.set(k.w, k.h, 1); o.nh = k;
    }
    function datCoNv() {
      const kn = cam.aspect < 1 ? 1.3 : 1;
      nv.forEach(o => { const [cw, ch] = o.s.userData.co; o.s.scale.set(cw * kn, ch * kn, 1); o.s.userData.vien.scale.set(cw * kn * 1.09, ch * kn * 1.05, 1); });
    }
    function khung() {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, rongCu = rong;
      rong = w; cao = h; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      camLop.right = w; camLop.top = h; camLop.updateProjectionMatrix();
      // khung dọc: máy quay lùi xa nên phóng người lên cho dễ nhìn (viền phóng theo)
      datCoNv();
      // cảnh nhỏ (dưới 15 điểm ảnh cho một đơn vị cảnh: điện thoại dọc hay xoay ngang) thì bảng tên gọn lại còn dòng tên;
      // đổi kiểu bảng, đổi mật độ điểm ảnh hay đổi bề ngang (bảng gọn ngắt dòng theo bề ngang) thì vẽ lại chữ
      const g2 = h / (2 * luiXa() * Math.tan(Math.PI / 12)) < 15, pr = renderer.getPixelRatio();
      if (g2 !== gon || pr !== tiLe || (gon && w !== rongCu)) { gon = g2; tiLe = pr; nv.forEach(veNhan); }
    }
    /* Căn khung (25/12/2026). Độ lùi của máy quay trước đây chỉ tính theo phạm vi sàn phòng, chưa chừa chỗ cho bảng tên và
     * cho lúc máy quay lắc hay bị kéo xoay: bảng tên hàng trên bị mép canvas cắt, phòng trượt khỏi khung. Nay mỗi khung hình
     * đo lại: nền các phòng, nhân vật và chỗ cho bảng tên trên đầu phải lọt trong canvas; thiếu chỗ thì dịch đích nhìn,
     * vẫn thiếu thì lùi thêm. Đủ chỗ sẵn thì giữ nguyên như cũ. */
    const gocPhong = []; DS.forEach(p => [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(g => gocPhong.push([p.x + g[0] * p.w / 2, p.z + g[1] * p.d / 2])));
    const diem = new THREE.Vector3();
    const chieu = (x, y, z) => { diem.set(x, y, z).applyMatrix4(cam.projectionMatrix); return [(diem.x * .5 + .5) * rong, (.5 - diem.y * .5) * cao]; };
    // hộp nhân vật trên màn hình [trái, trên, phải, dưới]: tấm ảnh luôn quay về máy quay, neo ở chân
    const hopNv = s => { diem.copy(s.position).applyMatrix4(cam.matrixWorldInverse); const vx = diem.x, vy = diem.y, vz = diem.z;
      const d = chieu(vx - s.scale.x / 2, vy, vz), tr = chieu(vx + s.scale.x / 2, vy + s.scale.y, vz); return [d[0], tr[1], tr[0], d[1]]; };
    const LE = 4, HO = 2;   // lề bảng tên tới mép canvas, khe giữa bảng tên và đỉnh đầu
    function datMay(t) {
      const lac = thongKe.lac == null ? Math.sin(t * .00012) : thongKe.lac;
      const a = trongKhoang(goc + (tinh || keo ? 0 : lac * (cam.aspect < 1.2 ? .1 : .28))), sa = Math.sin(a), ca = Math.cos(a);
      // khung dọc còn thừa chỗ trên dưới: máy quay nhìn chúc xuống hơn (51° → 62°) cho các hàng phòng giãn ra, bảng tên của
      // hàng dưới bớt lấn vào chân người hàng trên
      const doc = Math.max(0, Math.min(1, (1.32 - cam.aspect) / .37)), xa = .62 - .16 * doc, len0 = .78 + .105 * doc;
      let lui = 1, len = 0, ngang = 0;   // lùi thêm mấy lần; dịch đích nhìn về phía máy quay và sang phải (đơn vị cảnh)
      for (let lan = 0; ; lan++) {
        const R = luiXa() * lui, tx = tamX + sa * len + ca * ngang, tz = tamZ + .4 + ca * len - sa * ngang;
        cam.position.set(tx + sa * R * xa, R * len0, tz - .4 + ca * R * xa);
        cam.lookAt(tx, 0, tz); cam.updateMatrixWorld();
        if (lan === 3) break;
        let tren = Infinity, duoi = -Infinity, trai = Infinity, phai = -Infinity;
        gocPhong.forEach(g => { diem.set(g[0], 0, g[1]).applyMatrix4(cam.matrixWorldInverse); const q = chieu(diem.x, diem.y, diem.z); trai = Math.min(trai, q[0]); phai = Math.max(phai, q[0]); tren = Math.min(tren, q[1]); duoi = Math.max(duoi, q[1]); });
        nv.forEach(o => { const h = hopNv(o.s); trai = Math.min(trai, h[0]); phai = Math.max(phai, h[2]); duoi = Math.max(duoi, h[3]); tren = Math.min(tren, h[1] - HO - o.nh.h - LE); });
        trai -= LE; phai += LE; duoi += LE;
        const k = Math.max(1, (duoi - tren) / cao, (phai - trai) / rong);
        // lùi k lần thì mọi thứ co về tâm khung; sau đó còn lệch phía nào thì dịch về phía ấy
        const co = (v, giua) => giua + (v - giua) / k, lech = (dau, cuoi, dai) => (dau < 0 ? -dau : cuoi > dai ? dai - cuoi : 0);
        const dy = lech(co(tren, cao / 2), co(duoi, cao / 2), cao), dx = lech(co(trai, rong / 2), co(phai, rong / 2), rong);
        if (k < 1.0005 && Math.abs(dx) < .25 && Math.abs(dy) < .25) break;
        const moiDv = cao / (2 * R * k * Math.tan(Math.PI / 12));   // điểm ảnh cho một đơn vị cảnh ở tầm đích nhìn
        lui *= k; len -= dy / (len0 * moiDv); ngang -= dx / moiDv;
      }
    }
    /* Đặt bảng tên (25/12/2026): chiếu nhân vật ra điểm ảnh màn hình, bảng nằm ngay trên đỉnh đầu người ấy nên không bao giờ
     * đè lên mặt; kẹp trong khung canvas nên không bị mép cắt. Rồi né: bảng đang che người đứng hàng trên thì trượt ngang
     * (vẫn ở trên đầu chủ của nó); hai bảng chạm nhau thì bảng trên nhích lên hoặc hai bảng tách sang hai bên, chọn hướng
     * phải dời ít hơn. Phần dời đi vì né thì lướt dần, để lúc máy quay lắc làm đổi cách né bảng không nhảy cóc.
     * Ghi lại hộp của bảng và của nhân vật để bấm chọn và để test đo. */
    /* Riêng tòa chữ O: mọi người đứng thành vòng, hay có người ngay sau lưng nhau, đẩy từng bảng không đủ chỗ. Bảng luôn ở phía trên chủ, chỉ lệch ngang hay
     * lên cao, để không ai bị đọc nhầm tên; lần lượt đổi từng bảng sang chỗ rẻ nhất cho tới khi yên. Giá: che nửa trên người khác, nằm trên đầu người khác, đè chủ, đè bảng khác, xa chỗ
     * thường, và một ít cho việc rời chỗ đang đứng để bảng không nhảy qua nhảy lại khi máy quay lắc. */
    function xepNhan() {
      const de = (h, x, y, bx, by, bw, bh, le) => { const u = Math.min(x + h.w, bx + bw) - Math.max(x, bx) + le, v = Math.min(y + h.h, by + bh) - Math.max(y, by) + le; return u > 0 && v > 0 ? u * v + 40 : 0; };
      const ds = nv.map(o => {
        const h = o.hop, n = o.nvHop, cx = n.x + n.w / 2, cho = [];
        const them = (x, y, gia) => { x = Math.max(LE, Math.min(rong - LE - h.w, x)); y = Math.max(LE, Math.min(cao - LE - h.h, y));
          let g = gia; nv.forEach(q => { const m = q.nvHop; g += q === o ? 4 * de(h, x, y, m.x, m.y, m.w, m.h, 0) : 4 * de(h, x, y, m.x + m.w * .2, m.y, m.w * .6, m.h * .5, 1) + 1.2 * de(h, x, y, m.x + m.w * .3, m.y - HO - h.h, m.w * .4, h.h + HO, 0) + .15 * de(h, x, y, m.x + m.w * .2, m.y + m.h * .5, m.w * .6, m.h * .5, 0); });
          cho.push([x, y, g]); };
        [[0, 0], [.55, 40], [1.15, 90]].forEach(([cao1, g]) => [.5, .38, .62, .26, .74, .15, .85, .06, .94].forEach(k => them(cx - h.w * k, n.y - HO - h.h * (1 + cao1), g + Math.abs(k - .5) * 90)));
        return { o, h, cho };
      });
      const cu = ds.map(d => d.o.cho || 0);
      const gia = (c, i, k) => { const [x, y, g] = ds[i].cho[k]; let t = g + (k === cu[i] ? 0 : 25); ds.forEach((e, j) => { if (j !== i) { const b = e.cho[c[j]]; t += 3 * de(ds[i].h, x, y, b[0], b[1], e.h.w, e.h.h, 2); } }); return t; };
      const xep = (c, khoa, luot) => {   // khoa: bảng đang bị ép ở chỗ thử, không dời
        for (let lan = 0; lan < luot; lan++) { let doi = false; ds.forEach((d, i) => { if (i === khoa) return; let nho = gia(c, i, c[i]); d.cho.forEach((_, k) => { const t = gia(c, i, k); if (t < nho - .5) { nho = t; c[i] = k; doi = true; } }); }); if (!doi) break; }
        return { c, t: ds.reduce((t, d, i) => t + gia(c, i, c[i]), 0) };
      };
      let tot = xep(cu.slice(), -1, 6);
      // còn vướng: ép bảng đang vướng sang từng chỗ khác, cho các bảng kia dời theo, giữ tổ hợp rẻ nhất
      ds.map((d, i) => [gia(tot.c, i, tot.c[i]), i]).filter(v => v[0] > 200).sort((a, b) => b[0] - a[0]).slice(0, 3).forEach(([, i]) => ds[i].cho.forEach((_, k) => { const c = tot.c.slice(); c[i] = k; const r = xep(c, i, 3); if (r.t < tot.t - 1) tot = r; }));
      const c = tot.c;
      ds.forEach((d, i) => { d.o.cho = c[i]; d.h.x = d.cho[c[i]][0]; d.h.y = d.cho[c[i]][1]; });
    }
    function datNhan(dt) {
      const kep = h => { h.x = Math.max(LE, Math.min(rong - LE - h.w, h.x)); h.y = Math.max(LE, Math.min(cao - LE - h.h, h.y)); };
      nv.forEach(o => {
        const q = hopNv(o.s), h = o.hop; o.nvHop = { x: q[0], y: q[1], w: q[2] - q[0], h: q[3] - q[1] };
        h.w = o.nh.w; h.h = o.nh.h; h.x = (q[0] + q[2]) / 2 - h.w / 2; h.y = q[1] - HO - h.h; kep(h); o.gx = h.x; o.gy = h.y;
      });
      if (!nha) nv.forEach(o => {
        const h = o.hop, giua = o.nvHop.x + o.nvHop.w / 2, min = Math.max(LE, giua + 12 - h.w), max = Math.min(rong - LE - h.w, giua - 12);
        nv.forEach(q => {
          if (q === o) return;
          const n = q.nvHop, tr = n.x + n.w * .2, ph = n.x + n.w * .8;   // phần thân, bỏ lề trong suốt hai bên ảnh
          if (h.y + h.h <= n.y || h.y >= n.y + n.h || h.x + h.w <= tr || h.x >= ph) return;
          const sangPhai = ph + 1, sangTrai = tr - 1 - h.w, duocP = sangPhai <= max, duocT = sangTrai >= min;
          if (duocP && (!duocT || sangPhai - h.x <= h.x - sangTrai)) h.x = sangPhai; else if (duocT) h.x = sangTrai;
        });
      });
      for (let lan = nha ? 8 : 0; lan < 8; lan++) {
        let cham = false;
        for (let i = 0; i < nv.length; i++) for (let j = i + 1; j < nv.length; j++) {
          const a = nv[i].hop, b = nv[j].hop;
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + HO, oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + HO;
          if (ox <= 0 || oy <= 0) continue;
          cham = true;
          if (oy < ox) { const tren = a.y <= b.y ? a : b, y = tren.y; tren.y = Math.max(LE, y - oy); if (y - tren.y > oy - .01) continue; }
          const trai = a.x + a.w / 2 <= b.x + b.w / 2 ? a : b, phai = trai === a ? b : a;
          trai.x -= ox / 2; phai.x += ox / 2; kep(trai); kep(phai);
          let con = trai.x + trai.w + HO - phai.x;   // một bên đã chạm mép canvas: bên kia dời nốt phần còn lại
          if (con > 0) { phai.x += con; kep(phai); con = trai.x + trai.w + HO - phai.x; if (con > 0) { trai.x -= con; kep(trai); } }
        }
        if (!cham) break;
      }
      if (nha) xepNhan();
      const muot = dt == null || tinh ? 1 : 1 - Math.exp(-dt * 10);
      nv.forEach(o => {
        const h = o.hop; o.neX += (h.x - o.gx - o.neX) * muot; o.neY += (h.y - o.gy - o.neY) * muot;
        h.x = Math.round((o.gx + o.neX) * tiLe) / tiLe; h.y = Math.round((o.gy + o.neY) * tiLe) / tiLe; o.n.position.set(h.x + h.w / 2, cao - h.y - h.h / 2, 0);
      });
    }
    /* Màn mở đầu (29/12/2026, chỉ tòa Bật Nghiệp): máy quay nhìn thẳng xuống, tòa nhà là chữ O công tắc của logo BizOn đang tắt. Núm trượt sang
     * bên bật, làn sáng tỏa ra, vòng trắng mở thành sáu phòng, máy quay nghiêng về đúng chỗ thường của nó rồi cả đội hiện ra. md = giây đang chạy;
     * null: không có màn mở đầu. Trang vẫn cuộn được; chạm vào cảnh là bỏ qua. Mỗi khung datMay() vẫn tính chỗ đứng thường, datMoDau() chỉ trộn dần tới chỗ ấy. */
    let md = null, mdCho = false, mdYen = false, mdEp = opts.moDau === 'ep', mdCham = 0, mdDem = 0;
    const dich = new THREE.Vector3(), huong = new THREE.Vector3();
    function datMoDau() {
      const { em, nay } = NHA, k = em((md - 1.7) / 3.6), [W, H] = nha.KHUNG, tg = Math.tan(Math.PI / 12);
      nha.datMoDau(md); renderer.shadowMap.needsUpdate = true;
      cam.getWorldDirection(huong); dich.copy(cam.position).addScaledVector(huong, -cam.position.y / huong.y);   // điểm đang nhìn trên mặt sàn
      const lech = cam.position.clone().sub(dich), R = lech.length(), ngua = Math.asin(lech.y / R), xoay = Math.atan2(lech.x, lech.z);
      const R0 = Math.max(H, W / cam.aspect) / 2 / tg;
      const r = (R0 + (R - R0) * k) * (1 + .1 * Math.sin(k * Math.PI)), n = 1.5705 + (ngua - 1.5705) * k, x = xoay * k;   // giữa đoạn lùi ra một chút để mép nhà không bị cắt
      dich.lerpVectors(new THREE.Vector3(), dich, k);
      cam.position.set(dich.x + Math.sin(x) * Math.cos(n) * r, dich.y + Math.sin(n) * r, dich.z + Math.cos(x) * Math.cos(n) * r); cam.lookAt(dich); cam.updateMatrixWorld();
      nv.forEach((o, i) => { const s = nay((md - nha.NGUOI - i * .15) / .6), [cw, ch] = o.s.userData.co, kn = (cam.aspect < 1 ? 1.3 : 1) * Math.max(s, .001), v = o.s.userData.vien;
        o.s.visible = v.visible = o.s.userData.bong.visible = s > .001; o.s.scale.set(cw * kn, ch * kn, 1); v.scale.set(cw * kn * 1.09, ch * kn * 1.05, 1); o.s.userData.bong.scale.setScalar(Math.max(s, .001));
        o.n.material.opacity = em((md - nha.CHU) / .8); });
      cham.forEach(c => { c.m.visible = md > nha.NGUOI; });
    }
    function hetMoDau() {
      if (md === null) return; md = null; mdCho = mdYen = false; nha.datMoDau(99); renderer.shadowMap.needsUpdate = true;
      nv.forEach(o => { o.s.visible = o.s.userData.vien.visible = o.s.userData.bong.visible = true; o.s.userData.bong.scale.setScalar(1); o.n.material.opacity = 1; });
      cham.forEach(c => { c.m.visible = true; }); khung(); if (opts.onMoDau) opts.onMoDau(false);
    }
    function xemMoDau() { if (!nha || tinh) return false; md = 0; mdCho = mdEp = true; mdYen = false; mdCham = mdDem = 0; goc = GOC0; if (opts.onMoDau) opts.onMoDau(true); return true; }
    function veCanh() { renderer.clear(); renderer.render(scene, cam); thongKe.lanVe++; thongKe.tamGiac = renderer.info.render.triangles; thongKe.luotVe = renderer.info.render.calls; renderer.render(lop, camLop); }
    const ray = new THREE.Raycaster(), chuot = new THREE.Vector2();
    function trung(e) {
      const r = canvas.getBoundingClientRect(); chuot.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      // bấm trúng bảng tên thì tính là bấm vào phòng của bảng ấy (bảng nằm ở lớp phủ, tia chiếu không thấy)
      const px = e.clientX - r.left, py = e.clientY - r.top, tn = nv.find(o => px >= o.hop.x && px <= o.hop.x + o.hop.w && py >= o.hop.y && py <= o.hop.y + o.hop.h);
      if (tn) return tn.p.id;
      ray.setFromCamera(chuot, cam); const h = ray.intersectObjects(chon, false)[0]; return h ? h.object.userData.phong : null;
    }
    const down = e => { keo = { x: e.clientX, px: e.clientX, dx: 0, md: md !== null }; };
    const move = e => {
      // 25/12/2026: chỉ xoay trong khoảng nửa radian quanh hướng nhìn mặc định. Vách phòng, chỗ đứng của nhân vật và độ lùi
      // của máy quay chỉ dựng cho hướng ấy; xoay cả vòng thì phòng trượt khỏi khung và nhân vật đứng sau vách phòng mình.
      // Góc cộng dồn theo từng bước di chuyển (px: chỗ ngón tay ở bước trước), không tính từ điểm đặt tay: kéo quá giới hạn rồi kéo ngược
      // lại thì cảnh xoay lại ngay, không đứng im cho tới khi tay về gần điểm bắt đầu. dx (tổng quãng kéo) chỉ để phân biệt bấm với kéo.
      if (keo) { keo.dx = e.clientX - keo.x; if (md === null) goc = Math.max(GOC_NHO, Math.min(GOC_LON, goc - (e.clientX - keo.px) / Math.max(rong, 1) * 2.2)); keo.px = e.clientX; }
      else if (md === null) canvas.style.cursor = trung(e) ? 'pointer' : 'grab';
    };
    const huy = () => { keo = null; };   // ngón tay đang cuộn trang: trình duyệt huỷ thao tác, không tính là bấm hay kéo
    const up = e => { const k = keo; keo = null; if (k && k.md) { if (Math.abs(k.dx) < 6) hetMoDau(); }   // bấm từ lúc đang mở đầu: chỉ bỏ qua, không chọn phòng
      else if (k && Math.abs(k.dx) < 6) { const id = trung(e); if (id && opts.onPick) opts.onPick(id); } };
    canvas.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', huy);
    const bongLai = () => { renderer.shadowMap.needsUpdate = true; }; canvas.addEventListener('webglcontextrestored', bongLai);   // bóng đổ chỉ vẽ khi cần: mất rồi có lại ngữ cảnh WebGL thì vẽ lại

    // CurvePath.getPointAt trả null khi t sát 1 do làm tròn số thực: kẹp lại và bỏ qua khung ấy
    const datCham = c => { const q = c.c.getPointAt(Math.min(c.t, .999)); if (!q) return; c.m.position.copy(q); if (nha) { const h = c.c.getTangentAt(Math.min(c.t, .999)); c.m.rotation.y = Math.atan2(-h.z, h.x); c.m.scale.setScalar(Math.max(.001, Math.min(1, 7 * Math.min(c.t - .08, 1 - c.t)))); } };
    // số liệu cho test: đã vẽ bao nhiêu khung, khung cuối có bao nhiêu tam giác
    // lac: test đặt -1…1 để giữ máy quay ở một điểm của nhịp tự lắc (null: lắc theo thời gian); goc: góc đang xoay;
    // nhan: hộp bảng tên và hộp nhân vật theo điểm ảnh CSS của canvas, cỡ chữ từng dòng (thêm 25/12/2026)
    const thongKe = canvas.__vanPhong = { lanVe: 0, tamGiac: 0, lac: null,
      get goc() { return goc; }, khoang: [GOC_NHO, GOC_LON],
      get nguoi() { return nv.map(o => ({ id: o.p.id, hien: o.s.visible, ten: o.n.material.opacity })); },
      get moDau() { return md; }, set moDau(v) { if (nha) { md = v; mdYen = true; } },   // test đặt giây để xem khung đứng yên
      get nhan() { return nv.map(o => ({ id: o.p.id, x: o.hop.x, y: o.hop.y, w: o.hop.w, h: o.hop.h, co: Math.min.apply(null, o.nh.dong.filter(d => !d.phu).map(d => d.co)),
        phu: (o.nh.dong.find(d => d.phu) || { co: 0 }).co, dong: o.nh.dong, nv: o.nvHop, sau: !o.s.material.depthTest && o.s.renderOrder > 0 })); },
      get tranhDong() { return nv.filter(o => o.s.userData.td).map(o => ({ id: o.p.id, khung: Math.floor(o.s.userData.td.dem), ox: o.s.userData.td.t.offset.x, oy: o.s.userData.td.t.offset.y })); } };
    let chay = false, raf = 0, t0 = performance.now(), truoc = t0;
    function ve(t) {
      raf = chay ? requestAnimationFrame(ve) : 0;
      const tho = (t - truoc) / 1000, dt = Math.min(.05, tho); truoc = t;
      if (canvas.clientWidth !== rong || canvas.clientHeight !== cao) khung();
      if (md !== null) datCoNv();   // máy quay tính chỗ đứng theo người đủ cỡ, không theo người đang hiện dần
      datMay(t);
      if (md !== null && mdYen) datMoDau();
      else if (md !== null) {
        // chỉ chạy khi cảnh đã vào khung nhìn chừng một nửa; trước đó để yên logo đang tắt
        if (mdCho) { const r = canvas.getBoundingClientRect(), thay = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (thay > Math.min(r.height * .55, innerHeight * .6)) { mdCho = false; if (opts.onMoDau) opts.onMoDau(true); } }
        else { md += Math.min(tho, .25); if (++mdDem > 4 && mdDem < 30 && tho > .11) mdCham += Math.min(4, Math.max(1, tho * 4)); }
        if (md >= nha.DAI || (!mdEp && mdCham > 14)) hetMoDau(); else datMoDau();   // máy quá chậm thì vào thẳng
      }
      if (!tinh) {
        cham.forEach(c => { c.t = (c.t + c.v * dt) % 1; datCham(c); });
        bang.forEach(b => {
          if (b.xoay) b.m.rotation.z += dt * .4;
          else if (b.quay) b.m.rotation.y += dt * .5;
          else if (b.cot) { const k = .75 + .25 * Math.sin(t * .0015 + b.pha); b.m.scale.y = k; b.m.position.y = b.y0 + b.cot * k / 2; }
          else if (b.bang) { b.t = (b.t + dt * .12) % 1; b.m.position.x = b.x0 + b.t * b.dai; }
        });
        // nhân vật đứng yên trên sàn, không nhún nhảy (chị dặn 14/11/2026)
        nv.forEach(o => { o.s.position.y = o.y0; o.s.userData.vien.position.y = o.y0; const td = o.s.userData.td; if (td) { td.dem += dt * td.j.fps; datKhung(td); } });
        if (nuoc) {   // sóng nước
          const pa = nuoc.geometry.attributes.position, g0 = nuoc.userData.goc, k = t * .0012;
          for (let i = 0; i < pa.count; i++) { const x = g0[i * 3], z = g0[i * 3 + 2]; pa.array[i * 3 + 1] = Math.sin(x * .35 + k) * .09 + Math.cos(z * .42 + k * 1.3) * .07; }
          pa.needsUpdate = true; nuoc.geometry.computeVertexNormals();
        }
        datDong(t);
        if (nha) nha.dong.forEach(b => {
          if (b.xoay || b.quay) b.m.rotation.y += dt * (b.xoay || b.quay);
          else if (b.cot) { const k = .78 + .22 * Math.sin(t * .0015 + b.pha); b.m.scale.y = k; b.m.position.y = b.y0 + b.cot * k / 2; }
          else { b.chay = (b.chay + dt * .1) % 1; b.m.position.x = b.x0 + b.chay * b.dai; b.m.scale.setScalar(Math.min(1, 8 * Math.min(b.chay, 1 - b.chay))); }
        });
      } else cham.forEach(datCham);
      datNhan(dt); veCanh();
    }
    function bat() { if (!chay && !document.hidden) { chay = true; truoc = performance.now(); raf = requestAnimationFrame(ve); } }
    function tat() { chay = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    const io = new IntersectionObserver(es => { es[0].isIntersecting ? bat() : tat(); }, { threshold: .01 }); io.observe(canvas);
    const vis = () => (document.hidden ? tat() : (canvas.getBoundingClientRect().bottom > 0 && bat()));
    document.addEventListener('visibilitychange', vis);
    // đổi ngôn ngữ thì vẽ lại bảng tên
    const mo = new MutationObserver(() => { nv.forEach(veNhan); if (nha) nha.veNen(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    if (opts.moDau && nha && !tinh) { md = 0; mdCho = true; }
    if (nha && tinh) nha.dong.forEach(b => { if (b.chay != null) b.m.position.x = b.x0 + b.chay * b.dai + .3; });
    khung(); datMay(0); if (md !== null) datMoDau(); datNhan(); veCanh(); thongKe.lanVe = 0;
    // phông chữ tải xong sau lúc dựng cảnh thì vẽ lại bảng tên cho đúng phông và đúng bề rộng
    // 25/12/2026: lệnh chờ phải kèm chính chữ của các bảng tên (cả VI lẫn EN). Phông chia tệp theo unicode-range; không kèm chữ thì trình duyệt
    // chỉ chờ tệp «latin», tệp «vietnamese» và «latin-ext» về sau đó không ai vẽ lại, bảng tên giữ chữ lẫn hai phông. Một độ đậm tải hỏng
    // (ngoại tuyến, tệp chưa có trong bộ nhớ đệm) thì vẫn vẽ lại bằng độ đậm kia.
    let daBo = false;
    const chuNhan = nv.map(o => [o.p.ten.vi, o.p.ten.en, o.p.vai.vi, o.p.vai.en].join('')).join('');
    if (document.fonts && document.fonts.load) Promise.all(['800 14px ', '600 12px '].concat(NHA ? ['800 30px '] : []).map(k => document.fonts.load(k + KIEU_CHU, chuNhan).catch(() => {}))).then(() => { if (daBo) return; nv.forEach(veNhan); if (nha) nha.veNen(); });

    return {
      phong: DS.map(p => p.id), coMoDau: !!nha && !tinh, xemMoDau, boMoDau: hetMoDau,
      dispose() {
        daBo = true; tat(); io.disconnect(); mo.disconnect(); document.removeEventListener('visibilitychange', vis);
        canvas.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', huy); canvas.removeEventListener('webglcontextrestored', bongLai);
        nv.forEach(o => o.n.material.map.dispose());
        hinh.forEach(g => g.dispose()); vatLieu.forEach(m => m.dispose()); tex.forEach(t => t && t.dispose()); if (nha) nha.dispose(); renderer.dispose();
      },
    };
  }

  window.BizOnVanPhong = { mount, PHONG: PHONG.map(p => ({ id: p.id, ten: p.ten, vai: p.vai })) };
})();
