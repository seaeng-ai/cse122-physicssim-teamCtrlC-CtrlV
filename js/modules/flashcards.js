/* Trang Flashcard: ôn thẻ ngay không cần đọc bài, và tự tạo thẻ riêng. */
(function () {
  if (!window.App || !App.ready) return;
  var $ = App.$, KEY = "physicssim_mycards_" + App.user.id;
  var FORMULAS = [["Định luật II Newton?", "F = m·a"], ["Định luật Ohm?", "I = U / R"], ["Động năng?", "Wđ = m·v² / 2"],
    ["Thế năng trọng trường?", "Wt = m·g·h"], ["Chu kì con lắc đơn?", "T = 2π·√(l/g)"], ["Định luật khúc xạ?", "n₁·sin i = n₂·sin r"]];
  var sets = [], mine = App.store(KEY) || [], queue = [], total = 0, back = false, flipped = false;

  function options(keep) {
    var all = [];
    sets.forEach(function (s) { all = all.concat(s.cards); });
    var list = [{ id: "all", name: "Tất cả", cards: all.concat(mine) }].concat(sets, [{ id: "mine", name: "Thẻ của tôi", cards: mine }]);
    $("#fc-set").innerHTML = list.map(function (s) {
      return '<option value="' + s.id + '">' + App.esc(s.name) + " (" + s.cards.length + " thẻ)</option>";
    }).join("");
    $("#fc-set").value = keep || "all";
    return list;
  }
  function start() {
    var id = $("#fc-set").value;
    var cards = (options(id).filter(function (s) { return s.id === id; })[0] || { cards: [] }).cards;
    queue = cards.slice().sort(function () { return Math.random() - 0.5; });
    total = queue.length; back = flipped = false; draw();
  }
  function draw() {
    var card = $("#fc-card"), c = queue[0];
    card.textContent = c ? c[back ? 1 : 0] : total ? "🎉 Bạn đã nhớ hết bộ thẻ!" : "Bộ này chưa có thẻ. Hãy tự tạo thẻ đầu tiên.";
    card.classList.toggle("back", back && !!c);
    card.disabled = !c;
    $("#fc-count").textContent = total ? "Đã nhớ " + (total - queue.length) + "/" + total + (c ? " · bấm thẻ để lật rồi chọn" : "") : "";
    $("#fc-yes").disabled = $("#fc-no").disabled = !c || !flipped;
  }
  function answer(remembered) {
    var c = queue.shift();
    if (!remembered) queue.push(c); /* chưa nhớ thì quay lại cuối hàng */
    back = flipped = false; draw();
  }
  function drawMine() {
    $("#fc-mine").innerHTML = App.table([
      ["Mặt trước", function (r) { return App.esc(r.card[0]); }],
      ["Mặt sau", function (r) { return App.esc(r.card[1]); }],
      ["", function (r) { return '<button type="button" class="btn small ghost" data-del="' + r.i + '">Xoá</button>'; }]
    ], mine.map(function (card, i) { return { card: card, i: i }; }));
    if (!mine.length) $("#fc-mine").innerHTML = App.empty("Bạn chưa tạo thẻ nào.");
    App.$$("#fc-mine [data-del]").forEach(function (b) {
      b.onclick = function () {
        if (!confirm("Xoá thẻ này?")) return;
        mine.splice(Number(b.dataset.del), 1); App.store(KEY, mine); drawMine(); start();
      };
    });
  }

  $("#fc-card").onclick = function () { back = !back; flipped = true; draw(); };
  $("#fc-yes").onclick = function () { answer(true); };
  $("#fc-no").onclick = function () { answer(false); };
  $("#fc-shuffle").onclick = start;
  $("#fc-set").onchange = start;
  $("#fc-form").onsubmit = function (e) {
    e.preventDefault();
    var front = $("#fc-front").value.trim(), end = $("#fc-back").value.trim();
    if (!front || !end) { App.toast("Vui lòng nhập cả hai mặt thẻ.", "error"); return; }
    mine.push([front, end]); App.store(KEY, mine);
    this.reset(); $("#fc-set").value = "mine"; drawMine(); start();
    App.toast("Đã thêm thẻ.");
  };

  sets = [{ id: "formula", name: "Công thức cơ bản", cards: FORMULAS }];
  options(); drawMine(); start();
  Promise.all([API.list("lessons"), API.list("flashcards")]).then(function (data) {
    data[0].forEach(function (lesson) {
      var cards = data[1].filter(function (c) { return c.status === "active" && c.lessonId === lesson.id; }).map(function (c) { return [c.front, c.back]; });
      if (cards.length) sets.push({ id: "l" + lesson.id, name: lesson.title, cards: cards });
    });
    options(); start();
  }).catch(function () { App.toast("Không tải được thẻ của giảng viên.", "error"); });
})();
