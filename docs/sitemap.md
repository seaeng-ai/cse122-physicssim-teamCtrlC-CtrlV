# PhysicsSim — Sitemap & Phân công vai trò
 
Tài liệu mốc 1 · BTL-04 · CSE122 · Nhóm Ctrl C Ctrl V
 
## 1. Sơ đồ trang (29 trang)
 
```
index.html (Trang chủ)
├── courses.html                     Khoá học
├── sim-library.html                 Thư viện thí nghiệm
├── guide.html                       Hướng dẫn
├── login.html                       Đăng nhập
├── register.html                    Đăng ký
└── forgot-password.html             Quên mật khẩu
 
── Sinh viên (khách vào học thử được) ──
├── roadmap.html                     Lộ trình học
│   └── lesson-view.html             Bài giảng
├── formulas.html                    Sổ công thức
├── flashcards.html                  Flashcard
├── simulation.html                  Thí nghiệm ảo
├── detective.html                   Phá án vật lý
├── practice.html                    Bài tập
├── exam-taking.html                 Đề kiểm tra
└── my-progress.html                 Tiến độ
 
── Tài khoản ──
├── notifications.html               Thông báo
├── profile.html                     Hồ sơ
└── settings.html                    Cài đặt
 
── Giảng viên ──
├── lesson-editor.html               Soạn bài giảng
├── flashcard-editor.html            Quản lý flashcard
├── sim-editor.html                  Thiết kế thí nghiệm
├── assignment-manager.html          Bài tập và chấm điểm
└── class-stats.html                 Thống kê lớp
 
── Quản trị viên ──
├── admin-dashboard.html             Bảng điều khiển
├── admin-users.html                 Tài khoản
└── admin-topics.html                Khoá học và chương
 
── Trang lỗi ──
├── 403.html                         Không có quyền
└── 404.html                         Không tìm thấy
```
 
## 2. Luồng điều hướng chính
 
- **Khách** → Trang chủ → (Đăng ký / Đăng nhập) → Trang chủ sinh viên
- **Sinh viên** → Học bài giảng → Chạy thí nghiệm ảo → Làm bài tập → Làm đề kiểm tra → Xem tiến độ
- **Giảng viên** → Soạn bài giảng → Thiết kế thí nghiệm → Giao bài & chấm điểm → Thống kê lớp
- **Admin** → Bảng điều khiển → Quản lý tài khoản / chuyên đề
 
Quy tắc phân quyền: mỗi vai trò chỉ truy cập được trang của mình; truy cập sai vai trò chuyển về trang 403.
 
## 3. Phân công thành viên
 
| Thành viên | Phần phụ trách |
|---|---|
| Nguyễn Đắc Hải Anh | Khung chung (design system, điều hướng), nhóm trang Khách + Sinh viên, điều phối |
| Vũ Thị Hương Giang | Nhóm trang Giảng viên, trạng thái dùng chung (loading, trống, lỗi, modal) |
| Đào Thị Minh Hiếu | Nhóm trang Admin, trang chung (đăng nhập, đăng ký, hồ sơ, cài đặt) |
 
## 4. Bảng quyền truy cập
 
| Trang | Khách | Sinh viên | Giảng viên | Admin |
|---|:---:|:---:|:---:|:---:|
| Trang chủ, khoá học, thư viện, hướng dẫn | ✓ | ✓ | ✓ | ✓ |
| Đăng nhập, đăng ký, quên mật khẩu, cài đặt | ✓ | ✓ | ✓ | ✓ |
| Các trang học của sinh viên | ✓ | ✓ | | |
| Thông báo, hồ sơ | | ✓ | ✓ | ✓ |
| Các trang giảng viên | | | ✓ | |
| Các trang quản trị | | | | ✓ |
 
## 5. Công nghệ
 
- HTML, CSS, JavaScript thuần (không dùng framework)
- `css/style.css`, `css/responsive.css`: giao diện và bố cục điện thoại
- `js/seed.js`: dữ liệu mẫu; `js/api.js`: API giả lập (LocalStorage); `js/main.js`: phần dùng chung
- `js/modules/`: chức năng từng nhóm trang
 