/* Sổ công thức: học xong bài nào thì mở công thức của bài đó. */
(function () {
  if (!App.ready) return;
  var $ = App.$, esc = App.esc, box = $("#book");
  var FORMULAS = {
    fbd: ["F = m.a", "P = m.g"],
    newton: ["F hợp lực = m.a", "F ma sát = μ.N"],
    projectile: ["x = v₀.cos(α).t", "y = v₀.sin(α).t − g.t²/2", "Tầm xa L = v₀².sin(2α)/g", "Độ cao cực đại H = (v₀.sin α)²/(2g)"],
    pendulum: ["Chu kì T = 2π.√(l/g)", "Tần số f = 1/T"],
    circuit: ["Định luật Ôm: I = U/R", "Nối tiếp: R = R1 + R2", "Công suất: P = U.I"],
    refraction: ["n1.sin i = n2.sin r", "Góc giới hạn: sin i = n2/n1"],
    buoyancy: ["Lực đẩy Ác-si-mét: FA = d.g.V chìm", "Trọng lực: P = m.g"]
  };
  App.loadInto(box, function () {
    return Promise.all([API.list("lessons"), API.list("learned")]).then(function (r) {
      var learned = r[1].filter(function (x) { return x.studentId === App.user.id; }).map(function (x) { return x.lessonId; });
      var lessons = r[0].filter(function (l) { return l.status === "published" && FORMULAS[l.sim]; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      if (!lessons.length) { box.innerHTML = App.empty("Chưa có công thức nào."); return; }
      var open = lessons.filter(function (l) { return learned.indexOf(l.id) > -1; }).length;
      box.innerHTML = "<p>Đã mở " + open + "/" + lessons.length + ' bài.</p><p><button type="button" class="btn" id="print">🖨️ In sổ</button></p><div class="grid">' + lessons.map(function (l) {
        var got = learned.indexOf(l.id) > -1;
        return '<article class="card' + (got ? "" : " locked") + '"><h3>' + (got ? "" : "🔒 ") + esc(l.title) + "</h3>" +
          (got ? "<ul>" + FORMULAS[l.sim].map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>"
            : '<p>Học xong bài này để mở.</p><a href="roadmap.html">Đến lộ trình</a>') + "</article>";
      }).join("") + "</div>";
      $("#print").onclick = function () { window.print(); };
    });
  });
})();
