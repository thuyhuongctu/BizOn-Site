/* Trang chủ – hero 3D (đặc tả 021, PR 1, 04/12/2026).
   Một canvas nằm SAU ảnh trong .hp-stage; ảnh Lumina, thầy Tu Phan, Tèo Soi, tem và hộ chiếu giữ nguyên.
   - Mặt trời trống đồng (.hp-sun) giữ nguyên phía sau nhân vật (06/12/2026, chị chọn: «phía sau là trống đồng»; trước đó
     chỗ này là địa cầu giao thương vẽ bằng 3D). Mặt trống chỉ dịch nhẹ theo chuột; không còn nhãn hay vùng bấm «Go Global».
   - Sa bàn «sông ra biển» thay chỗ bệ tròn (.hp-base): vườn, sông có ghe chở trái, cảng có container và cẩu, tàu.
   Máy quay trực giao theo điểm ảnh của sân khấu nên vật 3D khớp đúng chỗ hình cũ.
   Trang chủ chỉ nạp tệp này khi đủ điều kiện (≥ 1 024 px, có WebGL, không giảm chuyển động, không Tiết kiệm dữ liệu,
   không 2G/3G) và sau khi trang đã tải xong; xem đoạn nạp lười cuối index.html.
   Ngừng vẽ khi khuất màn hình hoặc tab ẩn. Đổi giao diện (Aqua / Đất sét, sáng / tối) hay đổi cỡ cửa sổ thì dựng lại. */
import * as THREE from 'three';

const MAU_CONT = ['#E8762D', '#0E6A6F', '#FDA127', '#85CED1', '#D9534F'];
/* PR 2: các nơi bấm được trên cảnh, mỗi nơi một nhãn liên kết thật (VI/EN).
   06/12/2026: chị bảo xóa chữ «Go Global» trên mặt trống đồng, nên còn ba nơi; Go Global vẫn vào được từ menu «Trò chơi». */
const NOI = [
  { id: 'vuon', url: 'durian-passport/ho-chieu-sau-rieng-3d.html', vi: 'Vườn sầu riêng', en: 'Durian orchard', aVi: 'Vườn sầu riêng: mở game Hộ Chiếu Sầu Riêng', aEn: 'Durian orchard: open the Durian Passport game' },
  { id: 'ben', url: 'ben-phu-sa.html', vi: 'Bến Phù Sa', en: 'Phù Sa Wharf', aVi: 'Bến Phù Sa: mở game Bến Phù Sa, không cần mã', aEn: 'Phù Sa Wharf: open the Bến Phù Sa game, no code needed' },
  { id: 'cang', url: 'BizOn%20Game%203D.html', vi: 'Cảng Cái Mép', en: 'Cái Mép Port', aVi: 'Cảng Cái Mép: mở Bật Nghiệp 3D', aEn: 'Cái Mép Port: open Bật Nghiệp 3D' }
];

export function khoiDong(stage) {
  if (!stage || stage.__bz3d) return stage && stage.__bz3d;
  const sunEl = stage.querySelector('.hp-sun'), baseEl = stage.querySelector('.hp-base');
  if (!sunEl || !baseEl) return null;
  const CAO_KHUNG = 1.08, THU_BAN = .9, HA_BAN = .06;   // khung vẽ so với sân khấu; cỡ sa bàn; độ hạ sa bàn (phần chiều cao sân khấu)
  const tt = window.__bzTrangChu3d = { khung: 0, dung: false, mau: {}, chon: null };
  const coChuot = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let canh = null, thay = true, an = document.hidden, px = 0;

  function mauBien(ten, du) { const v = getComputedStyle(document.documentElement).getPropertyValue(ten).trim(); return new THREE.Color(v || du); }

  function dung() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (W < 50 || H < 50) return null;
    /* 17/12/2026 (chị: «ảnh sa bàn ở trang chủ trả về lúc 2 nhân vật đứng không đè lên dòng sông»): ở bản 3D chân Lumina và thầy
       Tu Phan rơi đúng trên dải sông. Sa bàn thu còn 90 % và hạ xuống 6 % (hai người thì nhích lên 5 %, xem --hp-chan ở index.html)
       để hai người đứng trên bãi cỏ phía sau sông; khung vẽ cao hơn sân khấu 8 % (HC) cho mép dưới sa bàn không bị cắt. */
    const HC = Math.round(H * CAO_KHUNG);
    const toi = document.documentElement.getAttribute('data-theme') === 'dark';
    const M = {
      teal: mauBien('--clay-teal', '#0E6A6F'), cam: mauBien('--clay-orange', '#E8762D'), song: mauBien('--clay-c1', '#85CED1'),
      be: new THREE.Color(toi ? '#C99A5C' : '#E9C98F'), co: new THREE.Color(toi ? '#7FAF84' : '#BFE3B4')
    };
    tt.mau = { song: '#' + M.song.getHexString() };
    const clay = (c, r = .85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, side: THREE.DoubleSide });
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W, HC, false);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;   // 07/12/2026: cây, bến, cảng, tàu đổ bóng xuống mặt cỏ
    const cv = renderer.domElement; cv.className = 'hp-3d'; cv.setAttribute('aria-hidden', 'true');
    stage.insertBefore(cv, stage.firstChild);
    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(0, W, 0, -HC, -3000, 3000); cam.position.z = 1500;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9dede, toi ? 1.1 : 1.7));
    const anhSang = new THREE.DirectionalLight(0xffffff, toi ? 1.1 : 1.5); scene.add(anhSang, anhSang.target);
    const hop = el => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight });
    const sun = hop(sunEl), base = hop(baseEl);
    anhSang.target.position.set(base.x, -base.y, 0); anhSang.position.set(base.x - 300, -base.y + 600, 800);
    anhSang.castShadow = true; anhSang.shadow.mapSize.set(1024, 1024); anhSang.shadow.bias = -.0015; anhSang.shadow.radius = 4;
    Object.assign(anhSang.shadow.camera, { left: -base.w * .7, right: base.w * .7, top: base.w * .7, bottom: -base.w * .7, near: 1, far: 3000 });
    anhSang.shadow.camera.updateProjectionMatrix();
    /* 07/12/2026 (chị: «bục dưới chân Lumina và Tu Phan nên thật hơn»): mặt cỏ và thành đất vẽ bằng canvas, số ngẫu nhiên có hạt giống
       cố định để lần nào dựng cũng ra một hình. Mặt cỏ lấm tấm nhiều sắc xanh; thành sa bàn là đất nhiều lớp, mép trên viền cỏ. */
    const tex = [];
    function veTex(w, h, ve) { const c = document.createElement('canvas'); c.width = w; c.height = h; let s = 20261207; ve(c.getContext('2d'), () => (s = s * 16807 % 2147483647) / 2147483647); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; tex.push(t); return t; }
    const texCo = veTex(512, 512, (g, r) => {
      g.fillStyle = toi ? '#55845A' : '#93C47F'; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 60; i++) {   // mảng đậm nhạt; vẽ lặp sang ô bên cạnh để chỗ nối các ô cỏ không lộ đường thẳng
        const x = r() * 512, y = r() * 512, k = 24 + r() * 70, m = r() < .5 ? 'rgba(52,104,48,.22)' : 'rgba(196,222,128,.22)';
        for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, k); gr.addColorStop(0, m); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + ox - k, y + oy - k, 2 * k, 2 * k); }
      }
      for (let i = 0; i < 5200; i++) { g.fillStyle = 'hsla(' + (88 + r() * 34) + ',' + (32 + r() * 26) + '%,' + ((toi ? 22 : 34) + r() * 26) + '%,.6)'; g.fillRect(r() * 512, r() * 512, 1 + r() * 1.6, 2 + r() * 3.5); }
    });
    texCo.repeat.set(2.5, 2.5);
    const texDat = veTex(1024, 128, (g, r) => {
      const lop = toi ? [['#5E3F27', 0], ['#4A3020', .38], ['#6B4A30', .62], ['#3E281A', .82]] : [['#8C5F3B', 0], ['#734B2E', .38], ['#9C7048', .62], ['#5E3D25', .82]];
      lop.forEach(([m, y]) => { g.fillStyle = m; g.fillRect(0, y * 128, 1024, 128); });
      for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? 'rgba(255,240,215,.16)' : 'rgba(30,18,8,.22)'; g.beginPath(); g.ellipse(r() * 1024, 28 + r() * 100, 1 + r() * 3.5, 1 + r() * 2.2, 0, 0, 7); g.fill(); }
      g.fillStyle = toi ? '#4E7A4E' : '#7DB46B';   // mép cỏ phía trên, lởm chởm
      g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 1024; x += 8) g.lineTo(x, 12 + r() * 12); g.lineTo(1024, 0); g.fill();
    });
    texDat.repeat.set(5, 1); texDat.wrapT = THREE.ClampToEdgeWrapping;
    const huy = [];   // vật cần giải phóng khi dựng lại
    let den = 0; const DEN = new THREE.MeshBasicMaterial({ color: 0xFFC46B });   // PR 3: đèn chỉ thắp ở chế độ tối
    const thapDen = (cha, x, y, z, r) => { if (!toi) return; const d = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), DEN); d.position.set(x, y, z); cha.add(d); den++; return d; };


    /* ---- Sa bàn ---- */
    const BR = base.w / 2 * THU_BAN, nghieng = -Math.acos(Math.min(.98, base.h / base.w * 1.6));
    const ban = new THREE.Group(); ban.position.set(base.x, -(base.y + base.h * .08 + H * HA_BAN), 0); ban.rotation.x = nghieng; scene.add(ban);
    const day = BR * .12, datM = new THREE.MeshStandardMaterial({ map: texDat, roughness: .95 }), dayM = clay(toi ? '#3E281A' : '#6B4A30');
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(BR, BR * .95, day, 96, 1, false), [datM, dayM, dayM]);
    mat.rotation.x = Math.PI / 2; mat.position.z = -day / 2; ban.add(mat);
    const co = new THREE.Mesh(new THREE.CircleGeometry(BR * .995, 96), new THREE.MeshStandardMaterial({ map: texCo, roughness: .92 })); co.position.z = .5; co.receiveShadow = true; ban.add(co);
    const S = BR / 7;
    const song = new THREE.CatmullRomCurve3([[-6.6, -1.2], [-4, 1.4], [-1.5, .4], [1.2, 2.2], [3.6, 1.1], [6.6, 2]].map(([x, y]) => new THREE.Vector3(x * S, y * S, 1)));
    const sp = song.getSpacedPoints(140);
    function dai(rong, z) {   // dải dọc theo sông: bờ cát rộng hơn, mặt nước hẹp hơn nằm trên
      const pos = [], idx = [];
      sp.forEach((p, i) => { const t = song.getTangentAt(i / 140), n = new THREE.Vector3(-t.y, t.x, 0).multiplyScalar(S * (.45 + .3 * i / 140) * rong); pos.push(p.x + n.x, p.y + n.y, z, p.x - n.x, p.y - n.y, z); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    }
    const bo = new THREE.Mesh(dai(1.45, .9), clay(toi ? '#A88B5E' : '#D9C495', .95)); bo.receiveShadow = true; ban.add(bo);
    const nuoc = new THREE.Mesh(dai(1, 1.2), new THREE.MeshStandardMaterial({ color: M.song.clone().lerp(new THREE.Color('#2F8FA8'), .45), roughness: .18, metalness: .15, side: THREE.DoubleSide }));
    nuoc.receiveShadow = true; ban.add(nuoc);
    const vuon = new THREE.Group(); ban.add(vuon);
    const cay = [];   // 24/12/2026 (chị: «sa bàn còn một số chi tiết tĩnh, cho chuyển động»): cây đung đưa nhẹ quanh gốc
    [[-5.4, -1.4], [-4.5, -2.6], [-3.3, -3.5], [-6.1, -0.2], [-2.2, -4.4], [-5.6, 2.6], [-3.6, 3.4], [1.4, 4.6], [-1.2, 4.4]].forEach(([x, y], i) => {
      const g = new THREE.Group(), th = new THREE.Mesh(new THREE.CylinderGeometry(.05 * S, .08 * S, .4 * S, 8), clay('#6E4A30'));
      th.rotation.x = Math.PI / 2; th.position.z = .2 * S; th.castShadow = true; g.add(th);
      [[0, 0, .55, .3, '#3F7F45'], [.14, .08, .66, .22, '#4E9A5B'], [-.12, -.06, .7, .2, '#5DA868'], [0, .02, .82, .16, '#6DB574']].forEach(([a, b, z, r, m]) => {   // tán sầu riêng nhiều lớp
        const tn = new THREE.Mesh(new THREE.IcosahedronGeometry(r * S, 1), clay(m, .9)); tn.position.set(a * S, b * S, z * S); tn.scale.z = .85; tn.castShadow = true; g.add(tn);
      });
      g.position.set(x * S, y * S, 1); g.rotation.z = i * 1.3; g.scale.setScalar(.8 + (i % 3) * .2); (i < 5 ? vuon : ban).add(g); cay.push(g);
    });
    const benG = new THREE.Group(); benG.position.set(-2.9 * S, -0.3 * S, 1); ban.add(benG);
    const san = new THREE.Mesh(new THREE.BoxGeometry(.9 * S, 1.1 * S, .14 * S), clay('#B07A4E')); san.position.z = .2 * S; benG.add(san);
    [[-.38, -.48], [.38, -.48], [-.38, .48], [.38, .48]].forEach(([x, y]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.05 * S, .05 * S, .4 * S), clay('#7A5236')); c.rotation.x = Math.PI / 2; c.position.set(x * S, y * S, .12 * S); benG.add(c); });
    const ma = new THREE.Mesh(new THREE.BoxGeometry(.5 * S, .5 * S, .06 * S), clay(M.cam)); ma.position.set(0, -.1 * S, .55 * S); ma.rotation.x = Math.PI / 2; benG.add(ma);   // bảng tên bến
    const cang = new THREE.Group(); cang.position.set(5.1 * S, 0.9 * S, 1); ban.add(cang);
    const ke = new THREE.Mesh(new THREE.BoxGeometry(2.4 * S, 1.2 * S, .25 * S), clay('#D7E3E3')); ke.position.z = .12 * S; cang.add(ke);
    /* 07/12/2026 (chị: «xe tải và tàu container nên thật chút, không vẽ tượng trưng»): vỏ container có gân dọc, mép khung,
       cửa hai cánh; tàu có thân mũi nhọn, đáy đỏ, cabin lái và ống khói ở đuôi; xe đầu kéo chở container chạy trên đường nhựa. */
    const texCont = veTex(128, 64, (g, r) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 64);
      for (let x = 2; x < 128; x += 5) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x, 4, 1.5, 56); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + 2, 4, 1, 56); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 128, 4); g.fillRect(0, 60, 128, 4); g.fillRect(0, 0, 3, 64); g.fillRect(125, 0, 3, 64);
    });
    const matCont = {}; const mCont = m => matCont[m] || (matCont[m] = new THREE.MeshStandardMaterial({ color: m, map: texCont, roughness: .7, metalness: .15 }));
    const container = (dai, rong, cao, m) => {   // một container có gân, tự đổ bóng
      const c = new THREE.Mesh(new THREE.BoxGeometry(dai, rong, cao), mCont(m)); c.castShadow = c.receiveShadow = true; return c;
    };
    for (let i = 0; i < 10; i++) { const c = container(.5 * S, .2 * S, .2 * S, MAU_CONT[i % 5]); c.position.set((-.8 + (i % 4) * .52) * S, (-.25 + Math.floor(i / 4) % 2 * .3) * S, (.37 + (i > 7 ? .25 : 0)) * S); cang.add(c); }
    const cot = new THREE.Mesh(new THREE.BoxGeometry(.12 * S, .12 * S, 1.6 * S), clay('#E8762D')); cot.position.set(1 * S, .4 * S, .9 * S); cang.add(cot);
    const tay = new THREE.Mesh(new THREE.BoxGeometry(1.4 * S, .1 * S, .1 * S), clay('#E8762D')); tay.position.set(.5 * S, .4 * S, 1.65 * S); cang.add(tay);
    const moc = new THREE.Group(); moc.position.set(-.55 * S, 0, 0); tay.add(moc);   // PR 3: container treo dưới đầu tay cẩu, nâng lên hạ xuống
    const dayCau = new THREE.Mesh(new THREE.BoxGeometry(.02 * S, .02 * S, 1), clay("#333333")); moc.add(dayCau);
    const hangMoc = container(.5 * S, .2 * S, .2 * S, MAU_CONT[2]); moc.add(hangMoc);
    thapDen(cot, 0, 0, .85 * S, .09 * S); thapDen(ke, -1 * S, -.5 * S, .2 * S, .07 * S); thapDen(ke, 1 * S, -.5 * S, .2 * S, .07 * S);
    const ghe = Array.from({ length: 4 }, (_, i) => {
      const b = new THREE.Group(), vo = new THREE.Shape();   // ghe gỗ hai đầu nhọn, mui cong, chở sầu riêng
      vo.moveTo(-.36 * S, 0); vo.quadraticCurveTo(-.2 * S, -.13 * S, 0, -.13 * S); vo.quadraticCurveTo(.2 * S, -.13 * S, .36 * S, 0); vo.quadraticCurveTo(.2 * S, .13 * S, 0, .13 * S); vo.quadraticCurveTo(-.2 * S, .13 * S, -.36 * S, 0);
      const h = new THREE.Mesh(new THREE.ExtrudeGeometry(vo, { depth: .1 * S, bevelEnabled: true, bevelThickness: .02 * S, bevelSize: .02 * S, bevelSegments: 2 }), clay('#7A4E2E', .8));
      const mui = new THREE.Mesh(new THREE.CylinderGeometry(.1 * S, .1 * S, .22 * S, 12, 1, true, 0, Math.PI), clay('#C9A46A', .9)); mui.rotation.z = Math.PI / 2; mui.position.set(-.1 * S, 0, .12 * S);
      b.add(h, mui);
      [[.12, -.04], [.2, .04], [.1, .05]].forEach(([x, y]) => { const q = new THREE.Mesh(new THREE.IcosahedronGeometry(.055 * S, 1), clay('#8FB33A', .9)); q.position.set(x * S, y * S, .15 * S); b.add(q); });
      b.traverse(o => { if (o.isMesh) o.castShadow = true; });
      thapDen(b, -.24 * S, 0, .2 * S, .05 * S); ban.add(b); return { b, t: i / 4 };
    });
    /* Biển phía đông nam: tàu container chạy trên mặt nước chứ không trượt trên cỏ; bờ cát viền quanh. */
    const BO_BIEN = [[6.95, .1], [5.2, -.1], [4.2, -.6], [3.6, -1.8], [3.3, -3.4], [2.5, -5.2], [1.7, -6.75]];
    const vungBien = lui => {
      const sh = new THREE.Shape(); BO_BIEN.forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo']((x - lui) * S, (y - lui * .4) * S));
      const a0 = Math.atan2(BO_BIEN[6][1], BO_BIEN[6][0]), a1 = Math.atan2(BO_BIEN[0][1], BO_BIEN[0][0]);
      for (let k = 0; k <= 24; k++) { const a = a0 + (a1 - a0) * k / 24; sh.lineTo(Math.cos(a) * BR * .99, Math.sin(a) * BR * .99); }
      return new THREE.ShapeGeometry(sh, 24);
    };
    const cat = new THREE.Mesh(vungBien(.35), clay(toi ? '#A88B5E' : '#D9C495', .95)); cat.position.z = .8; cat.receiveShadow = true; ban.add(cat);
    const bien = new THREE.Mesh(vungBien(0), new THREE.MeshStandardMaterial({ color: toi ? '#1F5F78' : '#3C8FB0', roughness: .15, metalness: .2 })); bien.position.z = 1.1; bien.receiveShadow = true; ban.add(bien);
    const tau = new THREE.Group(), hinhTau = new THREE.Shape();
    hinhTau.moveTo(-1.15 * S, -.26 * S); hinhTau.lineTo(.75 * S, -.26 * S); hinhTau.quadraticCurveTo(1.12 * S, -.2 * S, 1.22 * S, 0); hinhTau.quadraticCurveTo(1.12 * S, .2 * S, .75 * S, .26 * S); hinhTau.lineTo(-1.15 * S, .26 * S); hinhTau.lineTo(-1.15 * S, -.26 * S);
    const lopThan = (z0, cao, m) => { const v = new THREE.Mesh(new THREE.ExtrudeGeometry(hinhTau, { depth: cao, bevelEnabled: false, curveSegments: 10 }), clay(m, .55)); v.position.z = z0; tau.add(v); return v; };
    lopThan(0, .1 * S, '#9E2A2B'); lopThan(.1 * S, .2 * S, '#16324F');   // đáy đỏ dưới nước, mạn xanh đậm
    const boong = new THREE.Mesh(new THREE.ShapeGeometry(hinhTau, 10), clay('#C8CDD0', .8)); boong.position.z = .301 * S; tau.add(boong);
    for (let k = 0; k < 6; k++) for (let j = 0; j < 2; j++) for (let t = 0; t < 2; t++) {   // 6 dãy × 2 hàng × 2 tầng
      const c = container(.28 * S, .2 * S, .12 * S, MAU_CONT[(k * 3 + j + t * 2) % 5]); c.position.set((-.62 + k * .3) * S, (j ? .11 : -.11) * S, (.37 + t * .125) * S); tau.add(c);
    }
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(.24 * S, .5 * S, .42 * S), clay('#F2F2EE', .6)); cabin.position.set(-.98 * S, 0, .51 * S); tau.add(cabin);
    const kinh = new THREE.Mesh(new THREE.BoxGeometry(.03 * S, .46 * S, .07 * S), clay('#1B2A34', .2)); kinh.position.set(-.855 * S, 0, .64 * S); tau.add(kinh);
    const cau = new THREE.Mesh(new THREE.BoxGeometry(.14 * S, .66 * S, .04 * S), clay('#F2F2EE', .6)); cau.position.set(-.95 * S, 0, .7 * S); tau.add(cau);   // cánh gà buồng lái
    const khoi = new THREE.Mesh(new THREE.CylinderGeometry(.06 * S, .07 * S, .2 * S, 12), clay(M.cam, .6)); khoi.rotation.x = Math.PI / 2; khoi.position.set(-1.07 * S, 0, .8 * S); tau.add(khoi);
    tau.scale.setScalar(1.15); ban.add(tau); thapDen(tau, .9 * S, 0, .42 * S, .06 * S);
    const duongTau = new THREE.CatmullRomCurve3([[4.7, -.85], [5.4, -2.4], [5.0, -4.0], [3.8, -5.1]].map(([x, y]) => new THREE.Vector3(x * S, y * S, 1)));   // từ cảng ra biển, tới mép sa bàn
    /* Đường nhựa từ Bến Phù Sa ra cảng, bờ nam sông; xe đầu kéo chở container chạy đi chạy về. */
    const duongXe = new THREE.CatmullRomCurve3([[-2.6, -1.0], [-1.6, -2.3], [.4, -2.7], [2.2, -2.1], [3.3, -1.0], [4.0, .2]].map(([x, y]) => new THREE.Vector3(x * S, y * S, 1)));
    const texDuong = veTex(256, 32, (g) => { g.fillStyle = '#5B6064'; g.fillRect(0, 0, 256, 32); g.fillStyle = '#7A7F83'; g.fillRect(0, 0, 256, 3); g.fillRect(0, 29, 256, 3); g.fillStyle = '#F4EFD8'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 15, 16, 2); });
    texDuong.repeat.set(6, 1); texDuong.wrapT = THREE.ClampToEdgeWrapping;
    { const dp = duongXe.getSpacedPoints(80), pos = [], uv = [], idx = [];
      dp.forEach((q, i) => { const tg = duongXe.getTangentAt(i / 80), n = new THREE.Vector3(-tg.y, tg.x, 0).multiplyScalar(.17 * S); pos.push(q.x + n.x, q.y + n.y, 1.4, q.x - n.x, q.y - n.y, 1.4); uv.push(i / 80, 1, i / 80, 0); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const duong = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: texDuong, roughness: .9, side: THREE.DoubleSide })); duong.receiveShadow = true; ban.add(duong); }
    const xe = new THREE.Group();
    { const den0 = clay('#1C1C1C', .9);
      const dau = new THREE.Mesh(new THREE.BoxGeometry(.2 * S, .18 * S, .17 * S), clay('#D9534F', .45)); dau.position.set(.4 * S, 0, .16 * S); xe.add(dau);   // cabin đầu kéo
      const kinhXe = new THREE.Mesh(new THREE.BoxGeometry(.02 * S, .15 * S, .06 * S), clay('#1B2A34', .2)); kinhXe.position.set(.505 * S, 0, .2 * S); xe.add(kinhXe);
      const san = new THREE.Mesh(new THREE.BoxGeometry(.95 * S, .14 * S, .04 * S), den0); san.position.set(0, 0, .075 * S); xe.add(san);
      const ctn = container(.62 * S, .17 * S, .17 * S, MAU_CONT[1]); ctn.position.set(-.13 * S, 0, .185 * S); xe.add(ctn);
      [.42, .18, -.24, -.36].forEach(x => [-1, 1].forEach(sd => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.045 * S, .045 * S, .035 * S, 14), den0); b.position.set(x * S, sd * .08 * S, .045 * S); xe.add(b); }));
      xe.scale.setScalar(1.35); xe.traverse(o => { if (o.isMesh) o.castShadow = true; }); ban.add(xe); thapDen(xe, .51 * S, .06 * S, .1 * S, .02 * S); }
    if (toi) { const pl = new THREE.PointLight(0xFFB347, 1.2, BR * 1.2, 1.4); pl.position.set(5.1 * S, 1 * S, 1.6 * S); ban.add(pl); }
    const lap = new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 50 }, () => new THREE.Vector3())), new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false }));
    [benG, cang, tau].forEach(g => g.traverse(o => { if (o.isMesh) o.castShadow = true; }));
    ban.add(lap); const ls = Array.from({ length: 50 }, (_, i) => [i / 50, ((i * 37) % 50) / 50 - .5]);
    /* 24/12/2026: mặt biển lấp lánh, các đốm sáng trôi chậm theo hướng ra khơi rồi quay lại từ bờ (mặt sông đã có đốm trôi theo dòng) */
    const lapBien = new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 36 }, () => new THREE.Vector3())), new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: .85 }));
    ban.add(lapBien);
    const ngau = k => { const v = Math.sin(k) * 43758.5453; return v - Math.floor(v); }, lb = Array.from({ length: 36 }, (_, i) => [ngau(i * 12.9898 + 1), .06 + .88 * ngau(i * 78.233 + 2)]);   // [tiến ra khơi 0..1, ngang]: rải đều kiểu ngẫu nhiên, không xếp hàng
    const diemBien = (a, b) => { const g0 = new THREE.Vector2(4.3, -1.2).lerp(new THREE.Vector2(2.8, -5.5), b), g1 = new THREE.Vector2(6.3, -1.4).lerp(new THREE.Vector2(4.2, -5.2), b); return g0.lerp(g1, a); };

    const neo = (cha, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); cha.add(o); return o; };
    const noi = {
      vuon: { g: vuon, neo: neo(vuon, -4.4 * S, -2.6 * S, 1.2 * S), z0: 0 },
      ben: { g: benG, neo: neo(benG, 0, 0, 1.3 * S), z0: benG.position.z },
      cang: { g: cang, neo: neo(cang, .4 * S, .4 * S, 2.3 * S), z0: cang.position.z }
    };
    let chon = null;
    const tia = new THREE.Raycaster(), ndc = new THREE.Vector2(), tam = new THREE.Vector3();
    function nhinTai(x, y) {   // x, y theo điểm ảnh của sân khấu
      ndc.set(x / W * 2 - 1, -(y / HC) * 2 + 1); tia.setFromCamera(ndc, cam);
      let gan = null, kc = Infinity;
      for (const id in noi) {   // kiểm trúng theo chỗ gốc (chưa nhô lên), để con trỏ không trượt khỏi nơi vừa nhô
        const n = noi[id], z = n.g.position.z;
        n.g.position.z = n.z0;
        n.g.updateMatrixWorld(true);
        const h = tia.intersectObject(n.g, true)[0]; if (h && h.distance < kc) { kc = h.distance; gan = id; }
        n.g.position.z = z;
        n.g.updateMatrixWorld(true);
      }
      return gan;
    }
    const viTri = id => { noi[id].neo.getWorldPosition(tam); return { x: tam.x, y: -tam.y }; };
    const hop3 = new THREE.Box3();
    function diemThu(id, mo) {   // tìm một điểm trên mô hình không bị ảnh hay nhãn che (để test rê chuột); mo(x, y) → phần tử ở đó
      hop3.setFromObject(noi[id].g); const c = [];
      for (const x of [hop3.min.x, hop3.max.x]) for (const y of [hop3.min.y, hop3.max.y]) for (const z of [hop3.min.z, hop3.max.z]) c.push(new THREE.Vector3(x, y, z));
      const xs = c.map(v => v.x), ys = c.map(v => -v.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      // lưới 24 × 24 trên khung bao; chọn ô trúng có nhiều ô trúng quanh nó nhất (sâu trong mô hình, xa mép):
      // điểm sát mép dễ bị nhân vật che hoặc trượt khỏi mô hình khi sa bàn và lớp ảnh dịch theo chuột
      const N = 24, o = [];
      for (let i = 0; i < N; i++) { o.push([]); for (let j = 0; j < N; j++) {
        const x = x0 + (x1 - x0) * (i + .5) / N, y = y0 + (y1 - y0) * (j + .5) / N, e = mo(x, y);
        o[i].push(e && e.tagName !== 'IMG' && !(e.closest && e.closest('a')) && nhinTai(x, y) === id ? { x, y } : null);
      } }
      let tot = null, diemTot = -1;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        if (!o[i][j]) continue; let d = 0;
        for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (o[i + a] && o[i + a][j + b]) d++;
        if (d > diemTot) { diemTot = d; tot = o[i][j]; }
      }
      return tot;
    }

    let tNghieng = 0;
    function ve(t, dt) {
      for (const id in noi) {
        const n = noi[id], len = chon === id ? 1 : 0;
        n.g.position.z += ((n.z0 + len * .35 * S) - n.g.position.z) * .15;
      }
      ghe.forEach(o => { o.t = (o.t + dt * .03) % 1; const p = song.getPointAt(o.t), g = song.getTangentAt(o.t); o.b.position.set(p.x, p.y, 1.5 + Math.sin(t * 3 + o.t * 30) * .6); o.b.rotation.z = Math.atan2(g.y, g.x); });
      const u = (1 - Math.cos(t * Math.PI / 12)) / 2, uu = Math.min(.999, Math.max(.001, u)), di = Math.sin(t * Math.PI / 12) >= 0;   // 24 giây một vòng ra khơi rồi về
      const ux = (1 - Math.cos(t * Math.PI / 9)) / 2, uxx = Math.min(.995, Math.max(.005, ux)), xeDi = Math.sin(t * Math.PI / 9) >= 0;   // xe 18 giây một vòng đi rồi về
      const px2 = duongXe.getPointAt(uxx), tx = duongXe.getTangentAt(uxx); xe.position.set(px2.x, px2.y, 1.5); xe.rotation.z = Math.atan2(tx.y, tx.x) + (xeDi ? 0 : Math.PI);
      const pt = duongTau.getPointAt(uu), tg = duongTau.getTangentAt(uu); tau.position.set(pt.x, pt.y, 1); tau.rotation.z = Math.atan2(tg.y, tg.x) + (di ? 0 : Math.PI);
      tay.rotation.z = Math.sin(t * .6) * .5;
      cay.forEach((g, i) => { g.rotation.x = Math.sin(t * 1.1 + i * 1.7) * .035; g.rotation.y = Math.sin(t * .8 + i * 2.3) * .025; });   // lay nhẹ quanh gốc
      { const a = lapBien.geometry.attributes.position; lb.forEach((l, i) => { l[0] = (l[0] + dt * .025) % 1; const p = diemBien(l[0], l[1]); a.setXYZ(i, p.x * S, p.y * S, 1.6); }); a.needsUpdate = true;
        lapBien.material.opacity = .55 + .3 * Math.sin(t * 2.2); }
      const nang = (Math.sin(t * .9) + 1) / 2; moc.position.z = -(.25 + nang * .9) * S; dayCau.scale.z = (.25 + nang * .9) * S; dayCau.position.z = (.25 + nang * .9) * S / 2;
      sunEl.style.translate = lechCau.toFixed(2) + 'px 0';   // mặt trống đồng dịch nhẹ theo chuột
      const a = lap.geometry.attributes.position; ls.forEach((l, i) => { l[0] = (l[0] + dt * .05) % 1; const p = song.getPointAt(l[0]); a.setXYZ(i, p.x + l[1] * S * .6, p.y + l[1] * S * .3, 2); }); a.needsUpdate = true;
      // nghiêng theo chuột tính theo thời gian thật, không theo số khung: máy vẽ 13 khung/giây hay 60 khung/giây đều nghiêng xong trong
      // khoảng một giây (trước đây 4 % mỗi khung, máy chậm phải vài giây mới tới, mô hình trượt khỏi con trỏ khi đang rê)
      const dtN = tNghieng ? Math.min(.5, Math.max(0, t - tNghieng)) : dt; tNghieng = t;
      ban.rotation.z += ((px * .12) - ban.rotation.z) * (1 - Math.pow(.96, dtN * 60));
      renderer.render(scene, cam);
    }
    let lechCau = 0;
    /* Cho test: dải sông (kể cả bờ cát) và mặt cỏ theo điểm ảnh của sân khấu, để kiểm chân hai cố vấn không đứng trên sông */
    const songMH = () => { ban.updateMatrixWorld(true); const v = (x, y) => ban.localToWorld(new THREE.Vector3(x, y, 1)); return sp.filter((_, i) => i % 4 === 0).map((p, k) => { const i = k * 4, t = song.getTangentAt(i / 140), n = new THREE.Vector3(-t.y, t.x, 0).multiplyScalar(S * (.45 + .3 * i / 140) * 1.45), a = v(p.x + n.x, p.y + n.y), b = v(p.x - n.x, p.y - n.y); return { x: (a.x + b.x) / 2, tren: Math.min(-a.y, -b.y), duoi: Math.max(-a.y, -b.y) }; }); };
    const matCo = () => { ban.updateMatrixWorld(true); const c = ban.localToWorld(new THREE.Vector3(0, 0, 1)), t = ban.localToWorld(new THREE.Vector3(0, BR, 1)); return { x: c.x, y: -c.y, rx: BR, ry: Math.abs(t.y - c.y) }; };
    const trangThai = () => { const w = new THREE.Vector3(); hangMoc.getWorldPosition(w); const tl = tau.position; return { moc: -w.y, tau: [tl.x, tl.y], tauR: Math.hypot(tl.x, tl.y) / BR, xe: [xe.position.x, xe.position.y] }; };
    const vat = { ve, renderer, scene, cam, cv, ban, tay, moc, cang, ghe, xe, tau, cay, lap, lapBien, nuoc, bien, song, duongTau, duongXe, S, BR };   // cho công cụ chụp lớp sa bàn điện thoại (scripts/3d/chup-sa-ban-dong.mjs)
    return {
      vat, den, trangThai, songMH, matCo, lechCau: v => { lechCau = v; },
      cv, ve, nhinTai, viTri, diemThu, chon: id => { chon = id; },
      huy() { renderer.setAnimationLoop(null); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); }); tex.forEach(t => t.dispose()); renderer.dispose(); cv.remove(); }
    };
  }

  let last = performance.now();
  function vong() {
    const now = performance.now(), dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
    if (!canh || !thay || an) return;
    chieuSau(now / 1000); canh.ve(now / 1000, dt); viTriNhan(); tt.khung++;
    if (tt.khung === 1) stage.classList.add('co-3d');
  }
  let raf = 0;
  function chay() { if (raf) return; const f = () => { raf = requestAnimationFrame(f); vong(); }; raf = requestAnimationFrame(f); }
  function dungLai() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function dungLaiCanh() {
    const cu = canh; canh = null; if (cu) cu.huy();
    if (!window.matchMedia('(min-width:1024px)').matches) { stage.classList.remove('co-3d'); return; }
    canh = dung(); if (!canh) stage.classList.remove('co-3d'); else { canh.chon(tt.chon || null); tt.den = canh.den; }
  }

  canh = dung(); if (!canh) return null;

  /* PR 2: nhãn liên kết thật cho bốn nơi; rê chuột hoặc Tab tới thì nơi đó nhô lên và nhãn sáng lên; bấm vào mô hình thì mở game */
  const lop = document.createElement('nav'); lop.className = 'hp-3d-nhan';
  lop.setAttribute('aria-label', 'Vào game từ sa bàn'); lop.setAttribute('data-en-aria', 'Enter a game from the diorama');
  const nhan = {};
  NOI.forEach(n => {
    const a = document.createElement('a'); a.href = n.url; a.dataset.noi = n.id; a.textContent = n.vi;
    a.setAttribute('data-en', n.en); a.setAttribute('aria-label', n.aVi); a.setAttribute('data-en-aria', n.aEn);
    a.addEventListener('focus', () => datChon(n.id, false)); a.addEventListener('blur', () => datChon(null, false));
    lop.appendChild(a); nhan[n.id] = a;
  });
  stage.appendChild(lop); if (window.clayRefreshLang) window.clayRefreshLang();
  let chonId = null;
  function datChon(id, chuot) {
    chonId = id; tt.chon = id; if (canh) canh.chon(id);
    for (const k in nhan) nhan[k].classList.toggle('sang', k === id);
    stage.style.cursor = id && chuot ? 'pointer' : '';
  }
  /* thân hai cố vấn (tranh động, không nhận chuột) tính như ảnh che khi tìm điểm thử */
  tt.diem = id => { const r = stage.getBoundingClientRect(), d = canh.diemThu(id, (x, y) => trenNguoi(r.left + x, r.top + y) ? stage.querySelector(':scope > img') : document.elementFromPoint(r.left + x, r.top + y)); return d && { x: r.left + d.x, y: r.top + d.y }; };
  /* 17/12/2026 (chị: «chữ Bến Phù Sa và Vườn sầu riêng đang bị đè lên nhau»): nhãn bám theo điểm 3D, nên khi sa bàn nhỏ
     (màn 1 024–1 100 px) hai nhãn gần nhau chạm vào nhau. Sau khi tính chỗ, cặp nào chồng ngang mà khe dọc dưới KHE_NHAN
     thì đẩy nhãn trên lên, nhãn dưới xuống mỗi bên một nửa cho đủ khe. (v.x, v.y) là giữa mép dưới của nhãn. */
  const KHE_NHAN = 10;
  function viTriNhan() {
    if (!canh) return;
    const ds = [];
    for (const k in nhan) { const v = canh.viTri(k); ds.push({ k, x: Math.round(v.x), y: Math.round(v.y), w: nhan[k].offsetWidth, h: nhan[k].offsetHeight }); }
    ds.sort((m, n) => m.y - n.y);
    for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) {
      const tren = ds[i], duoi = ds[j];
      if (Math.abs(tren.x - duoi.x) >= (tren.w + duoi.w) / 2 + 4) continue;   // không chồng ngang
      const thieu = KHE_NHAN - ((duoi.y - duoi.h) - tren.y);
      if (thieu > 0) { const nua = Math.ceil(thieu / 2); tren.y -= nua; duoi.y += nua; }
    }
    for (const d of ds) nhan[d.k].style.transform = 'translate(' + d.x + 'px,' + d.y + 'px) translate(-50%,-100%)';
  }
  if (coChuot) {
    stage.addEventListener('pointermove', e => {
      if (!canh) return;
      if (doTeo(e.clientX, e.clientY) || e.target.tagName === 'IMG' || trenNguoi(e.clientX, e.clientY)) return datChon(null, true);
      if (e.target.closest && e.target.closest('.hp-3d-nhan')) return datChon(e.target.dataset.noi || null, false);
      const r = stage.getBoundingClientRect(); datChon(canh.nhinTai(e.clientX - r.left, e.clientY - r.top), true);
    });
    stage.addEventListener('pointerleave', () => { trongTeo = false; datChon(null, true); });
    stage.addEventListener('click', e => {
      if (!chonId || e.target.tagName === 'IMG' || (e.target.closest && e.target.closest('a, .bz-tranh-dong'))) return;
      const n = NOI.find(x => x.id === chonId); if (n) location.href = n.url;
    });
  }
  let py = 0;
  if (coChuot) addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  /* PR 3: chiều sâu theo chuột (nhân vật gần dịch nhiều, tem và hộ chiếu ở xa dịch ít, địa cầu xa nhất ≤ 4 px);
     Lumina và thầy Tu Phan đung đưa rất nhẹ (cố vấn không nhún nhảy); rê chuột vào Tèo Soi thì Tèo vỗ cánh một nhịp. */
  const lopAnh = () => [...stage.querySelectorAll(':scope > img, :scope > .bz-tranh-dong, :scope > .hp-bong')];   // bóng dưới chân dịch cùng nhân vật
  const sau = el => /anh-tu|huong-ao-dai|teo/.test(el.getAttribute('src') || '') || el.classList.contains('bz-tranh-dong') || el.classList.contains('hp-bong') ? 12 : 6;
  const coVan = el => /anh-tu|huong-ao-dai/.test(el.getAttribute('src') || '');
  let dx = 0, dy = 0; tt.lech = { cau: 0 }; tt.vo = 0;
  function chieuSau(t) {
    if (!coChuot) return;
    dx += (px - dx) * .08; dy += (py - dy) * .08;
    lopAnh().forEach((el, i) => {
      const k = sau(el); el.style.translate = (dx * k).toFixed(2) + 'px ' + (dy * k * .5).toFixed(2) + 'px';
      if (coVan(el)) { el.style.transformOrigin = '50% 100%'; el.style.rotate = (Math.sin(t * .5 + i * 1.7) * .8).toFixed(3) + 'deg'; }
    });
    tt.lech.cau = dx * 4; if (canh) canh.lechCau(tt.lech.cau);
  }
  function voCanh(el) {
    if (!el || el.__dangVo || !el.animate) return; el.__dangVo = true; tt.vo++;
    const a = el.animate([{ scale: '1 1' }, { scale: '1.06 .94' }, { scale: '.96 1.05' }, { scale: '1.03 .98' }, { scale: '1 1' }], { duration: 650, easing: 'ease-out' });
    a.onfinish = a.oncancel = () => { el.__dangVo = false; };
  }
  /* Khung tranh động của Tèo không nhận chuột (pointer-events: none), nên dò theo vị trí: con trỏ vừa vào khung Tèo thì vỗ cánh */
  const teo = () => { const sp = stage.querySelector(':scope > img[data-tranh-dong*="teo-"] + .bz-tranh-dong'); return sp && sp.offsetWidth ? sp : stage.querySelector(':scope > img[data-tranh-dong*="teo-"]'); };
  /* 07/12/2026: Lumina và thầy Tu Phan cũng cử động (tranh động), ảnh tĩnh ẩn đi nên không còn nhận chuột; con trỏ nằm trên
     thân hai người thì không chọn nơi nào trên sa bàn phía sau, như khi còn là ảnh tĩnh. */
  function trenNguoi(x, y) {
    return [...stage.querySelectorAll(':scope > img[data-tranh-dong]:not([data-tranh-dong*="teo-"]) + .bz-tranh-dong')].some(el => {
      const r = el.getBoundingClientRect(); return x >= r.left + r.width * .2 && x <= r.right - r.width * .2 && y >= r.top && y <= r.bottom;
    });
  }
  let trongTeo = false;
  function doTeo(x, y) {
    const el = teo(); if (!el) return false;
    const r = el.getBoundingClientRect(), vao = x >= r.left + r.width * .15 && x <= r.right - r.width * .15 && y >= r.top + r.height * .1 && y <= r.bottom - r.height * .05;
    if (vao && !trongTeo) voCanh(el); trongTeo = vao; return vao;
  }
  tt.dong = () => canh.trangThai();
  tt.song = () => canh.songMH(); tt.matCo = () => canh.matCo(); tt.vat = () => canh && canh.vat;
  tt.den = canh.den;
  new IntersectionObserver(es => { thay = es[0].isIntersecting; tt.dung = !thay; }, { rootMargin: '80px' }).observe(stage);
  document.addEventListener('visibilitychange', () => { an = document.hidden; tt.dung = an; last = performance.now(); });
  let hen = 0; addEventListener('resize', () => { clearTimeout(hen); hen = setTimeout(dungLaiCanh, 250); });
  new MutationObserver(dungLaiCanh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-bang-mau'] });
  chay();
  return stage.__bz3d = { dung: dungLai, tiep: chay, dungLai: dungLaiCanh };
}
