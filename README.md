# PhysicsSim – CSE122

Website hỗ trợ dạy và học Vật lý đại cương. HTML, CSS, JavaScript thuần, không cần cài đặt.

## Cách chạy
**Phải giải nén trước, không mở trực tiếp trong file zip.**

1. Giải nén.
2. Mở `index.html` bằng trình duyệt (hoặc dùng Live Server trong VS Code).

## Tài khoản mẫu (mật khẩu: 123456)
| Vai trò | Email |
|---|---|
| Sinh viên | sv@physicssim.vn |
| Giảng viên | gv@physicssim.vn |
| Quản trị viên | admin@physicssim.vn |

Trang đăng nhập có nút điền nhanh.

## Dữ liệu
- `js/api.js` là mock API, lưu trong LocalStorage.
- `js/seed.js` là dữ liệu ban đầu. `db.json` là bản xuất của dữ liệu đó (dùng được với JSON Server, nhưng web hiện không gọi tới).
- Khôi phục dữ liệu: trang Cài đặt > Khôi phục dữ liệu mẫu. Cần làm sau khi sửa `seed.js`.

## Xem trạng thái lỗi / rỗng
Thêm vào cuối địa chỉ: `?state=error` hoặc `?state=empty`.

## Giới hạn
Đây là nguyên mẫu frontend: đăng nhập và phân quyền chạy ở trình duyệt nên không bảo mật. Không dùng mật khẩu thật.
