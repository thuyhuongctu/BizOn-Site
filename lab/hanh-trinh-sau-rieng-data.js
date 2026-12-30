/* Hành Trình Một Trái Sầu Riêng (The Journey of One Durian) – trang cuộn kể chuyện của Hộ Chiếu Sầu Riêng.
   © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
   Dữ liệu 8 chặng, thuần, chạy được trong trình duyệt và Node. Số và tên chặng («ten») trùng DurianCore.CHANG
   (lab/ho-chieu-sau-rieng-core.js), tranh chặng n là chang-n-*.webp nên số «STAGE n» in trong tranh khớp số thẻ
   (đặc tả 031). Mỗi chặng trỏ tới dữ kiện có nguồn trong DurianData.facts của Hộ Chiếu
   (lab/ho-chieu-sau-rieng-data.js, chỉ đọc) – không chép lại, không thêm số mới.
   «ngan» là tên ngắn trên dải chặng ở đáy màn hình (đặc tả 025); «tranh» là lời tả tranh cho trình đọc màn hình.
   «x» là vị trí của chặng trên con đường trong cảnh 3D (đơn vị cảnh, tăng dần từ vườn tới quầy bán). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HanhTrinhData = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CHANG = [
    { id: 'vuon', ngan: { vi: 'Vườn', en: 'Orchard' }, x: 0, anh: 'durian/chang-1-vuon-puc.webp', dk: ['codes', 'offPremium'],
      vi: { ten: 'Vườn có mã', tranh: 'Người làm vườn và chú rồng nhỏ trong vườn sầu riêng Đắk Lắk, cạnh bảng gỗ ghi mã vùng trồng', loi: 'Mọi chuyến hàng chính ngạch bắt đầu từ một vườn đã được cấp mã vùng trồng (PUC). Không có mã, trái ngon đến đâu cũng không qua được cửa khẩu. Trái trong chuyến này mọc ở Đắk Lắk.' },
      en: { ten: 'Coded orchard', tranh: 'A grower and a small dragon in a Đắk Lắk durian orchard, beside a wooden sign with the area code', loi: 'Every official shipment starts at an orchard with a registered area code (PUC). Without the code, however good the fruit, it cannot cross the border. The fruit on this trip grew in Đắk Lắk.' } },
    { id: 'cat', ngan: { vi: 'Thu hoạch', en: 'Harvest' }, x: 22, anh: 'durian/chang-2-thu-hoach-brix.webp', dk: ['thaiDry', 'loss'],
      vi: { ten: 'Thu hoạch', tranh: 'Bàn kiểm trái sau khi cắt: búa gỗ gõ nghe tiếng, kéo, găng tay và máy đo độ ngọt', loi: 'Thợ gõ trái nghe tiếng, xem gai và cuống rồi mới cắt; bổ vài trái đo độ ngọt cho chắc. Cắt non thì cơm sượng; để chín quá thì tới nơi đã nứt.' },
      en: { ten: 'Harvest', tranh: 'A checking table after the cut: a wooden tapping hammer, shears, gloves and a sweetness meter', loi: 'Cutters tap and listen, check spines and stalk, then cut; a few fruits are opened to measure sweetness. Too young and the pulp stays hard; too ripe and it arrives split.' } },
    { id: 'dong-goi', ngan: { vi: 'Phân loại', en: 'Grading' }, x: 44, anh: 'durian/chang-3-rua-phan-loai-phc.webp', dk: ['pests', 'grades'], lienKet: 'day-chuyen-sau-rieng.html',
      vi: { ten: 'Rửa và phân loại', tranh: 'Trái sầu riêng được xịt rửa, chạy trên băng chuyền tới chỗ công nhân đo và chia hạng', loi: 'Nơi đóng gói cũng phải có mã: mã cơ sở đóng gói (PHC), gọi tắt mã đóng gói. Ở đây trái được rửa, chải sạch kẽ gai, soi rệp sáp rồi chia hạng. Sót rệp hay đất ở bước này thì tới kiểm dịch cả lô bị giữ.', nut: '🏭 Chơi Dây Chuyền Sầu Riêng →' },
      en: { ten: 'Wash and grade', tranh: 'Durians are sprayed clean and ride a conveyor to a worker who measures and grades them', loi: 'The packing facility needs a code too: the packing code (PHC). Here the fruit is washed, brushed between the spines, checked for mealybugs and graded. Miss a pest or some soil now and quarantine holds the whole lot later.', nut: '🏭 Play Durian Packing Line →' } },
    { id: 'lanh', ngan: { vi: 'Cấp đông', en: 'Freezing' }, x: 66, anh: 'durian/chang-4-cap-dong-iqf.webp', dk: ['frozenStandard', 'frozenSigned'],
      vi: { ten: 'Cấp đông nhanh', tranh: 'Từng khay múi sầu riêng chạy qua hầm cấp đông nhanh, hơi lạnh bốc trắng', loi: 'Chỉ hàng đông dừng ở chặng này: cấp đông thật nhanh rồi giữ ở −18 °C hoặc lạnh hơn. Trái tươi đi thẳng lên xe lạnh, giữ mát ở khoảng 13,5 °C. Đứt lạnh một lần là cả lô mất giá.' },
      en: { ten: 'Quick freezing', tranh: 'Trays of durian pulp pass through a quick-freezing tunnel in a cloud of cold vapour', loi: 'Only frozen goods stop at this stage: frozen fast, then held at −18 °C or colder. Fresh fruit goes straight to the cool truck, kept at about 13.5 °C. One break in the chain and the whole lot loses value.' } },
    { id: 'kiem-dich', ngan: { vi: 'Kiểm dịch', en: 'Quarantine' }, x: 88, anh: 'durian/chang-5-qr-kiem-dich.webp', dk: ['sampling', 'cdAuramine', 'cadmium'],
      vi: { ten: 'Mã QR và kiểm dịch', tranh: 'Bàn kiểm dịch: máy in tem QR, ống nghiệm, kính hiển vi và hộ chiếu sầu riêng đã đóng dấu', loi: 'Thùng hàng dán tem QR để truy ngược về vườn. Hồ sơ phải khớp mã vùng trồng, mã đóng gói và giấy kiểm nghiệm cadimi, vàng O. Kiểm dịch lấy mẫu; thấy sinh vật sống hay đất là dừng cả lô.' },
      en: { ten: 'QR and quarantine', tranh: 'A quarantine desk: a QR label printer, test tubes, a microscope and a stamped durian passport', loi: 'Boxes carry a QR label that traces back to the orchard. The file must match the area code, the packing code and the test certificate for cadmium and auramine O. Quarantine takes samples; a live pest or soil stops the whole lot.' } },
    { id: 'xe-lanh', ngan: { vi: 'Xe lạnh', en: 'Truck' }, x: 110, anh: 'durian/chang-6-xe-lanh-cao-toc.webp', dk: ['freshStorage', 'loss'],
      vi: { ten: 'Xe lạnh', tranh: 'Xe tải lạnh chạy trên cao tốc, bảng điện bên hông báo nhiệt độ hàng đông', loi: 'Xe lạnh chạy cao tốc ra cảng và cửa khẩu: hàng tươi giữ khoảng 13,5 °C, hàng đông −18 °C hoặc lạnh hơn. Với trái tươi, mỗi giờ chờ là mất nước, mất cân, mất giá.' },
      en: { ten: 'Reefer truck', tranh: 'A refrigerated truck on the expressway, a side panel showing the temperature of its frozen load', loi: 'Reefer trucks run up the expressway to the port and the border: fresh fruit at about 13.5 °C, frozen at −18 °C or colder. For fresh fruit, every hour of waiting costs water, weight and price.' } },
    { id: 'cua-khau', ngan: { vi: 'Cửa khẩu', en: 'Border' }, x: 132, anh: 'durian/chang-7-cang-hai-quan.webp', dk: ['openDate', 'firstLot'],
      vi: { ten: 'Cảng và cửa khẩu', tranh: 'Cán bộ hải quan niêm phong container bên cầu cảng, phía sau là tàu hàng và cần cẩu', loi: 'Hàng đi tàu thì xuống cảng, hàng đi đường bộ thì tới cửa khẩu. Hải quan đối chiếu hồ sơ, niêm phong container rồi mới cho đi. Thiếu một tờ giấy là cả chuyến nằm chờ.' },
      en: { ten: 'Port and border', tranh: 'A customs officer seals a container on the quay, with a cargo ship and a crane behind', loi: 'Sea freight goes to the port, road freight to the border gate. Customs checks the file and seals the container before it may leave. One missing paper and the whole trip waits.' } },
    { id: 'cho', ngan: { vi: 'Bán lẻ', en: 'Retail' }, x: 154, anh: 'durian/chang-8-ban-le-nem-thu.webp', dk: ['share57', 'china92'],
      vi: { ten: 'Bán lẻ, nếm thử', tranh: 'Quầy sầu riêng Việt trong cửa hàng, khách nếm thử và quét mã QR xem nguồn gốc', loi: 'Qua hết bảy chặng trước, trái sầu riêng Việt mới lên quầy cho người mua nếm thử. Mỗi quyết định trước đó đều hiện ra trong giá bán.' },
      en: { ten: 'Retail and tasting', tranh: 'A Vietnamese durian counter in a shop, where buyers taste the fruit and scan a QR code for its origin', loi: 'Only after the seven stages before this one does Vietnamese durian reach the counter for buyers to taste. Every earlier decision shows up in the selling price.' } }
  ];
  const tl = (o, lang) => o[lang === 'en' ? 'en' : 'vi'];
  return { CHANG, tl };
});
