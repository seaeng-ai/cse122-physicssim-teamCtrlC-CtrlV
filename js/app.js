/* ============================================================
   PhysicsSim — Helper dùng chung
   Toast, Modal, xác thực theo vai trò, render tiện ích
   ============================================================ */

// ---------- Tiện ích nhỏ ----------
function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

// Chống XSS khi chèn dữ liệu người dùng vào HTML
function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return dd + '/' + mm + '/' + d.getFullYear();
}

function fmtDateTime(str) {
  return str ? str.replace(' ', ' · ') : '—';
}

function initials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  return (parts[0][0] + (parts[parts.length - 1][0] || '')).toUpperCase();
}

// ---------- Toast ----------
function toast(message, type) {
  let area = $('#toast-area');
  if (!area) {
    area = document.createElement('div');
    area.id = 'toast-area';
    document.body.appendChild(area);
  }
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const t = document.createElement('div');
  t.className = 'toast ' + (type || 'info');
  t.innerHTML = '<span class="t-ico">' + (icons[type] || 'ℹ') + '</span><span>' + esc(message) + '</span>';
  area.appendChild(t);
  setTimeout(function () {
    t.classList.add('hide');
    setTimeout(function () { t.remove(); }, 350);
  }, 3200);
}

// ---------- Modal ----------
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.style.display = 'flex';
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.style.display = 'none';
}
// Đóng modal khi bấm nền đen hoặc nút [data-close]
document.addEventListener('click', function (e) {
  if (e.target.classList && e.target.classList.contains('modal-overlay')) {
    e.target.style.display = 'none';
  }
  const closer = e.target.closest('[data-close]');
  if (closer) {
    const m = closer.closest('.modal-overlay');
    if (m) m.style.display = 'none';
  }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    $$('.modal-overlay').forEach(function (m) { m.style.display = 'none'; });
  }
});

// ---------- Xác thực & phân quyền ----------
const ROLE_LABELS = { sinh_vien: 'Sinh viên', giang_vien: 'Giảng viên', admin: 'Admin' };
const ROLE_HOME = { sinh_vien: 'lesson-view.html', giang_vien: 'lesson-editor.html', admin: 'admin-dashboard.html' };

// Yêu cầu đăng nhập; nếu chưa đăng nhập → chuyển về login
function requireAuth(roles) {
  const user = API.me();
  if (!user) {
    location.href = 'login.html';
    return null;
  }
  if (roles && roles.indexOf(user.role) === -1) {
    location.href = '403.html';
    return null;
  }
  return user;
}

// Điền thông tin người dùng vào sidebar + topbar
function fillUserUI(user) {
  const nameEl = $('#sidebar-user-name');
  const roleEl = $('#sidebar-user-role');
  const avatarEls = $$('.user-avatar');
  const topNameEl = $('#topbar-user-name');
  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = ROLE_LABELS[user.role] || user.role;
  if (topNameEl) topNameEl.textContent = user.name;
  avatarEls.forEach(function (el) { el.textContent = initials(user.name); });
  // Cập nhật số thông báo chưa đọc
  API.unreadCount(user.id).then(function (count) {
    $$('.notif-count').forEach(function (el) {
      el.textContent = count;
      el.style.display = count > 0 ? '' : 'none';
    });
  });
}

// Đánh dấu mục sidebar đang mở (theo tên file hiện tại)
function highlightNav() {
  const file = location.pathname.split('/').pop() || 'index.html';
  $$('.nav-item').forEach(function (a) {
    const href = a.getAttribute('href') || '';
    if (href.split('/').pop() === file) a.classList.add('active');
  });
}

// Khởi tạo trang có sidebar: kiểm tra quyền + điền thông tin người dùng
function initApp(roles) {
  const user = requireAuth(roles);
  if (!user) return null;
  fillUserUI(user);
  highlightNav();
  return user;
}

// ---------- Shell động cho các trang dùng chung (profile, settings, notifications) ----------
const SHELL = {
  sinh_vien: {
    groups: [
      { title: 'Học tập', items: [
        ['lesson-view.html', '📚', 'Học bài giảng'],
        ['simulation.html', '🧪', 'Thí nghiệm ảo'],
        ['practice.html', '📝', 'Bài tập'],
        ['exam-taking.html', '📋', 'Kiểm tra'],
      ] },
      { title: 'Cá nhân', items: [
        ['my-progress.html', '📈', 'Điểm & tiến độ'],
        ['notifications.html', '🔔', 'Thông báo', true],
        ['profile.html', '👤', 'Hồ sơ'],
        ['settings.html', '⚙️', 'Cài đặt'],
      ] },
    ],
  },
  giang_vien: {
    groups: [
      { title: 'Giảng dạy', items: [
        ['lesson-editor.html', '📝', 'Soạn bài giảng'],
        ['sim-editor.html', '🧪', 'Thiết kế thí nghiệm'],
        ['assignment-manager.html', '📨', 'Quản lý bài & chấm'],
        ['class-stats.html', '📊', 'Thống kê lớp'],
      ] },
      { title: 'Cá nhân', items: [
        ['notifications.html', '🔔', 'Thông báo', true],
        ['profile.html', '👤', 'Hồ sơ'],
        ['settings.html', '⚙️', 'Cài đặt'],
      ] },
    ],
  },
  admin: {
    groups: [
      { title: 'Quản trị', items: [
        ['admin-dashboard.html', '📊', 'Bảng điều khiển'],
        ['admin-users.html', '👥', 'Quản lý tài khoản'],
        ['admin-topics.html', '🗂️', 'Quản lý chuyên đề'],
      ] },
      { title: 'Cá nhân', items: [
        ['notifications.html', '🔔', 'Thông báo', true],
        ['profile.html', '👤', 'Hồ sơ'],
        ['settings.html', '⚙️', 'Cài đặt'],
      ] },
    ],
  },
};

// Dựng sidebar + topbar theo vai trò người dùng, rồi chèn vào body
function buildShell(pageTitle) {
  const user = API.me();
  if (!user) { location.href = 'login.html'; return null; }
  const cfg = SHELL[user.role] || SHELL.sinh_vien;

  const navHtml = cfg.groups.map(function (g) {
    const items = g.items.map(function (it) {
      const badge = it[3] ? '<span class="badge-count notif-count" style="display:none">0</span>' : '';
      return '<a class="nav-item" href="' + it[0] + '"><span class="ico">' + it[1] + '</span>' +
        it[2] + badge + '</a>';
    }).join('');
    return '<div class="nav-group-title">' + g.title + '</div>' + items;
  }).join('');

  const shell =
    '<aside class="sidebar">' +
      '<div class="brand"><span class="brand-logo">Φ</span><span>PhysicsSim<small>Vật lý đại cương</small></span></div>' +
      '<nav class="side-nav">' + navHtml + '</nav>' +
      '<div class="sidebar-user">' +
        '<span class="avatar user-avatar">A</span>' +
        '<div class="info"><div class="name" id="sidebar-user-name">...</div>' +
        '<div class="role" id="sidebar-user-role">...</div></div>' +
        '<a href="login.html" class="icon-btn" title="Đăng xuất" onclick="API.logout()">⎋</a>' +
      '</div>' +
    '</aside>' +
    '<div class="main">' +
      '<header class="topbar">' +
        '<h1 class="topbar-title">' + esc(pageTitle) + '</h1>' +
        '<div class="spacer"></div>' +
        '<button class="icon-btn" title="Thông báo" onclick="location.href=\'notifications.html\'">🔔</button>' +
        '<div class="dropdown">' +
          '<button class="icon-btn dropdown-toggle"><span class="avatar user-avatar">A</span></button>' +
          '<div class="dropdown-menu">' +
            '<div style="padding:9px 12px;font-size:var(--fs-caption);color:var(--muted)"><b id="topbar-user-name">...</b></div>' +
            '<a href="profile.html">👤 Hồ sơ cá nhân</a>' +
            '<a href="settings.html">⚙️ Cài đặt</a>' +
            '<div class="sep"></div>' +
            '<a href="login.html" onclick="API.logout()">⎋ Đăng xuất</a>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<div class="content" id="page-content"></div>' +
    '</div>';

  // Ghi nhớ nội dung gốc của trang TRƯỚC khi chèn shell
  const originalNodes = Array.from(document.body.children).filter(function (n) {
    return n.tagName !== 'SCRIPT';
  });

  document.body.insertAdjacentHTML('afterbegin', shell);
  document.body.classList.add('app');
  // Di chuyển nội dung gốc của trang vào vùng content
  const content = $('#page-content');
  if (content) {
    originalNodes.forEach(function (node) {
      content.appendChild(node);
    });
  }
  fillUserUI(user);
  highlightNav();
  return user;
}

// ---------- Dropdown menu người dùng ----------
document.addEventListener('click', function (e) {
  const toggle = e.target.closest('.dropdown-toggle');
  if (toggle) {
    const dd = toggle.closest('.dropdown');
    if (dd) dd.classList.toggle('open');
  } else {
    $$('.dropdown.open').forEach(function (d) { d.classList.remove('open'); });
  }
});

// ---------- Trạng thái Loading / Empty / Error cho danh sách ----------
function showSkeleton(container, rows) {
  let html = '';
  for (let i = 0; i < (rows || 3); i++) {
    html += '<div class="skeleton-row"><div class="skeleton" style="width:40px;height:40px;border-radius:8px"></div>' +
      '<div style="flex:1"><div class="skeleton" style="width:55%"></div>' +
      '<div class="skeleton" style="width:30%;margin-top:6px"></div></div>' +
      '<div class="skeleton" style="width:70px"></div></div>';
  }
  container.innerHTML = html;
}

function showEmpty(container, title, desc, btnLabel, onBtnClick) {
  const btnHtml = btnLabel
    ? '<button class="btn btn-primary empty-action">' + esc(btnLabel) + '</button>'
    : '';
  container.innerHTML =
    '<div class="empty-state"><div class="e-ico">📭</div><h3>' + esc(title || 'Chưa có dữ liệu') + '</h3>' +
    '<p>' + esc(desc || '') + '</p>' + btnHtml + '</div>';
  if (btnLabel && onBtnClick) {
    container.querySelector('.empty-action').addEventListener('click', onBtnClick);
  }
}

function showError(container, message, onRetry) {
  container.innerHTML =
    '<div class="error-state"><div class="e-ico">⚠️</div><h3>Đã xảy ra lỗi</h3>' +
    '<p>' + esc(message || 'Không thể tải dữ liệu. Vui lòng thử lại.') + '</p>' +
    '<button class="btn btn-secondary retry-action">Thử lại</button></div>';
  container.querySelector('.retry-action').addEventListener('click', onRetry || function () { location.reload(); });
}

// ---------- Menu điều hướng mobile (drawer) ----------
function initMobileNav() {
  const sidebar = $('.sidebar');
  const topbar = $('.topbar');
  if (!sidebar || !topbar) return;

  if (!$('.menu-btn')) {
    const btn = document.createElement('button');
    btn.className = 'icon-btn menu-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Mở menu điều hướng');
    btn.textContent = '☰';
    topbar.insertBefore(btn, topbar.firstChild);
  }

  const backdrop = document.createElement('div');
  backdrop.className = 'sidebar-backdrop';
  document.body.appendChild(backdrop);

  function openNav() {
    sidebar.classList.add('open');
    backdrop.classList.add('show');
    document.body.classList.add('drawer-open');
  }
  function closeNav() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('show');
    document.body.classList.remove('drawer-open');
  }

  $('.menu-btn').addEventListener('click', function () {
    if (sidebar.classList.contains('open')) closeNav(); else openNav();
  });
  backdrop.addEventListener('click', closeNav);
  sidebar.addEventListener('click', function (e) {
    if (e.target.closest('.nav-item')) closeNav();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMobileNav);
} else {
  initMobileNav();
}
