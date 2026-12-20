# Báo cáo mốc 2 — Hoàn thiện màn hình

BTL-04 · CSE122 · Nhóm **Ctrl C Ctrl V** · Hạn mốc 2: **20/12/2026**

## 1. Tổng quan

Mốc 2 tập trung hoàn thiện **toàn bộ 23 màn hình** theo 4 vai trò (Khách, Sinh viên, Giảng viên, Quản trị viên) cùng bộ trạng thái dùng chung (loading / trống / lỗi / modal / toast). Kết quả: **23/23 màn hình hoàn thành**, chạy ổn định trên trình duyệt, đã đưa lên web thật qua GitHub Pages và kiểm tra responsive trên desktop (1440px) lẫn điện thoại (390px).

- Mã nguồn: https://github.com/seaeng-ai/cse122-physicssim-teamCtrlC-CtrlV
- Bản chạy thử: https://seaeng-ai.github.io/cse122-physicssim-teamCtrlC-CtrlV/
- Thiết kế Figma: https://www.figma.com/design/JcoMOIcXQfOmkGxEu0s3SF/Untitled?node-id=1-25

## 2. Kết quả theo thẻ công việc (thẻ #7 → #16)

| # | Thẻ công việc | Người phụ trách | Trạng thái | Minh chứng (file / chức năng) |
|---|---|---|---|---|
| 7 | Trang chủ, Khóa học, Thư viện thí nghiệm (Khách) | Hải Anh | ✅ Đã xong | `index.html`, `courses.html`, `sim-library.html` — 6 thẻ thí nghiệm có minh họa SVG, lọc theo chuyên đề, sắp xếp, dải hướng dẫn 3 bước, CTA đăng ký |
| 8 | Phòng Lab thí nghiệm ảo tương tác (SV) | Hải Anh | ✅ Đã xong | `simulation.html` + `js/sims.js` — 6 thí nghiệm (ném xiên, con lắc, mặt phẳng nghiêng, mạch điện, thấu kính, khí lý tưởng), đổi tham số realtime, màn hình chọn thí nghiệm, minh họa `js/sim-art.js` |
| 9 | Học bài giảng + quiz, Bài tập, Đề kiểm tra (SV) | Hải Anh | ✅ Đã xong | `lesson-view.html` (quiz cuối bài, thẻ thí nghiệm/bài tập liên quan, nút "Học tiếp →"), `practice.html` (thống kê điểm, modal làm bài), `exam-taking.html` (đồng hồ đếm ngược, nộp bài) |
| 10 | Điểm & tiến độ (SV) | Hải Anh | ✅ Đã xong | `my-progress.html` — tiến độ theo chuyên đề, điểm các bài đã nộp |
| 11 | Soạn bài giảng, Thiết kế thí nghiệm (GV) | Hương Giang | ✅ Đã xong | `lesson-editor.html`, `sim-editor.html` |
| 12 | Quản lý bài & chấm điểm, Thống kê lớp (GV) | Hương Giang | ✅ Đã xong | `assignment-manager.html`, `class-stats.html` |
| 13 | Trạng thái dùng chung + trang 403/404 | Hương Giang | ✅ Đã xong | `js/app.js` (skeleton, trống, lỗi, modal, toast) dùng lại mọi màn hình; `403.html`, `404.html` |
| 14 | Bảng điều khiển, Quản lý tài khoản, Quản lý chuyên đề (Admin) | Minh Hiếu | ✅ Đã xong | `admin-dashboard.html`, `admin-users.html`, `admin-topics.html` |
| 15 | Đăng nhập, Đăng ký, Quên mật khẩu | Minh Hiếu | ✅ Đã xong | `login.html` (chuyển hướng theo vai trò), `register.html`, `forgot-password.html` |
| 16 | Hồ sơ, Cài đặt, Thông báo | Minh Hiếu | ✅ Đã xong | `profile.html`, `settings.html`, `notifications.html` |

## 3. Điểm nổi bật đã làm trong mốc 2

- **Phòng Lab đa thí nghiệm**: một động cơ mô phỏng dùng chung cho 6 thí nghiệm; khi vào mục "Thí nghiệm ảo" không có `?s` sẽ hiện **màn hình chọn thí nghiệm** thay vì vào thẳng một thí nghiệm.
- **Học bài giảng liền mạch**: mỗi bài kèm quiz, thẻ "Thí nghiệm liên quan", "Bài tập chương" và nút "Học tiếp →" chuyển thẳng bài kế tiếp.
- **Bài tập có thống kê**: đếm bài đang mở, bài đã nộp và điểm trung bình hiển thị ngay đầu trang.
- **Giao diện mobile**: menu trượt ☰ dùng được ở mọi trang, bố cục tự gập 1 cột ở màn hình hẹp.
- **Lấp đầy & trang trí**: banner tiêu đề có công thức nổi, họa tiết nền mờ, nội dung rộng tới 1560px, thẻ liên quan và dải hướng dẫn ở các trang chính.
- **Dữ liệu mẫu + mock API**: `js/data.js` + `js/api.js` lưu trên `localStorage` — đăng nhập 3 vai trò demo (mật khẩu `123456`) đều dùng được toàn bộ luồng.

## 4. Khó khăn & cách xử lý

| Khó khăn | Cách xử lý |
|---|---|
| Kiểm thử giao diện 390px: cửa sổ trình duyệt tự động không thu nhỏ dưới ~500px | Dùng trang kiểm thử nhúng iframe rộng đúng 390px để chụp và kiểm tra tràn |
| Mô phỏng realtime bị giật khi chuyển thẻ | Chỉ chạy vòng lặp vẽ khi thẻ Lab đang hiển thị, tạm dừng khi chuyển thẻ |
| GitHub Pages lưu bộ nhớ đệm ~10 phút nên khó xác nhận bản mới | Kiểm tra file CSS/HTML mới bằng đường dẫn trực tiếp và đợi cache hết hạn |
| Đồng bộ thiết kế Figma 3 trang với 24 màn hình desktop + 24 mobile | Dùng design system dùng chung (màu Sky Blue/Cloud White/Scarlet, font, nút, thẻ) để mọi màn hình nhất quán |

## 5. Việc còn lại cho mốc 3

- Kiểm thử tổng thể toàn bộ luồng theo 3 vai trò + responsive (thẻ #17).
- Viết báo cáo cuối kỳ và slide thuyết trình (thẻ #18).
- Rà soát tài liệu `docs/`, README, cập nhật task board (thẻ #19).
- Tổng duyệt demo và nộp bài (thẻ #20).
