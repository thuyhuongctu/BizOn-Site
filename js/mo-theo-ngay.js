/* Mục mở theo ngày (31/12/2026, chị: phim Tết «ẩn đến ngày đó thì khách mới thấy»).
 * Trang bọc phần chưa tới ngày trong <template data-mo-tu="2027-02-05T00:00:00+07:00">: trình duyệt không vẽ, không tải ảnh hay video,
 * máy tìm kiếm không đọc như chữ trên trang. Tới giờ ghi trong data-mo-tu (đã kèm múi giờ Việt Nam) thì tệp này đặt nội dung
 * vào đúng chỗ. Không giữ bí mật: ai mở mã nguồn vẫn đọc được. Nạp thẳng (không defer), sau mọi <template> của trang. */
(function () {
  'use strict';
  function mo(luc) {
    [].slice.call(document.querySelectorAll('template[data-mo-tu]')).forEach(function (t) {
      var tu = Date.parse(t.getAttribute('data-mo-tu'));
      if (luc >= tu) t.parentNode.replaceChild(document.importNode(t.content, true), t);
    });
  }
  mo(Date.now());
})();
