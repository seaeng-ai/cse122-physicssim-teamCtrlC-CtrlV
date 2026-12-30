/* PhysicsSim — Phòng Lab đa thí nghiệm (6 mô phỏng) */
(function () {
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const chartEl = document.getElementById('chart');
  const chartCtx = chartEl.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const CW = chartEl.width;
  const CH = chartEl.height;

  const C = { primary: '#0284C7', accent: '#E11D48', ink: '#0F2942', muted: '#5E7A93', line: '#CBE2FA', green: '#10B981', orange: '#F58220' };

  const RADS = Math.PI / 180;
  function rad(d) { return d * RADS; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function text(txt, x, y, color, size, align, bold) {
    ctx.font = (bold ? '700 ' : '') + (size || 11) + 'px Inter, sans-serif';
    ctx.fillStyle = color || C.muted;
    ctx.textAlign = align || 'left';
    ctx.fillText(txt, x, y);
    ctx.textAlign = 'left';
  }

  function arrow(x1, y1, x2, y2, color, w) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w || 2.5;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 9 * Math.cos(a - 0.42), y2 - 9 * Math.sin(a - 0.42));
    ctx.lineTo(x2 - 9 * Math.cos(a + 0.42), y2 - 9 * Math.sin(a + 0.42));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function bgGrid(groundY) {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#F0F8FF');
    g.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (groundY) {
      ctx.fillStyle = 'rgba(220,238,255,.55)';
      ctx.fillRect(0, groundY, W, H - groundY);
    }
    ctx.strokeStyle = 'rgba(203,226,250,.55)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, groundY || H); ctx.stroke(); }
    for (let y = 0; y < (groundY || H); y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }

  function chartBase() {
    chartCtx.clearRect(0, 0, CW, CH);
    chartCtx.fillStyle = '#FFFFFF';
    chartCtx.fillRect(0, 0, CW, CH);
    chartCtx.strokeStyle = '#E2E8F0';
    chartCtx.lineWidth = 1;
    for (let x = 56; x <= 640; x += 146) {
      chartCtx.beginPath(); chartCtx.moveTo(x, 12); chartCtx.lineTo(x, 112); chartCtx.stroke();
    }
    chartCtx.beginPath(); chartCtx.moveTo(56, 112); chartCtx.lineTo(640, 112); chartCtx.stroke();
  }

  function chartLabel(txt, x, y, color, align) {
    chartCtx.font = '10px Inter, sans-serif';
    chartCtx.fillStyle = color || '#94A3B8';
    chartCtx.textAlign = align || 'center';
    chartCtx.fillText(txt, x, y);
    chartCtx.textAlign = 'left';
  }

  function waveColor(nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; }
    else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
    else { r = 1; }
    return 'rgba(' + Math.round(r * 255) + ',' + Math.round(g * 255) + ',' + Math.round(b * 255) + ',';
  }

  function fmt(v, step) {
    const d = step >= 1 ? 0 : (step >= 0.1 ? 1 : 2);
    return (+v).toFixed(d);
  }

  // ===================== NÉM XIÊN =====================
  const OX = 56, OY = H - 46, SC = 15, HOOP_X = 34;

  function pjY(x, P) {
    return P.h0 + x * Math.tan(rad(P.alpha)) - (P.g * x * x) / (2 * P.v0 * P.v0 * Math.cos(rad(P.alpha)) * Math.cos(rad(P.alpha)));
  }
  function pjT(P) {
    const vy = P.v0 * Math.sin(rad(P.alpha));
    return (vy + Math.sqrt(vy * vy + 2 * P.g * P.h0)) / P.g;
  }
  function pjRange(P) {
    const vy = P.v0 * Math.sin(rad(P.alpha));
    return P.v0 * Math.cos(rad(P.alpha)) / P.g * (vy + Math.sqrt(vy * vy + 2 * P.g * P.h0));
  }
  function pjHmax(P) {
    return P.h0 + Math.pow(P.v0 * Math.sin(rad(P.alpha)), 2) / (2 * P.g);
  }
  function xm(v) { return OX + v * SC; }
  function ym(v) { return OY - v * SC; }

  function pjDraw(P, t, trail) {
    bgGrid(OY);
    ctx.strokeStyle = '#47627A';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, OY); ctx.lineTo(W, OY); ctx.stroke();
    text('0 m', xm(0), OY + 15, C.muted, 10, 'center');
    for (let m = 10; m <= 40; m += 10) text(m + ' m', xm(m), OY + 15, C.muted, 10, 'center');

    const rimY = ym(P.hr);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(xm(HOOP_X), OY); ctx.lineTo(xm(HOOP_X), rimY); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.fillRect(xm(HOOP_X) - 8, rimY - 24, 18, 20);
    ctx.strokeRect(xm(HOOP_X) - 8, rimY - 24, 18, 20);
    ctx.strokeStyle = C.orange; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(xm(HOOP_X) - 12, rimY); ctx.lineTo(xm(HOOP_X) + 12, rimY); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(xm(HOOP_X) - 11, rimY); ctx.lineTo(xm(HOOP_X) - 6, rimY + 12);
    ctx.moveTo(xm(HOOP_X), rimY); ctx.lineTo(xm(HOOP_X), rimY + 12);
    ctx.moveTo(xm(HOOP_X) + 11, rimY); ctx.lineTo(xm(HOOP_X) + 6, rimY + 12);
    ctx.stroke();

    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(xm(0.3), ym(1.65)); ctx.lineTo(xm(0.4), ym(1.0));
    ctx.moveTo(xm(0.4), ym(1.0)); ctx.lineTo(xm(0.05), OY);
    ctx.moveTo(xm(0.4), ym(1.0)); ctx.lineTo(xm(0.65), OY);
    ctx.moveTo(xm(0.3), ym(1.55)); ctx.lineTo(xm(0.05), ym(P.h0 + 0.35));
    ctx.stroke();
    ctx.fillStyle = '#FFD9B8';
    ctx.beginPath(); ctx.arc(xm(0.3), ym(2.05), 6, 0, Math.PI * 2); ctx.fill();

    const L = pjRange(P);
    ctx.strokeStyle = C.primary; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= L; x += 0.4) {
      const px = xm(x), py = ym(Math.max(0, pjY(x, P)));
      if (x === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    if (pred > 0.5 && Math.sin(rad(2 * P.alpha)) > 0.05) {
      const vp = Math.sqrt(P.g * pred / Math.sin(rad(2 * P.alpha)));
      ctx.strokeStyle = C.accent; ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      for (let x = 0; x <= pred; x += 0.4) {
        const px = xm(x), py = ym(Math.max(0, pjY(x, Object.assign({}, P, { v0: vp }))));
        if (x === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const mx = xm(pred);
      ctx.strokeStyle = C.accent; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(mx, OY, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = C.accent;
      ctx.beginPath(); ctx.arc(mx, OY, 5, 0, Math.PI * 2); ctx.fill();
    }

    if (trail.length > 1) {
      ctx.strokeStyle = 'rgba(2,132,199,.45)'; ctx.lineWidth = 2;
      ctx.beginPath();
      trail.forEach(function (p, i) {
        const px = xm(p.x), py = ym(Math.max(0, p.y));
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    const pos = t <= pjT(P) ? { x: P.v0 * Math.cos(rad(P.alpha)) * t, y: P.h0 + P.v0 * Math.sin(rad(P.alpha)) * t - 0.5 * P.g * t * t } : { x: L, y: 0 };
    const bx = xm(Math.min(pos.x, L));
    const by = ym(Math.max(0, pos.y));
    ctx.fillStyle = C.orange; ctx.strokeStyle = '#A83E12'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(bx - 6, by - 3); ctx.lineTo(bx + 6, by - 3);
    ctx.moveTo(bx - 4, by + 2); ctx.lineTo(bx + 4, by + 2);
    ctx.stroke();
  }

  function pjChart(P, t) {
    chartBase();
    const T = pjT(P);
    const vx = P.v0 * Math.cos(rad(P.alpha));
    const vy0 = P.v0 * Math.sin(rad(P.alpha));
    const span = Math.max(3, Math.ceil(T));
    for (let s = 0; s <= span; s++) {
      const px = 56 + (s / span) * 560;
      chartLabel(String(s), px, 126);
    }
    const kY = 44 / Math.max(vx, Math.abs(vy0), 1);
    const y0 = 62;
    const yVx = y0 - vx * kY;
    chartCtx.strokeStyle = C.primary; chartCtx.lineWidth = 2.5;
    chartCtx.beginPath(); chartCtx.moveTo(56, yVx); chartCtx.lineTo(640, yVx); chartCtx.stroke();
    chartLabel('Vx', 20, yVx + 4, C.primary, 'left');

    const tEnd = Math.min(T, span);
    chartCtx.strokeStyle = C.accent;
    chartCtx.beginPath();
    chartCtx.moveTo(56, y0 - vy0 * kY);
    chartCtx.lineTo(56 + (tEnd / span) * 560, y0 - (vy0 - P.g * tEnd) * kY);
    chartCtx.stroke();
    chartLabel('Vy', 20, y0 - vy0 * kY + 4, C.accent, 'left');

    const tx = 56 + (Math.min(t, T) / span) * 560;
    chartCtx.strokeStyle = '#94A3B8';
    chartCtx.setLineDash([3, 4]);
    chartCtx.beginPath(); chartCtx.moveTo(tx, 12); chartCtx.lineTo(tx, 112); chartCtx.stroke();
    chartCtx.setLineDash([]);
    chartLabel('t', 660, 122, '#94A3B8', 'left');
  }

  // ===================== CON LẮC =====================
  const PEND = { px: 340, py: 64 };

  function pendT(P) { return 2 * Math.PI * Math.sqrt(P.l / P.g); }

  function pendDraw(P, t) {
    bgGrid(330);
    ctx.strokeStyle = '#47627A'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(W, 330); ctx.stroke();

    const Ls = 40 + 70 * P.l;
    const T = pendT(P);
    const th = rad(P.th0) * Math.cos(2 * Math.PI * t / T);

    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(PEND.px, PEND.py, Ls, Math.PI / 2 - rad(P.th0), Math.PI / 2 + rad(P.th0)); ctx.stroke();
    ctx.setLineDash([]);
    [-P.th0, 0, P.th0].forEach(function (a) {
      const ax = PEND.px + Ls * Math.sin(rad(a));
      const ay = PEND.py + Ls * Math.cos(rad(a));
      ctx.strokeStyle = 'rgba(148,163,184,.6)';
      ctx.beginPath(); ctx.moveTo(PEND.px, PEND.py); ctx.lineTo(ax, ay); ctx.stroke();
      text(Math.round(a) + '°', ax + (a === 0 ? 0 : a > 0 ? 6 : -6), ay + 16, '#94A3B8', 9, a > 0 ? 'left' : (a < 0 ? 'right' : 'center'));
    });

    ctx.fillStyle = C.ink;
    ctx.fillRect(PEND.px - 46, PEND.py - 12, 92, 8);
    ctx.beginPath(); ctx.moveTo(PEND.px - 10, PEND.py - 4); ctx.lineTo(PEND.px + 10, PEND.py - 4); ctx.lineTo(PEND.px, PEND.py + 4); ctx.closePath(); ctx.fill();

    const bx = PEND.px + Ls * Math.sin(th);
    const by = PEND.py + Ls * Math.cos(th);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(PEND.px, PEND.py); ctx.lineTo(bx, by); ctx.stroke();

    const v = Math.sqrt(2 * P.g * P.l * (1 - Math.cos(th)));
    if (v > 0.3) {
      const dir = Math.sin(2 * Math.PI * t / T) < 0 ? 1 : -1;
      const tx = bx + Math.cos(th) * 26 * dir;
      const ty = by - Math.sin(th) * 26 * dir;
      arrow(bx, by, tx, ty, C.green, 2);
    }

    ctx.fillStyle = C.primary; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, by, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.arc(bx - 5, by - 5, 4, 0, Math.PI * 2); ctx.fill();

    text('θ = ' + (th / RADS).toFixed(1) + '°', PEND.px + 60, PEND.py + 24, C.ink, 12, 'left', true);
    text('l = ' + P.l.toFixed(2) + ' m', PEND.px - Ls - 12, 330 - 12, C.muted, 11, 'left');
  }

  function pendChart(P, t) {
    chartBase();
    const T = pendT(P);
    const D = 2 * T;
    const mid = 62, amp = 46;
    for (let s = 0; s <= 2; s++) chartLabel(String(s) + 'T', 56 + (s / 2) * 560, 126);
    chartCtx.strokeStyle = '#CBE2FA'; chartCtx.setLineDash([3, 4]);
    chartCtx.beginPath(); chartCtx.moveTo(56, mid); chartCtx.lineTo(640, mid); chartCtx.stroke();
    chartCtx.setLineDash([]);
    chartCtx.strokeStyle = C.primary; chartCtx.lineWidth = 2.5;
    chartCtx.beginPath();
    for (let i = 0; i <= 240; i++) {
      const tt = (i / 240) * D;
      const px = 56 + (tt / D) * 560;
      const py = mid - Math.cos(2 * Math.PI * tt / T) * amp;
      if (i === 0) chartCtx.moveTo(px, py); else chartCtx.lineTo(px, py);
    }
    chartCtx.stroke();
    const tx = 56 + (clamp(t, 0, D) / D) * 560;
    chartCtx.strokeStyle = C.accent;
    chartCtx.beginPath(); chartCtx.moveTo(tx, 12); chartCtx.lineTo(tx, 112); chartCtx.stroke();
    chartLabel('+θ₀', 24, mid - amp + 4, '#94A3B8', 'left');
    chartLabel('−θ₀', 24, mid + amp + 4, '#94A3B8', 'left');
    chartLabel('θ(t)', 640, 20, C.primary, 'right');
  }

  // ===================== DỐC NGHIÊNG =====================
  const RAMP_A = { x: 80, y: 330 }, RAMP_L = 420;

  function rampA(P) { return P.g * (Math.sin(rad(P.theta)) - P.mu * Math.cos(rad(P.theta))); }

  function rampDraw(P, t) {
    bgGrid(330);
    const dir = { x: Math.cos(rad(P.theta)), y: -Math.sin(rad(P.theta)) };
    const B = { x: RAMP_A.x + dir.x * RAMP_L, y: RAMP_A.y + dir.y * RAMP_L };

    ctx.fillStyle = 'rgba(203,226,250,.5)';
    ctx.beginPath(); ctx.moveTo(RAMP_A.x, RAMP_A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(B.x, RAMP_A.y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#47627A'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(RAMP_A.x, RAMP_A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, RAMP_A.y); ctx.lineTo(W - 20, RAMP_A.y); ctx.stroke();

    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(RAMP_A.x, RAMP_A.y, 56, -rad(P.theta), 0); ctx.stroke();
    text(Math.round(P.theta) + '°', RAMP_A.x + 62, RAMP_A.y - 10, C.muted, 11);

    const a = rampA(P);
    const s = a > 0 ? 0.5 * a * t * t : 0;
    const along = clamp(380 - s * 70, 20, RAMP_L - 20);
    const cx = RAMP_A.x + dir.x * along;
    const cy = RAMP_A.y + dir.y * along;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-rad(P.theta));
    ctx.fillStyle = '#FEF3C7'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.fillRect(-34, -30, 68, 26);
    ctx.strokeRect(-34, -30, 68, 26);
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(-26, -44, 34, 14);
    ctx.strokeRect(-26, -44, 34, 14);
    ctx.fillStyle = C.ink;
    [-20, 20].forEach(function (wx) {
      ctx.beginPath(); ctx.arc(wx, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(wx, 0, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.ink;
    });
    ctx.restore();

    const N = P.m * P.g * Math.cos(rad(P.theta));
    const Fms = P.mu * N;
    const k = 0.11;
    const nx = -dir.y, ny = dir.x;
    arrow(cx, cy, cx + nx * N * k, cy + ny * N * k, C.primary, 2.5);
    text('N', cx + nx * N * k + 4, cy + ny * N * k - 4, C.primary, 11, 'left', true);
    arrow(cx, cy, cx, cy + P.m * P.g * k, C.accent, 2.5);
    text('P', cx + 6, cy + P.m * P.g * k, C.accent, 11, 'left', true);
    if (Fms > 2) {
      arrow(cx, cy, cx + dir.x * Fms * k, cy + dir.y * Fms * k, C.orange, 2.5);
      text('Fms', cx + dir.x * Fms * k + 4, cy + dir.y * Fms * k - 6, C.orange, 11, 'left', true);
    }

    if (a <= 0) {
      text('μ ≥ tanθ — vật không tự trượt', W / 2, 40, C.accent, 12, 'center', true);
    } else {
      text('s = ' + s.toFixed(1) + ' m', W - 24, 40, C.ink, 12, 'right', true);
    }
  }

  function rampChart(P, t) {
    chartBase();
    const a = Math.max(0, rampA(P));
    const D = 2.5;
    for (let s = 0; s <= 2.5; s += 0.5) chartLabel(String(s), 56 + (s / D) * 560, 126);
    const vMax = Math.max(0.1, a * D);
    const yOf = function (v) { return 112 - (v / vMax) * 88; };
    chartCtx.strokeStyle = C.primary; chartCtx.lineWidth = 2.5;
    chartCtx.beginPath(); chartCtx.moveTo(56, yOf(0)); chartCtx.lineTo(56 + 560, yOf(vMax)); chartCtx.stroke();
    const tx = 56 + (clamp(t, 0, D) / D) * 560;
    chartCtx.fillStyle = C.accent;
    chartCtx.beginPath(); chartCtx.arc(tx, yOf(a * clamp(t, 0, D)), 4, 0, Math.PI * 2); chartCtx.fill();
    chartLabel('v = a·t', 640, 20, C.primary, 'right');
    chartLabel('v (m/s)', 24, 24, '#94A3B8', 'left');
  }

  // ===================== MẠCH ĐIỆN =====================
  const CIRC = { x1: 120, y1: 110, x2: 560, y2: 300 };

  function circPoint(u) {
    const w = CIRC.x2 - CIRC.x1, h = CIRC.y2 - CIRC.y1, per = 2 * (w + h);
    u = ((u % per) + per) % per;
    if (u < w) return [CIRC.x1 + u, CIRC.y1];
    u -= w; if (u < h) return [CIRC.x2, CIRC.y1 + u];
    u -= h; if (u < w) return [CIRC.x2 - u, CIRC.y2];
    u -= w; return [CIRC.x1, CIRC.y2 - u];
  }

  function circDraw(P, t) {
    bgGrid(0);
    const I = P.U / P.R;
    const power = P.U * P.U / P.R;

    ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.strokeRect(CIRC.x1, CIRC.y1, CIRC.x2 - CIRC.x1, CIRC.y2 - CIRC.y1);

    const midY = (CIRC.y1 + CIRC.y2) / 2;
    ctx.fillStyle = '#fff';
    ctx.fillRect(CIRC.x1 - 8, midY - 34, 16, 68);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(CIRC.x1 - 16, midY - 16); ctx.lineTo(CIRC.x1 + 16, midY - 16); ctx.stroke();
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(CIRC.x1 - 8, midY + 12); ctx.lineTo(CIRC.x1 + 8, midY + 12); ctx.stroke();
    text(P.U.toFixed(1) + ' V', CIRC.x1 - 24, midY, C.ink, 12, 'right', true);

    ctx.fillStyle = '#fff';
    ctx.fillRect(280, CIRC.y1 - 10, 120, 20);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(284, CIRC.y1);
    for (let i = 0; i < 6; i++) {
      ctx.lineTo(284 + i * 18 + 9, CIRC.y1 + (i % 2 === 0 ? -11 : 11));
      ctx.lineTo(284 + i * 18 + 18, CIRC.y1);
    }
    ctx.stroke();
    text(P.R + ' Ω', 340, CIRC.y1 - 20, C.muted, 11, 'center');

    const glow = clamp(power / 30, 0.05, 1);
    const grad = ctx.createRadialGradient(CIRC.x2, midY, 4, CIRC.x2, midY, 90);
    grad.addColorStop(0, 'rgba(251,191,36,' + (0.65 * glow).toFixed(2) + ')');
    grad.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(CIRC.x2, midY, 90, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(251,191,36,' + (0.25 + 0.75 * glow).toFixed(2) + ')';
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(CIRC.x2, midY, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(CIRC.x2 - 10, midY + 8); ctx.lineTo(CIRC.x2, midY - 8); ctx.lineTo(CIRC.x2 + 10, midY + 8);
    ctx.stroke();

    const speed = 70 + 170 * clamp(I, 0, 2);
    const per = 2 * ((CIRC.x2 - CIRC.x1) + (CIRC.y2 - CIRC.y1));
    for (let i = 0; i < 14; i++) {
      const p = circPoint(t * speed + i * (per / 14));
      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, Math.PI * 2); ctx.fill();
    }

    text('I = ' + I.toFixed(2) + ' A', 340, 340, C.ink, 14, 'center', true);
    text('P = ' + power.toFixed(1) + ' W', 340, 362, C.muted, 12, 'center');
  }

  function circChart(P, t) {
    chartBase();
    const yMax = Math.max(0.5, P.U / 5);
    for (let i = 0; i <= 3; i++) chartLabel(String(Math.round(5 + (i / 3) * 45)) + 'Ω', 56 + (i / 3) * 560, 126);
    chartCtx.strokeStyle = C.primary; chartCtx.lineWidth = 2.5;
    chartCtx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const r = 5 + (i / 60) * 45;
      const px = 56 + (i / 60) * 560;
      const py = 112 - (P.U / r / yMax) * 88;
      if (i === 0) chartCtx.moveTo(px, py); else chartCtx.lineTo(px, py);
    }
    chartCtx.stroke();
    const mx = 56 + ((P.R - 5) / 45) * 560;
    const my = 112 - ((P.U / P.R) / yMax) * 88;
    chartCtx.fillStyle = C.accent;
    chartCtx.beginPath(); chartCtx.arc(mx, my, 5, 0, Math.PI * 2); chartCtx.fill();
    chartLabel('I = U/R', 640, 20, C.primary, 'right');
    chartLabel('I (A)', 24, 24, '#94A3B8', 'left');
  }

  // ===================== GIAO THOA =====================
  const SLIT_X = 200, SCREEN_X = 560, MID_Y = 196;

  function optI(P) { return P.lam * P.D / (P.d * 1000); }

  function optDraw(P, t) {
    bgGrid(0);
    const i = optI(P);
    const spacing = clamp(i * 42, 9, 64);
    const color = waveColor(P.lam);

    ctx.fillStyle = '#FEF9C3'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(80, MID_Y, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let a = -60; a <= 60; a += 20) {
      const cx = Math.cos(rad(a)) * 26, cy = Math.sin(rad(a)) * 26;
      arrow(80 + cx, MID_Y + cy, 80 + cx * 1.6, MID_Y + cy * 1.6, '#F59E0B', 1.5);
    }

    ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(SLIT_X, 56); ctx.lineTo(SLIT_X, MID_Y - 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(SLIT_X, MID_Y - 20); ctx.lineTo(SLIT_X, MID_Y + 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(SLIT_X, MID_Y + 30); ctx.lineTo(SLIT_X, 336); ctx.stroke();

    const slits = [MID_Y - 20, MID_Y + 20];
    ctx.strokeStyle = color + '.5)';
    ctx.lineWidth = 1.6;
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      for (let k = 0; k < 5; k++) {
        const r = ((t * 130 + k * 74) % 370);
        ctx.globalAlpha = Math.max(0, 0.5 - r / 900);
        ctx.beginPath();
        ctx.arc(SLIT_X, slits[sIdx], r, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    const yTop = 56, yBot = 336;
    for (let y = yTop; y <= yBot; y++) {
      const inten = Math.pow(Math.cos(Math.PI * (y - MID_Y) / spacing), 2);
      ctx.fillStyle = color + (0.08 + 0.92 * inten).toFixed(2) + ')';
      ctx.fillRect(SCREEN_X, y, 40, 1);
    }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.strokeRect(SCREEN_X, yTop, 40, yBot - yTop);

    const dScale = 70;
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(SLIT_X - 18, slits[0]); ctx.lineTo(SLIT_X - 18, slits[1]); ctx.stroke();
    text('d = ' + P.d.toFixed(2) + ' mm', SLIT_X - 24, MID_Y + 4, C.muted, 10, 'right');
    text('i = ' + i.toFixed(2) + ' mm', SCREEN_X + 20, yBot + 26, C.ink, 11, 'center', true);
    text('λ = ' + P.lam + ' nm', 80, 60, C.ink, 11, 'center');
    void dScale;
  }

  function optChart(P, t) {
    chartBase();
    const spacing = clamp(optI(P) * 42, 9, 64) * (560 / 280);
    const color = waveColor(P.lam);
    for (let i = 0; i <= 6; i++) chartLabel(i === 3 ? '0' : (i - 3) + 'i', 56 + (i / 6) * 560, 126);
    chartCtx.strokeStyle = color + '.95)';
    chartCtx.lineWidth = 2.5;
    chartCtx.beginPath();
    for (let x = 0; x <= 280; x++) {
      const inten = Math.pow(Math.cos(Math.PI * (x - 140) / spacing), 2);
      const px = 56 + (x / 280) * 560;
      const py = 112 - inten * 88;
      if (x === 0) chartCtx.moveTo(px, py); else chartCtx.lineTo(px, py);
    }
    chartCtx.stroke();
    chartLabel('Cường độ I(x)', 640, 20, C.primary, 'right');
    void t;
  }

  // ===================== KHÍ BOYLE =====================
  const GAS_K = 100 * 0.5 / 300;
  const GAS = { x0: 150, y0: 150, h: 150, x1: 620 };
  const MOL = [];
  for (let i = 0; i < 22; i++) {
    const s1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const s2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
    const s3 = Math.abs(Math.sin(i * 37.719) * 9631.77) % 1;
    MOL.push({ x: s1, y: s2, vx: (s1 > 0.5 ? 1 : -1) * (0.6 + s3), vy: (s2 > 0.5 ? 1 : -1) * (0.6 + s1) });
  }

  function gasP(P) { return GAS_K * P.T / P.V; }

  function tri(v, lo, hi) {
    const span = hi - lo;
    if (span <= 0) return lo;
    const per = 2 * span;
    let m = ((v - lo) % per + per) % per;
    return lo + (m < span ? m : per - m);
  }

  function gasDraw(P, t) {
    bgGrid(0);
    const pressure = gasP(P);
    const xIn = GAS.x0;
    const pistonX = GAS.x0 + 420 * clamp(P.V, 0.2, 1);
    const yTop = GAS.y0, yBot = GAS.y0 + GAS.h;

    ctx.fillStyle = 'rgba(224,242,254,.65)';
    ctx.fillRect(xIn, yTop, pistonX - xIn, GAS.h);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(xIn, yTop); ctx.lineTo(pistonX, yTop);
    ctx.moveTo(xIn, yBot); ctx.lineTo(pistonX, yBot);
    ctx.moveTo(xIn, yTop); ctx.lineTo(xIn, yBot);
    ctx.stroke();

    const sp = Math.sqrt(P.T / 300);
    ctx.fillStyle = 'rgba(2,132,199,.8)';
    MOL.forEach(function (m) {
      const mx = tri(xIn + 8 + m.x * (pistonX - xIn - 16) + m.vx * 40 * sp * t, xIn + 8, pistonX - 8);
      const my = tri(yTop + 8 + m.y * (GAS.h - 16) + m.vy * 34 * sp * t, yTop + 8, yBot - 8);
      ctx.beginPath(); ctx.arc(mx, my, 3.2, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = '#E2E8F0'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
    ctx.fillRect(pistonX, yTop - 8, 14, GAS.h + 16);
    ctx.strokeRect(pistonX, yTop - 8, 14, GAS.h + 16);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(pistonX + 14, yTop + GAS.h / 2 - 7, Math.min(80, 660 - pistonX - 20), 14);
    ctx.strokeRect(pistonX + 14, yTop + GAS.h / 2 - 7, Math.min(80, 660 - pistonX - 20), 14);

    const pLen = clamp(pressure * 0.32, 14, 110);
    arrow(pistonX - 4, yTop + GAS.h / 2, pistonX - 4 - pLen, yTop + GAS.h / 2, C.accent, 3);
    text('P', pistonX - 8 - pLen, yTop + GAS.h / 2 - 8, C.accent, 12, 'left', true);

    text('V = ' + P.V.toFixed(2) + ' L', xIn + 8, yTop - 14, C.ink, 12, 'left', true);
    text('T = ' + Math.round(P.T) + ' K', pistonX - 10, yBot + 24, C.muted, 11, 'right');
    text('P = ' + pressure.toFixed(0) + ' kPa', W / 2, 340, C.ink, 15, 'center', true);
  }

  function gasChart(P, t) {
    chartBase();
    const pMax = GAS_K * P.T / 0.2;
    for (let i = 0; i <= 3; i++) chartLabel((0.2 + (i / 3) * 0.8).toFixed(1) + 'L', 56 + (i / 3) * 560, 126);
    chartCtx.strokeStyle = C.primary; chartCtx.lineWidth = 2.5;
    chartCtx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const v = 0.2 + (i / 80) * 0.8;
      const px = 56 + (i / 80) * 560;
      const py = 112 - ((GAS_K * P.T / v) / pMax) * 88;
      if (i === 0) chartCtx.moveTo(px, py); else chartCtx.lineTo(px, py);
    }
    chartCtx.stroke();
    const mv = (P.V - 0.2) / 0.8;
    chartCtx.fillStyle = C.accent;
    chartCtx.beginPath(); chartCtx.arc(56 + mv * 560, 112 - (gasP(P) / pMax) * 88, 5, 0, Math.PI * 2); chartCtx.fill();
    chartLabel('P–V (T không đổi)', 640, 20, C.primary, 'right');
    chartLabel('P (kPa)', 24, 24, '#94A3B8', 'left');
    void t;
  }

  // ===================== ĐỊNH NGHĨA 6 THÍ NGHIỆM =====================
  const SIM_DEFS = {
    projectile: {
      label: '🏀 Ném xiên',
      ask: 'Bạn dự đoán quả bóng sẽ rơi cách điểm ném bao xa? Chỉnh thanh "Dự đoán", chạy thí nghiệm rồi so với đường bóng xanh.',
      chartTitle: 'Đồ thị thời gian thực',
      chartAxis: 'Vₓ · V_y',
      legend: [[C.primary, 'Quỹ đạo thực nghiệm'], [C.accent, 'Dự đoán của bạn'], [C.orange, 'Bóng']],
      params: [
        { key: 'alpha', label: 'Góc ném', sym: 'α', min: 15, max: 75, step: 1, def: 45, unit: '°' },
        { key: 'v0', label: 'Vận tốc đầu', sym: 'v₀', min: 10, max: 30, step: 1, def: 20, unit: ' m/s' },
        { key: 'g', label: 'Gia tốc trọng trường', sym: 'g', min: 1.6, max: 20, step: 0.1, def: 9.8, unit: ' m/s²' },
        { key: 'h0', label: 'Độ cao ném', sym: 'h₀', min: 0, max: 3, step: 0.1, def: 0, unit: ' m' },
        { key: 'hr', label: 'Độ cao vành rổ', sym: 'h_r', min: 1.5, max: 4, step: 0.1, def: 2.4, unit: ' m' },
      ],
      pred: { min: 5, max: 45, step: 0.5, def: 36, unit: ' m', label: 'Tầm xa (m)' },
      actual: pjRange,
      duration: pjT,
      live: function (P, t) {
        const pos = t <= pjT(P) ? { x: P.v0 * Math.cos(rad(P.alpha)) * t, y: P.h0 + P.v0 * Math.sin(rad(P.alpha)) * t - 0.5 * P.g * t * t } : { x: pjRange(P), y: 0 };
        return 'x: ' + pos.x.toFixed(1) + ' m · y: ' + Math.max(0, pos.y).toFixed(1) + ' m';
      },
      readouts: function (P) {
        return [
          { label: 'Tầm xa thực nghiệm', val: pjRange(P).toFixed(1) + ' m' },
          { label: 'Độ cao cực đại', val: pjHmax(P).toFixed(1) + ' m' },
          { label: 'Thời gian bay', val: pjT(P).toFixed(1) + ' s' },
        ];
      },
      explain: function (P) {
        return 'Tầm xa phụ thuộc bình phương vận tốc đầu và góc ném. Ở cùng v₀, góc 45° cho tầm xa lớn nhất khi bỏ qua sức cản không khí (hiện g = ' + P.g.toFixed(1) + ' m/s²).';
      },
      draw: function (P, t, trail) { pjDraw(P, t, trail); },
      chart: pjChart,
    },

    pendulum: {
      label: '🪑 Con lắc đơn',
      ask: 'Chu kỳ con lắc phụ thuộc chiều dài dây và trọng lực thế nào? Dự đoán chu kỳ T trước khi chạy.',
      chartTitle: 'Góc lệch theo thời gian',
      chartAxis: 'θ(t)',
      legend: [[C.primary, 'Quả nặng'], [C.green, 'Vận tốc'], [C.muted, 'Cung chia độ']],
      params: [
        { key: 'th0', label: 'Góc thả ban đầu', sym: 'θ₀', min: 5, max: 60, step: 1, def: 30, unit: '°' },
        { key: 'l', label: 'Chiều dài dây', sym: 'l', min: 0.5, max: 3, step: 0.05, def: 1.2, unit: ' m' },
        { key: 'g', label: 'Gia tốc trọng trường', sym: 'g', min: 1.6, max: 20, step: 0.1, def: 9.8, unit: ' m/s²' },
      ],
      pred: { min: 0.3, max: 6, step: 0.05, def: 2.2, unit: ' s', label: 'Chu kỳ T (s)' },
      actual: pendT,
      duration: function (P) { return 2 * pendT(P); },
      live: function (P, t) {
        const th = rad(P.th0) * Math.cos(2 * Math.PI * t / pendT(P));
        return 'θ = ' + (th / RADS).toFixed(1) + '°';
      },
      readouts: function (P) {
        return [
          { label: 'Chu kỳ T', val: pendT(P).toFixed(2) + ' s' },
          { label: 'Tần số f', val: (1 / pendT(P)).toFixed(2) + ' Hz' },
          { label: 'Tốc độ cực đại', val: Math.sqrt(2 * P.g * P.l * (1 - Math.cos(rad(P.th0)))).toFixed(2) + ' m/s' },
        ];
      },
      explain: function (P) {
        return 'Với góc nhỏ, chu kỳ T = 2π√(l/g): dây càng dài chu kỳ càng lớn, trọng lực càng mạnh chu kỳ càng ngắn; T không phụ thuộc khối lượng quả nặng.';
      },
      draw: function (P, t) { pendDraw(P, t); },
      chart: pendChart,
    },

    ramp: {
      label: '🛒 Xe lên dốc',
      ask: 'Gia tốc của xe trên dốc phụ thuộc góc nghiêng và ma sát thế nào? Dự đoán gia tốc a rồi chạy thử.',
      chartTitle: 'Vận tốc theo thời gian',
      chartAxis: 'v(t)',
      legend: [[C.accent, 'Trọng lực P'], [C.primary, 'Phản lực N'], [C.orange, 'Ma sát Fms']],
      params: [
        { key: 'theta', label: 'Góc nghiêng', sym: 'θ', min: 10, max: 45, step: 1, def: 25, unit: '°' },
        { key: 'mu', label: 'Hệ số ma sát', sym: 'μ', min: 0, max: 0.6, step: 0.01, def: 0.15, unit: '' },
        { key: 'm', label: 'Khối lượng xe', sym: 'm', min: 5, max: 50, step: 1, def: 20, unit: ' kg' },
        { key: 'g', label: 'Gia tốc trọng trường', sym: 'g', min: 1.6, max: 20, step: 0.1, def: 9.8, unit: ' m/s²' },
      ],
      pred: { min: 0, max: 8, step: 0.1, def: 3, unit: ' m/s²', label: 'Gia tốc a (m/s²)' },
      actual: function (P) { return Math.max(0, rampA(P)); },
      duration: function () { return 2.5; },
      live: function (P, t) { return 'v = ' + (Math.max(0, rampA(P)) * Math.min(t, 2.5)).toFixed(2) + ' m/s'; },
      readouts: function (P) {
        return [
          { label: 'Gia tốc a', val: Math.max(0, rampA(P)).toFixed(2) + ' m/s²' },
          { label: 'Phản lực N', val: (P.m * P.g * Math.cos(rad(P.theta))).toFixed(0) + ' N' },
          { label: 'Lực ma sát Fms', val: (P.mu * P.m * P.g * Math.cos(rad(P.theta))).toFixed(0) + ' N' },
        ];
      },
      explain: function (P) {
        return 'Thành phần kéo xuống dốc là mg·sinθ, ma sát cản là μmg·cosθ nên a = g(sinθ − μcosθ). Nếu μ ≥ tanθ, ma sát đủ lớn để giữ xe đứng yên.';
      },
      draw: function (P, t) { rampDraw(P, t); },
      chart: rampChart,
    },

    circuit: {
      label: '💡 Mạch điện',
      ask: 'Cường độ dòng điện thay đổi thế nào khi tăng hiệu điện thế hoặc điện trở? Dự đoán I trước khi chạy.',
      chartTitle: 'Định luật Ôm',
      chartAxis: 'I–R',
      legend: [[C.primary, 'Dây dẫn'], ['#1D4ED8', 'Electron'], ['#FBBF24', 'Bóng đèn']],
      params: [
        { key: 'U', label: 'Hiệu điện thế', sym: 'U', min: 1.5, max: 12, step: 0.1, def: 6, unit: ' V' },
        { key: 'R', label: 'Điện trở', sym: 'R', min: 5, max: 50, step: 1, def: 20, unit: ' Ω' },
      ],
      pred: { min: 0, max: 2.4, step: 0.05, def: 0.4, unit: ' A', label: 'Cường độ I (A)' },
      actual: function (P) { return P.U / P.R; },
      duration: function () { return 8; },
      live: function (P) { return 'I = ' + (P.U / P.R).toFixed(2) + ' A'; },
      readouts: function (P) {
        return [
          { label: 'Cường độ dòng điện', val: (P.U / P.R).toFixed(2) + ' A' },
          { label: 'Công suất tiêu thụ', val: (P.U * P.U / P.R).toFixed(1) + ' W' },
          { label: 'Điện trở', val: P.R + ' Ω' },
        ];
      },
      explain: function (P) {
        return 'Định luật Ôm: I = U/R. Hiệu điện thế càng lớn dòng càng mạnh; điện trở càng lớn dòng càng yếu. Công suất P = U²/R quyết định độ sáng của bóng đèn (' + (P.U * P.U / P.R).toFixed(0) + ' W).';
      },
      draw: function (P, t) { circDraw(P, t); },
      chart: circChart,
    },

    optics: {
      label: '🌈 Giao thoa',
      ask: 'Khoảng vân thay đổi thế nào khi đổi bước sóng, khoảng cách hai khe và khoảng cách tới màn? Dự đoán i.',
      chartTitle: 'Cường độ sáng trên màn',
      chartAxis: 'I(x)',
      legend: [[C.muted, 'Hai khe'], [C.primary, 'Sóng ánh sáng'], [C.accent, 'Vân giao thoa']],
      params: [
        { key: 'lam', label: 'Bước sóng', sym: 'λ', min: 400, max: 700, step: 5, def: 550, unit: ' nm' },
        { key: 'd', label: 'Khoảng cách hai khe', sym: 'd', min: 0.2, max: 1, step: 0.01, def: 0.5, unit: ' mm' },
        { key: 'D', label: 'Khoảng cách tới màn', sym: 'D', min: 0.5, max: 2, step: 0.05, def: 1, unit: ' m' },
      ],
      pred: { min: 0.2, max: 4, step: 0.05, def: 1.1, unit: ' mm', label: 'Khoảng vân i (mm)' },
      actual: optI,
      duration: function () { return 6; },
      live: function (P) { return 'i = ' + optI(P).toFixed(2) + ' mm'; },
      readouts: function (P) {
        return [
          { label: 'Khoảng vân i', val: optI(P).toFixed(2) + ' mm' },
          { label: 'Vân sáng bậc 1', val: '±' + optI(P).toFixed(2) + ' mm' },
          { label: 'Vân tối thứ nhất', val: '±' + (optI(P) / 2).toFixed(2) + ' mm' },
        ];
      },
      explain: function (P) {
        return 'Khoảng vân i = λD/d: bước sóng càng lớn hoặc màn càng xa thì vân càng thưa; hai khe càng xa nhau thì vân càng sát. Hiện i = ' + optI(P).toFixed(2) + ' mm.';
      },
      draw: function (P, t) { optDraw(P, t); },
      chart: optChart,
    },

    gas: {
      label: '🚲 Bơm xe',
      ask: 'Nén khí trong bơm xe: thể tích giảm thì áp suất thay đổi ra sao? Dự đoán áp suất P.',
      chartTitle: 'Đường đẳng nhiệt P–V',
      chartAxis: 'P–V',
      legend: [[C.primary, 'Phân tử khí'], [C.accent, 'Áp suất'], ['#E2E8F0', 'Pit-tông']],
      params: [
        { key: 'V', label: 'Thể tích', sym: 'V', min: 0.2, max: 1, step: 0.01, def: 0.5, unit: ' L' },
        { key: 'T', label: 'Nhiệt độ', sym: 'T', min: 250, max: 400, step: 5, def: 300, unit: ' K' },
      ],
      pred: { min: 30, max: 400, step: 5, def: 100, unit: ' kPa', label: 'Áp suất P (kPa)' },
      actual: gasP,
      duration: function () { return 8; },
      live: function (P) { return 'P = ' + gasP(P).toFixed(0) + ' kPa'; },
      readouts: function (P) {
        return [
          { label: 'Áp suất P', val: gasP(P).toFixed(0) + ' kPa' },
          { label: 'Tích P·V', val: (gasP(P) * P.V).toFixed(1) + ' kPa·L' },
          { label: 'Nhiệt độ T', val: Math.round(P.T) + ' K' },
        ];
      },
      explain: function (P) {
        return 'Với khối khí kín ở nhiệt độ không đổi (định luật Boyle–Mariotte), P·V = hằng số. Thể tích giảm còn ' + P.V.toFixed(2) + ' L thì áp suất tăng lên ' + gasP(P).toFixed(0) + ' kPa.';
      },
      draw: function (P, t) { gasDraw(P, t); },
      chart: gasChart,
    },
  };

  // ===================== KHỞI TẠO TRANG =====================
  const sims = (window.DB_SEED && window.DB_SEED.simulations) || [];
  const wanted = new URLSearchParams(location.search).get('s');
  const sim = wanted ? sims.filter(function (x) { return x.id === wanted; })[0] : null;

  function renderPicker() {
    $('#lab-view').hidden = true;
    $('#picker-view').hidden = false;
    document.title = 'Thí nghiệm ảo — PhysicsSim';
    $('#picker-grid').innerHTML = sims.slice()
      .sort(function (a, b) { return b.playCount - a.playCount; })
      .map(function (s) {
        const badge = s.badge === 'popular'
          ? '<span class="sim-badge pop">Phổ biến</span>'
          : s.badge === 'new' ? '<span class="sim-badge new">Mới</span>' : '';
        const tip = s.tip ? '<span class="sim-tip">' + esc(s.tip) + '</span>' : '';
        return '<div class="sim-card">' +
          '<div class="sim-art">' + badge + tip + ((window.SIM_ART || {})[s.id] || '') + '</div>' +
          '<div class="sim-body">' +
            '<span class="cat" style="color:' + ((window.SIM_CAT_COLORS || {})[s.category] || '#0284C7') + '">' + esc(s.category) + '</span>' +
            '<h3>' + esc(s.title) + '</h3>' +
            '<p class="params">Tham số: ' + esc(s.params) + '</p>' +
            '<div class="sim-actions"><a href="simulation.html?s=' + s.id + '" class="btn btn-primary btn-sm">Chọn thí nghiệm</a></div>' +
          '</div>' +
        '</div>';
      }).join('');
  }

  if (!sim) { renderPicker(); return; }
  const DEF = SIM_DEFS[sim.type] || SIM_DEFS.projectile;

  const P = {};
  DEF.params.forEach(function (p) { P[p.key] = p.def; });
  let pred = DEF.pred.def;
  let t = 0, playing = false, trail = [];
  let predInput, predChip;

  function duration() { return DEF.duration(P); }

  function syncPlay() {
    $('#btn-play').textContent = playing ? '▶ Đang chạy' : '▶ Chạy';
  }

  function renderHeader() {
    const title = 'Lab · ' + sim.title;
    document.title = sim.title + ' — PhysicsSim';
    $('#lab-title').textContent = title;
    $('#crumb-title').textContent = title;
    $('#sim-chip').textContent = DEF.label;
    $('#ask-text').textContent = DEF.ask;
    $('#chart-title').textContent = DEF.chartTitle;
    $('#chart-axis').textContent = DEF.chartAxis;
    $('#legend').innerHTML = DEF.legend.map(function (l) {
      return '<span class="legend-item"><span class="legend-dot" style="background:' + l[0] + '"></span>' + esc(l[1]) + '</span>';
    }).join('');
    if (predInput) {
      predInput.min = DEF.pred.min;
      predInput.max = DEF.pred.max;
      predInput.step = DEF.pred.step;
      predInput.value = pred;
      $('#pred-label').textContent = DEF.pred.label;
    }
  }

  function renderControls() {
    const box = $('#controls');
    box.innerHTML = DEF.params.map(function (p) {
      return '<div class="control-slider">' +
        '<label class="form-label">' + p.label + ' <i>' + p.sym + '</i> <b id="v-' + p.key + '"></b></label>' +
        '<input type="range" data-key="' + p.key + '" min="' + p.min + '" max="' + p.max + '" step="' + p.step + '" value="' + p.def + '">' +
        '</div>';
    }).join('') + '<p class="control-hint">Kéo thanh trượt, giá trị cập nhật tức thì.</p>';

    DEF.params.forEach(function (p) { refreshParamLabel(p); });

    box.addEventListener('input', function (e) {
      const input = e.target.closest('input[type=range]');
      if (!input) return;
      const key = input.dataset.key;
      P[key] = parseFloat(input.value);
      trail = [];
      t = 0;
      playing = false;
      const pd = DEF.params.filter(function (x) { return x.key === key; })[0];
      refreshParamLabel(pd);
      clampPred();
      syncPlay();
      renderResults();
      drawStage();
    });
  }

  function refreshParamLabel(p) {
    const el = document.getElementById('v-' + p.key);
    if (el) el.textContent = fmt(P[p.key], p.step) + p.unit;
  }

  function clampPred() {
    pred = clamp(pred, DEF.pred.min, DEF.pred.max);
    predInput.value = pred;
  }

  function renderResults() {
    const rows = [{ label: 'Dự đoán của bạn', val: fmt(pred, DEF.pred.step) + DEF.pred.unit, pred: true }]
      .concat(DEF.readouts(P).map(function (r) { return { label: r.label, val: r.val }; }));
    $('#results').innerHTML = rows.map(function (r) {
      return '<div class="result-row"><span>' + esc(r.label) + '</span><b' + (r.pred ? ' class="pred"' : '') + '>' + esc(r.val) + '</b></div>';
    }).join('');

    const actual = DEF.actual(P);
    const err = actual > 0 ? Math.abs(pred - actual) / actual * 100 : null;
    $('#err-val').textContent = err == null ? '—' : (err < 10 ? Math.round(err) : Math.round(err)) + '%';
    $('#explain').textContent = DEF.explain(P);
    predChip.textContent = fmt(pred, DEF.pred.step);
    $('#pred-unit').textContent = DEF.pred.unit;
  }

  function drawStage() {
    ctx.save();
    DEF.draw(P, t, trail);
    ctx.restore();
    $('#time-chip').textContent = t.toFixed(2);
    $('#coord-info').textContent = DEF.live(P, t);
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (playing) {
      t += dt;
      const D = duration();
      if (t >= D) {
        t = D;
        playing = false;
        syncPlay();
      }
      if (sim.type === 'projectile') {
        const T = pjT(P);
        const pos = t <= T
          ? { x: P.v0 * Math.cos(rad(P.alpha)) * t, y: P.h0 + P.v0 * Math.sin(rad(P.alpha)) * t - 0.5 * P.g * t * t }
          : { x: pjRange(P), y: 0 };
        trail.push({ x: pos.x, y: Math.max(0, pos.y) });
        if (trail.length > 400) trail.shift();
      }
    }
    drawStage();
    chartCtx.save();
    DEF.chart(P, t);
    chartCtx.restore();
    requestAnimationFrame(loop);
  }

  function bindUI() {
    predInput = $('#pred-range');
    predChip = $('#pred-chip-val');
    predInput.min = DEF.pred.min;
    predInput.max = DEF.pred.max;
    predInput.step = DEF.pred.step;
    predInput.value = pred;
    predInput.addEventListener('input', function () {
      pred = parseFloat(predInput.value);
      renderResults();
      drawStage();
    });

    $('#btn-pred-reset').addEventListener('click', function () {
      pred = DEF.pred.def;
      predInput.value = pred;
      renderResults();
      drawStage();
    });

    $('#btn-play').addEventListener('click', function () {
      if (!playing && t >= duration()) { t = 0; trail = []; }
      playing = !playing;
      syncPlay();
    });
    $('#btn-pause').addEventListener('click', function () {
      playing = false;
      syncPlay();
    });
    $('#btn-reset').addEventListener('click', function () {
      DEF.params.forEach(function (p) { P[p.key] = p.def; });
      pred = DEF.pred.def;
      t = 0; trail = []; playing = false;
      $$('#controls input[type=range]').forEach(function (input) {
        input.value = P[input.dataset.key];
      });
      DEF.params.forEach(refreshParamLabel);
      predInput.value = pred;
      syncPlay();
      renderResults();
      drawStage();
    });
    $('#btn-save').addEventListener('click', function () {
      toast('Đã lưu kết quả vào nhật ký học tập!', 'success');
    });
    $('#search-box').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') toast('Tính năng tìm kiếm sẽ có trong bản sau!', 'info');
    });
  }

  renderHeader();
  renderControls();
  bindUI();
  renderResults();
  syncPlay();
  drawStage();
  requestAnimationFrame(loop);
})();
