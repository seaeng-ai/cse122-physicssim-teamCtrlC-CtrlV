/* Khoá bài theo thứ tự: đọc bài -> ôn flashcard -> làm đúng bài tập -> mở bài tiếp theo. */
(function () {
  if (!App.ready) return;
  var $ = App.$, esc = App.esc, me = App.user.id;
  var key = "physicssim_cards_" + me; /* bài nào đã ôn xong flashcard */

  /* Flashcard theo loại mô phỏng của bài */
  var CARDS = {
    fbd: [["Định luật I Newton?", "Hợp lực bằng 0 thì vật đứng yên hoặc chuyển động thẳng đều"], ["Định luật II Newton?", "F = m.a"], ["Định luật III Newton?", "Lực và phản lực: cùng phương, ngược chiều, bằng độ lớn"]],
    projectile: [["Phương ngang của ném xiên?", "Chuyển động đều: x = v0.cos(a).t"], ["Phương đứng của ném xiên?", "y = v0.sin(a).t - g.t²/2"], ["Tầm xa?", "L = v0².sin(2a)/g"]],
    pendulum: [["Chu kì con lắc đơn?", "T = 2π.√(l/g)"], ["Chu kì có phụ thuộc khối lượng không?", "Không"]],
    circuit: [["Định luật Ohm?", "I = U / R"], ["Điện trở nối tiếp?", "R = R1 + R2"], ["Công suất điện?", "P = U.I"]],
    refraction: [["Định luật khúc xạ?", "n1.sin i = n2.sin r"], ["Khi nào phản xạ toàn phần?", "n1 > n2 và i lớn hơn góc giới hạn"]]
  };

  function load() {
    return Promise.all([API.list("lessons"), API.list("learned"), API.list("assignments"), API.list("submissions"), API.list("flashcards")]);
  }

  /* Tính trạng thái từng bài, theo thứ tự chương rồi thứ tự bài */
  function status(r) {
    var cards = App.store(key) || {}, previousDone = true;
    return r[0].filter(function (l) { return l.status === "published"; })
      .sort(function (a, b) { return a.chapterId - b.chapterId || (a.order || 0) - (b.order || 0); })
      .map(function (l) {
        var read = r[1].some(function (x) { return x.studentId === me && x.lessonId === l.id; });
        var exercises = r[2].filter(function (a) { return a.lessonId === l.id && a.status === "active"; });
        var solved = exercises.filter(function (a) {
          return r[3].some(function (s) {
            return s.studentId === me && s.kind === "assignment" && s.refId === a.id && s.status !== "disabled" && Math.abs(Number(s.answer) - a.answer) < 0.05;
          });
        });
        /* thẻ có sẵn + thẻ giảng viên thêm cho bài này */
        var deck = (CARDS[l.sim] || []).concat(r[4].filter(function (c) { return c.lessonId === l.id && c.status === "active"; })
          .map(function (c) { return [c.front, c.back]; }));
        var cardsDone = !deck.length || !!cards[l.id];
        var item = { deck: deck, lesson: l, read: read, cardsDone: cardsDone, exercises: exercises, solved: solved.map(function (a) { return a.id; }),
          unlocked: previousDone, done: read && cardsDone && solved.length === exercises.length };
        previousDone = previousDone && item.done;
        return item;
      });
  }

  /* Flashcard thông minh: thẻ "Chưa nhớ" quay lại cuối hàng, đến khi nhớ hết mới xong.
     Có onDone thì phải nhớ hết mới bấm được nút đi tiếp; không có thì chỉ ôn lại. */
  function deck(box, list, button, onDone) {
    var queue = list.map(function (c, i) { return i; }), back = false, flipped = false;
    box.innerHTML = '<section class="card"><h2>' + (onDone ? "Bước 2: Ôn flashcard" : "Ôn lại flashcard") + '</h2><button type="button" class="flash"></button><p role="status" class="count"></p><div class="actions"><button type="button" class="btn ghost no">✗ Chưa nhớ</button><button type="button" class="btn yes">✓ Nhớ rồi</button>' +
      (onDone ? '<button type="button" class="btn go" disabled>' + button + "</button>" : '<button type="button" class="btn ghost again">Ôn từ đầu</button>') + "</div></section>";
    var card = $(".flash", box);
    function draw() {
      var finished = !queue.length;
      card.textContent = finished ? "🎉 Bạn đã nhớ hết bộ thẻ!" : list[queue[0]][back ? 1 : 0];
      card.classList.toggle("back", back);
      card.disabled = finished;
      $(".count", box).textContent = "Đã nhớ " + (list.length - queue.length) + "/" + list.length + (finished ? "" : " · bấm thẻ để lật rồi chọn");
      $(".no", box).disabled = $(".yes", box).disabled = finished || !flipped;
      if (onDone) $(".go", box).disabled = !finished;
    }
    function answer(remembered) {
      var i = queue.shift();
      if (!remembered) {
        queue.push(i);
        if (App.miss) App.miss(list[i][0], "Flashcard");
      }
      back = flipped = false; draw();
    }
    card.onclick = function () { back = !back; flipped = true; draw(); };
    $(".yes", box).onclick = function () { answer(true); };
    $(".no", box).onclick = function () { answer(false); };
    if (onDone) $(".go", box).onclick = onDone;
    else $(".again", box).onclick = function () { deck(box, list); };
    draw();
  }

  /* Vẽ phần flashcard và bài tập dưới bài học. onChange được gọi mỗi khi làm xong một bước. */
  function flow(box, item, next, onChange) {
    var l = item.lesson;
    if (!item.read) { box.innerHTML = '<p class="state">Đọc xong bài, bấm "Đánh dấu đã học" để mở flashcard.</p>'; return; }
    if (!item.cardsDone) {
      deck(box, item.deck, "Làm bài tập", function () {
        var data = App.store(key) || {}; data[l.id] = true; App.store(key, data); onChange();
      });
      return;
    }
    if (!item.done) {
      var a = item.exercises.find(function (x) { return item.solved.indexOf(x.id) < 0; }), wrong = 0;
      box.innerHTML = '<form class="card" novalidate><h2>Bước 3: Bài tập</h2><p>' + esc(a.prompt) + "</p><label>Đáp số (" + esc(a.unit) + ')<input name="answer" inputmode="decimal" autocomplete="off"></label><p class="form-error" role="alert"></p><div class="solution"></div><button class="btn">Nộp bài</button></form>';
      var form = $("form", box);
      form.onsubmit = function (e) {
        e.preventDefault();
        var v = form.elements.answer.value.trim().replace(",", ".");
        if (v === "" || isNaN(Number(v))) { $(".form-error", form).textContent = "Hãy nhập một số."; return; }
        if (Math.abs(Number(v) - a.answer) >= 0.05) {
          $(".form-error", form).textContent = "Chưa đúng, thử lại nhé.";
          App.mascot("Gần rồi! Gợi ý: " + ((a.steps || [])[0] || "xem lại công thức trong bài."));
          if (App.mistake) App.mistake({ id: "a" + a.id, text: a.prompt, unit: a.unit, answer: a.answer });
          if (++wrong >= 2) $(".solution", form).innerHTML = "<p><b>Lời giải tham khảo:</b></p><ol>" + (a.steps || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>";
          return;
        }
        $(".btn", form).disabled = true;
        API.create("submissions", { studentId: me, kind: "assignment", refId: a.id, answer: v, score: null, status: "pending", feedback: "", createdAt: new Date().toLocaleDateString("sv-SE") })
          .then(function () { App.toast("Đúng rồi!"); App.mascot("Tuyệt vời! Bạn làm đúng rồi. 🎉"); if (App.confetti) App.confetti(); onChange(); });
      };
      return;
    }
    box.innerHTML = '<div class="card"><h2>✅ Hoàn thành bài này</h2>' + (next ? "" : "<p>Bạn đã học hết các bài.</p>") +
      '<a class="btn" href="roadmap.html">🚀 ' + (next ? "Bay tới bài tiếp theo" : "Về lộ trình") + "</a></div>";
  }
  App.gate = { load: load, status: status, flow: flow, deck: deck };
})();
