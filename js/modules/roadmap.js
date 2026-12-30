/* Lộ trình học: mỗi chặng tròn là một bài, xong chặng trước mới mở chặng sau. */
(function () {
  if (!App.ready) return;
  var $ = App.$, $$ = App.$$, esc = App.esc, me = App.user.id, box = $("#roadmap");

  App.loadInto(box, function () {
    return Promise.all([App.gate.load(), API.list("chapters")]).then(function (res) {
      var items = App.gate.status(res[0]);
      if (!items.length) { box.innerHTML = App.empty("Chưa có bài giảng được xuất bản."); return; }
      var done = items.filter(function (it) { return it.done; }).length;
      var now = items.find(function (it) { return it.unlocked && !it.done; });
      var current = now || items[items.length - 1];
      var chapter = res[1].find(function (c) { return c.id === current.lesson.chapterId; });
      var fun = App.store("physicssim_fun_" + me) || {};
      var xp = Object.keys(App.store("physicssim_xp_" + me) || {}).length * 10 + done * 50;
      var percent = Math.round(done * 100 / items.length);
      var seenKey = "physicssim_road_" + me; /* lần trước đã xong mấy bài, XP bao nhiêu */
      var seen = App.store(seenKey) || { done: done, xp: xp };

      /* Vị trí các hành tinh: ngoằn ngoèo từ trên xuống */
      var XS = [130, 420, 200, 450], COLORS = ["#f97373", "#fbbf24", "#a78bfa", "#34d399", "#38bdf8", "#fb7ab8"];
      var pos = items.map(function (it, i) { return [XS[i % 4], 90 + i * 140]; });
      var height = 140 * items.length + 50;
      var stars = "";
      for (var k = 0; k < items.length * 18; k++) stars += '<circle class="star" cx="' + (k * 137) % 600 + '" cy="' + (k * 89) % height + '" r="' + (k % 7 ? 1 : 2) + '" style="animation-delay:' + (k % 9) / 4 + 's"/>';
      var segs = pos.slice(1).map(function (b, i) {
        var a = pos[i], m = (a[1] + b[1]) / 2;
        return '<path class="route' + (i < done ? " passed" : "") + '" d="M' + a[0] + " " + a[1] + "C" + a[0] + " " + m + " " + b[0] + " " + m + " " + b[0] + " " + b[1] + '"/>';
      }).join("");
      var planets = items.map(function (it, i) {
        var x = pos[i][0], y = pos[i][1], left = x > 300, tx = left ? x - 62 : x + 62;
        var note = it.done ? "Đã hoàn thành" : it === now ? "Đang học" : "Chưa mở khoá";
        var title = it.lesson.title.length > 28 ? it.lesson.title.slice(0, 27) + "…" : it.lesson.title;
        return '<g class="planet ' + (it.done ? "done" : it === now ? "now" : "locked") + '" role="button" tabindex="0" data-i="' + i + '" aria-label="Bài ' + (i + 1) + ": " + esc(it.lesson.title) + ", " + note + '">' +
          '<circle cx="' + x + '" cy="' + y + '" r="34" fill="' + (it.unlocked ? COLORS[i % COLORS.length] : "#3c568f") + '"/>' +
          '<ellipse class="ring" cx="' + x + '" cy="' + y + '" rx="50" ry="12" transform="rotate(-18 ' + x + " " + y + ')"/>' +
          '<text class="num" x="' + x + '" y="' + (y + 7) + '" text-anchor="middle">' + (it.done ? "✓" : it.unlocked ? i + 1 : "🔒") + "</text>" +
          '<text class="small" x="' + tx + '" y="' + (y - 6) + '" text-anchor="' + (left ? "end" : "start") + '">Bài ' + (i + 1) + " · " + note + "</text>" +
          '<text class="title" x="' + tx + '" y="' + (y + 16) + '" text-anchor="' + (left ? "end" : "start") + '">' + esc(title) + "</text></g>";
      }).join("");

      box.innerHTML = '<div class="map"><div><div class="banner"><span>' + esc(chapter ? chapter.title || chapter.name : "Vật lý đại cương") + "</span><h2>" +
        (now ? esc(now.lesson.title) : "Bạn đã hoàn thành lộ trình 🎉") + '</h2></div><div class="space"><svg viewBox="0 0 600 ' + height + '" aria-label="Lộ trình qua các hành tinh">' +
        stars + segs + planets + '<g id="ship"><path class="flame" d="M-8 -2Q0 30 8 -2Z"/>' + App.astro.replace("<svg ", '<svg x="-26" y="-56" width="52" height="58" ') + '</g><g id="bits"></g></svg></div>' +
        (done ? '<p><button type="button" class="btn" id="replay">🚀 Xem lại chuyến bay</button></p>' : "") + "</div>" +
        '<aside><div class="score"><span class="fire">🔥 Chuỗi ' + (fun.streak || 1) + ' ngày</span><span class="xp" id="xp">' + seen.xp + " XP</span></div>" +
        '<div class="card"><h3>Tiến độ lộ trình</h3><p>Đã xong ' + done + "/" + items.length + ' bài</p><div class="bar"><span style="width:' + percent + '%"></span></div>' +
        (done === items.length ? '<a class="btn" href="my-progress.html">Nhận chứng nhận</a>' : "") + "</div>" +
        '<div class="card"><h3>🕵️ Phá án vật lý</h3><p>Tìm manh mối, dùng công thức để lật tẩy lời khai.</p><a class="btn green" href="detective.html">Nhận vụ án</a></div>' +
        '<div class="card"><h3>Thử thách bắn trúng đích</h3><p>Chọn góc và vận tốc để quả bóng rơi đúng cờ.</p><a class="btn green" href="simulation.html#game">Chơi ngay</a></div>' +
        '</aside></div>';

      /* ----- Phi hành gia bay ----- */
      var ship = $("#ship"), bitsBox = $("#bits"), routes = $$(".route", box), flame = $(".flame", box);
      var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      var last = items.length - 1;
      var here = now ? items.indexOf(now) : last, flying = false, bits = [];
      function place(x, y) { ship.setAttribute("transform", "translate(" + x + "," + (y - 36) + ")"); }
      function burst(i) { /* pháo sáng quanh hành tinh i */
        if (reduce) return;
        for (var n = 0; n < 40; n++) {
          var e = document.createElementNS("http://www.w3.org/2000/svg", "circle"), ang = Math.random() * 6.28, sp = 2 + Math.random() * 4;
          e.setAttribute("r", 2 + Math.random() * 3); e.setAttribute("fill", COLORS[n % COLORS.length]); bitsBox.appendChild(e);
          bits.push({ e: e, x: pos[i][0], y: pos[i][1], vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 2, life: 55 });
        }
        if (bits.length === 40) requestAnimationFrame(spark);
      }
      function spark() {
        bits = bits.filter(function (b) {
          b.x += b.vx; b.y += b.vy; b.vy += 0.12; b.life--;
          if (b.life <= 0) { b.e.remove(); return false; }
          b.e.setAttribute("cx", b.x); b.e.setAttribute("cy", b.y); b.e.setAttribute("opacity", Math.min(1, b.life / 25)); return true;
        });
        if (bits.length) requestAnimationFrame(spark);
      }
      /* bay dọc đường từ hành tinh from tới to (cả hai chiều), xong thì gọi then */
      function fly(from, to, then) {
        if (from === to || reduce) { here = to; place(pos[to][0], pos[to][1]); if (then) then(); return; }
        flying = true; flame.style.display = "block";
        var step = to > from ? 1 : -1, i = from, start = null;
        var time = Math.max(500, 1400 / Math.abs(to - from));
        function frame(t) {
          if (start === null) start = t;
          var k = Math.min(1, (t - start) / time), route = routes[step > 0 ? i : i - 1], len = route.getTotalLength();
          var pt = route.getPointAtLength((step > 0 ? k : 1 - k) * len);
          place(pt.x, pt.y);
          if (k < 1) return requestAnimationFrame(frame);
          i += step; start = null;
          if (i !== to) return requestAnimationFrame(frame);
          flying = false; here = to; flame.style.display = "none"; if (then) then();
        }
        requestAnimationFrame(frame);
      }
      function countXp(from) {
        var v = from, el = $("#xp");
        if (reduce || from >= xp) { el.textContent = xp + " XP"; return; }
        (function up() { v = Math.min(xp, v + 2); el.textContent = v + " XP"; if (v < xp) requestAnimationFrame(up); })();
      }
      function arrive(from) { /* hiệu ứng khi vừa mở khoá bài mới */
        place(pos[from][0], pos[from][1]); here = from;
        burst(from);
        fly(from, now ? items.indexOf(now) : last, function () {
          burst(here);
          App.toast(now ? "Đã mở khoá: " + now.lesson.title : "Bạn đã chinh phục cả lộ trình!");
        });
      }

      App.mascot(now ? "Chặng tiếp theo: " + now.lesson.title + ". Bấm vào hành tinh đang phát sáng nhé!" : "Bạn đã chinh phục cả lộ trình!");
      if (done > seen.done) { arrive(Math.min(seen.done, last)); countXp(seen.xp); }
      else { place(pos[here][0], pos[here][1]); countXp(seen.xp); }
      App.store(seenKey, { done: done, xp: xp });
      if ($("#replay")) $("#replay").onclick = function () { if (!flying) arrive(0); };

      $$(".planet", box).forEach(function (g) {
        function go() {
          var i = Number(g.dataset.i), it = items[i];
          if (flying) return;
          if (!it.unlocked) { App.toast("Hãy hoàn thành bài " + i + " trước nhé.", "error"); return; }
          fly(here, i, function () { burst(i); setTimeout(function () { location.href = "lesson-view.html?lesson=" + it.lesson.id; }, reduce ? 0 : 450); });
        }
        g.onclick = go;
        g.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
      });
      window.onpageshow = function (e) { if (e.persisted) location.reload(); }; /* bấm Quay lại thì vẽ mới */
    });
  });
})();
