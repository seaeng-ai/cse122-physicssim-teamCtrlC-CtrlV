/* Phần thu hút người học: pháo giấy, huy hiệu, chuỗi ngày học. */
(function () {
  if (!App.ready) return;
  var BADGES = {
    target: ["🎯", "Xạ thủ", "Bắn trúng đích ở thử thách ném xiên"],
    fbd: ["🧲", "Bậc thầy lực", "Đặt đúng cả 4 lực trong biểu đồ lực"],
    quiz: ["⚡", "Nhanh trí", "Trả lời đúng một câu trắc nghiệm nhanh"],
    streak: ["🔥", "Chăm chỉ", "Học 3 ngày liên tiếp"]
  };
  var key = "physicssim_fun_" + App.user.id; /* mỗi người dùng một ngăn riêng */
  function read() { return App.store(key) || { badges: [], last: "", streak: 0 }; }

  function confetti() {
    var colors = ["#f43f5e", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7"];
    for (var i = 0; i < 60; i++) {
      var s = document.createElement("span");
      s.className = "confetti";
      s.style.left = Math.random() * 100 + "vw";
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = Math.random() * 0.5 + "s";
      s.setAttribute("aria-hidden", "true");
      document.body.appendChild(s);
      setTimeout(function (el) { el.remove(); }, 3000, s);
    }
  }
  function award(id) {
    var data = read();
    if (data.badges.indexOf(id) > -1) return;
    data.badges.push(id);
    App.store(key, data);
    App.toast("Bạn nhận huy hiệu " + BADGES[id][0] + " " + BADGES[id][1]);
  }
  /* Đổi ngày thành chữ dạng 2026-12-29 */
  function day(offset) { var d = new Date(); d.setDate(d.getDate() + offset); return d.toLocaleDateString("sv-SE"); }
  function visit() {
    var data = read(), today = day(0);
    if (data.last !== today) {
      data.streak = data.last === day(-1) ? data.streak + 1 : 1; /* hôm qua có học thì cộng 1, không thì đếm lại */
      data.last = today;
      App.store(key, data);
    }
    if (data.streak >= 3) award("streak");
  }
  App.confetti = confetti;
  App.award = award;
  visit();

  /* Bảng huy hiệu ở trang Tiến độ */
  var box = App.$("#badges");
  if (box) {
    var data = read();
    box.innerHTML = '<p class="stat">Chuỗi ngày học<strong>🔥 ' + data.streak + ' ngày</strong></p><div class="grid">' +
      Object.keys(BADGES).map(function (id) {
        var got = data.badges.indexOf(id) > -1, b = BADGES[id];
        return '<article class="card medal' + (got ? "" : " locked") + '"><p class="icon">' + b[0] + "</p><h3>" + b[1] + "</h3><p>" + b[2] + "</p><p><b>" + (got ? "Đã đạt" : "Chưa đạt") + "</b></p></article>";
      }).join("") + "</div>";
  }

  /* Thử thách "Bắn trúng đích" ở trang Thí nghiệm ảo */
  var game = App.$("#game");
  if (game) {
    var target, tries, run;
    var start = function () {
      target = 30 + Math.floor(Math.random() * 111); /* mục tiêu cách 30 đến 140 m */
      tries = 0;
      if (run) run.stop();
      run = Sim.mount(App.$("#game-stage"), "projectile", { angle: 30, speed: 20, target: target }, check);
      App.$("#game-stage .play").textContent = "🚀 Bắn";
      App.$("#game-goal").textContent = "Mục tiêu cách " + target + " m. Chỉnh góc và vận tốc rồi bấm Bắn (sai số cho phép 3 m).";
      App.$("#game-result").textContent = "";
    };
    var check = function () {
      var p = run.params();
      var range = p.speed * p.speed * Math.sin(2 * p.angle * Math.PI / 180) / 9.8;
      var off = range - target;
      tries++;
      if (Math.abs(off) <= 3) {
        App.$("#game-result").textContent = "🎉 Trúng đích sau " + tries + " lần bắn!";
        confetti(); award("target");
      } else {
        App.$("#game-result").textContent = "Lần " + tries + ": " + (off < 0 ? "còn thiếu " : "vượt quá ") + Math.abs(off).toFixed(1) + " m. Thử lại!";
      }
    };
    App.$("#game-new").onclick = start;
    start();
  }
})();
