/* Màn hình dùng chung: đăng nhập, đăng ký, quên mật khẩu, hồ sơ, cài đặt, thông báo */
(function () {
  if (!App.ready) return;
  var $ = App.$, $$ = App.$$, esc = App.esc, page = document.body.dataset.page, form = $("#form");
  var HOME = { student: "roadmap.html", teacher: "lesson-editor.html", admin: "admin-dashboard.html" };
  function error(msg) { $(".form-error", form).textContent = msg; }
  function val(name) { return form.elements[name].value.trim(); }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function submit(handler) {
    form.onsubmit = function (e) {
      e.preventDefault(); error("");
      var btn = form.querySelector("button:not([type=button])");
      btn.disabled = true;
      new Promise(function (ok) { ok(handler()); }).catch(function (err) { error(err.message); }).then(function () { btn.disabled = false; });
    };
  }
  function fail(msg) { throw new Error(msg); }

  if (page === "login") {
    $$("[data-demo]").forEach(function (b) {
      b.onclick = function () { form.elements.email.value = b.dataset.demo; form.elements.password.value = "123456"; };
    });
    submit(function () {
      if (!validEmail(val("email"))) fail("Email không hợp lệ.");
      if (!val("password")) fail("Hãy nhập mật khẩu.");
      return API.list("users").then(function (users) {
        var u = users.find(function (x) { return x.email === val("email").toLowerCase() && x.password === val("password"); });
        if (!u) fail("Sai email hoặc mật khẩu.");
        if (u.status !== "active") fail("Tài khoản đang ở trạng thái: " + App.label(u.status) + ".");
        App.store("physicssim_user", { id: u.id, name: u.name, email: u.email, role: u.role });
        var next = new URLSearchParams(location.search).get("next");
        location.href = (next && /^[a-z0-9-]+\.html$/i.test(next)) ? next : HOME[u.role];
      });
    });
  }

  if (page === "register") {
    API.get("config", 1).then(function (c) {
      if (!c.allowRegister) { error("Hệ thống đang tạm đóng đăng ký."); form.querySelector("button").disabled = true; }
    }).catch(function (e) { error(e.message); });
    submit(function () {
      if (val("name").length < 3) fail("Họ tên ít nhất 3 ký tự.");
      if (!validEmail(val("email"))) fail("Email không hợp lệ.");
      if (val("password").length < 6) fail("Mật khẩu ít nhất 6 ký tự.");
      if (val("password") !== val("confirm")) fail("Mật khẩu nhập lại không khớp.");
      return API.list("users").then(function (users) {
        var email = val("email").toLowerCase();
        if (users.some(function (u) { return u.email === email; })) fail("Email đã được dùng.");
        return API.create("users", { name: val("name"), email: email, password: val("password"), role: "student", status: "active" }).then(function () {
          form.reset(); App.toast("Đăng ký thành công, mời bạn đăng nhập.");
          setTimeout(function () { location.href = "login.html"; }, 1200);
        });
      });
    });
  }

  if (page === "forgot") submit(function () {
    if (!validEmail(val("email"))) fail("Email không hợp lệ.");
    App.toast("Nếu email tồn tại, hướng dẫn đã được gửi (giả lập).");
    form.reset();
  });

  if (page === "profile") {
    var pass = $("#pass");
    pass.onsubmit = function (e) {
      e.preventDefault();
      var f = pass.elements, out = $(".form-error", pass), btn = $("button", pass);
      out.textContent = "";
      if (f.fresh.value.length < 6) { out.textContent = "Mật khẩu mới ít nhất 6 ký tự."; return; }
      if (f.fresh.value !== f.again.value) { out.textContent = "Mật khẩu nhập lại không khớp."; return; }
      btn.disabled = true;
      API.get("users", App.user.id).then(function (u) {
        if (!u || u.password !== f.old.value) throw new Error("Mật khẩu hiện tại không đúng.");
        return API.update("users", App.user.id, { password: f.fresh.value }).then(function () { pass.reset(); App.toast("Đã đổi mật khẩu."); });
      }).catch(function (err) { out.textContent = err.message; }).then(function () { btn.disabled = false; });
    };
    form.elements.name.value = App.user.name; form.elements.email.value = App.user.email;
    $("#role").textContent = App.label(App.user.role);
    submit(function () {
      if (val("name").length < 3) fail("Họ tên ít nhất 3 ký tự.");
      return API.update("users", App.user.id, { name: val("name") }).then(function () {
        App.store("physicssim_user", Object.assign({}, App.user, { name: val("name") }));
        App.toast("Đã cập nhật hồ sơ. Tải lại trang để thấy tên mới trên menu.");
      });
    });
  }

  if (page === "settings") {
    $("#theme").value = App.store("physicssim_theme") || "dark";
    $("#theme").onchange = function () { App.store("physicssim_theme", this.value); document.documentElement.dataset.theme = this.value; if (App.$("#theme-btn")) App.$("#theme-btn").textContent = this.value === "light" ? "Chế độ tối" : "Chế độ sáng"; App.toast("Đã đổi giao diện."); };
    $("#reset").onclick = function () {
      if (!confirm("Đưa toàn bộ dữ liệu về mẫu ban đầu?")) return;
      API.reset(); App.store("physicssim_user", null); App.store("physicssim_enrolled", null); location.href = App.url("index.html");
    };
  }

  if (page === "notifications") {
    var onlyUnread = false;
    var draw = function () {
      App.loadInto($("#list"), function () {
        return API.list("notifications").then(function (rows) {
          var readKey = "physicssim_read_" + App.user.id, read = App.store(readKey) || [];
          rows = rows.filter(function (n) { return n.role === "all" || n.role === App.user.role; });
          var unread = rows.filter(function (n) { return read.indexOf(n.id) < 0; });
          var shown = onlyUnread ? unread : rows;
          var bar = '<div class="chips"><button type="button" class="chip" data-tab="all" aria-pressed="' + !onlyUnread + '">Tất cả (' + rows.length + ')</button><button type="button" class="chip" data-tab="unread" aria-pressed="' + onlyUnread + '">Chưa đọc (' + unread.length + ')</button><button type="button" class="chip" id="read-all"' + (unread.length ? "" : " disabled") + ">Đánh dấu tất cả đã đọc</button></div>";
          $("#list").innerHTML = bar + (shown.length ? shown.map(function (n) {
            var done = read.indexOf(n.id) > -1;
            return '<article class="card"><h2>' + esc(n.title) + "</h2><p>" + esc(n.body) + '</p><button type="button" class="btn small" data-id="' + n.id + '"' + (done ? " disabled" : "") + ">" + (done ? "Đã đọc" : "Đánh dấu đã đọc") + "</button></article>";
          }).join("") : App.empty("Không có thông báo."));
          $$("#list [data-tab]").forEach(function (b) { b.onclick = function () { onlyUnread = b.dataset.tab === "unread"; draw(); }; });
          $("#read-all").onclick = function () { App.store(readKey, read.concat(unread.map(function (n) { return n.id; }))); draw(); };
          $$("#list [data-id]").forEach(function (b) { b.onclick = function () { App.store(readKey, read.concat(Number(b.dataset.id))); draw(); }; });
        });
      });
    };
    draw();
  }
})();
