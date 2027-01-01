# PhysicsSim – CSE122
 
Website hỗ trợ dạy và học Vật lý đại cương, viết bằng HTML, CSS, JavaScript thuần.
 
**Xem web:** https://seaeng-ai.github.io/cse122-physicssim-teamCtrlC-CtrlV/
 
## Chức năng chính
| Vai trò | Có thể làm gì |
|---|---|
| Khách | Xem khoá học, thư viện thí nghiệm, hướng dẫn; vào học thử không cần đăng nhập |
| Sinh viên | Học theo lộ trình, làm thí nghiệm ảo, flashcard, bài tập, đề kiểm tra, phá án vật lý, xem tiến độ |
| Giảng viên | Soạn bài giảng, flashcard, thí nghiệm; giao và chấm bài; xem thống kê lớp |
| Quản trị viên | Quản lý tài khoản, khoá học, chương, thứ tự bài giảng; xem số liệu và cấu hình hệ thống |
 
Dùng chung: chế độ sáng/tối, chữ to (A+), giao diện trên điện thoại.
 
## Cách chạy trên máy
Không cần cài đặt.
 
1. Tải mã nguồn và **giải nén** (không mở trực tiếp trong file zip).
2. Mở `index.html` bằng trình duyệt, hoặc dùng Live Server trong VS Code.
 
## Tài khoản mẫu (mật khẩu: 123456)
| Vai trò | Email |
|---|---|
| Sinh viên | sv@physicssim.vn |
| Giảng viên | gv@physicssim.vn |
| Quản trị viên | admin@physicssim.vn |
 
Trang đăng nhập có nút điền nhanh.
 
## Cấu trúc mã nguồn
| Vị trí | Nội dung |
|---|---|
| `*.html` | Mỗi màn hình một tệp |
| `css/style.css`, `css/responsive.css` | Giao diện, màu sáng/tối, bố cục điện thoại |
| `js/seed.js` | Dữ liệu ban đầu |
| `js/api.js` | API giả lập, lưu trong LocalStorage |
| `js/main.js` | Menu, phân quyền, sáng/tối và các hàm dùng chung |
| `js/modules/` | Chức năng riêng của từng nhóm trang |
| `docs/` | Tài liệu dự án |
 
## Dữ liệu
- Dữ liệu chỉ lưu trong trình duyệt đang dùng, máy khác không thấy.
- Khôi phục dữ liệu mẫu: **Cài đặt > Khôi phục dữ liệu mẫu** (cần làm sau khi sửa `seed.js`).
- `db.json` là bản xuất dữ liệu mẫu; web hiện không đọc tệp này.
 
## Xem trạng thái lỗi / rỗng
Thêm vào cuối địa chỉ: `?state=error` hoặc `?state=empty`.
 
## Giới hạn
Đây là nguyên mẫu frontend: đăng nhập và phân quyền chạy ở trình duyệt nên không bảo mật. Không dùng mật khẩu thật.
 
## Nhóm Ctrl C Ctrl V
| Thành viên | Phụ trách |
|---|---|
| Nguyễn Đắc Hải Anh (SV1) | Khách, Sinh viên |
| Vũ Thị Hương Giang (SV2) | Giảng viên |
| Đào Thị Minh Hiếu (SV3) | Quản trị viên, trang dùng chung, tích hợp. Xem [docs/SV3.md](docs/SV3.md) |
 