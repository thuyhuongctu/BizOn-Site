/* CHAM đã có nhà riêng ở cham.jemappellehuong.com (28/12/2026, chị Hương: «Chuyển bizonland.com/cham/ sang site mới»).
 * Tệp này nạp ĐỒNG BỘ, trước mọi script khác trong <head> của từng trang cham/: khách mở trang CHAM trên bizonland.com
 * thì được đưa sang đúng trang ấy ở tên miền mới, giữ nguyên ?… và #….
 * Chỉ chạy ở bizonland.com: bản chạy thử trên máy, bản xem trước và chính site CHAM (dựng lại từ thư mục này) thì đứng yên.
 * Mất mạng mà trang lấy từ bộ nhớ đệm, tệp này không tải được thì trang cũ vẫn chạy như trước. */
(function (w) {
  'use strict';
  var NHA_MOI = 'https://cham.jemappellehuong.com/';
  function dich(l) {   // l: { hostname, pathname, search, hash }; trả địa chỉ mới, hoặc null nếu không phải chuyển
    if (!/^(www\.)?bizonland\.com$/i.test(l.hostname || '')) return null;
    var m = /\/cham(?:\/(.*))?$/.exec(l.pathname || '');
    if (!m) return null;
    return NHA_MOI + (m[1] || '') + (l.search || '') + (l.hash || '');
  }
  w.__chamChuyenNha = dich;
  var den = dich(w.location);
  if (den) w.location.replace(den);
})(window);
