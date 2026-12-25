/* BizOn – <three-d-stage>: khung xem mô hình 3D dùng chung cho các trang
 * "phòng trưng bày" nhỏ (three.js), tách biệt khỏi màn chơi chính.
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
 *
 * Dùng: <three-d-stage background="#f3eee6" autorotate></three-d-stage>
 * rồi ở script riêng: stage.ready.then(function () { stage.setObject(group); });
 * setObject() tự canh khung hình theo bounding box của vật thể, không cần
 * biết trước kích thước. Kéo chuột/chạm để xoay quanh vật thể, lăn chuột
 * (hoặc chụm 2 ngón) để phóng to/thu nhỏ.
 *
 * Nạp sau js/vendor/three.min.js (bản three.js toàn cục đã dùng ở Sảnh 3D –
 * js/hub3d.js) – không cần ES module/CDN riêng.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof customElements === 'undefined') return;
  if (typeof THREE === 'undefined') return;

  var ThreeDStage = function () {
    var el = Reflect.construct(HTMLElement, [], ThreeDStage);
    el._object = null;
    el._theta = Math.PI * 0.22;
    el._phi = Math.PI * 0.38;
    el._radius = 1.4;
    el._target = new THREE.Vector3(0, 0.1, 0);
    el._dragging = false;
    el._lastX = 0;
    el._lastY = 0;
    el._idle = 0;
    el._moiKhung = [];   // hàm gọi mỗi khung hình: fn(dt, camera) – đặc tả 018 (nhân vật tranh động đứng trong cảnh)
    var readyResolve;
    el.ready = new Promise(function (res) { readyResolve = res; });
    el._readyResolve = readyResolve;
    return el;
  };
  ThreeDStage.prototype = Object.create(HTMLElement.prototype);
  ThreeDStage.prototype.constructor = ThreeDStage;

  ThreeDStage.prototype.connectedCallback = function () {
    if (this._built) return;
    this._built = true;
    this._build();
  };

  ThreeDStage.prototype._build = function () {
    var el = this;
    // Chỉ đặt vị trí/hiển thị mặc định khi trang chưa tự style phần tử này
    // qua CSS ngoài (kiểm tra computed style, không phải inline style, vì
    // "position:fixed" khai báo trong <style> mới là style thật đang áp
    // dụng – nếu gán đè "relative" vào đây thì khung 3D sẽ co về cao 0px).
    var computed = window.getComputedStyle(this);
    if (computed.position === 'static') this.style.position = 'relative';
    if (computed.display === 'inline') this.style.display = 'block';
    this.style.overflow = 'hidden';
    this.style.touchAction = 'none';

    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    this.appendChild(canvas);
    this._canvas = canvas;

    var bg = this.getAttribute('background') || '#f4faff';
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(bg);

    var camera = new THREE.PerspectiveCamera(42, 1, 0.05, 100);
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcdbfa2, 0.75));
    var sun = new THREE.DirectionalLight(0xfff2d6, 1.05);
    sun.position.set(1.6, 2.6, 1.8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 0.2;
    sun.shadow.camera.far = 8;
    sun.shadow.camera.left = -1.2;
    sun.shadow.camera.right = 1.2;
    sun.shadow.camera.top = 1.2;
    sun.shadow.camera.bottom = -1.2;
    scene.add(sun);
    var fill = new THREE.DirectionalLight(0xbfe6ec, 0.32);
    fill.position.set(-1.4, 1.1, -1.2);
    scene.add(fill);

    this._scene = scene;
    this._camera = camera;
    this._renderer = renderer;
    this._updateCamera();

    // 25/12/2026: chụm hai ngón để phóng to, thu nhỏ (trước đó chú thích có ghi nhưng khung chỉ nghe lăn chuột).
    // Theo dõi các ngón đang chạm; đủ hai ngón thì đổi khoảng cách máy quay theo tỉ lệ khoảng cách hai ngón, không xoay.
    var ngon = {}, chumTruoc = 0;
    function soNgon() { return Object.keys(ngon).length; }
    function khoangHaiNgon() { var k = Object.keys(ngon); return Math.hypot(ngon[k[0]].x - ngon[k[1]].x, ngon[k[0]].y - ngon[k[1]].y); }
    function phong(radius) {   // giới hạn chung cho lăn chuột và chụm hai ngón: 0,4–3 lần khoảng cách vừa khung
      var base = Math.max(0.25, el._fitRadius || el._radius);
      el._radius = Math.min(base * 3, Math.max(base * 0.4, radius));
      el._idle = 0;
      el._updateCamera();
    }
    canvas.addEventListener('pointerdown', function (e) {
      ngon[e.pointerId] = { x: e.clientX, y: e.clientY };
      chumTruoc = soNgon() === 2 ? khoangHaiNgon() : 0;
      el._dragging = true; el._lastX = e.clientX; el._lastY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!el._dragging) return;
      if (ngon[e.pointerId]) { ngon[e.pointerId].x = e.clientX; ngon[e.pointerId].y = e.clientY; }
      if (soNgon() >= 2) {
        var kc = khoangHaiNgon();
        if (chumTruoc > 0 && kc > 0) phong(el._radius * chumTruoc / kc);
        chumTruoc = kc;
        return;
      }
      var dx = e.clientX - el._lastX, dy = e.clientY - el._lastY;
      el._lastX = e.clientX; el._lastY = e.clientY;
      el._theta -= dx * 0.008;
      el._phi = Math.min(Math.PI * 0.85, Math.max(Math.PI * 0.12, el._phi - dy * 0.008));
      el._idle = 0;
      el._updateCamera();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (type) {
      canvas.addEventListener(type, function (e) {
        delete ngon[e.pointerId]; chumTruoc = 0;
        var con = Object.keys(ngon);
        if (con.length) { el._lastX = ngon[con[0]].x; el._lastY = ngon[con[0]].y; }   // còn một ngón: xoay tiếp từ chỗ ngón đó, không giật
        else el._dragging = false;
      });
    });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      phong(el._radius + e.deltaY * 0.0015 * Math.max(0.25, el._fitRadius || el._radius));
    }, { passive: false });

    function resize() {
      var w = el.clientWidth || 1, h = el.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      el._canhKhung(true);
    }
    resize();
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(resize).observe(this);
    } else {
      window.addEventListener('resize', resize);
    }

    var last = performance.now();
    var autorotate = this.hasAttribute('autorotate');
    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      el._idle += dt;
      if (autorotate && !el._dragging && el._idle > 1.2) {
        el._theta += dt * 0.24;
        el._updateCamera();
      }
      for (var i = 0; i < el._moiKhung.length; i++) { try { el._moiKhung[i](dt, camera); } catch (err) {} }
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    this._readyResolve({ THREE: THREE, camera: camera, canvas: canvas, scene: scene });
  };

  ThreeDStage.prototype._updateCamera = function () {
    var sinPhi = Math.sin(this._phi);
    this._camera.position.set(
      this._target.x + this._radius * sinPhi * Math.sin(this._theta),
      this._target.y + this._radius * Math.cos(this._phi),
      this._target.z + this._radius * sinPhi * Math.cos(this._theta)
    );
    this._camera.lookAt(this._target);
  };

  // Gọi fn(dt, camera) trước mỗi lần vẽ (ví dụ cập nhật tranh động js/tranh-dong-co-dien.js). Lỗi trong fn không dừng vòng vẽ.
  ThreeDStage.prototype.moiKhung = function (fn) { if (typeof fn === 'function') this._moiKhung.push(fn); return this; };

  // Khoảng cách máy quay để vật thể vừa khung. 25/12/2026: khung hẹp hơn cao (điện thoại dọc) thì góc nhìn ngang
  // nhỏ hơn góc nhìn dọc, phải lùi thêm theo tỉ lệ khung, không thì hai mép màn hình cắt mất cảnh. Khung ngang
  // (tỉ lệ ≥ 1) giữ nguyên như trước. giuTiLe: đổi kích thước khung thì giữ mức phóng người xem đang chọn.
  ThreeDStage.prototype._canhKhung = function (giuTiLe) {
    if (!this._maxDim || !this._camera) return;
    var fov = this._camera.fov * Math.PI / 180;
    var fit = Math.max(0.35, (this._maxDim / (2 * Math.tan(fov / 2))) * 1.6 / Math.min(1, this._camera.aspect || 1));
    var tiLe = giuTiLe && this._fitRadius ? this._radius / this._fitRadius : 1;
    this._fitRadius = fit;
    this._radius = fit * tiLe;
    this._updateCamera();
  };

  // Thay vật thể đang hiển thị và tự canh camera vừa khung theo bounding box.
  ThreeDStage.prototype.setObject = function (obj) {
    var el = this;
    if (!this._scene) { this.ready.then(function () { el.setObject(obj); }); return; }
    if (this._object) this._scene.remove(this._object);
    this._object = obj;
    if (!obj) return;
    this._scene.add(obj);

    var box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return;
    var size = box.getSize(new THREE.Vector3());
    var center = box.getCenter(new THREE.Vector3());
    this._maxDim = Math.max(size.x, size.y, size.z, 0.01);

    this._target.copy(center);
    this._theta = Math.PI * 0.22;
    this._phi = Math.PI * 0.38;
    this._idle = 0;
    this._canhKhung(false);

    var name = this.getAttribute('name');
    if (name) this.setAttribute('aria-label', name.replace(/[-_]+/g, ' '));
  };

  customElements.define('three-d-stage', ThreeDStage);
})();
