# Phần SV3 – Đào Thị Minh Hiếu
 
**Phụ trách:** Quản trị viên, trang dùng chung, tích hợp bố cục, điều hướng và bảng điều khiển.
**Trách nhiệm chéo:** nhất quán toàn dự án, phát hành.
 
## 1. Màn hình quản trị
| Màn hình | Chức năng | Mã JavaScript |
|---|---|---|
| `admin-dashboard.html` | Số liệu người dùng, thí nghiệm, bài giảng, lượt nộp; đổi tên hệ thống; bật/tắt đăng ký; thao tác nhanh (thêm chương, duyệt tài khoản chờ) | `js/modules/manage.js` |
| `admin-users.html` | Thêm, sửa, xoá, duyệt, từ chối, vô hiệu hoá tài khoản; tìm theo tên hoặc email; lọc theo vai trò, trạng thái. Không tự khoá hoặc hạ quyền chính mình | `js/modules/manage.js` |
| `admin-topics.html` | Thêm, sửa, lưu trữ khoá học; thêm, sửa, huỷ, sắp xếp chương; sắp xếp bài giảng | `js/modules/manage.js` |
 
## 2. Trang dùng chung
| Màn hình | Chức năng |
|---|---|
| `login.html` | Đăng nhập, chuyển trang theo vai trò |
| `register.html` | Đăng ký tài khoản sinh viên (khi quản trị viên cho phép) |
| `forgot-password.html` | Quên mật khẩu (giả lập, không gửi email thật) |
| `profile.html` | Xem hồ sơ, đổi họ tên, đổi mật khẩu |
| `settings.html` | Đổi giao diện sáng/tối, khôi phục dữ liệu mẫu |
| `notifications.html` | Xem thông báo, lọc chưa đọc, đánh dấu từng cái hoặc tất cả đã đọc |
| `403.html`, `404.html` | Không có quyền, không tìm thấy trang |
 
Mã xử lý biểu mẫu nằm ở `js/modules/common.js`.
 
## 3. Bố cục, điều hướng, khả năng tiếp cận
| Nội dung | Vị trí |
|---|---|
| Menu theo vai trò, gom nhóm Học / Thực hành / Kiểm tra | `layout()` trong `js/main.js` |
| Phân quyền theo `data-role` của từng trang | `js/main.js` |
| Chế độ sáng/tối, chữ to | `setTheme()`, `setSize()` trong `js/main.js` |
| Tên hệ thống hiện ở menu, chân trang, tên tab | `setSiteName()` trong `js/main.js` |
| Liên kết "Bỏ qua menu" cho người dùng bàn phím | `js/main.js` |
| Màu sắc, bố cục điện thoại | `css/style.css`, `css/responsive.css` |
 
## 4. Cách kiểm tra trước khi phát hành
- [ ] Đăng nhập lần lượt 3 vai trò, mở hết các mục trong menu.
- [ ] Vào trang sai vai trò thì chuyển sang 403.
- [ ] Thử chế độ sáng, tối và A+.
- [ ] Thử trên màn hình điện thoại, không bị cuộn ngang.
- [ ] Thử `?state=error` và `?state=empty`.
- [ ] Sau khi đẩy lên GitHub, mở web, nhấn Ctrl + F5 và thử lại.
 
## 5. Giới hạn hiện tại
- Dữ liệu lưu ở LocalStorage; tên hệ thống đã đổi chỉ thấy trên trình duyệt đó.
- Tài khoản do quản trị viên tạo có mật khẩu mặc định `123456`.
- Mật khẩu chỉ lưu trong trình duyệt, không mã hoá (dữ liệu giả lập).
 