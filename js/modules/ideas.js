/* Hai tính năng học tập: "Đoán trước, chạy sau" và "Sổ lỗi sai". */
(function () {
  if (!App.ready) return;
  var $ = App.$, $$ = App.$$, esc = App.esc, me = App.user.id;
  var wrongKey = "physicssim_wrong_" + me, xpKey = "physicssim_xp_" + me;

  /* ---------- Đoán trước, chạy sau ---------- */
  /* mỗi loại mô phỏng: câu hỏi, các lựa chọn, vị trí đáp án đúng, giải thích */
  var PREDICT = {
    fbd: ["Giữ nguyên hợp lực, tăng khối lượng lên gấp đôi thì gia tốc thế nào?", ["Gấp đôi", "Giảm một nửa", "Không đổi"], 1, "a = F/m nên khối lượng gấp đôi thì gia tốc còn một nửa."],
    projectile: ["Giữ nguyên vận tốc, tăng góc ném từ 45° lên 60° thì tầm xa thế nào?", ["Xa hơn", "Gần hơn", "Không đổi"], 1, "Tầm xa lớn nhất ở 45°, lệch khỏi 45° thì ngắn lại."],
    pendulum: ["Tăng chiều dài dây con lắc thì chu kì thế nào?", ["Dài hơn", "Ngắn hơn", "Không đổi"], 0, "T = 2π.√(l/g), dây dài hơn thì dao động chậm hơn."],
    circuit: ["Giữ nguyên hiệu điện thế, tăng điện trở thì dòng điện thế nào?", ["Tăng", "Giảm", "Không đổi"], 1, "I = U/R, R tăng thì I giảm."],
    refraction: ["Ánh sáng đi xiên từ không khí vào nước thì góc khúc xạ so với góc tới thế nào?", ["Lớn hơn", "Nhỏ hơn", "Bằng nhau"], 1, "Nước có chiết suất lớn hơn nên tia bị lệch lại gần pháp tuyến."]
  };
  App.predict = function (box, type, stage) {
    var p = PREDICT[type];
    if (!p) return;
    var picked = null;
    stage.hidden = true; /* phải đoán rồi mới được thử */
    box.innerHTML = '<h3>🔮 Đoán trước, chạy sau</h3><p>' + esc(p[0]) + '</p><div class="chips">' +
      p[1].map(function (o, i) { return '<button type="button" class="chip" aria-pressed="false" data-guess="' + i + '">' + esc(o) + "</button>"; }).join("") +
      '</div><p role="status" class="msg">Chọn dự đoán để mở thí nghiệm.</p><button type="button" class="btn check" hidden>Xem đáp án</button>';
    $$("[data-guess]", box).forEach(function (b) {
      b.onclick = function () {
        picked = Number(b.dataset.guess);
        $$("[data-guess]", box).forEach(function (x) { x.setAttribute("aria-pressed", x === b); x.disabled = true; });
        stage.hidden = false;
        $(".msg", box).textContent = "Giờ hãy thử trên thí nghiệm bên dưới, rồi bấm Xem đáp án.";
        $(".check", box).hidden = false;
      };
    });
    $(".check", box).onclick = function () {
      var right = picked === p[2];
      this.hidden = true;
      App.mascot(right ? "Bạn đoán như nhà vật lí vậy!" : "Đoán sai cũng tốt, giờ bạn sẽ nhớ lâu hơn.");
      $(".msg", box).textContent = (right ? "🎉 Bạn đoán đúng! " : "Chưa đúng, đáp án là \"" + p[1][p[2]] + "\". ") + p[3];
      if (!right) return;
      var xp = App.store(xpKey) || {};
      if (!xp["predict-" + type]) { xp["predict-" + type] = true; App.store(xpKey, xp); App.toast("+10 XP"); }
      if (App.confetti) App.confetti();
    };
  };

  /* ---------- Sổ lỗi sai ---------- */
  function list() { return App.store(wrongKey) || []; }
  /* Đếm số lần sai của cả lớp (trên trình duyệt này) cho trang Thống kê */
  var missKey = "physicssim_misses";
  App.miss = function (text, kind) {
    var all = App.store(missKey) || {};
    all[text] = { kind: kind, count: (all[text] ? all[text].count : 0) + 1 };
    App.store(missKey, all);
  };

  /* item: { id, text, answer, options (trắc nghiệm) hoặc unit (đáp số), explain } */
  App.mistake = function (item) {
    var rows = list().filter(function (x) { return x.id !== item.id; });
    rows.push(item);
    App.store(wrongKey, rows);
    App.miss(item.text, item.options ? "Trắc nghiệm" : "Bài tập");
    draw();
  };
  function forget(id) { App.store(wrongKey, list().filter(function (x) { return x.id !== id; })); }

  function draw() {
    var box = $("#mistakes");
    if (!box) return;
    var rows = list();
    box.innerHTML = rows.length ? "<p>Còn " + rows.length + " câu. Làm đúng thì câu đó được xoá khỏi sổ.</p>" + rows.map(function (q, n) {
      var input = q.options
        ? '<div class="chips">' + q.options.map(function (o, i) { return '<button type="button" class="chip" data-v="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div>"
        : "<label>Đáp số (" + esc(q.unit) + ')<input inputmode="decimal" autocomplete="off"></label><button class="btn small">Kiểm tra</button>';
      return '<form class="card" data-n="' + n + '" novalidate><p><b>' + esc(q.text) + "</b></p>" + input + '<p role="status" class="msg"></p></form>';
    }).join("") : '<p class="state">Sổ đang trống. Câu nào làm sai sẽ tự ghi vào đây.</p>';
    $$("form", box).forEach(function (f) {
      var q = rows[f.dataset.n];
      function answer(right) {
        if (!right) { $(".msg", f).textContent = "Chưa đúng. " + (q.explain || "Xem lại bài rồi thử lần nữa."); return; }
        forget(q.id); App.toast("Đã sửa được một lỗi!"); draw();
      }
      f.onsubmit = function (e) {
        e.preventDefault();
        var el = $("input", f);
        if (!el) return;
        var v = el.value.trim().replace(",", ".");
        answer(v !== "" && Math.abs(Number(v) - q.answer) < 0.05);
      };
      $$("[data-v]", f).forEach(function (b) { b.onclick = function () { answer(Number(b.dataset.v) === q.answer); }; });
    });
  }
  draw();

  /* ---------- Giảng viên: lớp đang yếu chỗ nào ---------- */
  var weak = $("#weak");
  if (weak) {
    var all = App.store(missKey) || {};
    var top = Object.keys(all).map(function (t) { return { text: t, kind: all[t].kind, count: all[t].count }; })
      .sort(function (a, b) { return b.count - a.count; }).slice(0, 10);
    weak.innerHTML = top.length ? App.table([
      ["Nội dung", function (r) { return esc(r.text); }],
      ["Loại", function (r) { return esc(r.kind); }],
      ["Số lần sai", function (r) { return r.count; }]
    ], top) : App.empty("Chưa ghi nhận câu sai nào.");
  }

  /* ---------- Đấu nhanh 60 giây ---------- */
  var duel = $("#duel");
  if (duel) {
    var bestKey = "physicssim_best_" + me, timer;
    var menu = function (message) {
      duel.innerHTML = (message ? "<p><b>" + esc(message) + "</b></p>" : "<p>Trả lời đúng càng nhiều câu càng tốt trong 60 giây.</p>") +
        "<p>Kỷ lục của bạn: <b>" + (App.store(bestKey) || 0) + ' câu</b></p><button type="button" class="btn green">⚡ Bắt đầu</button>';
      $("button", duel).onclick = function () {
        this.disabled = true;
        API.list("questions").then(function (qs) {
          qs = qs.filter(function (q) { return q.status === "active"; });
          if (qs.length) start(qs); else menu("Chưa có câu hỏi.");
        }).catch(function (e) { menu(e.message); });
      };
    };
    var start = function (qs) {
      var end = Date.now() + 60000, score = 0, last = null;
      duel.innerHTML = '<div class="score"><span class="fire clock"></span><span class="xp points"></span></div><div class="ask"></div><p role="status" class="msg"></p>';
      function ask() {
        var pool = qs.length > 1 ? qs.filter(function (q) { return q !== last; }) : qs;
        var q = last = pool[Math.floor(Math.random() * pool.length)];
        $(".points", duel).textContent = score + " câu đúng";
        $(".ask", duel).innerHTML = "<p><b>" + esc(q.text) + '</b></p><div class="chips">' + q.options.map(function (o, i) { return '<button type="button" class="chip" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div>";
        $$("[data-i]", duel).forEach(function (b) {
          b.onclick = function () {
            if (Number(b.dataset.i) === q.answer) { score++; $(".msg", duel).textContent = "✓ Đúng!"; }
            else {
              $(".msg", duel).textContent = "✗ Sai. Đáp án: " + q.options[q.answer];
              App.mistake({ id: "q" + q.id, text: q.text, options: q.options, answer: q.answer, explain: q.explain });
            }
            ask();
          };
        });
      }
      function tick() {
        var left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        $(".clock", duel).textContent = "⏱ " + left + " giây";
        if (left > 0) return;
        clearInterval(timer);
        var best = App.store(bestKey) || 0;
        if (score > best) { App.store(bestKey, score); if (App.confetti) App.confetti(); }
        menu("Hết giờ! Bạn đúng " + score + " câu" + (score > best ? " — kỷ lục mới 🎉" : "."));
      }
      ask(); timer = setInterval(tick, 250); tick();
    };
    menu();
  }
})();
