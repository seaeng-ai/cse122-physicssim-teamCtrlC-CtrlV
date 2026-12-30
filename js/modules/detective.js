/* Phá án vật lý: đọc vụ án -> mở đủ manh mối -> tính bằng công thức -> kết luận. */
(function () {
  if (!App.ready) return;
  var $ = App.$, $$ = App.$$, esc = App.esc, key = "physicssim_cases_" + App.user.id, box = $("#cases");

  var CASES = [];
  function code(c) { return c.code || c.id; }

  function solved() { return App.store(key) || {}; }

  function list() {
    var done = solved(), count = CASES.filter(function (c) { return done[code(c)]; }).length;
    if (!CASES.length) { box.innerHTML = App.empty("Chưa có vụ án nào. Chờ giảng viên thêm nhé."); return; }
    box.innerHTML = '<p>Đã phá ' + count + "/" + CASES.length + ' vụ án.</p><div class="grid">' + CASES.map(function (c) {
      return '<article class="card"><p class="badge ' + (done[code(c)] ? "graded" : "pending") + '">' + (done[code(c)] ? "Đã phá án" : "Chưa giải") + "</p><h3>" + esc(c.title) + "</h3><p>" + esc(c.chapter) + '</p><button type="button" class="btn" data-case="' + c.id + '">' + (done[code(c)] ? "Xem lại" : "Điều tra") + "</button></article>";
    }).join("") + "</div>";
    $$("[data-case]", box).forEach(function (b) {
      b.onclick = function () { open(CASES.find(function (c) { return c.id === Number(b.dataset.case); })); };
    });
  }

  function open(c) {
    var seen = {}, wrong = 0;
    box.innerHTML = '<p><button type="button" class="btn small ghost" id="back">← Danh sách vụ án</button></p>' +
      '<section class="card"><h2>' + esc(c.title) + '</h2><p class="case-story">' + esc(c.story) + "</p></section>" +
      '<section class="card"><h3>Bước 1: Mở đủ ' + c.clues.length + " manh mối</h3>" + c.clues.map(function (k, i) {
        return '<button type="button" class="chip clue" data-clue="' + i + '" aria-expanded="false">' + esc(k[0]) + " · bấm để xem</button>";
      }).join("") + "</section>" +
      '<form class="card" id="calc" novalidate hidden><h3>Bước 2: Tính toán</h3><p>' + esc(c.question) + '</p><label>Đáp số<input name="answer" inputmode="decimal" autocomplete="off"></label><p class="form-error" role="alert"></p><button class="btn">Kiểm tra</button></form>' +
      '<section class="card" id="verdict" hidden></section>';
    $("#back").onclick = list;
    $$("[data-clue]", box).forEach(function (b) {
      b.onclick = function () {
        var k = c.clues[b.dataset.clue];
        b.textContent = k[0] + ": " + k[1];
        b.setAttribute("aria-expanded", "true");
        seen[b.dataset.clue] = true;
        if (Object.keys(seen).length === c.clues.length) $("#calc").hidden = false;
      };
    });
    var form = $("#calc");
    form.onsubmit = function (e) {
      e.preventDefault();
      var v = form.elements.answer.value.trim().replace(",", "."), error = $(".form-error", form);
      if (v === "" || isNaN(Number(v))) { error.textContent = "Hãy nhập một số."; return; }
      if (Math.abs(Number(v) - c.answer) > c.tol) {
        error.textContent = ++wrong >= 2 ? "Lời giải: " + c.solve + " Hãy nhập lại đáp số." : "Chưa đúng. Gợi ý: " + c.hint;
        return;
      }
      error.textContent = "";
      $("button", form).disabled = true;
      conclude(c);
    };
  }

  function conclude(c) {
    var v = $("#verdict");
    v.hidden = false;
    v.innerHTML = "<h3>Bước 3: Kết luận của thám tử</h3><p>" + esc(c.solve) + '</p><div class="chips">' + c.verdict.map(function (t, i) {
      return '<button type="button" class="chip" data-v="' + i + '">' + esc(t) + "</button>";
    }).join("") + '</div><p role="status" class="result"></p>';
    $$("[data-v]", v).forEach(function (b) {
      b.onclick = function () {
        if (Number(b.dataset.v) !== c.right) { $(".result", v).textContent = "Chưa khớp với số liệu, xem lại kết quả tính nhé."; return; }
        $$("[data-v]", v).forEach(function (x) { x.disabled = true; });
        $(".result", v).innerHTML = '<span class="stamp">PHÁ ÁN THÀNH CÔNG</span>';
        var done = solved(); done[code(c)] = true; App.store(key, done);
        App.confetti();
        App.mascot("Thám tử giỏi quá! Vụ án đã được giải.");
      };
    });
    v.scrollIntoView({ block: "nearest" });
  }
  App.loadInto(box, function () {
    return API.list("cases").then(function (rows) {
      CASES = rows.filter(function (c) { return c.status === "active"; });
      list();
    });
  });
})();
