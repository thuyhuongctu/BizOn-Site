/* BizOn – con số của mục «Dòng phù sa đất nặn» trên trang chủ (đặc tả 026, 19/12/2026).
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
 * Một nguồn cho mọi con số mục ấy vẽ ra. test/dong-phu-sa.test.js đối chiếu:
 *   thiTruong ↔ MARKETS trong js/brand-passport-learning.js (bảy thị trường GIẢ TƯỞNG của Hộ Chiếu Thương Hiệu),
 *   vai       ↔ ROLES trong js/bn2-ui.js (Bật Nghiệp),
 *   quy, vong, tuan ↔ thẻ game trong mục #cong của trang chủ.
 * Luật game đổi thì sửa ở đây; test hỏng nếu hai bên lệch nhau. */
window.BZ_DPS = {
  game: [
    { vi: 'Bến Phù Sa', en: 'Bến Phù Sa', bac: 1 },
    { vi: 'Bật Nghiệp', en: 'Bật Nghiệp', bac: 2 },
    { vi: 'Hộ Chiếu Thương Hiệu', en: 'Brand Passport', bac: 3 },
    { vi: 'Hộ Chiếu Sầu Riêng', en: 'Durian Passport', bac: 3 }
  ],
  tuan: 5,
  vai: ['CEO', 'CFO', 'CMO', 'COO', 'SEC'],
  vong: 6,
  thiTruong: ['Hải Lam', 'Bắc Phong', 'Kim Sa', 'Lục Đảo', 'Nhật Quang', 'Tân Cảng', 'Hỏa Sơn'],
  quy: 6
};
