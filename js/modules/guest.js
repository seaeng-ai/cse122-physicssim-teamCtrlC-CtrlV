/* Màn hình của Khách: trang chủ, khoá học, thư viện thí nghiệm */
(function () {
  if (!App.ready) return;
  var $ = App.$, esc = App.esc, page = document.body.dataset.page;

  if (page === "home") {
    Sim.mount($("#demo"), "projectile", { angle: 45, speed: 30 });
    App.loadInto($("#lessons"), function () {
      return API.list("lessons").then(function (rows) {
        rows = rows.filter(function (l) { return l.status === "published"; }).slice(0, 3);
        $("#lessons").innerHTML = rows.length ? rows.map(function (l) {
          return '<article class="card"><h3>' + esc(l.title) + '</h3><p class="pre">' + esc(l.content.split("\n")[0]) + "</p></article>";
        }).join("") : App.empty("Chưa có bài mẫu.");
      });
    });
  }

  if (page === "courses") {
    var box = $("#list");
    var render = function () {
      return API.list("courses").then(function (rows) {
        var sem = $("#semester").value, q = $("#search").value.trim().toLowerCase();
        rows = rows.filter(function (c) { return c.status === "active" && (!sem || c.semester === sem) && c.title.toLowerCase().indexOf(q) > -1; });
        box.innerHTML = rows.length ? rows.map(function (c) {
          return '<article class="card"><h2>' + esc(c.title) + "</h2><p>" + esc(c.semester) + " · " + esc(c.description) + "</p><details><summary>Đề cương (syllabus)</summary><ul>" +
            c.syllabus.split(";").map(function (s) { return "<li>" + esc(s.trim()) + "</li>"; }).join("") +
            '</ul></details><button type="button" class="btn" data-key="' + App.user.id + ":" + c.id + '">Vào học</button></article>';
        }).join("") : App.empty("Không tìm thấy khoá học.");
      });
    };
    var run = function () { App.loadInto(box, render); };
    box.onclick = function (e) {
      var key = e.target.dataset.key;
      if (!key) return;
      if (App.user.guest) { location.href = App.url("login.html") + "?next=roadmap.html"; return; }
      var list = App.store("physicssim_enrolled") || [];
      if (list.indexOf(key) < 0) App.store("physicssim_enrolled", list.concat(key)); /* vẫn ghi lại khoá đã vào học */
      location.href = "roadmap.html";
    };
    $("#semester").onchange = run; $("#search").oninput = run; run();
  }

  if (page === "library") {
    var grid = $("#list"), current;
    var show = function () {
      return API.list("simulations").then(function (rows) {
        var type = $("#type").value, q = $("#search").value.trim().toLowerCase();
        rows = rows.filter(function (s) { return s.status === "active" && (!type || s.type === type) && s.title.toLowerCase().indexOf(q) > -1; });
        grid.innerHTML = rows.length ? rows.map(function (s) {
          return '<article class="card"><h2>' + esc(s.title) + "</h2><p>" + esc(s.description) + '</p><button type="button" class="btn" data-id="' + s.id + '">Chạy thử</button></article>';
        }).join("") : App.empty("Không có thí nghiệm phù hợp.");
        grid.onclick = function (e) {
          var s = rows.find(function (r) { return r.id === Number(e.target.dataset.id); });
          if (!s) return;
          if (current) current.stop();
          $("#runner").hidden = false; $("#runner h2").textContent = s.title;
          current = Sim.mount($("#stage"), s.type, s.params);
          $("#runner").scrollIntoView({ behavior: "smooth" });
        };
      });
    };
    Object.keys(Sim.TYPES).forEach(function (k) { $("#type").add(new Option(Sim.TYPES[k].name, k)); });
    var go = function () { App.loadInto(grid, show); };
    $("#type").onchange = go; $("#search").oninput = go; go();
  }
})();
