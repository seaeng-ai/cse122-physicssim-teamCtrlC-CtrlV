/* ============================================================
   PhysicsSim — Dữ liệu mẫu (đóng vai trò db.json)
   ============================================================ */

const DB_SEED = {
  users: [
    { id: 'u1', name: 'Nguyễn Văn An', email: 'sinhvien@physicsim.vn', password: '123456', role: 'sinh_vien', class: 'K68-CLC1', createdAt: '2026-09-01' },
    { id: 'u2', name: 'Trần Thị Bình', email: 'giangvien@physicsim.vn', password: '123456', role: 'giang_vien', class: '', createdAt: '2026-09-01' },
    { id: 'u3', name: 'Quản trị viên', email: 'admin@physicsim.vn', password: '123456', role: 'admin', class: '', createdAt: '2026-09-01' },
    { id: 'u4', name: 'Lê Minh Châu', email: 'chau@physicsim.vn', password: '123456', role: 'sinh_vien', class: 'K68-CLC1', createdAt: '2026-09-02' },
    { id: 'u5', name: 'Phạm Đức Duy', email: 'duy@physicsim.vn', password: '123456', role: 'sinh_vien', class: 'K68-CLC2', createdAt: '2026-09-02' },
  ],

  courses: [
    { id: 'c1', code: 'VL101', title: 'Cơ học chất điểm', description: 'Động học và động lực học chất điểm: chuyển động thẳng, ném xiên, các định luật Newton.', lessonCount: 6, studentCount: 120, icon: '⚙️', color: '#1E3A8A' },
    { id: 'c2', code: 'VL102', title: 'Dao động & Sóng cơ', description: 'Dao động điều hòa, con lắc, sóng cơ, giao thoa và sóng dừng.', lessonCount: 5, studentCount: 96, icon: '〰️', color: '#3B82F6' },
    { id: 'c3', code: 'VL103', title: 'Điện từ học', description: 'Điện trường, từ trường, cảm ứng điện từ và mạch điện một chiều.', lessonCount: 6, studentCount: 110, icon: '⚡', color: '#F59E0B' },
    { id: 'c4', code: 'VL104', title: 'Quang học', description: 'Khúc xạ, phản xạ toàn phần, thấu kính và các dụng cụ quang học.', lessonCount: 4, studentCount: 84, icon: '🔬', color: '#10B981' },
    { id: 'c5', code: 'VL105', title: 'Nhiệt học', description: 'Nhiệt độ, nguyên lý nhiệt động lực học và các quá trình biến đổi trạng thái.', lessonCount: 4, studentCount: 76, icon: '🔥', color: '#EF4444' },
  ],

  lessons: [
    { id: 'l1', courseId: 'c1', order: 1, title: 'Chuyển động thẳng đều', duration: 25, content: '...', quiz: [] },
    { id: 'l2', courseId: 'c1', order: 2, title: 'Chuyển động ném xiên', duration: 30, content: '...', quiz: [] },
    { id: 'l3', courseId: 'c1', order: 3, title: 'Ba định luật Newton', duration: 28, content: '...', quiz: [] },
    { id: 'l4', courseId: 'c2', order: 1, title: 'Dao động điều hòa', duration: 26, content: '...', quiz: [] },
    { id: 'l5', courseId: 'c2', order: 2, title: 'Con lắc đơn & con lắc lò xo', duration: 30, content: '...', quiz: [] },
    { id: 'l6', courseId: 'c3', order: 1, title: 'Điện trường & cường độ điện trường', duration: 27, content: '...', quiz: [] },
    { id: 'l7', courseId: 'c3', order: 2, title: 'Định luật Ôm cho đoạn mạch', duration: 24, content: '...', quiz: [] },
  ],

  simulations: [
    { id: 's1', title: 'Ném bóng rổ · Ném xiên', category: 'Cơ học', courseId: 'c1', description: 'Đặt điểm dự đoán, chạy thí nghiệm và đối chiếu quỹ đạo thật với dự đoán của bạn.', type: 'projectile', playCount: 1840, status: 'active', params: 'α, v₀, g', badge: 'popular' },
    { id: 's2', title: 'Xích đu · Con lắc đơn', category: 'Cơ học', courseId: 'c1', description: 'Điều chỉnh chiều dài dây và góc thả, quan sát chu kỳ dao động của xích đu.', type: 'pendulum', playCount: 980, status: 'active', params: 'l, g, θ₀', badge: '' },
    { id: 's3', title: 'Đẩy xe hàng lên dốc', category: 'Cơ học', courseId: 'c1', description: 'Phân tích lực kéo, lực ma sát trên mặt phẳng nghiêng khi đưa hàng lên xe tải.', type: 'ramp', playCount: 860, status: 'active', params: 'θ, μ, m', badge: '', tip: 'Đưa hàng lên xe tải' },
    { id: 's4', title: 'Đèn học · Mạch một chiều', category: 'Điện học', courseId: 'c3', description: 'Thay đổi U, R và quan sát dòng điện, độ sáng bóng đèn trong mạch kín.', type: 'circuit', playCount: 720, status: 'active', params: 'U, R, I', badge: 'new' },
    { id: 's5', title: 'Giao thoa ánh sáng', category: 'Quang học', courseId: 'c4', description: 'Ánh sáng đi qua hai khe hẹp tạo các vân sáng tối trên màn chắn.', type: 'optics', playCount: 640, status: 'active', params: 'λ, d, D', badge: '' },
    { id: 's6', title: 'Bơm xe · Định luật Boyle', category: 'Nhiệt học', courseId: 'c5', description: 'Nén khí trong bơm xe đạp, quan sát áp suất tăng khi thể tích giảm.', type: 'gas', playCount: 510, status: 'active', params: 'P, V, T', badge: '' },
  ],

  practices: [
    { id: 'p1', courseId: 'c1', title: 'Bài tập chương 1 — Động học', questionCount: 10, deadline: '2026-12-05', status: 'open', avgScore: 7.8 },
    { id: 'p2', courseId: 'c1', title: 'Bài tập chương 2 — Ném xiên', questionCount: 8, deadline: '2026-12-12', status: 'open', avgScore: 7.1 },
    { id: 'p3', courseId: 'c2', title: 'Bài tập chương 3 — Dao động', questionCount: 12, deadline: '2026-12-19', status: 'open', avgScore: null },
    { id: 'p4', courseId: 'c3', title: 'Bài tập chương 4 — Mạch điện', questionCount: 10, deadline: '2026-11-30', status: 'closed', avgScore: 6.9 },
  ],

  exams: [
    { id: 'e1', courseId: 'c1', title: 'Kiểm tra giữa kỳ — Cơ học', questionCount: 20, duration: 45, deadline: '2026-12-15', status: 'open', avgScore: 7.4 },
    { id: 'e2', courseId: 'c2', title: 'Kiểm tra 15 phút — Dao động', questionCount: 10, duration: 15, deadline: '2026-12-20', status: 'upcoming', avgScore: null },
  ],

  assignments: [
    { id: 'a1', studentId: 'u1', studentName: 'Nguyễn Văn An', practiceTitle: 'Bài tập chương 1 — Động học', submittedAt: '2026-11-26 21:40', score: null, status: 'pending' },
    { id: 'a2', studentId: 'u4', studentName: 'Lê Minh Châu', practiceTitle: 'Bài tập chương 1 — Động học', submittedAt: '2026-11-27 09:15', score: 8.5, status: 'graded' },
    { id: 'a3', studentId: 'u5', studentName: 'Phạm Đức Duy', practiceTitle: 'Bài tập chương 2 — Ném xiên', submittedAt: '2026-11-27 14:02', score: null, status: 'pending' },
  ],

  notifications: [
    { id: 'n1', userId: 'all', title: 'Bài tập mới', message: 'Giảng viên vừa đăng "Bài tập chương 3 — Dao động"', time: '2026-11-27 10:00', read: false, type: 'info' },
    { id: 'n2', userId: 'u1', title: 'Điểm bài tập', message: 'Bạn đạt 8.5 điểm bài tập chương 2 — Ném xiên', time: '2026-11-26 18:30', read: false, type: 'success' },
    { id: 'n3', userId: 'u1', title: 'Nhắc nộp bài', message: 'Hạn nộp "Bài tập chương 4 — Mạch điện" là 30/11', time: '2026-11-25 08:00', read: true, type: 'warning' },
  ],

  progress: [
    { id: 'pr1', userId: 'u1', courseId: 'c1', percent: 66, lessonDone: 4 },
    { id: 'pr2', userId: 'u1', courseId: 'c2', percent: 40, lessonDone: 2 },
    { id: 'pr3', userId: 'u1', courseId: 'c3', percent: 17, lessonDone: 1 },
    { id: 'pr4', userId: 'u1', courseId: 'c4', percent: 0, lessonDone: 0 },
  ],

  // Câu hỏi trắc nghiệm mẫu cho bài học / bài tập
  quizBank: [
    {
      id: 'q1', courseId: 'c1',
      question: 'Một vật được ném xiên với vận tốc đầu v₀ = 20 m/s, góc ném α = 45°. Lấy g = 10 m/s². Tầm xa của vật là:',
      options: ['20 m', '40 m', '80 m', '100 m'],
      answer: 1,
      explain: 'L = v₀²·sin(2α)/g = 400·sin90°/10 = 40 m',
    },
    {
      id: 'q2', courseId: 'c1',
      question: 'Trong chuyển động ném xiên (bỏ qua sức cản), thành phần vận tốc nào không đổi?',
      options: ['Vận tốc theo phương ngang', 'Vận tốc theo phương thẳng đứng', 'Cả hai thành phần', 'Không thành phần nào'],
      answer: 0,
      explain: 'Theo phương ngang không có lực tác dụng nên vận tốc ngang không đổi.',
    },
    {
      id: 'q3', courseId: 'c2',
      question: 'Chu kỳ dao động của con lắc đơn phụ thuộc vào:',
      options: ['Khối lượng vật nặng', 'Chiều dài dây treo và gia tốc trọng trường', 'Biên độ dao động', 'Cả khối lượng và biên độ'],
      answer: 1,
      explain: 'T = 2π√(l/g) — chỉ phụ thuộc chiều dài dây và g.',
    },
    {
      id: 'q4', courseId: 'c3',
      question: 'Mạch có U = 12 V, R = 4 Ω. Cường độ dòng điện qua mạch là:',
      options: ['2 A', '3 A', '4 A', '6 A'],
      answer: 1,
      explain: 'I = U/R = 12/4 = 3 A',
    },
  ],
};

// Dữ liệu ban đầu đã có sẵn → sau này có thể thay bằng fetch('data/db.json')
if (typeof window !== 'undefined') {
  window.DB_SEED = DB_SEED;
}
