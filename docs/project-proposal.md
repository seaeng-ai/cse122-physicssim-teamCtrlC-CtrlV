# Đề xuất dự án — PhysicsSim

BTL-04 · CSE122 · Nhóm **Ctrl C Ctrl V**

## 1. Tên đề tài

**PhysicsSim — Hệ thống hỗ trợ giảng dạy và học tập môn Vật lý đại cương**

Nền tảng web giáo dục phủ 4 mảng **Cơ – Nhiệt – Điện – Quang**, học qua thí nghiệm ảo tương tác theo vòng học tập **Dự đoán → Thử nghiệm → Đối chiếu**.

## 2. Vấn đề & mục tiêu

- Sinh viên học Vật lý đại cương thường học thụ động: đọc công thức, xem bài giải, thiếu trải nghiệm trực quan nên chóng quên và khó liên hệ thực tế.
- Phòng thí nghiệm thật hạn chế về thời gian, thiết bị và chi phí.
- **Mục tiêu:** xây dựng website cho phép sinh viên tự đưa giả thuyết, chạy thí nghiệm ảo, thay đổi tham số và đối chiếu kết quả thực nghiệm với dự đoán — hình thành phản xạ "hiểu vì sao" thay vì ghi nhớ máy móc.

## 3. Đối tượng người dùng

| Vai trò | Nhu cầu chính |
|---|---|
| **Khách** | Tìm hiểu nền tảng, xem khóa học và thư viện thí nghiệm mẫu, đăng ký tài khoản |
| **Sinh viên** | Học bài giảng tương tác, chạy thí nghiệm ảo, làm bài tập, làm đề kiểm tra, theo dõi tiến độ |
| **Giảng viên** | Soạn bài giảng, thiết kế thí nghiệm ảo, giao bài & chấm điểm, thống kê lớp |
| **Quản trị viên** | Quản lý tài khoản, phân quyền, quản lý chuyên đề và điều hành hệ thống |

## 4. Phạm vi chức năng

- **Khách:** trang chủ giới thiệu, danh sách khóa học, thư viện thí nghiệm ảo, đăng nhập / đăng ký / quên mật khẩu.
- **Sinh viên:** bài giảng tương tác kèm quiz, phòng Lab thí nghiệm ảo (kéo thanh trượt, quan sát kết quả realtime), bài tập, đề kiểm tra có đồng hồ đếm ngược, điểm & tiến độ, thông báo, hồ sơ, cài đặt.
- **Giảng viên:** soạn bài giảng, thiết kế thí nghiệm, quản lý bài & chấm điểm, thống kê lớp.
- **Admin:** bảng điều khiển tổng quan, quản lý tài khoản, quản lý chuyên đề.
- **Trạng thái dùng chung:** loading, danh sách trống, lỗi, modal xác nhận; trang 403 / 404.

## 5. Công nghệ

- **HTML5 + CSS3 + JavaScript thuần** (không framework) — chạy trực tiếp trên trình duyệt.
- Dữ liệu mẫu + mock API qua `localStorage` (`js/data.js`, `js/api.js`).
- **Figma** — design system và toàn bộ màn hình thiết kế (24 desktop 1440px + 24 mobile 390px).
- Bảng màu: Sky Blue `#0284C7` / `#0EA5E9`, Cloud White `#F8FBFF` / `#FFFFFF`, Scarlet `#E11D48` / `#FF2442`; font Inter + Noto Serif; font mono cho dữ liệu/công thức.

## 6. Kế hoạch thực hiện

| Mốc | Thời gian | Nội dung |
|---|---|---|
| **M1** | 06/12/2026 | Tổ chức nhóm, chốt đề tài, repo GitHub (main + dev), khung tài liệu, thiết kế Figma, task board |
| **M2** | Theo LMS | Hoàn thiện các màn hình theo vai trò, trạng thái dùng chung, kiểm thử chức năng |
| **M3** | Theo LMS | Hoàn thiện, kiểm thử tổng thể, báo cáo và thuyết trình |

## 7. Tiêu chí hoàn thành

- Đủ 23 màn hình theo 4 vai trò, chạy được trên trình duyệt.
- Thiết kế Figma đầy đủ desktop + mobile, mở quyền xem cho giảng viên.
- Kho mã nguồn công khai, có nhánh `main`/`dev`, tài liệu đầy đủ.
- Task board cập nhật tiến độ của cả 3 thành viên.
