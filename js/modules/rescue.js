/* Nhiệm vụ cứu phi hành gia: ném phao đúng chỗ trên từng hành tinh, qua màn trước mới mở màn sau. */
(function () {
  if (!App.ready || !App.$("#rescue")) return;
  var $ = App.$, $$ = App.$$, key = "physicssim_rescue_" + App.user.id;
  var LEVELS = [
    { planet: "earth", name: "Trái Đất", g: 9.8, target: 60 },
    { planet: "mars", name: "Sao Hoả", g: 3.72, target: 100 },
    { planet: "moon", name: "Mặt Trăng", g: 1.62, target: 140 }
  ];
  var run;
  function passed() { return App.store(key) || 0; }

  function menu(current) {
    $("#rescue-levels").innerHTML = LEVELS.map(function (l, i) {
      var locked = i > passed();
      return '<button type="button" class="chip" data-level="' + i + '" aria-pressed="' + (i === current) + '"' + (locked ? " disabled" : "") + ">" +
        (locked ? "🔒 " : i < passed() ? "✅ " : "") + "Màn " + (i + 1) + ": " + l.name + "</button>";
    }).join("");
    $$("[data-level]").forEach(function (b) { b.onclick = function () { start(Number(b.dataset.level)); }; });
  }

  function start(i) {
    var level = LEVELS[i], tries = 0;
    if (run) run.stop();
    menu(i);
    run = Sim.mount($("#rescue-stage"), "projectile", { angle: 30, speed: 15, target: level.target, planet: level.planet, rescue: true }, function () {
      var p = run.params(), off = p.speed * p.speed * Math.sin(2 * p.angle * Math.PI / 180) / level.g - level.target;
      tries++;
      if (Math.abs(off) <= 3) {
        if (passed() <= i) App.store(key, i + 1);
        menu(i);
        $("#rescue-result").textContent = i === LEVELS.length - 1 ? "🏆 Bạn đã cứu được tất cả phi hành gia!" : "🎉 Cứu được rồi! Màn tiếp theo đã mở.";
        App.confetti();
        return;
      }
      $("#rescue-result").textContent = "Lần " + tries + ": " + (off < 0 ? "phao rơi thiếu " : "phao bay quá ") + Math.abs(off).toFixed(1) + " m." +
        (tries >= 2 ? " Gợi ý: tầm xa = v² × sin(2 × góc) / g." : "");
    });
    $("#rescue-stage .play").textContent = "🚀 Ném phao";
    $("#rescue-goal").textContent = "Phi hành gia cách " + level.target + " m, g = " + String(level.g).replace(".", ",") + " m/s². Chỉnh góc và vận tốc rồi ném phao (sai số 3 m).";
    $("#rescue-result").textContent = "";
  }
  start(Math.min(passed(), LEVELS.length - 1));
})();
