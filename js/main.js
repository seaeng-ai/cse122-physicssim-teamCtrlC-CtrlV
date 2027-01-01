/* Phần dùng chung cho mọi trang: menu, đăng nhập, phân quyền, thông báo nổi, bảng, hộp thoại. */
(function () {
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
  /* Chống chèn mã độc: đổi ký tự đặc biệt trước khi đưa dữ liệu vào HTML */
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function store(key, value) {
    try {
      if (value === undefined) return JSON.parse(localStorage.getItem(key));
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { return null; }
  }
  var user = store("physicssim_user") || { id: 0, name: "Khách", role: "student", guest: true };
  var page = location.pathname.split("/").pop() || "index.html";
  function url(file) { return file; } /* mọi trang HTML nằm cùng một thư mục */

  var MENU = {
    guest: [["index.html", "Trang chủ"], ["courses.html", "Khoá học"], ["sim-library.html", "Thư viện"], ["guide.html", "Hướng dẫn"]],
    student: [["roadmap.html", "Lộ trình"], ["flashcards.html", "Flashcard"], ["simulation.html", "Thí nghiệm ảo"], ["detective.html", "Phá án"], ["formulas.html", "Công thức"], ["practice.html", "Bài tập"], ["exam-taking.html", "Đề kiểm tra"], ["my-progress.html", "Tiến độ"]],
    teacher: [["lesson-editor.html", "Soạn bài"], ["flashcard-editor.html", "Flashcard"], ["sim-editor.html", "Thiết kế thí nghiệm"], ["assignment-manager.html", "Bài và chấm"], ["class-stats.html", "Thống kê lớp"]],
    admin: [["admin-dashboard.html", "Bảng điều khiển"], ["admin-users.html", "Tài khoản"], ["admin-topics.html", "Chương"]]
  };

  /* Gom menu thành nhóm cho dễ tìm */
  var GROUPS = [
    ["Học", ["courses.html", "roadmap.html", "formulas.html", "flashcards.html"]],
    ["Thực hành", ["simulation.html", "sim-library.html", "detective.html"]],
    ["Kiểm tra", ["practice.html", "exam-taking.html", "my-progress.html"]]
  ];

  /* Tên hệ thống do quản trị viên đặt ở Bảng điều khiển */
  var baseTitle = document.title;
  function setSiteName(name) {
    store("physicssim_name", name);
    var logo = $("#app-header .logo"), foot = $("#app-footer p");
    if (logo) logo.textContent = "⚛ " + name;
    if (foot) foot.textContent = name + " · Bài tập lớn CSE122 · Dữ liệu giả lập";
    document.title = baseTitle.replace("PhysicsSim", function () { return name; });
  }

  function layout() {
    var links = MENU.guest.concat(user ? MENU[user.role] : []);
    var current = page === "lesson-view.html" ? "roadmap.html" : page;
    var names = {};
    links.forEach(function (l) { names[l[0]] = l[1]; });
    function item(file) {
      return '<li><a href="' + url(file) + '"' + (file === current ? ' aria-current="page"' : "") + ">" + names[file] + "</a></li>";
    }
    function group(title, files) {
      files = files.filter(function (f) { return names[f]; });
      if (!files.length) return "";
      return '<li><details' + (files.indexOf(current) >= 0 ? " open" : "") + "><summary>" + title + "</summary><ul>" + files.map(item).join("") + "</ul></details></li>";
    }
    var isHome = document.body.dataset.page === "home"; /* trang chủ giữ menu như cũ */
    var menu = item("index.html") + GROUPS.map(function (g) { return group(g[0], g[1]); }).join("");
    if (user.role === "teacher" || user.role === "admin") {
      menu += group(user.role === "admin" ? "Quản trị" : "Giảng dạy", MENU[user.role].map(function (l) { return l[0]; }));
    }
    if (isHome) menu = links.filter(function (l) { return l[0] !== "flashcards.html"; }).map(function (l) { return item(l[0]); }).join("");
    else menu += item("guide.html"); /* Hướng dẫn nằm cuối, sau các nhóm */
    var tools = isHome ? "" : '<div class="tools"><button type="button" class="btn small ghost" id="theme-btn"></button>' +
      '<button type="button" class="btn small ghost" id="size-btn" aria-label="Chữ to"></button></div>';
    var account = !user.guest
      ? '<a href="' + url("notifications.html") + '">Thông báo</a><a href="' + url("profile.html") + '">' + esc(user.name) + '</a><button type="button" class="btn small ghost" id="logout">Đăng xuất</button>'
      : '<a href="' + url("login.html") + '">Đăng nhập</a>';
    $("#app-header").innerHTML =
      '<a class="skip" href="#main">Bỏ qua menu</a>' +
      '<a class="logo" href="' + url("index.html") + '">⚛ PhysicsSim</a>' +
      '<button type="button" class="btn ghost" id="menu-btn" aria-expanded="false" aria-controls="nav">☰ Menu</button>' +
      '<nav id="nav" aria-label="Menu chính"><ul>' + menu + '</ul>' +
      '<div class="bottom"><div class="account">' + account +
      '<a href="' + url("settings.html") + '" aria-label="Cài đặt">⚙</a></div>' + tools + '</div></nav>';
    $("#app-footer").innerHTML = "<p>PhysicsSim · Bài tập lớn CSE122 · Dữ liệu giả lập</p>";
    $("#menu-btn").onclick = function () {
      var open = $("#nav").classList.toggle("open");
      this.setAttribute("aria-expanded", open);
    };
    if ($("#theme-btn")) $("#theme-btn").onclick = function () {
      var next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      store("physicssim_theme", next);
      setTheme(next);
      if ($("#theme")) $("#theme").value = next; /* ô chọn ở trang Cài đặt */
    };
    if ($("#size-btn")) $("#size-btn").onclick = function () {
      var big = !document.documentElement.classList.contains("big-text");
      store("physicssim_bigtext", big);
      setSize(big);
    };
    setTheme(document.documentElement.dataset.theme);
    setSize(document.documentElement.classList.contains("big-text"));
    if ($("#logout")) $("#logout").onclick = function () { store("physicssim_user", null); location.href = url("index.html"); };
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if ($("#theme-btn")) $("#theme-btn").textContent = theme === "light" ? "Chế độ tối" : "Chế độ sáng";
  }
  function setSize(big) {
    document.documentElement.classList.toggle("big-text", big);
    var b = $("#size-btn");
    if (b) { b.textContent = big ? "A−" : "A+"; b.setAttribute("aria-pressed", big); }
  }

  function toast(message, type) {
    var box = $("#toasts");
    if (!box) { box = document.createElement("div"); box.id = "toasts"; box.setAttribute("role", "status"); document.body.appendChild(box); }
    var t = document.createElement("div");
    t.className = "toast " + (type || "success");
    t.textContent = message;
    box.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }

  /* Hiện "đang tải", sau đó vẽ dữ liệu; nếu lỗi thì hiện nút Thử lại */
  function loadInto(el, task) {
    el.innerHTML = '<p class="state loading">Đang tải dữ liệu…</p>';
    return task().catch(function (err) {
      el.innerHTML = '<div class="state error"><p>' + esc(err.message) + '</p><button type="button" class="btn">Thử lại</button></div>';
      $("button", el).onclick = function () { loadInto(el, task); };
    });
  }
  function empty(text) { return '<p class="state">' + esc(text || "Chưa có dữ liệu.") + "</p>"; }

  var LABEL = { active: "Hoạt động", pending: "Đang chờ", rejected: "Bị từ chối", disabled: "Vô hiệu hoá", published: "Đã xuất bản", draft: "Nháp", closed: "Đã đóng", cancelled: "Đã huỷ", archived: "Lưu trữ", graded: "Hoàn thành",
    student: "Sinh viên", teacher: "Giảng viên", admin: "Quản trị viên", de: "Dễ", trung_binh: "Trung bình", kho: "Khó", choice: "Trắc nghiệm", essay: "Tự luận" };
  function label(v) { return LABEL[v] || v; }
  function badge(v) { return '<span class="badge ' + esc(v) + '">' + esc(label(v)) + "</span>"; }

  /* columns: [[tiêu đề, hàm trả về HTML]] ; data-label giúp bảng thành thẻ trên điện thoại */
  function table(columns, rows) {
    if (!rows.length) return empty("Không có dữ liệu phù hợp.");
    return '<div class="table-wrap"><table><thead><tr>' + columns.map(function (c) { return "<th scope='col'>" + c[0] + "</th>"; }).join("") +
      "</tr></thead><tbody>" + rows.map(function (r) {
        return "<tr>" + columns.map(function (c) { return '<td data-label="' + c[0] + '">' + c[1](r) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
  }

  /* Hộp thoại nhập liệu. fields: {name,label,type,options,required,min,max,step} */
  function formDialog(title, fields, values, onSave) {
    values = values || {};
    var d = document.createElement("dialog");
    d.innerHTML = "<form novalidate><h2>" + esc(title) + "</h2>" + fields.map(function (f) {
      var v = values[f.name] == null ? "" : values[f.name], control;
      var attr = ' name="' + f.name + '"' + (f.required ? " required" : "") + (f.min != null ? ' min="' + f.min + '"' : "") + (f.max != null ? ' max="' + f.max + '"' : "") + (f.step ? ' step="' + f.step + '"' : "");
      if (f.type === "select") control = "<select" + attr + ">" + f.options.map(function (o) {
        return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? " selected" : "") + ">" + esc(o[1]) + "</option>";
      }).join("") + "</select>";
      else if (f.type === "textarea") control = "<textarea rows='4'" + attr + ">" + esc(v) + "</textarea>";
      else control = '<input type="' + (f.type || "text") + '" value="' + esc(v) + '"' + attr + ">";
      return "<label>" + esc(f.label) + control + "</label>";
    }).join("") + '<p class="form-error" role="alert"></p><div class="actions"><button type="button" class="btn ghost cancel">Huỷ</button><button class="btn">Lưu</button></div></form>';
    document.body.appendChild(d);
    var form = $("form", d), saveBtn = $(".actions .btn:not(.cancel)", d);
    function close() { d.close(); d.remove(); }
    $(".cancel", d).onclick = close;
    d.addEventListener("cancel", function () { d.remove(); });
    form.onsubmit = function (e) {
      e.preventDefault();
      var data = {}, error = "";
      fields.forEach(function (f) {
        var el = form.elements[f.name];
        var v = el.value.trim();
        if (!error && f.required && !v) error = "Vui lòng nhập: " + f.label;
        else if (!error && !el.checkValidity()) error = f.label + " không hợp lệ.";
        data[f.name] = f.type === "number" || f.number ? Number(v) : v;
      });
      if (error) { $(".form-error", d).textContent = error; return; }
      saveBtn.disabled = true;
      new Promise(function (ok) { ok(onSave(data)); }).then(close).catch(function (err) {
        saveBtn.disabled = false;
        $(".form-error", d).textContent = err.message;
      });
    };
    d.showModal();
    return d;
  }

  /* Phi hành gia dẫn đường (hình tự vẽ): hiện lời nhắn ở góc màn hình */
  var ASTRO = '<svg viewBox="0 0 80 90" aria-hidden="true"><rect x="8" y="44" width="14" height="30" rx="7" fill="#aab3dc"/><rect x="20" y="46" width="40" height="34" rx="14" fill="#eef1ff"/><rect x="24" y="74" width="13" height="14" rx="5" fill="#c9cfe8"/><rect x="43" y="74" width="13" height="14" rx="5" fill="#c9cfe8"/><circle cx="40" cy="30" r="28" fill="#eef1ff"/><ellipse cx="40" cy="31" rx="20" ry="17" fill="#1b1f52"/><circle cx="33" cy="29" r="3.5" fill="#8be9fd"/><circle cx="47" cy="29" r="3.5" fill="#8be9fd"/><path d="M34 37q6 5 12 0" fill="none" stroke="#8be9fd" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="62" r="6" fill="#ff7eb6"/></svg>';
  var mascotTimer;
  function mascot(message) {
    var box = $("#mascot");
    if (!box) {
      box = document.createElement("div"); box.id = "mascot";
      box.innerHTML = '<button type="button" aria-label="Đóng lời nhắn">' + ASTRO + '</button><p role="status"></p>';
      document.body.appendChild(box);
      $("button", box).onclick = function () { box.hidden = true; };
    }
    box.hidden = false;
    $("p", box).textContent = message;
    clearTimeout(mascotTimer);
    mascotTimer = setTimeout(function () { box.hidden = true; }, 7000);
  }

  window.App = { mascot: mascot, astro: ASTRO, $: $, $$: $$, esc: esc, store: store, user: user, url: url, toast: toast, loadInto: loadInto, empty: empty, label: label, badge: badge, table: table, formDialog: formDialog };

  setTheme(store("physicssim_theme") === "light" ? "light" : "dark"); /* mặc định: xanh đêm */
  setSize(document.body.dataset.page !== "home" && store("physicssim_bigtext") === true);

  /* Phân quyền: <body data-role="student"> chỉ cho sinh viên vào */
  var need = document.body.dataset.role;
  if (need && need !== "student" && user.guest) { location.replace(url("login.html") + "?next=" + page); return; }
  if (need && need !== "any" && user.role !== need) { location.replace(url("403.html")); return; }
  layout();
  window.App.setSiteName = setSiteName;
  setSiteName(store("physicssim_name") || "PhysicsSim"); /* hiện ngay, rồi lấy lại từ cấu hình */
  API.get("config", 1).then(function (c) { if (c) setSiteName(c.siteName); }).catch(function () {});
  window.App.ready = true;
})();
