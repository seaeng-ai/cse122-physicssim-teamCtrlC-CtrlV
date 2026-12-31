/* Bộ máy mô phỏng: mỗi loại thí nghiệm có tham số, công thức số liệu và hàm vẽ trên canvas 700x360. */
(function () {
  var G = 9.8, W = 700, H = 360;
  function rad(d) { return d * Math.PI / 180; }
  function f(n) { return (Math.round(n * 100) / 100).toLocaleString("vi-VN"); }
  function line(c, x1, y1, x2, y2, color, width) {
    c.strokeStyle = color; c.lineWidth = width || 2;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function dot(c, x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function glow(c, color, blur) { c.shadowColor = color; c.shadowBlur = blur; }
  function orb(c, x, y, r, color) { glow(c, color, 22); dot(c, x, y, r, color); c.shadowBlur = 0; dot(c, x - r / 3, y - r / 3, r / 3, "rgba(255,255,255,.75)"); }
  /* Mỗi hành tinh: trọng lực g (m/s²), màu trời và màu đất */
  var PLANETS = {
    earth: { name: "Trái Đất", g: 9.8, sky: ["#0b3b8c", "#0e86a8"], ground: "#0a5c56" },
    moon: { name: "Mặt Trăng", g: 1.62, sky: ["#05070f", "#2b3150"], ground: "#6b7280" },
    mars: { name: "Sao Hoả", g: 3.72, sky: ["#3f160f", "#b45a34"], ground: "#8a3b1f" },
    jupiter: { name: "Sao Mộc", g: 24.79, sky: ["#2e1b0c", "#a77a48"], ground: "#6f4f2e" }
  };
  function sky(c, planet) { /* nền trời đầy sao, đổi màu theo hành tinh */
    var colors = (PLANETS[planet] || PLANETS.earth).sky;
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, colors[0]); g.addColorStop(1, colors[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 60; i++) dot(c, (i * 137) % W, (i * 89) % (H - 60), i % 7 ? 1 : 1.8, "rgba(255,255,255,.55)");
  }
  function text(c, s, x, y) { c.fillStyle = "#eef1ff"; c.font = "15px system-ui"; c.fillText(s, x, y); }

  var TYPES = {
    projectile: {
      name: "Ném xiên",
      planets: true,
      graph: function (p) {
        var g = p.g || G, a = rad(p.angle), v = p.speed;
        return { end: 2 * v * Math.sin(a) / g || 1, names: ["Độ cao h (m)", "Vận tốc v (m/s)"], at: function (s) {
          return [v * Math.sin(a) * s - g * s * s / 2, Math.hypot(v * Math.cos(a), v * Math.sin(a) - g * s)];
        } };
      },
      rate: function (p) { return Math.max(1, 2 * p.speed * Math.sin(rad(p.angle)) / (p.g || G) / 5); }, /* bay quá lâu thì tua nhanh */
      params: [["angle", "Góc ném (°)", 0, 85, 1], ["speed", "Vận tốc đầu (m/s)", 5, 40, 1]],
      info: function (p) {
        var g = p.g || G, a = rad(p.angle), v = p.speed, T = 2 * v * Math.sin(a) / g;
        return [["Trọng lực g (m/s²)", f(g)], ["Thời gian bay (s)", f(T)], ["Tầm xa (m)", f(v * Math.cos(a) * T)], ["Độ cao cực đại (m)", f(Math.pow(v * Math.sin(a), 2) / (2 * g))]];
      },
      draw: function (c, p, t) {
        var g = p.g || G, a = rad(p.angle), v = p.speed, T = 2 * v * Math.sin(a) / g;
        var k = 3.8; /* 1 m = 3,8 px */
        if (!p.target) { /* thu nhỏ để cả đường bay ở đây và ở Trái Đất đều nằm trong khung */
          var low = Math.min(g, G);
          k = Math.min(k, 610 / Math.max(1, v * v * Math.sin(2 * a) / low), 270 / Math.max(1, Math.pow(v * Math.sin(a), 2) / (2 * low)));
        }
        function pos(s, grav) { return [30 + v * Math.cos(a) * s * k, 320 - (v * Math.sin(a) * s - (grav || g) * s * s / 2) * k]; }
        c.fillStyle = (PLANETS[p.planet] || PLANETS.earth).ground; c.fillRect(0, 320, W, 40); /* mặt đất hành tinh */
        if (!p.target && !p.rescue) { /* thước đo mét trên mặt đất */
          var steps = [1, 2, 5, 10, 20, 25, 50, 100], step = 100;
          for (var si = 0; si < steps.length; si++) if (steps[si] * k >= 45) { step = steps[si]; break; }
          c.font = "11px system-ui";
          for (var d = step; 30 + d * k <= W - 6; d += step) {
            var rx = 30 + d * k;
            line(c, rx, 316, rx, 330, "#8be9fd", 1.5);
            c.fillStyle = "rgba(191,233,255,.85)";
            c.fillText(f(d) + " m", rx + 3, 345);
          }
        }
        line(c, 0, 320, W, 320, "#8be9fd", 3);
        c.setLineDash([3, 8]);
        for (var s = 0; !p.rescue && !p.target && s < T; s += T / 60) { var q = pos(s), n = pos(Math.min(s + T / 60, T)); line(c, q[0], q[1], n[0], n[1], "rgba(139,233,253,.45)"); }
        c.setLineDash([]);
        if (!p.rescue && g !== G && T > 0) { /* đường bay mờ của cùng cú ném trên Trái Đất */
          var TE = 2 * v * Math.sin(a) / G;
          c.setLineDash([8, 6]);
          c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(30, 320);
          for (var u = 1; u <= 40; u++) { var e = pos(TE * u / 40, G); c.lineTo(e[0], e[1]); }
          c.stroke();
          c.setLineDash([]);
          text(c, "Nét đứt: Trái Đất " + f(v * Math.cos(a) * TE) + " m", 420, 24);
        }
        if (p.rescue) { /* phi hành gia đang chờ phao */
          var ax = 30 + p.target * k;
          c.fillStyle = "#eef1ff"; c.fillRect(ax - 11, 292, 22, 24); c.fillRect(ax - 10, 312, 8, 10); c.fillRect(ax + 2, 312, 8, 10);
          dot(c, ax, 283, 15, "#eef1ff"); dot(c, ax, 283, 9, "#1b1f52"); dot(c, ax, 303, 4, "#ff7eb6");
          line(c, ax - 11, 298, ax - 24, 280, "#eef1ff", 6);
        } else if (p.target) { /* lá cờ đánh dấu đích */
          var tx = 30 + p.target * k;
          line(c, tx, 320, tx, 270, "#eef1ff", 3); c.fillStyle = "#ff7eb6"; c.fillRect(tx, 270, 30, 19);
          line(c, tx - 3 * k, 322, tx + 3 * k, 322, "#ff7eb6", 7);
        }
        var now = Math.min(t, T), b = pos(now);
        for (var j = 14; j > 0; j--) { /* vệt lửa phía sau đạn */
          var back = now - j * 0.05 * Math.max(1, T / 5);
          if (back > 0) { var tail = pos(back); dot(c, tail[0], tail[1], 8 - j / 2, "rgba(255,190,90," + (1 - j / 15) + ")"); }
        }
        /* khẩu pháo xoay theo góc ném */
        line(c, 30, 320, 30 + 46 * Math.cos(a), 320 - 46 * Math.sin(a), "#a78bfa", 17);
        orb(c, 30, 320, 17, "#6d4aff");
        orb(c, b[0], b[1], 10, "#ffd166");
        if (t >= T && T > 0) { /* nổ khi chạm đất */
          var hit = p.target && Math.abs(v * Math.cos(a) * T - p.target) <= 3;
          glow(c, "#ffd166", 16);
          for (var m = 0; m < 14; m++) {
            var ang = Math.PI * m / 13, r1 = hit ? 62 : 34;
            line(c, b[0] + 14 * Math.cos(ang), 318 - 14 * Math.sin(ang), b[0] + r1 * Math.cos(ang), 318 - r1 * Math.sin(ang), m % 2 ? "#ffd166" : "#ff7eb6", 3);
          }
          c.shadowBlur = 0;
        }
        text(c, "t = " + f(now) + " s   x = " + f(v * Math.cos(a) * now) + " m" + (T > 5 ? "   (tua nhanh ×" + f(T / 5) + ")" : ""), 20, 24);
        return t >= T; /* true = đã xong */
      }
    },
    pendulum: {
      name: "Con lắc đơn",
      planets: true,
      graph: function (p) {
        var w = Math.sqrt((p.g || G) / p.length), A = p.amplitude;
        return { end: 4 * Math.PI / w, repeat: true, names: ["Góc lệch (°)", "Tốc độ góc (°/s)"], at: function (s) {
          return [A * Math.cos(w * s), -A * w * Math.sin(w * s)];
        } };
      },
      params: [["length", "Chiều dài dây (m)", 0.5, 2.5, 0.1], ["amplitude", "Biên độ góc (°)", 5, 40, 1]],
      info: function (p) { var g = p.g || G, T = 2 * Math.PI * Math.sqrt(p.length / g); return [["Trọng lực g (m/s²)", f(g)], ["Chu kì (s)", f(T)], ["Tần số (Hz)", f(1 / T)]]; },
      draw: function (c, p, t) {
        var theta = rad(p.amplitude) * Math.cos(Math.sqrt((p.g || G) / p.length) * t), L = p.length * 115;
        var x = 350 + L * Math.sin(theta), y = 30 + L * Math.cos(theta);
        var swing = rad(p.amplitude);
        c.strokeStyle = "rgba(167,139,250,.4)"; c.setLineDash([3, 8]); c.beginPath(); c.arc(350, 30, L, Math.PI / 2 - swing, Math.PI / 2 + swing); c.stroke(); c.setLineDash([]);
        line(c, 260, 30, 440, 30, "#8be9fd", 6); line(c, 350, 30, x, y, "#aab3dc");
        orb(c, x, y, 20, "#a78bfa");
        c.strokeStyle = "#ffd166"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 34, 8, -0.35, 0, 7); c.stroke();
        text(c, "t = " + f(t) + " s   góc lệch = " + f(theta * 180 / Math.PI) + "°", 20, 345);
      }
    },
    circuit: {
      name: "Mạch điện nối tiếp",
      params: [["voltage", "Hiệu điện thế U (V)", 1, 24, 1], ["r1", "Điện trở R1 (Ω)", 1, 20, 1], ["r2", "Điện trở R2 (Ω)", 1, 20, 1]],
      info: function (p) { var I = p.voltage / (p.r1 + p.r2); return [["R tương đương (Ω)", f(p.r1 + p.r2)], ["Dòng điện I (A)", f(I)], ["U1 (V)", f(I * p.r1)], ["U2 (V)", f(I * p.r2)], ["Công suất (W)", f(p.voltage * I)]]; },
      draw: function (c, p, t) {
        var I = p.voltage / (p.r1 + p.r2);
        c.strokeStyle = "#8be9fd"; c.lineWidth = 3; c.strokeRect(120, 80, 460, 200);
        [[210, "R1 = " + p.r1 + " Ω"], [400, "R2 = " + p.r2 + " Ω"]].forEach(function (r) {
          c.fillStyle = "#3b2f8f"; c.fillRect(r[0], 62, 90, 36); c.strokeStyle = "#a78bfa"; c.strokeRect(r[0], 62, 90, 36); text(c, r[1], r[0] + 8, 85);
        });
        c.fillStyle = "#0e5f8c"; c.fillRect(320, 262, 60, 36);
        line(c, 335, 255, 335, 305, "#eef1ff", 3); line(c, 362, 268, 362, 292, "#eef1ff", 7);
        /* bóng đèn sáng mạnh yếu theo công suất */
        var light = Math.min(1, p.voltage * I / 40);
        glow(c, "#ffd166", 10 + 60 * light); dot(c, 580, 180, 24, "rgba(255,209,102," + (0.15 + 0.85 * light) + ")"); c.shadowBlur = 0;
        text(c, "Đèn", 615, 186);
        text(c, "U = " + p.voltage + " V", 320, 330);
        /* các chấm xanh chạy quanh mạch, dòng càng lớn chạy càng nhanh */
        var P = 2 * (460 + 200);
        for (var i = 0; i < 16; i++) {
          var d = (i * P / 16 + t * I * 60) % P, x, y;
          if (d < 460) { x = 120 + d; y = 80; } else if (d < 660) { x = 580; y = 80 + d - 460; }
          else if (d < 1120) { x = 580 - (d - 660); y = 280; } else { x = 120; y = 280 - (d - 1120); }
          orb(c, x, y, 5, "#8be9fd");
        }
        text(c, "I = " + f(I) + " A", 320, 180);
      }
    },
    refraction: {
      name: "Khúc xạ ánh sáng",
      params: [["incident", "Góc tới i (°)", 0, 85, 1], ["n1", "Chiết suất n1", 1, 2.4, 0.1], ["n2", "Chiết suất n2", 1, 2.4, 0.1]],
      info: function (p) {
        var s = p.n1 * Math.sin(rad(p.incident)) / p.n2;
        return [["Góc khúc xạ r", s > 1 ? "Phản xạ toàn phần" : f(Math.asin(s) * 180 / Math.PI) + "°"], ["Góc phản xạ", p.incident + "°"]];
      },
      draw: function (c, p, t) {
        var i = rad(p.incident), s = p.n1 * Math.sin(i) / p.n2, L = 190;
        c.fillStyle = "rgba(56,130,246,.35)"; c.fillRect(0, 180, W, 180);
        line(c, 0, 180, W, 180, "#8be9fd");
        c.setLineDash([6, 6]); line(c, 350, 10, 350, 350, "#aab3dc"); c.setLineDash([]);
        var x0 = 350 - L * Math.sin(i), y0 = 180 - L * Math.cos(i);
        glow(c, "#ff5d8f", 14); line(c, x0, y0, 350, 180, "#ff5d8f", 4);
        line(c, 350, 180, 350 + L * Math.sin(i), y0, "#ffd166", s > 1 ? 4 : 2);
        if (s <= 1) { var r = Math.asin(s); line(c, 350, 180, 350 + L * Math.sin(r), 180 + L * Math.cos(r), "#8be9fd", 4); }
        c.shadowBlur = 0;
        var k = (t * 0.6) % 1; orb(c, x0 + (350 - x0) * k, y0 + (180 - y0) * k, 6, "#ff5d8f");
        text(c, "Môi trường 1 (n1 = " + p.n1 + ")", 16, 24); text(c, "Môi trường 2 (n2 = " + p.n2 + ")", 16, 340);
      }
    },
    buoyancy: {
      name: "Sự nổi (Ác-si-mét)",
      planets: true,
      params: [["density", "Khối lượng riêng của vật (kg/m³)", 200, 2000, 50], ["volume", "Thể tích vật (lít)", 1, 8, 1]],
      info: function (p) {
        var g = p.g || G, under = Math.min(1, p.density / 1000);
        var state = p.density < 1000 ? "Vật nổi" : p.density > 1000 ? "Vật chìm" : "Vật lơ lửng";
        return [["Trạng thái", state], ["Trọng lực P (N)", f(p.density * p.volume / 1000 * g)], ["Lực đẩy Ác-si-mét FA (N)", f(1000 * under * p.volume / 1000 * g)], ["Phần chìm (%)", f(under * 100)]];
      },
      draw: function (c, p, t) {
        var g = p.g || G, top = 150, floor = 330, s = Math.cbrt(p.volume) * 50;
        /* vị trí cân bằng: nổi thì chìm một phần, nặng hơn nước thì xuống đáy */
        var goal = p.density > 1000 ? floor - s : p.density == 1000 ? 210 : top - s * (1 - p.density / 1000);
        var y = Math.min(floor - s, goal + (30 - goal) * Math.exp(-1.6 * t) * Math.cos(4 * t));
        c.fillStyle = "rgba(56,160,246,.45)"; c.fillRect(160, top, 380, floor - top);
        glow(c, "#ffd166", 12); c.fillStyle = p.density > 1000 ? "#aab3dc" : "#ffb347"; c.fillRect(350 - s / 2, y, s, s); c.shadowBlur = 0;
        c.fillStyle = "rgba(56,160,246,.28)"; c.fillRect(160, top, 380, floor - top);
        line(c, 160, top, 540, top, "#8be9fd", 3);
        line(c, 160, 90, 160, floor, "#eef1ff", 5); line(c, 540, 90, 540, floor, "#eef1ff", 5); line(c, 158, floor, 542, floor, "#eef1ff", 5);
        var P = p.density * p.volume / 1000 * g, FA = p.volume * g * Math.max(0, Math.min(1, (y + s - top) / s));
        var k = 75 / Math.max(P, p.volume * g), cy = y + s / 2;
        function arrow(x, len, color) {
          var way = len < 0 ? -1 : 1;
          if (Math.abs(len) < 1) return;
          line(c, x, cy, x, cy + len, color, 5);
          c.fillStyle = color; c.beginPath(); c.moveTo(x - 8, cy + len); c.lineTo(x + 8, cy + len); c.lineTo(x, cy + len + 11 * way); c.fill();
        }
        arrow(338, P * k, "#ff7eb6"); arrow(362, -FA * k, "#4ade80");
        text(c, "Hồng: trọng lực P, xanh lá: lực đẩy FA", 20, 30);
        text(c, "Nước: 1000 kg/m³", 560, 170);
        return t >= 4;
      }
    },
    newton: {
      name: "Định luật II Newton",
      graph: function (p) {
        var a = (p.force - Math.min(p.force, p.friction * p.mass * G)) / p.mass;
        return { end: a > 0 ? Math.sqrt(52 / a) : 5, names: ["Quãng đường s (m)", "Vận tốc v (m/s)"], at: function (s) { return [a * s * s / 2, a * s]; } };
      },
      params: [["force", "Lực kéo F (N)", 0, 100, 1], ["mass", "Khối lượng m (kg)", 1, 20, 1], ["friction", "Hệ số ma sát", 0, 0.8, 0.05]],
      info: function (p) {
        var max = p.friction * p.mass * G, fms = Math.min(p.force, max);
        return [["Lực ma sát (N)", f(fms)], ["Hợp lực (N)", f(p.force - fms)], ["Gia tốc (m/s²)", f((p.force - fms) / p.mass)]];
      },
      draw: function (c, p, t) {
        var fms = Math.min(p.force, p.friction * p.mass * G), a = (p.force - fms) / p.mass;
        var s = a * t * t / 2, x = 60 + Math.min(s * 20, 520);
        line(c, 0, 260, W, 260, "#8be9fd", 4);
        glow(c, "#a78bfa", 20); c.fillStyle = "#6d4aff"; c.fillRect(x, 200, 80, 60); c.shadowBlur = 0; text(c, p.mass + " kg", x + 18, 235);
        line(c, x + 80, 230, x + 80 + p.force, 230, "#ff7eb6", 5);
        line(c, x, 250, x - fms, 250, "#ffd166", 5);
        text(c, "Hồng: lực kéo, vàng: ma sát", 20, 30);
        text(c, "t = " + f(t) + " s   v = " + f(a * t) + " m/s", 20, 340);
        return s * 20 >= 520;
      }
    }
  };

  /* Hai đồ thị theo thời gian: đường mờ là cả quá trình, đường sáng là phần đã chạy */
  function plot(c, info, t) {
    var now = info.repeat ? t % info.end : Math.min(t, info.end);
    c.fillStyle = "#0b1f4d"; c.fillRect(0, 0, W, 190);
    [0, 1].forEach(function (i) {
      var x0 = 20 + i * 350, w = 310, pts = [], lo = 0, hi = 0;
      for (var n = 0; n <= 80; n++) { var v = info.at(info.end * n / 80)[i]; pts.push(v); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      var span = hi - lo || 1;
      function y(v) { return 165 - (v - lo) / span * 120; }
      function x(s) { return x0 + s / info.end * w; }
      function curve(upto, color, width) {
        c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(x0, y(info.at(0)[i]));
        for (var n = 1; n <= 80; n++) { var s = Math.min(info.end * n / 80, upto); c.lineTo(x(s), y(info.at(s)[i])); }
        c.stroke();
      }
      line(c, x0, y(0), x0 + w, y(0), "#5b6ea8", 1); line(c, x0, 40, x0, 168, "#5b6ea8", 1);
      var color = i ? "#ffd166" : "#8be9fd";
      curve(info.end, "rgba(255,255,255,.22)", 2); curve(now, color, 3);
      dot(c, x(now), y(info.at(now)[i]), 5, color);
      text(c, info.names[i] + ": " + f(info.at(now)[i]), x0, 24);
      text(c, "t", x0 + w + 4, y(0) + 4);
    });
  }

  /* Gắn mô phỏng vào một vùng HTML. Trả về đối tượng để lấy tham số hiện tại. */
  function mount(el, type, initial, onDone) {
    var def = TYPES[type];
    if (!def) { el.innerHTML = App.empty("Bài này chưa có mô phỏng."); return null; }
    var p = {};
    def.params.forEach(function (d) { p[d[0]] = initial && initial[d[0]] != null ? Number(initial[d[0]]) : d[2]; });
    var game = !!(initial && initial.target), pick = def.planets && !game;
    if (pick) { p.planet = "earth"; p.g = G; }
    if (game && initial.planet) { p.planet = initial.planet; p.g = PLANETS[initial.planet].g; p.rescue = !!initial.rescue; }
    var graphs = !!def.graph && !game && !onDone;
    el.innerHTML = (pick ? '<div class="chips planets" role="group" aria-label="Chọn hành tinh">' + Object.keys(PLANETS).map(function (id) {
      return '<button type="button" class="chip" data-planet="' + id + '" aria-pressed="' + (id === "earth") + '">' + PLANETS[id].name + "</button>";
    }).join("") + "</div>" : "") + '<canvas width="700" height="360" role="img" aria-label="Mô phỏng ' + def.name + '"></canvas>' +
      (graphs ? '<canvas class="graph" width="700" height="190" role="img" aria-label="Đồ thị theo thời gian"></canvas>' : "") +
      '<div class="actions"><button type="button" class="btn play">▶ Chạy</button><button type="button" class="btn ghost reset">↺ Đặt lại</button></div><div class="sliders"></div><div class="readout" aria-live="polite"></div>';
    if (initial && initial.target) p.target = initial.target; /* đích của trò chơi */
    var ctx = App.$("canvas", el).getContext("2d"), t = 0, running = false, last = 0, frame;
    var play = App.$(".play", el);
    var gctx = graphs ? App.$(".graph", el).getContext("2d") : null;
    function paint() {
      if (gctx) plot(gctx, def.graph(p), t);
      sky(ctx, p.planet); return def.draw(ctx, p, t);
    }
    function readout() {
      App.$(".readout", el).innerHTML = def.info(p).map(function (i) { return '<div class="stat">' + i[0] + "<strong>" + i[1] + "</strong></div>"; }).join("");
    }
    function stop() { running = false; cancelAnimationFrame(frame); play.textContent = onDone ? (p.rescue ? "🚀 Ném phao" : "🚀 Bắn") : "▶ Chạy"; }
    function tick(now) {
      if (!running) return;
      t += Math.min((now - last) / 1000, 0.05) * (def.rate ? def.rate(p) : 1); last = now;
      if (paint()) { stop(); if (onDone) onDone(); return; }
      frame = requestAnimationFrame(tick);
    }
    play.onclick = function () {
      if (running) return stop();
      if (paint()) t = 0;
      running = true; play.textContent = "⏸ Dừng"; last = performance.now(); frame = requestAnimationFrame(tick);
    };
    App.$(".reset", el).onclick = function () { stop(); t = 0; paint(); };
    def.params.forEach(function (d) {
      var label = document.createElement("label");
      label.innerHTML = d[1] + ': <b>' + p[d[0]] + '</b><input type="range" name="' + d[0] + '" min="' + d[2] + '" max="' + d[3] + '" step="' + d[4] + '" value="' + p[d[0]] + '">';
      App.$(".sliders", el).appendChild(label);
      App.$("input", label).oninput = function () {
        p[d[0]] = Number(this.value); App.$("b", label).textContent = this.value;
        stop(); t = 0; paint(); readout();
      };
    });
    App.$$("[data-planet]", el).forEach(function (b) {
      b.onclick = function () {
        p.planet = b.dataset.planet; p.g = PLANETS[p.planet].g;
        App.$$("[data-planet]", el).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        stop(); t = 0; paint(); readout();
        play.click(); /* đổi hành tinh thì chạy luôn để thấy khác biệt */
      };
    });
    paint(); readout();
    return { params: function () {
        var o = Object.assign({}, p);
        if (o.planet) { o["hành tinh"] = PLANETS[o.planet].name; delete o.planet; delete o.g; }
        return o;
      }, info: function () { return def.info(p); }, stop: stop };
  }
  window.Sim = { TYPES: TYPES, mount: mount };
})();
