/* BizOn – gợi ý cài lên iPhone/iPad (24/12/2026).
 * iPhone không có nút «Cài đặt» như Chrome trên Android: người dùng phải tự bấm Chia sẻ → «Thêm vào MH chính»
 * trong Safari. Dải nhỏ này nhắc đúng bước đó, và khi trang đang mở trong trình duyệt của Zalo, Facebook,
 * Messenger hay Instagram (không có nút thêm vào màn hình chính) thì nhắc mở bằng Safari.
 * Không gửi dữ liệu nào đi đâu; chỉ nhớ trên máy người dùng việc đã đóng dải (localStorage).
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền. */
(function (root) {
  'use strict';
  var KHOA = 'bizon-goi-y-iphone-da-dong';
  var HUONG_DAN = 'huong-dan-cai-dat.html#iphone';

  /* Trả về 'safari' | 'trong-app' | null. Tách riêng để test chạy được ngoài trình duyệt. */
  function loai(ua, daCai, nenTang, soChamToiDa) {
    ua = String(ua || '');
    var ios = /iPhone|iPad|iPod/.test(ua) ||
      (/Macintosh/.test(ua) && (soChamToiDa || 0) > 1); /* iPadOS 13+ tự nhận là Mac */
    if (!ios || daCai) return null;
    if (/Zalo|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\//i.test(ua)) return 'trong-app';
    if (/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser|GSA\//.test(ua)) return null; /* trình duyệt khác: để trang hướng dẫn lo */
    if (/Safari\//.test(ua) && /Version\//.test(ua)) return 'safari';
    return null;
  }

  var CHU = {
    vi: {
      safari: 'Cài BizOn lên màn hình chính: bấm Chia sẻ rồi chọn «Thêm vào MH chính».',
      'trong-app': 'Muốn cài BizOn, hãy mở trang này bằng Safari: bấm nút ⋯ rồi chọn «Mở bằng trình duyệt».',
      xem: 'Xem hướng dẫn', dong: 'Đóng gợi ý cài đặt'
    },
    en: {
      safari: 'Install BizOn on your home screen: tap Share, then «Add to Home Screen».',
      'trong-app': 'To install BizOn, open this page in Safari: tap ⋯, then «Open in browser».',
      xem: 'See how', dong: 'Close install tip'
    }
  };

  var api = { loai: loai, CHU: CHU, KHOA: KHOA };
  root.BZ_GOI_Y_CAI = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof document === 'undefined' || typeof navigator === 'undefined') return;

  function daDong() { try { return localStorage.getItem(KHOA) === '1'; } catch (e) { return false; } }
  function ghiDong() { try { localStorage.setItem(KHOA, '1'); } catch (e) {} }
  function daCai() {
    if (navigator.standalone === true) return true;
    try { return !!(root.matchMedia && root.matchMedia('(display-mode: standalone)').matches); } catch (e) { return false; }
  }
  function ngonNgu() {
    try { if (typeof root.clayCurrentLang === 'function') return root.clayCurrentLang() === 'en' ? 'en' : 'vi'; } catch (e) {}
    return document.documentElement.lang === 'en' ? 'en' : 'vi';
  }

  function hien() {
    var k = loai(navigator.userAgent, daCai(), navigator.platform, navigator.maxTouchPoints);
    if (!k || daDong() || document.getElementById('bizon-goi-y-iphone')) return;
    var dai = document.createElement('div');
    dai.id = 'bizon-goi-y-iphone';
    dai.setAttribute('role', 'status');
    dai.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));' +
      'z-index:2147482000;margin:0 auto;max-width:520px;box-sizing:border-box;display:flex;align-items:center;gap:10px;' +
      'padding:12px 12px 12px 16px;border-radius:20px;background:#FFFBF4;color:#033337;' +
      'font:600 14px/1.45 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 14px 30px -12px rgba(110,70,30,.55),inset 0 -4px 0 rgba(110,70,30,.08)';
    var chu = document.createElement('span');
    chu.style.cssText = 'flex:1;min-width:0';
    var xem = document.createElement('a');
    xem.href = HUONG_DAN;
    xem.style.cssText = 'flex:none;padding:8px 12px;border-radius:999px;background:#006687;color:#fff;text-decoration:none;font-weight:700';
    var dong = document.createElement('button');
    dong.type = 'button';
    dong.textContent = '×';
    dong.style.cssText = 'flex:none;width:36px;height:36px;border:0;border-radius:50%;background:#F3E6CF;color:#033337;font:700 20px/1 system-ui,sans-serif;cursor:pointer';
    dong.addEventListener('click', function () { ghiDong(); dai.remove(); });
    function viet() {
      var t = CHU[ngonNgu()];
      chu.textContent = t[k];
      xem.textContent = t.xem;
      dong.setAttribute('aria-label', t.dong);
    }
    viet();
    root.addEventListener('bizon:langchange', viet);
    dai.appendChild(chu); dai.appendChild(xem); dai.appendChild(dong);
    document.body.appendChild(dai);
  }

  function batDau() { setTimeout(hien, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', batDau);
  else batDau();
})(typeof window !== 'undefined' ? window : globalThis);
