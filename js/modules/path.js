/* Giải bài từng bước, điểm XP và giấy chứng nhận. */
(function () {
  if (!App.ready) return;
  var $ = App.$, $$ = App.$$, esc = App.esc;
  var key = "physicssim_xp_" + App.user.id;
  function read() { return App.store(key) || {}; }           /* { mã bước đã đúng: true } */
  function total() { return Object.keys(read()).length * 10; } /* mỗi bước đúng 10 XP */

  /* ---------- Giải từng bước (trang Bài tập) ---------- */
  var PROBLEMS = [
    { id: "newton", title: "Kéo vật trên sàn", text: "Vật 4 kg được kéo ngang bằng lực 20 N, hệ số ma sát 0,2, g = 10 m/s².", steps: [
      ["Phản lực N bằng bao nhiêu (N)?", 40, "Trên sàn ngang: N = m.g"],
      ["Lực ma sát bằng bao nhiêu (N)?", 8, "Fms = hệ số × N"],
      ["Gia tốc bằng bao nhiêu (m/s²)?", 3, "a = (F − Fms) / m"]] },
    { id: "throw", title: "Ném xiên", text: "Ném vật với v0 = 20 m/s, góc 30°, g = 10 m/s².", steps: [
      ["Vận tốc theo phương đứng v0y (m/s)?", 10, "v0y = v0.sin30°, mà sin30° = 0,5"],
      ["Thời gian bay (s)?", 2, "t = 2.v0y / g"],
      ["Độ cao cực đại (m)?", 5, "H = v0y² / (2g)"]] },
    { id: "ohm", title: "Mạch nối tiếp", text: "U = 12 V, R1 = 2 Ω nối tiếp R2 = 4 Ω.", steps: [
      ["Điện trở tương đương (Ω)?", 6, "Nối tiếp thì cộng lại"],
      ["Cường độ dòng điện (A)?", 2, "I = U / R"],
      ["Hiệu điện thế trên R2 (V)?", 8, "U2 = I.R2"]] }
  ];
  var solver = $("#solver");
  if (solver) {
    var show = function () {
      var p = PROBLEMS[$("#problem").value], done = read();
      var open = 0; /* số bước đã làm đúng, bước kế tiếp mới được mở */
      while (open < p.steps.length && done[p.id + open]) open++;
      $("#solve-body").innerHTML = "<p>" + esc(p.text) + "</p>" + p.steps.slice(0, open + 1).map(function (s, i) {
        if (i < open) return '<p class="step-ok">✓ Bước ' + (i + 1) + ": " + esc(s[0]) + " <b>" + s[1] + "</b></p>";
        return '<form novalidate><label>Bước ' + (i + 1) + ": " + esc(s[0]) + '<input name="v" inputmode="decimal" autocomplete="off"></label><button class="btn">Kiểm tra</button> <button type="button" class="btn ghost hint">💡 Gợi ý</button><p role="status" class="msg"></p></form>';
      }).join("") + (open === p.steps.length ? '<p><b>🎉 Bạn đã giải xong bài này!</b></p><button type="button" class="btn ghost" id="redo">Làm lại</button>' : "");
      var form = $("#solve-body form");
      if (form) {
        $(".hint", form).onclick = function () { $(".msg", form).textContent = "Gợi ý: " + p.steps[open][2]; };
        form.onsubmit = function (e) {
          e.preventDefault();
          var v = Number(form.elements.v.value.trim().replace(",", "."));
          if (!form.elements.v.value.trim() || Math.abs(v - p.steps[open][1]) > 0.01) { $(".msg", form).textContent = "Chưa đúng, thử lại hoặc xem gợi ý."; return; }
          var data = read(); data[p.id + open] = true; App.store(key, data);
          App.toast("+10 XP");
          if (open === p.steps.length - 1 && App.confetti) App.confetti();
          show();
        };
      }
      if ($("#redo")) $("#redo").onclick = function () {
        var data = read();
        p.steps.forEach(function (s, i) { delete data[p.id + i]; });
        App.store(key, data); show();
      };
    };
    PROBLEMS.forEach(function (p, i) { $("#problem").add(new Option(p.title, i)); });
    $("#problem").onchange = show; show();
  }

  /* ---------- XP và chứng nhận (trang Tiến độ) ---------- */
  var road = $("#road");
  if (road) {
    App.loadInto(road, function () {
      return App.gate.load().then(function (r) {
        var lessons = r[0].filter(function (l) { return l.status === "published"; }).sort(function (a, b) { return a.chapterId - b.chapterId || a.order - b.order; });
        var learned = App.gate.status(r).filter(function (it) { return it.done; }).map(function (it) { return it.lesson.id; });
        var next = lessons.find(function (l) { return learned.indexOf(l.id) < 0; });
        var finished = lessons.length && !next;
        road.innerHTML = '<p class="stat">Điểm kinh nghiệm<strong>⭐ ' + (total() + learned.length * 50) + ' XP</strong></p>' + (finished
          ? '<div class="card certificate"><p>PhysicsSim</p><h2>Giấy chứng nhận hoàn thành</h2><p><b>' + esc(App.user.guest ? "Khách học thử" : App.user.name) + "</b></p><p>đã học xong " + lessons.length + ' bài Vật lý đại cương.</p><button type="button" class="btn" id="print">In chứng nhận</button></div>'
          : '<p class="state">Học hết ' + lessons.length + " bài để nhận giấy chứng nhận (đã học " + lessons.filter(function (l) { return learned.indexOf(l.id) > -1; }).length + ").</p>");
        if ($("#print")) $("#print").onclick = function () { window.print(); };
      });
    });
  }
})();
