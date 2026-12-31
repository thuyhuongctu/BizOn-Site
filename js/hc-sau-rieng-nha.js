/* Hộ Chiếu Sầu Riêng · dải «Cùng bộ» nối các trò trong họ với nhau (đặc tả 031, 30/12/2026).
   © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
   Một nơi duy nhất giữ tên và địa chỉ của từng trò. Trang đặt <section data-hc-nha="<mã trò đang mở>"></section>;
   trang tự vẽ lại (chế độ nhẹ, bản lớp học) gọi HCNha.html({ dang, lang, goc, bo }). Không có mạng, không lưu gì. */
(function (root) {
  'use strict';
  var TRO = [
    { id: '3d', i: '🧊', h: 'durian-passport/ho-chieu-sau-rieng-3d.html', vi: 'Hộ Chiếu Sầu Riêng · cảnh 3D', en: 'Durian Passport · 3D scene', pv: 'Game chính: 6 vụ, 3 đối thủ do máy chơi', pe: 'The main game: 6 seasons, 3 computer rivals' },
    { id: 'nhe', i: '🪶', h: 'durian-passport/ho-chieu-sau-rieng-v2.html', vi: 'Hộ Chiếu Sầu Riêng · chế độ nhẹ', en: 'Durian Passport · light mode', pv: 'Cùng một ván, dành cho máy yếu', pe: 'The same game, for slower devices' },
    { id: 'lop', i: '📋', h: 'durian-passport/ho-chieu-sau-rieng.html', vi: 'Bản lớp học', en: 'Classroom edition', pv: 'Họp đội 5 vai, giảng viên hướng dẫn', pe: 'Five team roles, led by an instructor' },
    { id: 'dc', i: '🏭', h: 'durian-passport/day-chuyen-sau-rieng.html', vi: 'Dây Chuyền Sầu Riêng', en: 'Durian Packing Line', pv: 'Lắp dây chuyền đóng gói cho 4 đơn hàng', pe: 'Build a packing line for 4 orders' },
    { id: 'ht', i: '🚚', h: 'durian-passport/hanh-trinh-sau-rieng.html', vi: 'Hành Trình Một Trái Sầu Riêng', en: 'The Journey of One Durian', pv: 'Cuộn xem 8 chặng, từ vườn tới người mua', pe: 'Scroll 8 stages, from orchard to buyer' },
    { id: 'ctr', i: '📦', h: 'durian-passport/container-bi-tra-ve.html', vi: 'Container bị trả về', en: 'The returned container', pv: 'Vì sao một lô hàng quay đầu', pe: 'Why a shipment is sent back' },
    { id: 'vp', i: '🏢', h: 'durian-passport/van-phong-hc-sau-rieng.html', vi: 'Văn phòng đội', en: 'Team office', pv: 'Gặp Lumina, 5 vai và các cố vấn', pe: 'Meet Lumina, the 5 roles and the advisors' }
  ];
  function html(o) {
    o = o || {}; var en = o.lang === 'en', goc = o.goc || '', bo = o.bo || [];
    return '<h2>' + (en ? 'The Durian Passport family' : 'Cùng bộ Hộ Chiếu Sầu Riêng') + '</h2><ul>' + TRO.filter(function (t) { return bo.indexOf(t.id) < 0; }).map(function (t) {
      return '<li><a href="' + goc + t.h + '"' + (t.id === o.dang ? ' aria-current="page"' : '') + '><span aria-hidden="true">' + t.i + '</span><div><b>' + (en ? t.en : t.vi) + '</b><small>' + (en ? t.pe : t.pv) + '</small></div></a></li>';
    }).join('') + '</ul>';
  }
  function ve() {
    var d = root.document, lang = root.clayCurrentLang ? root.clayCurrentLang() : (d.documentElement.lang === 'en' ? 'en' : 'vi');
    d.querySelectorAll('[data-hc-nha]').forEach(function (e) {
      e.classList.add('hc-nha'); e.innerHTML = html({ dang: e.getAttribute('data-hc-nha'), lang: lang, goc: /\/(lab|durian-passport)\//.test(root.location.pathname) ? '../' : '', bo: (e.getAttribute('data-hc-bo') || '').split(' ') });
    });
  }
  root.HCNha = { TRO: TRO, html: html, ve: ve };
  if (typeof module === 'object' && module.exports) module.exports = root.HCNha;
  if (!root.document) return;
  if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', ve); else ve();
  root.addEventListener('bizon:langchange', ve); root.document.addEventListener('bizon:langchange', ve);
})(typeof window !== 'undefined' ? window : globalThis);
