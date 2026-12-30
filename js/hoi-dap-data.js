/* Hỏi đáp (đặc tả 017, PR 4 – 02/12/2026): 4 nhóm câu hỏi cho hoi-dap.html.
   Câu chữ chép NGUYÊN VĂN từ trang nguồn (trường «nguon»): huong-dan.html (mục 8 · Hỏi nhanh),
   truong-giang-vien.html (Câu hỏi thường gặp), chinh-sach.html (B5 về Gói Khám phá và mã lớp; mục quản trị dữ liệu).
   Sửa ở trang nguồn thì sửa cả ở đây: test/tin-tuc-hoi-dap.test.js so khớp câu trả lời về miễn phí và mã lớp với chinh-sach.html.
   Neo của mỗi câu là id, ví dụ hoi-dap.html#giay-phep-1. Thêm câu mới thì thêm vào CUỐI nhóm để neo cũ không đổi. */
window.BZ_FAQ = [
 {
  "id": "sinh-vien",
  "vi": "Sinh viên",
  "en": "Students",
  "ghi": {"vi": "Câu 1–5 trích từ Hướng dẫn chơi Bật Nghiệp.", "en": "Questions 1–5 come from the Bật Nghiệp how-to-play guide.", "href": "huong-dan.html"},
  "items": [
   {
    "id": "sinh-vien-1",
    "vi": {
     "q": "Có đổi được độ khó giữa chừng không?",
     "a": "Trong ván tính điểm (có mã lớp) thì không: ván luôn ở mức Thường để các đội cùng lớp công bằng. Chơi thử không có mã lớp thì chọn Dễ / Thường / Khó, đổi lúc nào cũng được."
    },
    "en": {
     "q": "Can we change the difficulty in the middle of a game?",
     "a": "Not in a graded game (with a class code): it always runs at Normal so teams in the class stay comparable. In a trial game without a class code, pick Easy / Normal / Hard and change it any time."
    },
    "nguon": "huong-dan.html#faq"
   },
   {
    "id": "sinh-vien-2",
    "vi": {
     "q": "Đóng tab thì có lưu tiến trình không?",
     "a": "Có – tiến trình tự lưu trên thiết bị. Đội chơi bằng mã lớp muốn sang máy khác thì đăng nhập lại bằng email trường, bấm «Tham gia đội» với cùng mã lớp và tên đội là tiếp tục ván cũ. Ván chơi thử chỉ nằm trên máy đang chơi, không chuyển sang máy khác được."
    },
    "en": {
     "q": "Is our progress saved if we close the tab?",
     "a": "Yes – progress is saved on your device automatically. To continue a class game on another computer, sign in again with your school email and tap «Join team» with the same class code and team name. A trial game stays on the device and cannot be moved."
    },
    "nguon": "huong-dan.html#faq"
   },
   {
    "id": "sinh-vien-3",
    "vi": {
     "q": "Làm sao chơi lại từ đầu?",
     "a": "Ván chơi thử: mở Cài đặt → Chơi lại từ đầu (Reset), tiến trình hiện tại bị xóa và game về màn đăng nhập. Ván có mã lớp thì không chơi lại được, vì kết quả mỗi vòng đã gửi về giảng viên; gặp lỗi kẹt màn hình thì báo giảng viên."
    },
    "en": {
     "q": "How do we start over?",
     "a": "In a trial game, open Settings → Restart (Reset): it clears the current progress and returns to the login screen. A game with a class code cannot be restarted, because each round has already gone to the instructor; if the screen is stuck, tell your instructor."
    },
    "nguon": "huong-dan.html#faq"
   },
   {
    "id": "sinh-vien-4",
    "vi": {
     "q": "Game có song ngữ không?",
     "a": "Có. Chuyển Việt/Anh bất cứ lúc nào từ nút ⋯ (hoặc Cài đặt → Giao diện tiếng Anh). Ván đang chơi không bị ảnh hưởng – chỉ đổi ngôn ngữ."
    },
    "en": {
     "q": "Is the game bilingual?",
     "a": "Yes. Switch Vietnamese/English any time from the ⋯ button (or Settings → English interface). Your current game isn't affected – only the language changes."
    },
    "nguon": "huong-dan.html#faq"
   },
   {
    "id": "sinh-vien-5",
    "vi": {
     "q": "Gặp lỗi thì làm gì?",
     "a": "Báo lên nhóm lớp, hoặc dùng Cài đặt → Gửi báo cáo lỗi trong game. Ghi rõ đang ở vòng nào và bạn bấm gì để dễ tái hiện."
    },
    "en": {
     "q": "We hit a bug – what do we do?",
     "a": "Report it to the class group, or use Settings → Report a bug in the game. Say which round and what you tapped so it's easy to reproduce."
    },
    "nguon": "huong-dan.html#faq"
   },
   {
    "id": "sinh-vien-6",
    "vi": {
     "q": "Sinh viên có phải cài gì hay lập tài khoản không?",
     "a": "Không phải cài gì. Chơi thử thì mở đường dẫn trên điện thoại là chơi được ngay, không cần tài khoản. Chơi theo lớp thì sinh viên đăng nhập bằng email để kết quả về đúng lớp của giảng viên."
    },
    "en": {
     "q": "Do students install or sign up?",
     "a": "Nothing to install. To try a game, open the link on a phone and play right away – no account needed. For class play, students sign in with their email so results reach the instructor's class."
    },
    "nguon": "truong-giang-vien.html"
   }
  ]
 },
 {
  "id": "giang-vien",
  "vi": "Giảng viên",
  "en": "Instructors",
  "items": [
   {
    "id": "giang-vien-1",
    "vi": {
     "q": "Lớp bao nhiêu người thì hợp lý?",
     "a": "Chia đội 3–5 người là đẹp nhất; tổng lớp 20–60 chạy trơn. Lớp lớn hơn vẫn được, chỉ cần thêm thời gian cho phần trình bày lập luận."
    },
    "en": {
     "q": "What class size works?",
     "a": "Teams of 3–5 work best; a total of 20–60 runs smoothly. Larger classes still work – just allow more time for the reasoning presentations."
    },
    "nguon": "truong-giang-vien.html"
   },
   {
    "id": "giang-vien-2",
    "vi": {
     "q": "Một buổi mất bao lâu?",
     "a": "Một buổi 90–120 phút là đủ cho một bậc, gồm chơi và thảo luận. Bậc 1 nhẹ hơn, có thể gói trong 45–60 phút."
    },
    "en": {
     "q": "How long is a session?",
     "a": "90–120 minutes covers one level, including play and discussion. Level 1 is lighter and can fit in 45–60 minutes."
    },
    "nguon": "truong-giang-vien.html"
   },
   {
    "id": "giang-vien-3",
    "vi": {
     "q": "Giảng viên có cần biết công nghệ không?",
     "a": "Không. Nếu dùng được trình duyệt và mở được một tệp là đủ. Toàn bộ công cụ chạy trong trình duyệt, không cài đặt, không dòng lệnh."
    },
    "en": {
     "q": "Do instructors need tech skills?",
     "a": "No. If you can use a browser and open a file, that's enough. Everything runs in the browser – no installation, no command line."
    },
    "nguon": "truong-giang-vien.html"
   },
   {
    "id": "giang-vien-4",
    "vi": {
     "q": "Chấm thế nào cho công bằng giữa các đội?",
     "a": "Vì engine tất định, cùng một chuỗi quyết định luôn cho cùng kết quả – không có yếu tố may rủi để đổ lỗi. Giảng viên chấm phần lập luận theo rubric, dựa trên bằng chứng số đã chốt của từng đội."
    },
    "en": {
     "q": "How is grading fair across teams?",
     "a": "Because the engine is deterministic, the same decisions always yield the same result – no luck to blame. Instructors grade the reasoning by the rubric, using each team's frozen numeric evidence."
    },
    "nguon": "truong-giang-vien.html"
   }
  ]
 },
 {
  "id": "giay-phep",
  "vi": "Trường & giấy phép",
  "en": "Institutions & licences",
  "items": [
   {
    "id": "giay-phep-1",
    "vi": {
     "q": "Phần nào của BizOn chơi được ngay, không cần mã lớp?",
     "a": "Mở sẵn tại bizonland.com, không cần tài khoản hay mã lớp: BizOn Arcade, Bến Phù Sa (mọi phiên bản), video và trailer, các trang Bằng chứng và Học thuật, CVP Lab, Bản đồ tiên quyết, Dây Chuyền Sầu Riêng, Hành Trình Một Trái Sầu Riêng, cùng các trang giới thiệu (trang chủ, Bến BizOn 3D, Văn phòng đội)."
    },
    "en": {
     "q": "Which parts of BizOn can I use without a class code?",
     "a": "Open at bizonland.com, no account or class code needed: BizOn Arcade, Bến Phù Sa (all versions), videos and trailers, the Evidence and Academic pages, CVP Lab, the Prerequisite Map, Durian Packing Line, The Journey of One Durian, and the introductory pages (home page, BizOn Wharf 3D, team offices)."
    },
    "nguon": "chinh-sach.html#shtt"
   },
   {
    "id": "giay-phep-2",
    "vi": {
     "q": "Phần nào cần mã lớp?",
     "a": "Từ 02/12/2026: Bật Nghiệp (gồm Cảng Cái Mép), Hộ Chiếu Thương Hiệu, Hộ Chiếu Sầu Riêng (game chính và bản lớp học), Hành trình 3 bậc, các Lab còn lại, Phòng luyện pitch và công cụ giảng viên. Sinh viên nhập mã lớp do giảng viên tạo; giảng viên đó thuộc trường có giấy phép (theo tên miền email) hoặc được cấp giấy phép riêng."
    },
    "en": {
     "q": "Which parts need a class code?",
     "a": "From 2 December 2026: Bật Nghiệp (including the Cái Mép port), Brand Passport, Durian Passport (main game and classroom edition), the 3-Level Journey, the other Labs, the Pitch Room and the instructor tools. Students enter a class code created by an instructor whose institution (by e-mail domain) or who personally holds a valid licence."
    },
    "nguon": "chinh-sach.html#shtt"
   },
   {
    "id": "giay-phep-3",
    "vi": {
     "q": "Lớp đang dùng mã lớp hiện có thì sao?",
     "a": "Mọi mã lớp tạo trước 02/12/2026 vẫn dùng được theo giấy phép chuyển tiếp đến hết 30/6/2027. Đại học Cần Thơ sử dụng theo giấy phép bằng văn bản do tác giả cấp."
    },
    "en": {
     "q": "What about classes already using a class code?",
     "a": "Every class code created before 2 December 2026 keeps working under a transitional licence until 30 June 2027. Can Tho University uses the games under a written licence granted by the authors."
    },
    "nguon": "chinh-sach.html#shtt"
   },
   {
    "id": "giay-phep-4",
    "vi": {
     "q": "Trường muốn dùng thử thì làm thế nào?",
     "a": "Cơ sở muốn dùng thử xin tác giả cấp mã dùng thử: miễn phí, cho một lớp trong một học kỳ, mỗi cơ sở được cấp một lần. Mã dùng thử không kèm hỗ trợ trực tuyến trong buổi chơi và báo cáo tổng kết; hai phần này thuộc gói Pilot Classroom. Mã không tự gia hạn; hết học kỳ, dùng tiếp thì cần giấy phép. Liên hệ xin mã dùng thử: thuyhuongctu@gmail.com. Liên hệ cấp phép: bricoleur@bizonland.com."
    },
    "en": {
     "q": "How can an institution try BizOn?",
     "a": "Institutions trying BizOn can request a trial code from the authors: free of charge, for one class for one semester, issued once per institution. A trial code does not include live online support during the session or the end-of-pilot report; both come with Pilot Classroom. It does not renew; after the semester, continued use needs a licence. Trial code requests: thuyhuongctu@gmail.com. Licensing contact: bricoleur@bizonland.com."
    },
    "nguon": "chinh-sach.html#shtt"
   },
   {
    "id": "giay-phep-5",
    "vi": {
     "q": "Việc nào luôn cần giấy phép bằng văn bản?",
     "a": "Sao chép hoặc triển khai lại mã nguồn; trích xuất nhân vật hoặc âm nhạc; vượt qua bước kiểm tra mã lớp; và mọi hình thức sử dụng có thu phí."
    },
    "en": {
     "q": "What always needs a written licence?",
     "a": "Copying or redeploying the source; extracting characters or music; bypassing the class-code check; and any fee-charging use."
    },
    "nguon": "chinh-sach.html#shtt"
   }
  ]
 },
 {
  "id": "ky-thuat",
  "vi": "Kỹ thuật & dữ liệu",
  "en": "Technology & data",
  "items": [
   {
    "id": "ky-thuat-1",
    "vi": {
     "q": "Nếu mạng lớp yếu thì sao?",
     "a": "Tải trang một lần là chơi được ngoại tuyến. Chấm điểm cũng chạy cục bộ trên máy giảng viên – không cần mạng để chấm."
    },
    "en": {
     "q": "What if the classroom network is weak?",
     "a": "Load the page once and it plays offline. Grading also runs locally on the instructor's device – no network needed to grade."
    },
    "nguon": "truong-giang-vien.html"
   },
   {
    "id": "ky-thuat-2",
    "vi": {
     "q": "BizOn gửi dữ liệu gì lên máy chủ?",
     "a": "Tiến trình học được lưu trên thiết bị của người dùng. Chơi không có mã lớp thì không có kết quả chơi nào được gửi đi; trang chỉ gửi nhật ký lỗi kỹ thuật và đếm lượt xem ẩn danh. Khi đã nhập mã lớp, kết quả được gửi lên máy chủ lớp học (Bật Nghiệp: tự động cuối mỗi vòng)."
    },
    "en": {
     "q": "What data does BizOn send to the server?",
     "a": "Learning progress is stored on the user's device. While playing without a class code, no game results are sent; the site only sends technical error logs and counts anonymous page views. Once a class code is entered, results are sent to the class server (Bật Nghiệp: automatically at the end of each round)."
    },
    "nguon": "chinh-sach.html#nguyen-tac"
   },
   {
    "id": "ky-thuat-3",
    "vi": {
     "q": "Có phải khai họ tên, email không?",
     "a": "Chơi không có mã lớp thì không cần họ tên, email hay số điện thoại. Muốn kết quả về lớp thì phải đăng nhập bằng email trường; email và kết quả được gửi đến máy chủ lớp học để giảng viên đánh giá (riêng Bến Phù Sa nộp được bằng mã lớp và biệt danh, không cần email). Mã đội được băm (hash); nhật ký lỗi kỹ thuật không chứa thông tin định danh. Thời hạn lưu trữ: kết quả lớp học 12 tháng, khảo sát 24 tháng, tiến trình đội 90 ngày kể từ lần dùng cuối."
    },
    "en": {
     "q": "Do I have to give my name or email?",
     "a": "Playing without a class code needs no name, email or phone number. To send results to a class, learners must sign in with a school email; the email and results go to the class server for instructor assessment (Bến Phù Sa is the exception: a class code and a nickname are enough). Team codes are hashed; technical error logs contain no personal identifiers. Retention: classroom results 12 months, surveys 24 months, team progress 90 days after last use."
    },
    "nguon": "chinh-sach.html#nguyen-tac"
   },
   {
    "id": "ky-thuat-4",
    "vi": {
     "q": "Làm sao xóa dữ liệu đã gửi?",
     "a": "Cách yêu cầu xóa tài khoản hoặc dữ liệu: gửi email từ địa chỉ đã đăng ký (hoặc nêu mã lớp / tên đội / email đã nhập khi chơi) tới bricoleur@bizonland.com với tiêu đề “Xóa tài khoản BizOn” hoặc “Xóa dữ liệu BizOn”. Chúng tôi xác nhận trong 7 ngày và xóa trong tối đa 30 ngày: tài khoản giảng viên (email, mật khẩu băm) và toàn bộ bài nộp, nhật ký thành viên gắn với mã lớp/đội/email nêu trong yêu cầu. Nhật ký lỗi kỹ thuật không gắn định danh nên tự hết hạn sau 90 ngày. Dữ liệu chỉ lưu trên thiết bị do bạn tự xóa (xóa dữ liệu trình duyệt/ứng dụng)."
    },
    "en": {
     "q": "How do I delete data that was sent?",
     "a": "How to request deletion of an account or data: email bricoleur@bizonland.com from the registered address (or state the class code / team name / email entered in the game) with the subject “Delete BizOn account” or “Delete BizOn data”. We acknowledge within 7 days and delete within 30 days: the instructor account (email, hashed password) and all submissions and member logs linked to the class code / team / email named in the request. Technical error logs carry no identifier and expire after 90 days. Data stored only on your device is deleted by you (clear browser/app data)."
    },
    "nguon": "chinh-sach.html#xoa-tai-khoan"
   }
  ]
 }
];
