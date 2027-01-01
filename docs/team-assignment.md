# Phân công

| Thành viên | Họ tên | Phụ trách | Trách nhiệm chéo |
|---|---|---|---|
| SV1 | Nguyễn Đắc Hải Anh | Khách + Sinh viên: `index`, `courses`, `sim-library`, `roadmap`, `lesson-view`, `simulation`, `practice`, `flashcards`, `formulas`, `detective`, `exam-taking`, `my-progress` | Giao diện dùng chung, responsive |
| SV2 | Vũ Thị Hương Giang | Giảng viên: `lesson-editor`, `flashcard-editor`, `sim-editor`, `assignment-manager`, `class-stats` | JavaScript, mock API, review PR |
| SV3 | Đào Thị Minh Hiếu | Quản trị viên + tích hợp: `admin-dashboard`, `admin-users`, `admin-topics`, `login`, `register`, `forgot-password`, `profile`, `settings`, `notifications`, `guide`, `403`, `404` | Nhất quán, phát hành |

## Quy ước Git

- Nhánh `main`: bản ổn định; mỗi thành viên làm trên nhánh `feature/...` rồi mở Pull Request.
- Commit theo chuẩn Conventional Commit (`feat:`, `fix:`, `docs:`, `chore:`...).
- Trước khi gộp vào `main`: chạy thử trên trình duyệt, không lỗi console.
