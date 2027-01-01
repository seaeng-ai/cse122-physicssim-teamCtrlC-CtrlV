# Bảng kiểm kê màn hình

Tổng: **29 màn hình**

| Vai trò | Tệp | Màn hình | CRUD | Phụ trách | Video OBS |
|---|---|---|---|---|---|
| Khách | index.html | Trang chủ, demo thí nghiệm, bài mới nhất | R | SV1 | |
| Khách | courses.html | Danh sách khoá học, lọc học kỳ | R/C | SV1 | |
| Khách | sim-library.html | Thư viện thí nghiệm | R | SV1 | |
| Khách | guide.html | Hướng dẫn sử dụng | R | SV1 | |
| Sinh viên | roadmap.html | Lộ trình học mở khoá theo thứ tự | R/C | SV1 | |
| Sinh viên | lesson-view.html | Học bài, quang học từng bước | R/C | SV1 | |
| Sinh viên | simulation.html | Thí nghiệm ảo, lưu kết quả đo | R/C/U | SV1 | |
| Sinh viên | practice.html | Bài tập, FBD, flashcard, sổ lỗi sai | R/C | SV1 | |
| Sinh viên | flashcards.html | Ôn flashcard, tự tạo thẻ | C/R/D | SV1 | |
| Sinh viên | formulas.html | Sổ công thức | R/C | SV1 | |
| Sinh viên | detective.html | Phá án vật lý | R/C | SV1 | |
| Sinh viên | exam-taking.html | Làm đề có đồng hồ | R/C | SV1 | |
| Sinh viên | my-progress.html | Điểm và tiến độ | R | SV1 | |
| Giảng viên | lesson-editor.html | Soạn bài giảng | C/R/U/D | SV2 | |
| Giảng viên | flashcard-editor.html | Soạn bộ flashcard | C/R/U/D | SV2 | |
| Giảng viên | sim-editor.html | Thiết kế thí nghiệm | C/R/U/D | SV2 | |
| Giảng viên | assignment-manager.html | Quản lý bài, đề, chấm | C/R/U | SV2 | |
| Giảng viên | class-stats.html | Thống kê lớp | R | SV2 | |
| Quản trị | admin-users.html | Tài khoản | C/R/U/D | SV3 | |
| Quản trị | admin-topics.html | Khoá học, chương, thứ tự bài giảng | C/R/U/D | SV3 | |
| Quản trị | admin-dashboard.html | Bảng điều khiển, cấu hình | R/U | SV3 | |
| Dùng chung | guide.html | Hướng dẫn sử dụng | R | SV3 | |
| Dùng chung | login.html | Đăng nhập | R | SV3 | |
| Dùng chung | register.html | Đăng ký | C | SV3 | |
| Dùng chung | forgot-password.html | Quên mật khẩu | - | SV3 | |
| Dùng chung | profile.html | Hồ sơ | R/U | SV3 | |
| Dùng chung | settings.html | Cài đặt | U | SV3 | |
| Dùng chung | notifications.html | Thông báo | R/U | SV3 | |
| Dùng chung | 403.html | Không có quyền | - | SV3 | |
| Dùng chung | 404.html | Không tìm thấy | - | SV3 | |

## Ghi chú

- Lộ trình học (`roadmap.html`): mỗi chặng là một bài, mở khoá theo thứ tự. Bấm chặng để vào bài (Bài giảng, Thí nghiệm, Flashcard, Bài tập).
- Bộ trạng thái dùng chung (đang tải, rỗng, lỗi, thành công) được dùng lại ở mọi màn hình qua `js/main.js`; kiểm tra nhanh bằng `?state=error` hoặc `?state=empty`.
