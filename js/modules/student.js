/* Màn hình của Sinh viên */
(function () {
  if (!App.ready) return;
  var $ = App.$, $$ = App.$$, esc = App.esc, page = document.body.dataset.page, me = App.user.id;
  function today() { return new Date().toLocaleDateString("sv-SE"); }

  /* ---------- Học bài ---------- */
  if (page === "lesson") {
    var REAL = {
      fbd: "Đẩy tủ trên sàn: phải đẩy mạnh hơn lực ma sát thì tủ mới nhanh dần.",
      projectile: "Cú ném bóng rổ: chọn đúng góc và lực tay thì bóng đi theo đường cong vào rổ.",
      pendulum: "Đồng hồ quả lắc: chỉnh chiều dài con lắc để đồng hồ chạy nhanh hay chậm.",
      circuit: "Dây đèn trang trí mắc nối tiếp: một bóng đứt thì cả dây tắt.",
      refraction: "Ống hút trong cốc nước trông như bị gãy vì ánh sáng đổi hướng."
    };
    App.loadInto($("#content"), function () {
      return App.gate.load().then(function (res) {
        var items = App.gate.status(res);
        if (!items.length) { $("#content").innerHTML = App.empty("Chưa có bài giảng được xuất bản."); return; }
        var want = Number(new URLSearchParams(location.search).get("lesson"));
        var item = items.find(function (it) { return it.lesson.id === want && it.unlocked; }) ||
          items.find(function (it) { return it.unlocked && !it.done; }) || items[0];
        var index = items.indexOf(item), l = item.lesson, tab = "read";
        var TABS = [["read", "📖 Bài giảng"], ["lab", "🧪 Thí nghiệm"], ["cards", "🗂️ Flashcard"], ["quiz", "✏️ Bài tập"]];
        $("#content").innerHTML = '<div class="banner"><span>Bài ' + (index + 1) + "/" + items.length + "</span><h1>" + esc(l.title) + "</h1></div>" +
          '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</div>" +
          '<article class="card" data-panel="read"><p class="pre">' + esc(l.content) + "</p><p>" + (REAL[l.sim] ? "🌍 Trong đời thực: " + esc(REAL[l.sim]) : "") + '</p><button type="button" class="btn" id="mark"></button></article>' +
          '<div data-panel="lab"><div class="card" id="predict"></div><div class="card" id="stage"></div></div><div id="flow" data-panel="flow"></div><div id="review" data-panel="review"></div><div id="note" class="state"></div>';

        function show(name) {
          tab = name;
          var isFlow = name === "cards" || name === "quiz";
          var message = "";
          var review = name === "cards" && item.read && item.cardsDone && item.deck.length > 0; /* ôn xong vẫn xem lại được, kể cả thẻ mới */
          if (review) App.gate.deck($("#review"), item.deck);
          if (name === "cards" && item.read && !item.deck.length) message = "Bài này chưa có flashcard.";
          if (name === "quiz" && (!item.read || !item.cardsDone)) message = "🔒 Đọc bài và ôn flashcard trước rồi mới làm bài tập.";
          $$("[data-tab]").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.tab === name); });
          $$("[data-panel]").forEach(function (p) { p.hidden = p.dataset.panel === "flow" ? !isFlow || !!message || review : p.dataset.panel === "review" ? !review : p.dataset.panel !== name; });
          $("#note").hidden = !message; $("#note").textContent = message;
          $("#wave-box").hidden = !(name === "lab" && l.sim === "refraction");
        }
        function draw() {
          $("#mark").disabled = item.read; $("#mark").textContent = item.read ? "✓ Đã đọc" : "Đánh dấu đã học";
          App.gate.flow($("#flow"), item, items[index + 1], refresh);
        }
        function refresh() {
          return App.gate.load().then(function (r) {
            var hadCards = item.cardsDone, wasRead = item.read;
            items = App.gate.status(r); item = items[index]; draw();
            show(!wasRead && item.read && !item.cardsDone ? "cards" : !hadCards && item.cardsDone ? "quiz" : tab);
          });
        }
        $$("[data-tab]").forEach(function (b) { b.onclick = function () { show(b.dataset.tab); }; });
        $("#mark").onclick = function () {
          this.disabled = true;
          API.create("learned", { studentId: me, lessonId: l.id }).then(function () { App.toast("Đã lưu tiến độ."); refresh(); });
        };
        if (l.sim === "fbd") FBD.mount($("#stage")); else Sim.mount($("#stage"), l.sim);
        if (App.predict) App.predict($("#predict"), l.sim, $("#stage"));
        $("#predict").hidden = !$("#predict").innerHTML;
        draw(); show("read");
        App.mascot("Chào bạn! Đọc bài giảng trước, rồi mình cùng làm thí nghiệm nhé.");
      });
    });

    /* Quang học và sóng theo từng bước */
    var step = 0;
    var STEPS = ["Bước 1: Tia tới đi trong không khí và đến mặt phân cách.", "Bước 2: Kẻ pháp tuyến vuông góc mặt phân cách, đo góc tới i.", "Bước 3: Một phần ánh sáng phản xạ, góc phản xạ bằng góc tới.", "Bước 4: Phần còn lại khúc xạ: n1.sin i = n2.sin r.", "Bước 5: Hai nguồn sóng kết hợp giao thoa: vân sáng tối xen kẽ."];
    var cv = $("#wave"), c = cv.getContext("2d");
    function drawStep() {
      var i = Number($("#angle").value) * Math.PI / 180, r = Math.asin(Math.sin(i) / 1.5), L = 140;
      c.fillStyle = "#0b3b8c"; c.fillRect(0, 0, 700, 300);
      function seg(x1, y1, x2, y2, col) { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
      if (step < 4) {
        c.fillStyle = "rgba(56,130,246,.35)"; c.fillRect(0, 150, 700, 150);
        seg(350 - L * Math.sin(i), 150 - L * Math.cos(i), 350, 150, "#ff5d8f");
        if (step >= 1) { c.setLineDash([6, 6]); seg(350, 10, 350, 290, "#aab3dc"); c.setLineDash([]); }
        if (step >= 2) seg(350, 150, 350 + L * Math.sin(i), 150 - L * Math.cos(i), "#ffd166");
        if (step >= 3) seg(350, 150, 350 + L * Math.sin(r), 150 + L * Math.cos(r), "#8be9fd");
      } else {
        var gap = 40 + Number($("#angle").value); /* thanh trượt đổi khoảng cách hai nguồn */
        for (var x = 0; x < 700; x += 4) for (var y = 0; y < 300; y += 4) {
          var d1 = Math.hypot(x - 350 + gap / 2, y), d2 = Math.hypot(x - 350 - gap / 2, y);
          var amp = Math.abs(Math.cos(Math.PI * (d1 - d2) / 30));
          c.fillStyle = "rgb(" + Math.round(40 + 215 * amp) + "," + Math.round(40 + 180 * amp) + ",90)"; c.fillRect(x, y, 4, 4);
        }
      }
      $("#step-text").textContent = STEPS[step];
      $("#angle-label").textContent = step < 4 ? "Góc tới (°)" : "Khoảng cách hai nguồn";
      $("#prev").disabled = step === 0; $("#next").disabled = step === STEPS.length - 1;
    }
    $("#prev").onclick = function () { step--; drawStep(); };
    $("#next").onclick = function () { step++; drawStep(); };
    $("#angle").oninput = drawStep; drawStep();
  }

  /* ---------- Thí nghiệm ảo: chạy (R), lưu kết quả (C), ghi chú (U) ---------- */
  if (page === "simulation") {
    var sims = [], run, chosen;
    var results = function () {
      return App.loadInto($("#results"), function () {
        return API.list("results").then(function (rows) {
          rows = rows.filter(function (r) { return r.studentId === me; });
          $("#results").innerHTML = App.table([
            ["Thí nghiệm", function (r) { return esc(r.title); }],
            ["Tham số", function (r) { return esc(r.params); }],
            ["Kết quả", function (r) { return esc(r.output); }],
            ["Ghi chú", function (r) { return esc(r.note || "-"); }],
            ["Thao tác", function (r) { return '<button type="button" class="btn small" data-note="' + r.id + '">Sửa ghi chú</button>'; }]
          ], rows);
          $$("[data-note]").forEach(function (b) {
            b.onclick = function () {
              var row = rows.find(function (r) { return r.id === Number(b.dataset.note); });
              App.formDialog("Ghi chú kết quả", [{ name: "note", label: "Ghi chú", type: "textarea", required: true }], row, function (d) {
                return API.update("results", row.id, d).then(function () { App.toast("Đã cập nhật ghi chú."); results(); });
              });
            };
          });
        });
      });
    };
    var open = function () {
      chosen = sims.find(function (s) { return s.id === Number($("#pick").value); });
      if (run) run.stop();
      $("#desc").textContent = chosen.description;
      run = Sim.mount($("#stage"), chosen.type, chosen.params);
    };
    App.loadInto($("#stage"), function () {
      return API.list("simulations").then(function (rows) {
        sims = rows.filter(function (s) { return s.status === "active"; });
        if (!sims.length) { $("#stage").innerHTML = App.empty("Chưa có thí nghiệm."); $("#save").disabled = true; return; }
        sims.forEach(function (s) { $("#pick").add(new Option(s.title, s.id)); });
        var wanted = sims.find(function (s) { return s.type === new URLSearchParams(location.search).get("sim"); });
        if (wanted) $("#pick").value = wanted.id;
        $("#pick").onchange = open; open();
      });
    });
    $("#save").onclick = function () {
      var btn = this, p = run.params();
      btn.disabled = true;
      API.create("results", {
        studentId: me, title: chosen.title, note: "",
        params: Object.keys(p).map(function (k) { return k + " = " + p[k]; }).join(", "),
        output: run.info().map(function (i) { return i[0] + ": " + i[1]; }).join("; ")
      }).then(function () { btn.disabled = false; App.toast("Đã lưu kết quả đo."); results(); });
    };
    results();
  }

  /* ---------- Bài tập, free-body, flashcard ---------- */
  if (page === "practice") {
    var list = function () {
      return App.loadInto($("#exercises"), function () {
        return App.gate.load().then(function (all) {
          var res = [all[2], all[3]];
          var ready = App.gate.status(all).filter(function (it) { return it.unlocked && it.read && it.cardsDone; }).map(function (it) { return it.lesson.id; });
          var rows = res[0].filter(function (a) { return a.status === "active" && ready.indexOf(a.lessonId) > -1; });
          $("#exercises").innerHTML = rows.length ? rows.map(function (a) {
            var sub = res[1].filter(function (s) { return s.studentId === me && s.kind === "assignment" && s.refId === a.id; }).pop();
            return '<form class="card" data-id="' + a.id + '" novalidate><h3>' + esc(a.title) + "</h3><p>" + App.badge(a.difficulty) + " Hạn: " + esc(a.due) + " " + (sub ? App.badge(sub.status) + (sub.score != null ? " Điểm: " + sub.score : "") : "") +
              "</p><p>" + esc(a.prompt) + "</p><label>Đáp số (" + esc(a.unit) + ')<input name="answer" inputmode="decimal" autocomplete="off"></label><p class="form-error" role="alert"></p><button class="btn">Nộp bài</button>' +
              (sub ? '<details><summary>Lời giải từng bước</summary><ol>' + (a.steps || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></details>" : "") +
              (sub && sub.feedback ? "<p><b>Nhận xét:</b> " + esc(sub.feedback) + "</p>" : "") + "</form>";
          }).join("") : '<p class="state">🔒 Chưa có bài tập nào được mở. Hãy <a href="lesson-view.html">đọc bài và ôn flashcard</a> trước.</p>';
          $$("#exercises form").forEach(function (f) {
            f.onsubmit = function (e) {
              e.preventDefault();
              var v = f.elements.answer.value.trim().replace(",", ".");
              if (v === "" || isNaN(Number(v))) { $(".form-error", f).textContent = "Hãy nhập một số."; return; }
              $("button", f).disabled = true;
              API.create("submissions", { studentId: me, kind: "assignment", refId: Number(f.dataset.id), answer: v, score: null, status: "pending", feedback: "", createdAt: today() })
                .then(function () { App.toast("Đã nộp, đang chờ giảng viên chấm."); list(); });
            };
          });
        });
      });
    };
    list();
    FBD.mount($("#fbd"));

    var CARDS = [["Định luật II Newton?", "F = m.a"], ["Định luật Ohm?", "I = U / R"], ["Động năng?", "Wđ = m.v² / 2"], ["Thế năng trọng trường?", "Wt = m.g.h"], ["Bảo toàn cơ năng?", "Wđ + Wt = hằng số (khi chỉ có lực thế)"], ["Chu kì con lắc đơn?", "T = 2π.√(l/g)"], ["Định luật khúc xạ?", "n1.sin i = n2.sin r"]];
    var k = 0, back = false;
    var card = function () { $("#flash").textContent = CARDS[k][back ? 1 : 0]; $("#flash").classList.toggle("back", back); $("#count").textContent = (k + 1) + "/" + CARDS.length; };
    $("#flash").onclick = function () { back = !back; card(); };
    $("#card-next").onclick = function () { k = (k + 1) % CARDS.length; back = false; card(); };
    $("#card-prev").onclick = function () { k = (k + CARDS.length - 1) % CARDS.length; back = false; card(); };
    card();
    API.list("flashcards").then(function (rows) { /* thêm thẻ của giảng viên */
      rows.filter(function (c) { return c.status === "active"; }).forEach(function (c) { CARDS.push([c.front, c.back]); });
      card();
    }).catch(function () { App.toast("Không tải được thẻ của giảng viên.", "error"); });

    API.list("questions").then(function (qs) {
      qs = qs.filter(function (q) { return q.status === "active"; });
      var ask = function () {
        if (!qs.length) { $("#quiz").innerHTML = App.empty("Chưa có câu hỏi."); return; }
        var q = qs[Math.floor(Math.random() * qs.length)];
        $("#quiz").innerHTML = "<p><b>" + esc(q.text) + "</b></p>" + q.options.map(function (o, i) { return '<button type="button" class="chip" data-i="' + i + '">' + esc(o) + "</button> "; }).join("") + '<p role="status" id="quiz-result"></p><button type="button" class="btn ghost" id="quiz-next">Câu khác</button>';
        $$("#quiz [data-i]").forEach(function (b) {
          b.onclick = function () { if (Number(b.dataset.i) === q.answer) { App.confetti(); App.award("quiz"); }
            else if (App.mistake) App.mistake({ id: "q" + q.id, text: q.text, options: q.options, answer: q.answer, explain: q.explain });
            App.mascot(Number(b.dataset.i) === q.answer ? "Chuẩn luôn! 🚀" : "Chưa đúng, đọc giải thích bên dưới nhé.");
            $("#quiz-result").textContent = (Number(b.dataset.i) === q.answer ? "✓ Đúng. " : "✗ Chưa đúng. ") + q.explain; };
        });
        $("#quiz-next").onclick = ask;
      };
      ask();
    }).catch(function (e) { $("#quiz").textContent = e.message; });
  }

  /* ---------- Làm đề kiểm tra có đồng hồ ---------- */
  if (page === "exam") {
    var timer;
    var menu = function () {
      clearInterval(timer);
      App.loadInto($("#exam"), function () {
        return Promise.all([API.list("exams"), API.list("questions")]).then(function (res) {
          var exams = res[0];
          $("#exam").innerHTML = exams.length ? '<div class="grid">' + exams.map(function (x) {
            return '<article class="card"><h2>' + esc(x.title) + "</h2><p>" + x.questionIds.length + " câu · " + x.minutes + " phút " + App.badge(x.status) + '</p><button type="button" class="btn" data-id="' + x.id + '"' + (x.status !== "active" ? " disabled" : "") + ">Bắt đầu</button></article>";
          }).join("") + "</div>" : App.empty("Chưa có đề kiểm tra.");
          $$("#exam [data-id]").forEach(function (b) {
            b.onclick = function () {
              var exam = exams.find(function (x) { return x.id === Number(b.dataset.id); });
              start(exam, exam.questionIds.map(function (id) { return res[1].find(function (q) { return q.id === id; }); }).filter(Boolean));
            };
          });
        });
      });
    };
    var start = function (exam, qs) {
      var end = Date.now() + exam.minutes * 60000, sent = false;
      $("#exam").innerHTML = "<h2>" + esc(exam.title) + '</h2><p class="stat">Thời gian còn lại<strong id="clock"></strong></p><form id="paper">' + qs.map(function (q, n) {
        return "<fieldset><legend>Câu " + (n + 1) + ": " + esc(q.text) + "</legend>" + q.options.map(function (o, i) { return '<label><input type="radio" name="q' + q.id + '" value="' + i + '">' + esc(o) + "</label>"; }).join("") + "</fieldset>";
      }).join("") + '<p class="form-error" role="alert"></p><button class="btn">Nộp bài</button></form>';
      var form = $("#paper"), warned = false;
      function chosen(q) { var el = form.querySelector('input[name="q' + q.id + '"]:checked'); return el ? Number(el.value) : -1; }
      function submit() {
        if (sent) return;
        sent = true; clearInterval(timer);
        var wrong = qs.filter(function (q) { return chosen(q) !== q.answer; });
        if (App.mistake) wrong.forEach(function (q) { App.mistake({ id: "q" + q.id, text: q.text, options: q.options, answer: q.answer, explain: q.explain }); });
        var score = Math.round((qs.length - wrong.length) / qs.length * 100) / 10;
        var review = qs.map(function (q) {
          return '<div class="card"><p><b>' + esc(q.text) + "</b></p><p>" + (chosen(q) === q.answer ? "✓ Đúng" : "✗ Sai. Đáp án: " + esc(q.options[q.answer])) + "</p><p>" + esc(q.explain) + "</p></div>";
        }).join("");
        $("#exam").innerHTML = '<p class="state loading">Đang nộp bài…</p>';
        API.create("submissions", { studentId: me, kind: "exam", refId: exam.id, answer: "", score: score, status: "graded", feedback: "", wrong: wrong.map(function (q) { return q.id; }), createdAt: today() })
          .then(function () {
            $("#exam").innerHTML = "<h2>Kết quả: " + score + "/10</h2>" + review + '<button type="button" class="btn" id="again">Về danh sách đề</button>';
            $("#again").onclick = menu; App.toast("Đã nộp bài.");
          });
      }
      form.onsubmit = function (e) {
        e.preventDefault();
        var left = qs.filter(function (q) { return chosen(q) < 0; }).length;
        if (left && !warned) { warned = true; $(".form-error", form).textContent = "Còn " + left + " câu chưa làm. Bấm Nộp bài lần nữa để xác nhận."; return; }
        submit();
      };
      function tick() {
        if (!$("#clock")) return clearInterval(timer);
        var s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        $("#clock").textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
        if (s === 0) submit();
      }
      timer = setInterval(tick, 500); tick();
    };
    menu();
  }

  /* ---------- Bảng điểm và tiến độ ---------- */
  if (page === "progress") {
    App.loadInto($("#progress"), function () {
      return Promise.all([API.list("submissions"), API.list("learned"), API.list("lessons"), API.list("chapters"), API.list("assignments"), API.list("exams")]).then(function (r) {
        var subs = r[0].filter(function (s) { return s.studentId === me; });
        var learned = r[1].filter(function (x) { return x.studentId === me; }).map(function (x) { return x.lessonId; });
        var scored = subs.filter(function (s) { return s.score != null && s.status !== "disabled"; });
        var avg = scored.length ? (scored.reduce(function (a, s) { return a + s.score; }, 0) / scored.length).toFixed(1) : "-";
        var name = function (s) { var x = (s.kind === "exam" ? r[5] : r[4]).find(function (i) { return i.id === s.refId; }); return x ? x.title : "(đã xoá)"; };
        $("#progress").innerHTML = '<div class="readout"><div class="stat">Điểm trung bình<strong>' + avg + '</strong></div><div class="stat">Lượt nộp<strong>' + subs.length + '</strong></div><div class="stat">Bài đã học<strong>' + learned.length + "</strong></div></div><h2>Tiến độ theo chương</h2>" +
          r[3].filter(function (c) { return c.status === "active"; }).map(function (c) {
            var ls = r[2].filter(function (l) { return l.chapterId === c.id && l.status === "published"; });
            var done = ls.filter(function (l) { return learned.indexOf(l.id) > -1; }).length;
            var pc = ls.length ? Math.round(done / ls.length * 100) : 0;
            return "<p>" + esc(c.title) + ": " + done + "/" + ls.length + ' bài</p><div class="bar" role="progressbar" aria-label="' + esc(c.title) + '" aria-valuenow="' + pc + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pc + '%"></span></div>';
          }).join("") + "<h2>Lịch sử nộp bài</h2>" + App.table([
            ["Ngày", function (s) { return esc(s.createdAt); }], ["Nội dung", function (s) { return esc(name(s)); }],
            ["Điểm", function (s) { return s.score == null ? "-" : s.score; }], ["Trạng thái", function (s) { return App.badge(s.status); }],
            ["Nhận xét", function (s) { return esc(s.feedback || "-"); }]
          ], subs.slice().reverse());
      });
    });
  }
})();
