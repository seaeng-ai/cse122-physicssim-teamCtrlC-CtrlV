# PhysicsSim — Hệ thống hỗ trợ dạy & học Vật lý đại cương

Bài tập lớn **BTL-04 · CSE122** — **Nhóm Ctrl C Ctrl V** — website dạy & học Vật lý đại cương kèm **thí nghiệm ảo tương tác**, làm bài tập, đề kiểm tra và thống kê lớp. Giao diện tiếng Việt, chạy trực tiếp trên trình duyệt, không cần cài đặt server.

## Tính năng chính theo 3 vai trò

| Vai trò | Tính năng |
|---|---|
| **Khách** | Trang chủ giới thiệu, danh sách khóa học, thư viện thí nghiệm ảo, đăng nhập / đăng ký |
| **Sinh viên** | Học bài tương tác + quiz, chạy thí nghiệm ảo (đổi tham số realtime), làm bài tập, làm đề kiểm tra có đồng hồ đếm ngược, xem điểm & tiến độ |
| **Giảng viên** | Soạn bài giảng, thiết kế thí nghiệm ảo, quản lý bài & chấm điểm theo rubric, thống kê lớp |
| **Admin** | Bảng điều khiển tổng quan, quản lý tài khoản & phân quyền, quản lý chuyên đề, thông báo |

## Tài khoản demo (mật khẩu: `123456`)

| Vai trò | Email |
|---|---|
| Sinh viên | `sinhvien@physicsim.vn` |
| Giảng viên | `giangvien@physicsim.vn` |
| Admin | `admin@physicsim.vn` |

## Cách chạy

1. Mở thư mục dự án trong VS Code
2. Cài extension **Live Server** → chuột phải `index.html` → **Open with Live Server**
3. Hoặc mở trực tiếp file `index.html` bằng trình duyệt

## Công nghệ

- HTML5, CSS3, JavaScript thuần (không framework)
- Dữ liệu mẫu lưu tại `data/db.json`, nạp qua `js/api.js`
- Thiết kế UI: Figma (design system + wireframe 23 màn hình)

## Cấu trúc thư mục

```
├── index.html              # Trang chủ (khách)
├── courses.html            # Danh sách khóa học
├── sim-library.html        # Thư viện thí nghiệm ảo
├── login / register / forgot-password.html
├── lesson-view.html        # Học bài tương tác
├── simulation.html         # Thí nghiệm ảo
├── practice.html           # Làm bài tập
├── exam-taking.html        # Làm đề kiểm tra
├── my-progress.html        # Điểm & tiến độ
├── lesson-editor.html      # (GV) Soạn bài giảng
├── sim-editor.html         # (GV) Thiết kế thí nghiệm
├── assignment-manager.html # (GV) Quản lý bài & chấm điểm
├── class-stats.html        # (GV) Thống kê lớp
├── admin-dashboard / admin-users / admin-topics.html  # (Admin)
├── notifications / profile / settings / 403 / 404.html
├── css/                    # styles.css — toàn bộ giao diện Sky UI
├── js/                     # app.js, api.js, data.js
├── data/db.json            # Dữ liệu mẫu
├── docs/                   # Đề xuất, phân công, danh sách màn hình, sitemap
├── design/figma-link.txt   # Link thiết kế Figma
└── figma-plugin/           # Plugin tự sinh thiết kế Figma
```

## Thành viên nhóm Ctrl C Ctrl V

| Thành viên | Phần phụ trách |
|---|---|
| Nguyễn Đắc Hải Anh | Khung chung, nhóm Khách + Sinh viên, điều phối |
| Vũ Thị Hương Giang | Nhóm Giảng viên, trạng thái dùng chung |
| Đào Thị Minh Hiếu | Nhóm Admin, trang chung (đăng nhập, hồ sơ…) |

## Liên kết

- Thiết kế Figma: xem [design/figma-link.txt](design/figma-link.txt)
- Đề xuất dự án: [docs/project-proposal.md](docs/project-proposal.md)
- Phân công & bảng công việc: [docs/team-assignment.md](docs/team-assignment.md)
- Danh sách màn hình (bảng kiểm kê): [docs/screen-list.md](docs/screen-list.md)
- Sitemap & phân quyền: [docs/sitemap.md](docs/sitemap.md)
