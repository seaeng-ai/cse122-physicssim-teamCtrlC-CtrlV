# PhysicsSim — Sitemap & Phân công vai trò

Tài liệu mốc 1 · BTL-04 · CSE122 · Nhóm Ctrl C Ctrl V

## 1. Sơ đồ trang (23 trang)

```
index.html (Khách — Trang chủ)
├── courses.html                     Khóa học
├── sim-library.html                 Thư viện thí nghiệm ảo
│   └── simulation.html              Phòng Lab thí nghiệm ảo
├── login.html                       Đăng nhập
├── register.html                    Đăng ký
└── forgot-password.html             Quên mật khẩu

── Sinh viên ──
├── lesson-view.html                 Học bài giảng tương tác
├── practice.html                    Làm bài tập
├── exam-taking.html                 Làm đề kiểm tra
├── my-progress.html                 Điểm & tiến độ
├── notifications.html               Thông báo
├── profile.html                     Hồ sơ cá nhân
└── settings.html                    Cài đặt

── Giảng viên ──
├── lesson-editor.html               Soạn bài giảng
├── sim-editor.html                  Thiết kế thí nghiệm
├── assignment-manager.html          Quản lý bài & chấm điểm
└── class-stats.html                 Thống kê lớp

── Admin ──
├── admin-dashboard.html             Bảng điều khiển tổng quan
├── admin-users.html                 Quản lý tài khoản
└── admin-topics.html                Quản lý chuyên đề

── Trang lỗi ──
├── 403.html                         Không có quyền truy cập
└── 404.html                         Không tìm thấy trang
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
| Trang chủ, khóa học, thư viện | ✓ | ✓ | ✓ | ✓ |
| Đăng nhập / đăng ký / quên mật khẩu | ✓ | | | |
| Học bài, thí nghiệm, bài tập, kiểm tra, tiến độ | | ✓ | | |
| Thông báo, hồ sơ, cài đặt | | ✓ | ✓ | ✓ |
| Soạn bài, thiết kế thí nghiệm, chấm bài, thống kê lớp | | | ✓ | |
| Bảng điều khiển, tài khoản, chuyên đề | | | | ✓ |

## 5. Công nghệ

- HTML5 + CSS3 + JavaScript thuần (không framework)
- `css/styles.css` — toàn bộ giao diện theo design system Figma (Sky Blue + Cloud White + Scarlet)
- `js/data.js` — dữ liệu mẫu, `js/api.js` — mock API (localStorage), `js/app.js` — tiện ích dùng chung
- `figma-plugin/` — plugin tự sinh thiết kế Figma (3 trang, 24 màn hình desktop + 24 mobile)
