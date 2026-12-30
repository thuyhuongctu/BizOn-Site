/* BizOn – bảng thuật ngữ kinh doanh quốc tế dùng chung (đặc tả 023, câu chuyện 1).
 *
 * Mỗi mục:
 *   id      mã không dấu, dùng trong data-tn="<id>"
 *   vi, en  tên hiện ở đầu ô giải thích
 *   tu      chữ cần tìm trong màn chơi: vi, en (không phân biệt hoa thường) và kyHieu (chữ viết tắt, đúng hoa thường)
 *   dn      định nghĩa một hai câu
 *   vd      ví dụ; KHÔNG giải thích công thức hay luật tính điểm của game (lớp «hộp đen» vẫn thấy ô này)
 *   nguon   tên nguồn và đường dẫn; mọi nguồn đã mở và đối chiếu ngày ghi ở DOI_CHIEU
 *
 * Bảy mục đầu là «Từ điển nhanh» của Hộ Chiếu Sầu Riêng, giữ nguyên câu định nghĩa cũ.
 * Thêm mục mới: phải có nguồn mở được; chưa đối chiếu thì chưa đưa vào đây.
 */
(function (root) {
  'use strict';
  var DOI_CHIEU = '2026-12-15';

  var GACC66 = {
    ten: { vi: 'Tổng cục Hải quan Trung Quốc, Thông báo số 66 năm 2022 (27/7/2022), bản tiếng Trung', en: 'General Administration of Customs of China, Announcement No. 66 of 2022 (27 July 2022), in Chinese' },
    url: 'http://www.customs.gov.cn/customs/2022-08/09/article_2025121221014114020.html'
  };
  var WTO = {
    ten: { vi: 'Tổ chức Thương mại Thế giới (WTO), bảng thuật ngữ', en: 'World Trade Organization (WTO), glossary' },
    url: 'https://www.wto.org/english/thewto_e/glossary_e/glossary_e.htm'
  };
  var INCOTERMS = {
    ten: { vi: 'Cục Quản lý Thương mại Quốc tế Hoa Kỳ, «Know Your Incoterms» (tóm tắt Incoterms® 2020 của ICC)', en: 'U.S. International Trade Administration, “Know Your Incoterms” (summary of the ICC Incoterms® 2020)' },
    url: 'https://www.trade.gov/know-your-incoterms'
  };

  var DS = [
    {
      id: 'chinh-ngach', vi: 'Chính ngạch', en: 'Official trade (chính ngạch)',
      tu: { vi: ['chính ngạch'], en: ['official trade', 'official channel', 'official-channel'] },
      dn: { vi: 'Xuất khẩu qua cửa khẩu có đăng ký, đủ giấy tờ hải quan/kiểm dịch – con đường chính thức, ổn định hơn.', en: 'Exporting through a registered border gate with full customs/quarantine paperwork – the formal, more stable route.' },
      vd: { vi: 'Từ ngày 27/7/2022, sầu riêng tươi Việt Nam được nhập chính ngạch vào Trung Quốc nếu đến từ vườn trồng và cơ sở đóng gói đã được phê duyệt.', en: 'Since 27 July 2022, fresh Vietnamese durian may enter China through the official channel if it comes from an approved orchard and packing house.' },
      nguon: GACC66
    },
    {
      id: 'tieu-ngach', vi: 'Tiểu ngạch', en: 'Informal/border trade (tiểu ngạch)',
      tu: { vi: ['tiểu ngạch'], en: ['border trade', 'informal trade'] },
      dn: { vi: 'Trao đổi hàng hóa biên mậu quy mô nhỏ, thủ tục đơn giản hơn nhưng rủi ro bị ách/chặn cao hơn.', en: 'Small-scale cross-border trade with simpler procedures but a higher risk of being held or blocked.' },
      vd: { vi: '«Tiểu ngạch» là cách gọi quen miệng. Văn bản pháp luật dùng «hoạt động thương mại biên giới», trong đó có mua bán, trao đổi hàng hóa của cư dân biên giới.', en: '“Tiểu ngạch” is an everyday word. The law speaks of “border trade activities”, which include the buying, selling and exchange of goods by border residents.' },
      nguon: { ten: { vi: 'Nghị định 14/2018/NĐ-CP về hoạt động thương mại biên giới, Điều 1 và Điều 12 (được sửa đổi bởi Nghị định 122/2024/NĐ-CP)', en: 'Viet Nam, Decree 14/2018/ND-CP on border trade activities, Articles 1 and 12 (amended by Decree 122/2024/ND-CP), in Vietnamese' }, url: 'https://vanban.chinhphu.vn/?pageid=27160&docid=192765' }
    },
    {
      id: 'gacc', vi: 'GACC', en: 'GACC',
      tu: { vi: [], en: [], kyHieu: ['GACC'] },
      dn: { vi: 'Tổng cục Hải quan Trung Quốc (General Administration of Customs China) – cơ quan cấp và quản lý mã số vùng trồng/cơ sở đóng gói cho hàng nhập khẩu vào Trung Quốc.', en: 'China\'s General Administration of Customs – issues and manages area codes and packing codes for goods entering China.' },
      vd: { vi: 'Thông báo số 66 năm 2022 của GACC nêu yêu cầu kiểm dịch thực vật đối với sầu riêng tươi nhập khẩu từ Việt Nam.', en: 'GACC Announcement No. 66 of 2022 sets out the plant-quarantine requirements for fresh durian imported from Viet Nam.' },
      nguon: GACC66
    },
    {
      id: 'ma-vung-trong', vi: 'Mã số vùng trồng', en: 'Area code (PUC)',
      tu: { vi: ['mã số vùng trồng', 'mã vùng trồng'], en: ['area code', 'area codes', 'growing-area code', 'growing area code', 'growing-area codes'] },
      dn: { vi: 'Mã định danh một vùng trồng cụ thể đã được GACC phê duyệt, dùng để truy xuất nguồn gốc lô hàng.', en: 'An identifier for a specific growing area approved by GACC, used to trace a shipment\'s origin.' },
      vd: { vi: 'Theo Thông báo số 66 năm 2022, lô sầu riêng đến từ vườn chưa được phê duyệt thì không được nhập vào Trung Quốc.', en: 'Under Announcement No. 66 of 2022, a durian consignment from an orchard that has not been approved is refused entry into China.' },
      nguon: GACC66
    },
    {
      id: 'ma-dong-goi', vi: 'Mã cơ sở đóng gói', en: 'Packing code (PHC)',
      tu: { vi: ['mã cơ sở đóng gói', 'mã số cơ sở đóng gói', 'mã đóng gói'], en: ['packing code', 'packing codes', 'packing-facility code', 'packing facility code', 'packing-facility codes'] },
      dn: { vi: 'Mã định danh nhà máy/cơ sở đóng gói đã được phê duyệt, bắt buộc phải có cùng với mã vùng trồng để xuất chính ngạch.', en: 'An identifier for an approved packing facility, required together with the area code for official-channel export.' },
      vd: { vi: 'Cơ sở đóng gói phải đăng ký với Bộ Nông nghiệp Việt Nam và được GACC cùng Bộ này phê duyệt trước khi đóng hàng xuất sang Trung Quốc.', en: 'A packing house must be registered with Viet Nam\'s agriculture ministry and approved jointly by GACC and that ministry before it packs fruit for China.' },
      nguon: GACC66
    },
    {
      id: 'kiem-dich-thuc-vat', vi: 'Phytosanitary Certificate', en: 'Phytosanitary Certificate',
      tu: { vi: ['giấy chứng nhận kiểm dịch thực vật', 'chứng nhận kiểm dịch thực vật', 'chứng thư kiểm dịch'], en: ['phytosanitary certificate', 'phytosanitary certificates'] },
      dn: { vi: 'Giấy chứng nhận kiểm dịch thực vật – xác nhận lô hàng không mang sâu bệnh, do cơ quan kiểm dịch Việt Nam cấp trước khi xuất.', en: 'A phytosanitary certificate confirming the shipment is pest-free, issued by Vietnam\'s plant-quarantine authority before export.' },
      vd: { vi: 'Công ước Quốc tế về Bảo vệ thực vật (IPPC) định nghĩa đây là giấy tờ chính thức, bản giấy hoặc bản điện tử, chứng nhận lô hàng đáp ứng yêu cầu kiểm dịch thực vật của nước nhập khẩu.', en: 'The International Plant Protection Convention (IPPC) defines it as an official paper document, or its electronic equivalent, attesting that a consignment meets phytosanitary import requirements.' },
      nguon: { ten: { vi: 'IPPC, ISPM 5 «Glossary of phytosanitary terms» (bản 2024)', en: 'IPPC, ISPM 5 “Glossary of phytosanitary terms” (2024 edition)' }, url: 'https://assets.ippc.int/static/media/files/publication/en/2025/11/ISPM_05_2024_En_PostCPM-19_InkAmdts_2025-11-27.pdf' }
    },
    {
      id: 'mrl', vi: 'MRL', en: 'MRL',
      tu: { vi: ['dư lượng tối đa'], en: ['maximum residue limit', 'maximum residue limits'], kyHieu: ['MRL', 'MRLs'] },
      dn: { vi: 'Maximum Residue Limit – ngưỡng dư lượng tối đa cho phép (thuốc BVTV, kim loại nặng...) trong nông sản.', en: 'Maximum Residue Limit – the allowed ceiling for pesticide/heavy-metal residue etc. in produce.' },
      vd: { vi: 'Codex nêu MRL là nồng độ dư lượng thuốc bảo vệ thực vật cao nhất, tính bằng mg/kg, được khuyến nghị cho phép trong hoặc trên thực phẩm.', en: 'Codex describes an MRL as the maximum concentration of a pesticide residue, in mg/kg, recommended to be legally permitted in or on food.' },
      nguon: { ten: { vi: 'Codex Alimentarius (FAO/WHO), bảng thuật ngữ cơ sở dữ liệu dư lượng thuốc bảo vệ thực vật', en: 'Codex Alimentarius (FAO/WHO), glossary of the pesticide residues database' }, url: 'https://codex.fao.org/codex-texts/codex-online-databases/pesticides-residues/glossary' }
    },
    {
      id: 'truy-xuat', vi: 'Truy xuất nguồn gốc', en: 'Traceability',
      tu: { vi: ['truy xuất nguồn gốc'], en: ['traceability'] },
      dn: { vi: 'Khả năng theo dõi đường đi của một thực phẩm qua các khâu sản xuất, chế biến và phân phối.', en: 'The ability to follow the movement of a food through specified stages of production, processing and distribution.' },
      vd: { vi: 'Với sầu riêng xuất khẩu, mã số vùng trồng và mã cơ sở đóng gói là hai mắt xích để lần ngược một lô hàng về đúng vườn và đúng xưởng.', en: 'For export durian, the area code and the packing code are the two links that lead a consignment back to its orchard and its packing house.' },
      nguon: { ten: { vi: 'Codex Alimentarius, CXG 60-2006, mục 2 «Definitions»', en: 'Codex Alimentarius, CXG 60-2006, Section 2 “Definitions”' }, url: 'https://www.fao.org/input/download/standards/10603/CXG_060e.pdf' }
    },
    {
      id: 'incoterms', vi: 'Incoterms', en: 'Incoterms',
      tu: { vi: [], en: ['Incoterms', 'Incoterm'] },
      dn: { vi: 'Bộ 11 quy tắc do Phòng Thương mại Quốc tế (ICC) ban hành, quy định trách nhiệm của người bán và người mua trong mua bán hàng hóa quốc tế: ai lo việc gì, chịu chi phí nào và rủi ro nào.', en: 'A set of 11 rules issued by the International Chamber of Commerce (ICC) that define the responsibilities of sellers and buyers in international sales of goods: who handles which tasks, costs and risks.' },
      vd: { vi: 'Bảy quy tắc dùng cho mọi phương thức vận tải; bốn quy tắc, trong đó có FOB và CIF, chỉ dùng cho đường biển và đường thủy nội địa.', en: 'Seven rules apply to any mode of transport; four, including FOB and CIF, apply only to sea and inland waterway transport.' },
      nguon: INCOTERMS
    },
    {
      id: 'fob', vi: 'FOB', en: 'FOB (Free on Board)',
      tu: { vi: [], en: ['free on board'], kyHieu: ['FOB'] },
      dn: { vi: 'Free on Board, «giao hàng lên tàu», luôn đi kèm tên cảng bốc hàng. Là một quy tắc Incoterms dùng cho vận tải đường biển và đường thủy nội địa.', en: 'Free on Board, always followed by the named port of loading. An Incoterms rule for sea and inland waterway transport.' },
      vd: { vi: 'Báo giá «FOB Cái Mép» nghĩa là hai bên lấy cảng Cái Mép làm cảng bốc hàng để chia việc, chi phí và rủi ro.', en: 'A quote “FOB Cai Mep” means the two sides take Cai Mep as the port of loading when splitting tasks, costs and risks.' },
      nguon: INCOTERMS
    },
    {
      id: 'cif', vi: 'CIF', en: 'CIF (Cost, Insurance and Freight)',
      tu: { vi: [], en: ['cost, insurance and freight', 'cost insurance and freight'], kyHieu: ['CIF'] },
      dn: { vi: 'Cost, Insurance and Freight, «tiền hàng, bảo hiểm và cước», luôn đi kèm tên cảng đích. Là một quy tắc Incoterms dùng cho vận tải đường biển và đường thủy nội địa.', en: 'Cost, Insurance and Freight, always followed by the named port of destination. An Incoterms rule for sea and inland waterway transport.' },
      vd: { vi: 'Cùng một lô hàng, giá CIF thường cao hơn giá FOB vì tên quy tắc đã gồm thêm bảo hiểm và cước tàu đến cảng đích.', en: 'For the same consignment a CIF price is usually higher than an FOB price, because the rule\'s name already includes insurance and freight to the port of destination.' },
      nguon: INCOTERMS
    },
    {
      id: 'lc', vi: 'L/C (thư tín dụng)', en: 'L/C (letter of credit)',
      tu: { vi: ['thư tín dụng'], en: ['letter of credit', 'letters of credit'], kyHieu: ['L/C'] },
      dn: { vi: 'Cam kết của ngân hàng, thay mặt người mua, rằng người xuất khẩu sẽ được trả tiền khi các điều kiện ghi trong thư tín dụng được đáp ứng, kiểm tra qua bộ chứng từ xuất trình.', en: 'A commitment by a bank on behalf of the buyer that payment will be made to the exporter, provided the terms and conditions stated in the L/C have been met, as verified through the presentation of all required documents.' },
      vd: { vi: 'Người bán chưa quen người mua có thể yêu cầu thanh toán bằng L/C: ngân hàng trả tiền khi bộ chứng từ khớp với điều kiện đã ghi.', en: 'A seller who does not yet know the buyer may ask for payment by L/C: the bank pays once the documents match the stated conditions.' },
      nguon: { ten: { vi: 'Cục Quản lý Thương mại Quốc tế Hoa Kỳ, «Methods of Payment»', en: 'U.S. International Trade Administration, “Methods of Payment”' }, url: 'https://www.trade.gov/methods-payment' }
    },
    {
      id: 'co', vi: 'C/O (giấy chứng nhận xuất xứ)', en: 'C/O (certificate of origin)',
      tu: { vi: ['giấy chứng nhận xuất xứ', 'chứng nhận xuất xứ'], en: ['certificate of origin', 'certificates of origin'], kyHieu: ['C/O'] },
      dn: { vi: 'Giấy xác nhận «quốc tịch» của hàng hóa, dùng làm khai báo đáp ứng yêu cầu hải quan hoặc thương mại. Thường cần khi thông quan để xác định thuế hoặc tính hợp lệ của hàng nhập khẩu.', en: 'A document that confirms the “nationality” of a product and serves as a declaration to satisfy customs or trade requirements. It is mostly required at customs clearance to determine duties or the legitimacy of imports.' },
      vd: { vi: 'Muốn hưởng thuế ưu đãi theo một hiệp định thương mại tự do, lô hàng phải chứng minh được xuất xứ.', en: 'To get a preferential tariff under a free trade agreement, a consignment has to prove its origin.' },
      nguon: { ten: { vi: 'Phòng Thương mại Quốc tế (ICC), «Certificates of Origin»', en: 'International Chamber of Commerce (ICC), “Certificates of Origin”' }, url: 'https://iccwbo.org/business-solutions/certificates-of-origin/' }
    },
    {
      id: 'sps', vi: 'SPS (biện pháp vệ sinh và kiểm dịch động thực vật)', en: 'SPS (sanitary and phytosanitary measures)',
      tu: { vi: ['vệ sinh và kiểm dịch động thực vật'], en: ['sanitary and phytosanitary'], kyHieu: ['SPS'] },
      dn: { vi: 'Các biện pháp về an toàn thực phẩm và sức khỏe động vật, thực vật. Phần «vệ sinh» là cho sức khỏe người và động vật; phần «kiểm dịch thực vật» là cho cây trồng và sản phẩm từ cây trồng.', en: 'Measures dealing with food safety and animal and plant health. Sanitary: for human and animal health. Phytosanitary: for plants and plant products.' },
      vd: { vi: 'Yêu cầu kiểm dịch thực vật đối với sầu riêng tươi là một biện pháp SPS.', en: 'The plant-quarantine requirements for fresh durian are an SPS measure.' },
      nguon: WTO
    },
    {
      id: 'tbt', vi: 'TBT (hàng rào kỹ thuật đối với thương mại)', en: 'TBT (technical barriers to trade)',
      tu: { vi: ['hàng rào kỹ thuật'], en: ['technical barriers to trade'], kyHieu: ['TBT'] },
      dn: { vi: 'Quy chuẩn kỹ thuật, tiêu chuẩn và thủ tục đánh giá sự phù hợp mà hàng hóa phải đáp ứng. Hiệp định TBT của WTO yêu cầu các biện pháp này không phân biệt đối xử và không tạo trở ngại không cần thiết cho thương mại.', en: 'Technical regulations, standards and conformity assessment procedures that goods have to meet. The WTO TBT Agreement aims to ensure they are non-discriminatory and do not create unnecessary obstacles to trade.' },
      vd: { vi: 'SPS nói về an toàn thực phẩm và sức khỏe động thực vật; TBT nói về quy chuẩn, tiêu chuẩn và cách chứng nhận hàng đạt chuẩn.', en: 'SPS is about food safety and animal and plant health; TBT is about regulations, standards and how goods are certified as meeting them.' },
      nguon: { ten: { vi: 'WTO, trang «Technical barriers to trade»', en: 'WTO, “Technical barriers to trade” page' }, url: 'https://www.wto.org/english/tratop_e/tbt_e/tbt_e.htm' }
    },
    {
      id: 'thue-quan', vi: 'Thuế quan', en: 'Tariff (customs duty)',
      tu: { vi: ['thuế quan', 'thuế nhập khẩu'], en: ['tariff', 'tariffs', 'customs duty', 'customs duties', 'import duty', 'import duties'] },
      dn: { vi: 'Thuế thu tại biên giới đối với hàng nhập khẩu. Có loại tính theo phần trăm giá trị hàng và loại tính theo khối lượng hoặc thể tích hàng.', en: 'A tax levied at the border on imported goods. Some tariffs are a percentage of the import value; others are based on the weight or volume of the goods.' },
      vd: { vi: 'Thuế 10% trên một lô hàng trị giá 100.000 USD nghĩa là phải nộp 10.000 USD.', en: 'A 10% tariff on a consignment worth USD 100,000 means USD 10,000 is due.' },
      nguon: WTO
    },
    {
      id: 'phi-thue-quan', vi: 'Biện pháp phi thuế quan', en: 'Non-tariff measures',
      tu: { vi: ['phi thuế quan'], en: ['non-tariff measures', 'non-tariff barriers', 'non-tariff'] },
      dn: { vi: 'Các biện pháp không phải thuế nhưng ảnh hưởng đến hàng nhập khẩu, như hạn ngạch, giấy phép nhập khẩu, quy định vệ sinh, lệnh cấm.', en: 'Measures other than tariffs that affect imports, such as quotas, import licensing systems, sanitary regulations and prohibitions.' },
      vd: { vi: 'Một nước có thể để thuế nhập khẩu trái cây bằng 0% nhưng vẫn đòi kiểm dịch thực vật: đó là biện pháp phi thuế quan.', en: 'A country may set its fruit tariff at 0% and still require plant quarantine: that is a non-tariff measure.' },
      nguon: WTO
    },
    {
      id: 'mfn', vi: 'MFN (đối xử tối huệ quốc)', en: 'MFN (most-favoured-nation)',
      tu: { vi: ['tối huệ quốc'], en: ['most-favoured-nation', 'most favoured nation', 'most-favored-nation'], kyHieu: ['MFN'] },
      dn: { vi: 'Nguyên tắc không phân biệt đối xử giữa các đối tác thương mại. Thuế MFN là mức thuế thông thường áp cho hàng nhập khẩu, chưa tính ưu đãi theo các hiệp định thương mại tự do.', en: 'The principle of not discriminating between one\'s trading partners. The MFN tariff is the normal non-discriminatory tariff charged on imports, excluding preferential tariffs under free trade agreements.' },
      vd: { vi: 'Hàng không được hưởng thuế ưu đãi của một hiệp định thương mại tự do thì chịu mức thuế MFN.', en: 'Goods that do not get the preferential tariff of a free trade agreement pay the MFN tariff.' },
      nguon: WTO
    },
    {
      id: 'fta', vi: 'FTA (hiệp định thương mại tự do)', en: 'FTA (free trade agreement)',
      tu: { vi: ['hiệp định thương mại tự do'], en: ['free trade agreement', 'free trade agreements', 'free-trade agreement'], kyHieu: ['FTA', 'FTAs'] },
      dn: { vi: 'Hiệp định có đi có lại giữa hai hay nhiều đối tác để mở cửa thương mại. Trong một khu vực thương mại tự do, hàng buôn bán giữa các thành viên được miễn thuế, còn mỗi thành viên tự đặt thuế với hàng từ bên ngoài.', en: 'A reciprocal agreement between two or more partners to liberalize trade. In a free trade area, trade within the group is duty free but members set their own tariffs on imports from non-members.' },
      vd: { vi: 'EVFTA và CPTPP là hai hiệp định thương mại tự do có Việt Nam tham gia.', en: 'The EVFTA and the CPTPP are two free trade agreements that Viet Nam is party to.' },
      nguon: WTO
    },
    {
      id: 'evfta', vi: 'EVFTA', en: 'EVFTA',
      tu: { vi: [], en: [], kyHieu: ['EVFTA'] },
      dn: { vi: 'Hiệp định Thương mại tự do giữa Liên minh châu Âu và Việt Nam, ký ngày 30/6/2019, có hiệu lực từ ngày 1/8/2020.', en: 'The free trade agreement between the European Union and Viet Nam, signed on 30 June 2019 and in force since 1 August 2020.' },
      vd: { vi: 'Hàng xuất sang EU muốn hưởng thuế ưu đãi của EVFTA phải chứng minh xuất xứ theo quy tắc của hiệp định.', en: 'Goods exported to the EU must prove their origin under the agreement\'s rules to get the EVFTA preferential tariff.' },
      nguon: { ten: { vi: 'Ủy ban châu Âu, trang «EU-Viet Nam agreements»', en: 'European Commission, “EU-Viet Nam agreements”' }, url: 'https://policy.trade.ec.europa.eu/eu-trade-relationships-country-and-region/countries-and-regions/viet-nam/eu-viet-nam-agreements_en' }
    },
    {
      id: 'cptpp', vi: 'CPTPP', en: 'CPTPP',
      tu: { vi: [], en: [], kyHieu: ['CPTPP'] },
      dn: { vi: 'Hiệp định Đối tác Toàn diện và Tiến bộ xuyên Thái Bình Dương, ký ngày 8/3/2018 tại Santiago (Chile). Mười một nước ký ban đầu: Úc, Brunei, Canada, Chile, Nhật Bản, Malaysia, Mexico, New Zealand, Peru, Singapore và Việt Nam.', en: 'The Comprehensive and Progressive Agreement for Trans-Pacific Partnership, a free trade agreement signed on 8 March 2018 in Santiago, Chile. The 11 original signatories: Australia, Brunei Darussalam, Canada, Chile, Japan, Malaysia, Mexico, New Zealand, Peru, Singapore and Viet Nam.' },
      vd: { vi: 'Hiệp định bắt đầu có hiệu lực ngày 30/12/2018; Vương quốc Anh gia nhập sau.', en: 'The agreement first entered into force on 30 December 2018; the United Kingdom joined later.' },
      nguon: { ten: { vi: 'Chính phủ Anh, «CPTPP: full agreement text»', en: 'UK Government, “CPTPP: full agreement text”' }, url: 'https://www.gov.uk/government/publications/cptpp-full-agreement-text' }
    },
    {
      id: 'quy-tac-xuat-xu', vi: 'Quy tắc xuất xứ', en: 'Rules of origin',
      tu: { vi: ['quy tắc xuất xứ'], en: ['rules of origin', 'rule of origin'] },
      dn: { vi: 'Luật, quy định và thủ tục hành chính dùng để xác định nước xuất xứ của một sản phẩm. Kết luận về xuất xứ quyết định lô hàng có được hưởng thuế ưu đãi hay không.', en: 'Laws, regulations and administrative procedures which determine a product\'s country of origin. A decision on origin can determine whether a shipment qualifies for a tariff preference.' },
      vd: { vi: 'Hai sản phẩm giống hệt nhau có thể chịu hai mức thuế khác nhau chỉ vì được coi là có xuất xứ từ hai nước khác nhau.', en: 'Two identical products can face two different tariffs simply because they are treated as originating in two different countries.' },
      nguon: WTO
    },
    {
      id: 'fdi', vi: 'FDI (đầu tư trực tiếp nước ngoài)', en: 'FDI (foreign direct investment)',
      tu: { vi: ['đầu tư trực tiếp nước ngoài'], en: ['foreign direct investment'], kyHieu: ['FDI'] },
      dn: { vi: 'Khoản đầu tư mà nhà đầu tư ở một nền kinh tế thực hiện để có lợi ích lâu dài trong một doanh nghiệp ở nền kinh tế khác. Nắm từ 10% quyền biểu quyết trở lên được coi là bằng chứng của quan hệ đó.', en: 'Investment that reflects the objective of establishing a lasting interest by an enterprise resident in one economy in an enterprise resident in another. Owning 10% or more of the voting power is taken as evidence of such a relationship.' },
      vd: { vi: 'Một tập đoàn nước ngoài bỏ vốn xây nhà máy tại Việt Nam và nắm quyền điều hành nhà máy đó là một dự án FDI.', en: 'A foreign group that puts up the capital for a factory in Viet Nam and controls how it is run is an FDI project.' },
      nguon: { ten: { vi: 'OECD, «Benchmark Definition of Foreign Direct Investment», bản thứ năm, đoạn 65', en: 'OECD, “Benchmark Definition of Foreign Direct Investment”, fifth edition, paragraph 65' }, url: 'https://www.oecd.org/en/publications/oecd-benchmark-definition-of-foreign-direct-investment-fifth-edition_7f05c0a3-en/full-report/main-concepts-and-definitions-of-foreign-direct-investment_c3240e7d.html' }
    },
    {
      id: 'dva', vi: 'Giá trị gia tăng trong nước', en: 'Domestic value added',
      tu: { vi: ['giá trị gia tăng trong nước', 'giá trị gia tăng nội địa'], en: ['domestic value added'], kyHieu: ['DVA'] },
      dn: { vi: 'Phần giá trị do một nền kinh tế tự tạo ra khi sản xuất hàng hóa và dịch vụ để xuất khẩu, tức giá trị sản xuất trừ đi đầu vào trung gian. Thường tính bằng phần trăm.', en: 'The value added by an economy in producing goods and services for export, simply defined as gross output minus intermediate consumption. The measure is a percentage share.' },
      vd: { vi: 'Ví dụ đơn giản: xuất một sản phẩm giá 100 USD mà linh kiện nhập khẩu hết 70 USD thì phần làm ra trong nước là 30 USD, tức 30%.', en: 'A simple example: export a product for USD 100 with USD 70 of imported parts, and USD 30, or 30%, was made at home.' },
      nguon: { ten: { vi: 'OECD, chỉ báo «Domestic value added in gross exports»', en: 'OECD, indicator “Domestic value added in gross exports”' }, url: 'https://www.oecd.org/en/data/indicators/domestic-value-added-in-gross-exports.html' }
    },
    {
      id: 'gvc', vi: 'Chuỗi giá trị toàn cầu', en: 'Global value chain (GVC)',
      tu: { vi: ['chuỗi giá trị toàn cầu'], en: ['global value chain', 'global value chains'], kyHieu: ['GVC', 'GVCs'] },
      dn: { vi: 'Cách tổ chức sản xuất chia quá trình làm ra một sản phẩm thành nhiều công đoạn đặt ở nhiều nước. Mỗi doanh nghiệp chuyên một công đoạn, không làm trọn sản phẩm.', en: 'A global value chain breaks up the production process across countries. Firms specialize in a specific task and do not produce the whole product.' },
      vd: { vi: 'Một chiếc điện thoại có thể được thiết kế ở một nước, làm linh kiện ở nước khác và lắp ráp ở nước thứ ba.', en: 'A phone may be designed in one country, have its parts made in another and be assembled in a third.' },
      nguon: { ten: { vi: 'Ngân hàng Thế giới, «World Development Report 2020», phần Tổng quan', en: 'World Bank, “World Development Report 2020”, Overview' }, url: 'https://openknowledge.worldbank.org/bitstreams/3df67ad2-367c-5718-ba97-edd213723bb3/download' }
    },
    {
      id: 'ma-hs', vi: 'Mã HS', en: 'HS code',
      tu: { vi: ['mã HS'], en: ['HS code', 'HS codes', 'Harmonized System'] },
      dn: { vi: 'Hệ thống hài hòa mô tả và mã hóa hàng hóa của Tổ chức Hải quan Thế giới (WCO): hơn 5.000 nhóm hàng, mỗi nhóm một mã sáu chữ số. Mỗi nước có thể thêm chữ số để chia nhỏ hơn.', en: 'The Harmonized System of the World Customs Organization (WCO): more than 5,000 commodity groups, each identified by a six-digit code. Countries can add more digits to subdivide further.' },
      vd: { vi: 'Hải quan nhìn vào mã HS khai trên tờ khai để biết lô hàng thuộc dòng thuế nào.', en: 'Customs look at the HS code on the declaration to see which tariff line a consignment falls under.' },
      nguon: { ten: { vi: 'Tổ chức Hải quan Thế giới (WCO), «What is the Harmonized System (HS)?»', en: 'World Customs Organization (WCO), “What is the Harmonized System (HS)?”' }, url: 'https://www.wcoomd.org/en/topics/nomenclature/overview/what-is-the-harmonized-system.aspx' }
    }
  ];

  var theoId = {};
  DS.forEach(function (m) { theoId[m.id] = m; });
  var api = {
    doiChieu: DOI_CHIEU,
    ds: DS,
    tim: function (id) { return theoId[id] || null; },
    /* Bảy mục «Từ điển nhanh» cũ của Hộ Chiếu Sầu Riêng, theo đúng thứ tự cũ */
    tuDienNhanh: ['chinh-ngach', 'tieu-ngach', 'gacc', 'ma-vung-trong', 'ma-dong-goi', 'kiem-dich-thuc-vat', 'mrl']
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BizOnThuatNgu = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
