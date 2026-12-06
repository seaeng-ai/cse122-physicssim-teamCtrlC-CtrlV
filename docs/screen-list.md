# Danh sách màn hình (Bảng kiểm kê)

BTL-04 · CSE122 · Nhóm **Ctrl C Ctrl V** · Tổng: **23 màn hình**

> Trạng thái: ✅ Đã xong · 🔄 Đang làm · ⬜ Chưa bắt đầu

## 1. Khách (6 màn hình)

| # | Màn hình | File | Mô tả | Phụ trách | Trạng thái |
|---|---|---|---|---|---|
| 1 | Trang chủ | `index.html` | Hero giới thiệu, vòng học tập 3 bước, 4 chuyên đề, 3 vai trò, CTA | Hải Anh | ✅ |
| 2 | Khóa học | `courses.html` | Danh sách khóa học 4 mảng Cơ – Nhiệt – Điện – Quang | Hải Anh | ✅ |
| 3 | Thư viện thí nghiệm | `sim-library.html` | Lọc theo chuyên đề, sắp xếp, 6 thẻ thí nghiệm có minh họa | Hải Anh | ✅ |
| 4 | Đăng nhập | `login.html` | Form đăng nhập, tài khoản demo, chuyển hướng theo vai trò | Minh Hiếu | ✅ |
| 5 | Đăng ký | `register.html` | Form đăng ký tài khoản sinh viên | Minh Hiếu | ✅ |
| 6 | Quên mật khẩu | `forgot-password.html` | Gửi yêu cầu khôi phục mật khẩu | Minh Hiếu | ✅ |

## 2. Sinh viên (8 màn hình)

| # | Màn hình | File | Mô tả | Phụ trách | Trạng thái |
|---|---|---|---|---|---|
| 7 | Học bài giảng | `lesson-view.html` | Bài giảng tương tác, công thức, quiz cuối bài | Hải Anh | ✅ |
| 8 | Phòng Lab thí nghiệm | `simulation.html` | 3 cột: điều khiển — mô phỏng realtime — đối chiếu; dự đoán kéo thả | Hải Anh | ✅ |
| 9 | Làm bài tập | `practice.html` | Danh sách bài tập, trạng thái nộp, điểm trung bình | Hải Anh | ✅ |
| 10 | Làm đề kiểm tra | `exam-taking.html` | Đề trắc nghiệm, đồng hồ đếm ngược, nộp bài | Hải Anh | ✅ |
| 11 | Điểm & tiến độ | `my-progress.html` | Tiến độ theo khóa, điểm bài tập/kiểm tra, biểu đồ | Hải Anh | ✅ |
| 12 | Thông báo | `notifications.html` | Danh sách thông báo, đánh dấu đã đọc | Minh Hiếu | ✅ |
| 13 | Hồ sơ cá nhân | `profile.html` | Xem/cập nhật thông tin, đổi mật khẩu | Minh Hiếu | ✅ |
| 14 | Cài đặt | `settings.html` | Tùy chọn giao diện, thông báo | Minh Hiếu | ✅ |

## 3. Giảng viên (4 màn hình)

| # | Màn hình | File | Mô tả | Phụ trách | Trạng thái |
|---|---|---|---|---|---|
| 15 | Soạn bài giảng | `lesson-editor.html` | Tạo/sửa bài giảng, thêm nội dung và quiz | Hương Giang | ✅ |
| 16 | Thiết kế thí nghiệm | `sim-editor.html` | Tạo/sửa thí nghiệm ảo, chọn loại mô phỏng | Hương Giang | ✅ |
| 17 | Quản lý bài & chấm | `assignment-manager.html` | Danh sách bài nộp, chấm điểm | Hương Giang | ✅ |
| 18 | Thống kê lớp | `class-stats.html` | Điểm trung bình, tỉ lệ hoàn thành, biểu đồ lớp | Hương Giang | ✅ |

## 4. Quản trị viên (3 màn hình)

| # | Màn hình | File | Mô tả | Phụ trách | Trạng thái |
|---|---|---|---|---|---|
| 19 | Bảng điều khiển | `admin-dashboard.html` | KPI tổng quan: người dùng, khóa học, thí nghiệm | Minh Hiếu | ✅ |
| 20 | Quản lý tài khoản | `admin-users.html` | Danh sách người dùng, phân quyền, khóa/mở | Minh Hiếu | ✅ |
| 21 | Quản lý chuyên đề | `admin-topics.html` | Quản lý chuyên đề và khóa học | Minh Hiếu | ✅ |

## 5. Trạng thái dùng chung & trang lỗi (2 màn hình)

| # | Màn hình | File | Mô tả | Phụ trách | Trạng thái |
|---|---|---|---|---|---|
| 22 | Không có quyền | `403.html` | Truy cập sai vai trò | Hương Giang | ✅ |
| 23 | Không tìm thấy | `404.html` | Trang không tồn tại | Hương Giang | ✅ |

> Ngoài 23 trang, bộ trạng thái dùng chung (loading skeleton, danh sách trống, lỗi tải dữ liệu, modal xác nhận, toast) được thiết kế trong Figma trang "Trạng thái & Sơ đồ luồng" và dùng lại ở mọi màn hình.

## Tổng kết

| Vai trò | Số màn hình |
|---|---|
| Khách | 6 |
| Sinh viên | 8 |
| Giảng viên | 4 |
| Quản trị viên | 3 |
| Lỗi / dùng chung | 2 |
| **Tổng** | **23** |

Bản thiết kế Figma tương ứng: **24 màn hình desktop (1440px) + 24 màn hình mobile (390px)** trên 3 trang: *Design System & Khách*, *Desktop theo vai trò*, *Mobile + Trạng thái & Sơ đồ luồng*.
