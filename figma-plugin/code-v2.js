// ============================================================
// PhysicsSim Design Generator — bản v2 (Figma plugin)
// BTL-04 · CSE122 · Hệ thống hỗ trợ dạy & học Vật lý đại cương
// Tự sinh 6 page thiết kế hoàn chỉnh:
//   3 · Khách       — index, courses, sim-library, login, register, forgot-password
//   4 · Sinh viên   — lesson-view, simulation, practice, exam-taking, my-progress
//   5 · Giảng viên  — lesson-editor, sim-editor, assignment-manager, class-stats
//   6 · Admin       — admin-dashboard, admin-users, admin-topics, notifications
//   7 · Chung       — profile, settings, 403, 404 + bộ trạng thái dùng chung
//   8 · Sơ đồ luồng — bản đồ prototype giữa các màn hình
// Chạy lại plugin sẽ tạo lại đúng 6 page trên, KHÔNG đụng vào page bạn tự làm.
// ============================================================

// ---------- Design tokens ----------
const C = {
  primary: '#1E3A8A', primaryHover: '#172A66', primarySoft: '#E8EDF8',
  accent: '#F59E0B', success: '#10B981', danger: '#EF4444',
  warning: '#F59E0B', info: '#3B82F6',
  ink: '#0F172A', text: '#334155', muted: '#64748B',
  line: '#E2E8F0', bg: '#F1F5F9', surface: '#FFFFFF', canvas: '#0F172A',
};
const SOFT = {
  primary: '#E8EDF8', success: '#D1FAE5', warning: '#FEF3C7',
  danger: '#FEE2E2', info: '#DBEAFE', neutral: '#F1F5F9',
};
const ON = { success: '#047857', warning: '#92400E', danger: '#B91C1C', info: '#1D4ED8', neutral: '#334155' };
const FONT = { ui: 'Inter', serif: 'Noto Serif' };

function rgb(hex) {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 };
}
const solid = (hex, opacity = 1) => ({ type: 'SOLID', color: rgb(hex), opacity });

async function loadFonts() {
  const list = [
    ['Inter', 'Regular'], ['Inter', 'Medium'], ['Inter', 'Semi Bold'], ['Inter', 'Bold'],
    ['Noto Serif', 'Regular'], ['Noto Serif', 'Bold'],
  ];
  for (const [family, style] of list) {
    try { await figma.loadFontAsync({ family, style }); } catch (e) { /* bỏ qua font thiếu */ }
  }
}

// ---------- Node cơ bản ----------
function frame(parent, name, w, h, o = {}) {
  const f = figma.createFrame();
  f.name = name;
  f.resize(w, h);
  f.fills = o.bg ? [solid(o.bg)] : [];
  if (o.border) { f.strokes = [solid(o.border)]; f.strokeWeight = 1; }
  if (o.radius) f.cornerRadius = o.radius;
  if (o.clip !== undefined) f.clipsContent = o.clip;
  else if (!o.layout) f.clipsContent = false;
  if (o.layout) {
    f.layoutMode = o.layout;
    f.primaryAxisSizingMode = o.primarySize || 'AUTO';
    f.counterAxisSizingMode = o.counterSize || 'AUTO';
    f.itemSpacing = o.gap || 0;
    f.paddingLeft = f.paddingRight = o.padX || 0;
    f.paddingTop = f.paddingBottom = o.padY || 0;
    if (o.alignItems) f.counterAxisAlignItems = o.alignItems;
    if (o.justify) f.primaryAxisAlignItems = o.justify;
  }
  parent.appendChild(f);
  return f;
}

function rect(parent, name, w, h, o = {}) {
  const r = figma.createRectangle();
  r.name = name;
  r.resize(w, h);
  r.fills = o.bg ? [solid(o.bg)] : [];
  if (o.border) { r.strokes = [solid(o.border)]; r.strokeWeight = 1; }
  if (o.radius) r.cornerRadius = o.radius;
  parent.appendChild(r);
  return r;
}

function text(parent, name, chars, o = {}) {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: o.family || FONT.ui, style: o.weight || 'Regular' };
  t.characters = chars;
  t.fontSize = o.size || 14;
  t.fills = [solid(o.color || C.text)];
  if (o.lh) t.lineHeight = { value: o.lh, unit: 'PIXELS' };
  if (o.w) { t.textAutoResize = 'HEIGHT'; t.resize(o.w, t.height); }
  parent.appendChild(t);
  return t;
}

// Hàng: chiều ngang cố định w (hoặc vừa nội dung khi hug), chiều cao theo nội dung
function row(parent, name, w, h, o = {}) {
  return frame(parent, name, w, h || 10, {
    layout: 'HORIZONTAL',
    primarySize: o.hug ? 'AUTO' : 'FIXED',
    counterSize: h ? 'FIXED' : 'AUTO',
    gap: o.gap || 0,
    padX: o.padX || 0,
    padY: o.padY || 0,
    alignItems: o.alignItems || 'CENTER',
    justify: o.justify,
    bg: o.bg, border: o.border, radius: o.radius,
  });
}

// Cột: chiều rộng cố định w (hoặc vừa nội dung khi hug), chiều cao theo nội dung (hoặc o.h)
function col(parent, name, w, o = {}) {
  return frame(parent, name, w, o.h || 10, {
    layout: 'VERTICAL',
    primarySize: o.h ? 'FIXED' : 'AUTO',
    counterSize: o.hug ? 'AUTO' : 'FIXED',
    gap: o.gap || 0,
    padX: o.padX || 0,
    padY: o.padY || 0,
    alignItems: o.alignItems,
    justify: o.justify,
    bg: o.bg, border: o.border, radius: o.radius,
  });
}

function card(parent, name, w, o = {}) {
  return frame(parent, name, w, 10, {
    bg: o.bg || C.surface,
    border: o.border === null ? null : (o.border || C.line),
    radius: o.radius || 12,
    layout: 'VERTICAL', primarySize: 'AUTO', counterSize: 'FIXED',
    gap: o.gap === undefined ? 12 : o.gap,
    padX: o.padX === undefined ? 20 : o.padX,
    padY: o.padY === undefined ? 20 : o.padY,
    alignItems: o.alignItems,
  });
}

function topLine(n) {
  try {
    n.strokes = [solid(C.line)];
    n.strokeWeight = 0;
    n.strokeTopWeight = 1;
  } catch (e) {
    try { n.strokes = [solid(C.line)]; n.strokeWeight = 1; } catch (e2) { /* bỏ qua */ }
  }
}

// ---------- Styles toàn cục ----------
async function getPaintStylesSafe() {
  if (typeof figma.getLocalPaintStylesAsync === 'function') {
    try { return await figma.getLocalPaintStylesAsync(); } catch (e) { /* bỏ qua */ }
  }
  if (typeof figma.getLocalPaintStyles === 'function') return figma.getLocalPaintStyles();
  return [];
}

async function getTextStylesSafe() {
  if (typeof figma.getLocalTextStylesAsync === 'function') {
    try { return await figma.getLocalTextStylesAsync(); } catch (e) { /* bỏ qua */ }
  }
  if (typeof figma.getLocalTextStyles === 'function') return figma.getLocalTextStyles();
  return [];
}

async function makePaintStyles() {
  const tokens = [
    ['Primary/600', C.primary], ['Primary/700', C.primaryHover], ['Primary/Soft', C.primarySoft],
    ['Accent', C.accent], ['Success', C.success], ['Danger', C.danger],
    ['Warning', C.warning], ['Info', C.info],
    ['Ink', C.ink], ['Text', C.text], ['Muted', C.muted],
    ['Line', C.line], ['Bg', C.bg], ['Surface', C.surface],
  ];
  const exists = new Set((await getPaintStylesSafe()).map(s => s.name));
  for (const [name, hex] of tokens) {
    if (exists.has(name)) continue;
    if (typeof figma.createPaintStyle !== 'function') break;
    const s = figma.createPaintStyle();
    s.name = name;
    s.paints = [solid(hex)];
  }
}

async function makeTextStyles() {
  const spec = [
    ['Display', 32, 'Bold'], ['H1', 24, 'Bold'], ['H2', 20, 'Semi Bold'],
    ['H3', 16, 'Semi Bold'], ['Body', 14, 'Regular'], ['Small', 12, 'Regular'], ['Caption', 11, 'Medium'],
  ];
  const exists = new Set((await getTextStylesSafe()).map(s => s.name));
  for (const [name, size, weight] of spec) {
    if (exists.has(name)) continue;
    if (typeof figma.createTextStyle !== 'function') break;
    const s = figma.createTextStyle();
    s.name = name;
    s.fontName = { family: FONT.ui, style: weight };
    s.fontSize = size;
  }
}

// ---------- Bộ UI dùng chung ----------
function pbtn(parent, label, kind = 'primary') {
  const s = {
    primary: { bg: C.primary, fg: '#FFFFFF' },
    secondary: { bg: C.surface, fg: C.ink, border: C.line },
    ghost: { bg: null, fg: C.primary },
    danger: { bg: C.danger, fg: '#FFFFFF' },
    accent: { bg: C.accent, fg: '#FFFFFF' },
  }[kind] || { bg: C.primary, fg: '#FFFFFF' };
  const b = frame(parent, 'btn · ' + label, 10, 10, {
    layout: 'HORIZONTAL', alignItems: 'CENTER', justify: 'CENTER',
    padX: 20, padY: 11, bg: s.bg, border: s.border || null, radius: 8,
  });
  text(b, 'label', label, { size: 14, weight: 'Semi Bold', color: s.fg });
  return b;
}

function pbadge(parent, label, kind = 'neutral') {
  const s = {
    neutral: { bg: SOFT.neutral, fg: ON.neutral },
    success: { bg: SOFT.success, fg: ON.success },
    warning: { bg: SOFT.warning, fg: ON.warning },
    danger: { bg: SOFT.danger, fg: ON.danger },
    info: { bg: SOFT.info, fg: ON.info },
  }[kind] || { bg: SOFT.neutral, fg: ON.neutral };
  const b = frame(parent, 'badge · ' + label, 10, 10, {
    layout: 'HORIZONTAL', alignItems: 'CENTER', padX: 10, padY: 4, bg: s.bg, radius: 999,
  });
  text(b, 'label', label, { size: 12, weight: 'Medium', color: s.fg });
  return b;
}

function pinput(parent, label, placeholder, w = 320, kind = null) {
  const wrap = col(parent, 'input · ' + label, w, { gap: 6 });
  if (label) text(wrap, 'label', label, { size: 12, color: C.muted });
  const box = frame(wrap, 'box', w, 40, {
    layout: 'HORIZONTAL', primarySize: 'FIXED', counterSize: 'FIXED',
    alignItems: 'CENTER', padX: 12, bg: C.surface,
    border: kind === 'error' ? C.danger : C.line, radius: 8,
  });
  box.resize(w, 40);
  text(box, 'ph', placeholder, { size: 14, color: kind === 'error' ? C.danger : '#94A3B8' });
  if (kind === 'error') text(wrap, 'msg', 'Trường này là bắt buộc', { size: 12, color: C.danger });
  return wrap;
}

function pselect(parent, label, value, w = 320) {
  const wrap = col(parent, 'select · ' + label, w, { gap: 6 });
  if (label) text(wrap, 'label', label, { size: 12, color: C.muted });
  const box = row(wrap, 'box', w, 40, { padX: 12, bg: C.surface, border: C.line, radius: 8, justify: 'SPACE_BETWEEN' });
  text(box, 'v', value, { size: 14, color: C.ink });
  text(box, 'caret', '▾', { size: 14, color: C.muted });
  return wrap;
}

function ptextarea(parent, label, ph, w = 330, h = 96) {
  const wrap = col(parent, 'textarea · ' + label, w, { gap: 6 });
  if (label) text(wrap, 'label', label, { size: 12, color: C.muted });
  const box = frame(wrap, 'box', w, h, {
    layout: 'VERTICAL', primarySize: 'FIXED', counterSize: 'FIXED',
    gap: 4, padX: 12, padY: 12, bg: C.surface, border: C.line, radius: 8,
  });
  box.resize(w, h);
  text(box, 'ph', ph, { size: 13, color: '#94A3B8' });
  text(box, 'hint', 'Hỗ trợ Markdown và công thức.', { size: 12, color: C.muted });
  return wrap;
}

function pcheckboxRow(parent, label, checked = false) {
  const r = row(parent, 'check · ' + label, 10, null, { hug: true, gap: 8 });
  const box = frame(r, 'box', 16, 16, { bg: checked ? C.primary : C.surface, border: checked ? null : C.line, radius: 4 });
  if (checked) {
    const tick = text(box, 'tick', '✓', { size: 11, weight: 'Bold', color: '#FFFFFF' });
    tick.x = (16 - tick.width) / 2;
    tick.y = (16 - tick.height) / 2;
  }
  text(r, 'label', label, { size: 13, color: C.text });
  return r;
}

function ptoggle(parent, on = false) {
  const t = frame(parent, 'toggle', 44, 24, { bg: on ? C.success : '#CBD5E1', radius: 999 });
  const knob = figma.createEllipse();
  knob.resize(18, 18);
  knob.fills = [solid('#FFFFFF')];
  t.appendChild(knob);
  knob.x = on ? 23 : 3;
  knob.y = 3;
  return t;
}

function ptoggleRow(parent, label, desc, on, w) {
  const r = row(parent, 'set · ' + label, w, null, { gap: 16 });
  const lc = col(r, 'text', w - 100, { gap: 2 });
  text(lc, 'l', label, { size: 14, weight: 'Medium', color: C.ink });
  text(lc, 'd', desc, { size: 12, color: C.muted });
  const sp = rect(r, 'sp', 1, 1, {});
  sp.layoutGrow = 1;
  ptoggle(r, on);
  return r;
}

function avatarChip(parent, letter, size = 36, bgHex = C.primary) {
  const wrap = frame(parent, 'avatar', size, size, {});
  const c = figma.createEllipse();
  c.resize(size, size);
  c.fills = [solid(bgHex)];
  wrap.appendChild(c);
  const t = text(wrap, 'letter', letter, { size: Math.max(11, Math.round(size * 0.38)), weight: 'Semi Bold', color: '#FFFFFF' });
  t.x = (size - t.width) / 2;
  t.y = (size - t.height) / 2;
  return wrap;
}

function statRow(parent, label, value, w = 200) {
  const r = row(parent, label, w, null, { justify: 'SPACE_BETWEEN' });
  text(r, label + '-l', label, { size: 12, color: C.muted });
  text(r, label + '-v', value, { size: 13, weight: 'Semi Bold', color: C.ink });
  return r;
}

function kpiCard(parent, label, value, sub, tone, w) {
  const softMap = { primary: SOFT.primary, success: SOFT.success, info: SOFT.info, accent: SOFT.warning, danger: SOFT.danger, warning: SOFT.warning };
  const baseMap = { primary: C.primary, success: C.success, info: C.info, accent: C.accent, danger: C.danger, warning: C.warning };
  const c = card(parent, 'kpi · ' + label, w, { gap: 8 });
  const icon = frame(c, 'icon', 36, 36, { bg: softMap[tone] || SOFT.primary, radius: 8 });
  const dot = rect(icon, 'dot', 14, 14, { bg: baseMap[tone] || C.primary, radius: 4 });
  dot.x = 11; dot.y = 11;
  text(c, 'value', value, { size: 24, weight: 'Bold', color: C.ink });
  text(c, 'label', label, { size: 13, color: C.text });
  text(c, 'sub', sub, { size: 11, color: C.muted, w: w - 40 });
  return c;
}

function trackBar(parent, w, pct, color = C.primary, h = 8) {
  const t = frame(parent, 'track', w, h, {});
  rect(t, 'bg', w, h, { bg: C.line, radius: h / 2 });
  const f = rect(t, 'fill', Math.max(4, Math.round(w * pct / 100)), h, { bg: color, radius: h / 2 });
  f.x = 0; f.y = 0;
  return t;
}

function progressRow(parent, label, pct, w, color = C.primary) {
  const wrap = col(parent, 'progress · ' + label, w, { gap: 6 });
  const top = row(wrap, 'top', w, 18, { justify: 'SPACE_BETWEEN' });
  text(top, 'l', label, { size: 13, color: C.text });
  text(top, 'v', pct + '%', { size: 13, weight: 'Semi Bold', color: C.ink });
  trackBar(wrap, w, pct, color);
  return wrap;
}

function noteBanner(parent, kind, msg, w) {
  const base = { success: C.success, warning: C.warning, danger: C.danger, info: C.info, neutral: C.muted }[kind] || C.info;
  const on = ON[kind] || ON.info;
  const b = row(parent, 'banner', w, null, { bg: SOFT[kind] || SOFT.info, radius: 8, padX: 12, padY: 10, gap: 10 });
  const d = figma.createEllipse();
  d.resize(8, 8);
  d.fills = [solid(base)];
  b.appendChild(d);
  text(b, 'msg', msg, { size: 13, weight: 'Medium', color: on, w: w - 52 });
  return b;
}

function slider(parent, name, label, val, w = 220) {
  const s = frame(parent, name, w, 46, {});
  const l = text(s, name + '-l', label, { size: 12, color: C.muted });
  const v = text(s, name + '-v', val, { size: 12, weight: 'Medium', color: C.ink });
  v.x = w - v.width;
  const track = rect(s, name + '-track', w, 4, { bg: C.line, radius: 2 });
  track.y = 30;
  const fill = rect(s, name + '-fill', Math.round(w * 0.55), 4, { bg: C.primary, radius: 2 });
  fill.y = 30;
  const knob = figma.createEllipse();
  knob.resize(14, 14);
  knob.fills = [solid(C.surface)];
  knob.strokes = [solid(C.primary)];
  knob.strokeWeight = 2;
  s.appendChild(knob);
  knob.x = Math.round(w * 0.55) - 7;
  knob.y = 25;
  return s;
}

function qOption(parent, letter, txt, state, w) {
  const sel = state === 'selected';
  const r = row(parent, 'option ' + letter, w, null, {
    padX: 14, padY: 12, gap: 12, alignItems: 'CENTER',
    bg: sel ? SOFT.primary : C.surface, border: sel ? C.primary : C.line, radius: 10,
  });
  const c = frame(r, 'radio', 18, 18, {});
  const outer = figma.createEllipse();
  outer.resize(18, 18);
  if (sel) {
    outer.fills = [solid(C.primary)];
  } else {
    outer.fills = [solid(C.surface)];
    outer.strokes = [solid('#94A3B8')];
    outer.strokeWeight = 1.5;
  }
  c.appendChild(outer);
  if (sel) {
    const inner = figma.createEllipse();
    inner.resize(8, 8);
    inner.fills = [solid('#FFFFFF')];
    c.appendChild(inner);
    inner.x = 5; inner.y = 5;
  }
  text(r, 'letter', letter, { size: 13, weight: 'Semi Bold', color: sel ? C.primary : C.muted });
  text(r, 'txt', txt, { size: 14, color: C.text, w: w - 90 });
  return r;
}

function clockBox(parent, timeStr, label, w = 170) {
  const wrap = col(parent, 'clock', w, { gap: 6, alignItems: 'CENTER' });
  const box = frame(wrap, 'box', w, 60, { bg: C.ink, radius: 10 });
  const t = text(box, 'time', timeStr, { size: 26, weight: 'Bold', color: '#FFFFFF' });
  t.x = (w - t.width) / 2;
  t.y = (60 - t.height) / 2;
  if (label) text(wrap, 'l', label, { size: 11, color: C.muted });
  return wrap;
}

function qPalette(parent, count, cols, current, answered) {
  const wrap = col(parent, 'palette', cols * 40 - 8, { gap: 8 });
  for (let r0 = 0; r0 < Math.ceil(count / cols); r0++) {
    const r = row(wrap, 'pr', 10, null, { hug: true, gap: 8 });
    for (let c0 = 0; c0 < cols; c0++) {
      const i = r0 * cols + c0;
      if (i >= count) break;
      const n = i + 1;
      const isCur = i === current;
      const isAns = answered.indexOf(i) !== -1;
      const sq = frame(r, 'q' + n, 32, 32, {
        bg: isAns ? C.primary : C.surface,
        border: isCur ? C.primary : (isAns ? null : C.line),
        radius: 8, layout: 'VERTICAL', primarySize: 'FIXED', counterSize: 'FIXED',
        alignItems: 'CENTER', justify: 'CENTER',
      });
      sq.resize(32, 32);
      text(sq, 'n', String(n), { size: 12, weight: 'Medium', color: isAns ? '#FFFFFF' : (isCur ? C.primary : C.muted) });
    }
  }
  return wrap;
}

function barChart(parent, w, h, title, data, o = {}) {
  const wrap = card(parent, 'chart · ' + title, w, { gap: 14 });
  text(wrap, 't', title, { size: 16, weight: 'Semi Bold', color: C.ink });
  if (o.sub) text(wrap, 's', o.sub, { size: 12, color: C.muted });
  const pw = w - 40;
  const plot = frame(wrap, 'plot', pw, h, {});
  const axisY = h - 24;
  const axis = rect(plot, 'axis', pw, 1, { bg: C.line });
  axis.x = 0; axis.y = axisY;
  const n = data.length;
  const bw = Math.min(56, Math.floor((pw - 60) / n) - 24);
  const gap = (pw - n * bw) / (n + 1);
  data.forEach((item, i) => {
    const label = item[0];
    const frac = item[1];
    const color = item[2];
    const bh = Math.max(6, Math.round(frac * (axisY - 30)));
    const bx = Math.round(gap + i * (bw + gap));
    const bar = rect(plot, 'bar · ' + label, bw, bh, { bg: color || C.primary, radius: 6 });
    bar.x = bx; bar.y = axisY - bh;
    const vl = text(plot, 'v · ' + label, o.val ? o.val(frac) : Math.round(frac * 100) + '%', { size: 11, weight: 'Medium', color: C.text });
    vl.x = bx + (bw - vl.width) / 2;
    vl.y = axisY - bh - 18;
    const cl = text(plot, 'l · ' + label, label, { size: 12, color: C.muted });
    cl.x = bx + (bw - cl.width) / 2;
    cl.y = axisY + 8;
  });
  return wrap;
}

function lineChart(parent, w, h, title, labels, values, o = {}) {
  const wrap = card(parent, 'chart · ' + title, w, { gap: 14 });
  text(wrap, 't', title, { size: 16, weight: 'Semi Bold', color: C.ink });
  if (o.sub) text(wrap, 's', o.sub, { size: 12, color: C.muted });
  const pw = w - 40;
  const plot = frame(wrap, 'plot', pw, h, {});
  for (let g = 0; g < 4; g++) {
    const gy = Math.round(16 + g * ((h - 48) / 3));
    const gl = rect(plot, 'grid', pw - 40, 1, { bg: C.line });
    gl.x = 34; gl.y = gy;
    const yl = text(plot, 'yl', o.yLabel ? o.yLabel(1 - g / 3) : '', { size: 10, color: C.muted });
    yl.x = 0; yl.y = gy - 6;
  }
  const n = values.length;
  const px0 = 46, px1 = pw - 12, py0 = h - 34, py1 = 16;
  const pts = values.map((v, i) => [px0 + (i * (px1 - px0)) / (n - 1), py0 - v * (py0 - py1)]);
  const d = pts.map((p, i) => (i === 0 ? 'M' : 'L') + ' ' + Math.round(p[0]) + ' ' + Math.round(p[1])).join(' ');
  const line = figma.createVector();
  line.vectorPaths = [{ windingRule: 'NONE', data: d }];
  line.strokes = [solid(C.primary)];
  line.strokeWeight = 2.5;
  line.strokeCap = 'ROUND';
  plot.appendChild(line);
  pts.forEach((p, i) => {
    const dot = figma.createEllipse();
    dot.resize(8, 8);
    dot.fills = [solid(C.accent)];
    plot.appendChild(dot);
    dot.x = p[0] - 4; dot.y = p[1] - 4;
    const ll = text(plot, 'xl · ' + labels[i], labels[i], { size: 11, color: C.muted });
    ll.x = p[0] - ll.width / 2;
    ll.y = h - 22;
  });
  return wrap;
}

function renderCell(cell, cd, cw) {
  if (cd.t === 'badge') {
    pbadge(cell, cd.v, cd.kind || 'neutral');
  } else if (cd.t === 'user') {
    const u = row(cell, 'u', 10, null, { hug: true, gap: 10 });
    avatarChip(u, (cd.v || '?').trim().charAt(0), 32);
    if (cd.sub) {
      const uc = col(u, 'ut', 10, { hug: true, gap: 0 });
      text(uc, 'n', cd.v, { size: 14, weight: 'Semi Bold', color: C.ink });
      text(uc, 's', cd.sub, { size: 11, color: C.muted });
    } else {
      text(u, 'n', cd.v, { size: 14, weight: 'Semi Bold', color: C.ink });
    }
  } else if (cd.t === 'actions') {
    const a = row(cell, 'a', 10, null, { hug: true, gap: 14 });
    cd.items.forEach(it => text(a, it.label, it.label, { size: 13, weight: 'Medium', color: it.color || C.primary }));
  } else if (cd.t === 'progress') {
    const p = col(cell, 'p', cw - 6, { gap: 5 });
    text(p, 'pv', cd.v, { size: 12, weight: 'Medium', color: C.ink });
    trackBar(p, Math.max(50, cw - 24), cd.pct, cd.color || C.primary, 6);
  } else if (cd.t === 'toggle') {
    ptoggle(cell, !!cd.on);
  } else if (cd.t === 'two') {
    const c2 = col(cell, 'two', 10, { hug: true, gap: 0 });
    text(c2, 'a', cd.v, { size: 14, weight: 'Medium', color: C.ink });
    text(c2, 'b', cd.sub, { size: 12, color: C.muted });
  } else {
    text(cell, 't', String(cd.v), {
      size: cd.size || 14,
      weight: cd.weight || 'Regular',
      color: cd.color || C.text,
      w: cd.wrap ? cw - 8 : undefined,
    });
  }
}

function table(parent, w, cols, rows, o = {}) {
  const t = card(parent, o.name || 'table', w, { gap: 0, padX: 0, padY: 0 });
  const head = row(t, 'head', w, 44, { bg: '#F8FAFC', padX: 20 });
  cols.forEach(cn => {
    const cell = frame(head, 'col · ' + cn[0], cn[1], 20, {});
    text(cell, 'c', cn[0].toUpperCase(), { size: 11, weight: 'Medium', color: C.muted });
  });
  rows.forEach((cells, ri) => {
    const r = row(t, 'row · ' + (ri + 1), w, 56, { padX: 20 });
    topLine(r);
    cells.forEach((cd, ci) => {
      const cw = cols[ci] ? cols[ci][1] : 100;
      const cell = frame(r, 'cell', cw, 20, {});
      renderCell(cell, cd, cw);
    });
  });
  return t;
}

function pillsRow(parent, items, activeIdx, w) {
  const r = row(parent, 'pills', w || 10, null, { hug: true, gap: 8 });
  items.forEach((s, i) => {
    const on = i === activeIdx;
    const pill = row(r, 'pill · ' + s, 10, 32, {
      hug: true, padX: 14, justify: 'CENTER',
      bg: on ? C.primary : C.surface, border: on ? null : C.line, radius: 999,
    });
    text(pill, 't', s, { size: 13, weight: 'Medium', color: on ? '#FFFFFF' : C.text });
  });
  return r;
}

function searchBox(parent, ph, w, h = 36) {
  const s = row(parent, 'search', w, h, { padX: 12, gap: 8, bg: C.surface, border: C.line, radius: 8 });
  text(s, 'ph', ph, { size: 13, color: '#94A3B8' });
  return s;
}

// ---------- Khung trang guest ----------
function buildNavbarGuest(f) {
  const nav = row(f, 'navbar', 1440, 64, { bg: C.surface, padX: 48, gap: 20 });
  text(nav, 'logo', 'PhysicsSim', { size: 18, weight: 'Bold', color: C.primary });
  const sp = rect(nav, 'sp', 1, 1, {});
  sp.layoutGrow = 1;
  const menu = row(nav, 'menu', 10, null, { hug: true, gap: 20 });
  text(menu, 'm1', 'Khóa học', { size: 14, weight: 'Medium', color: C.text });
  text(menu, 'm2', 'Thư viện thí nghiệm', { size: 14, weight: 'Medium', color: C.text });
  text(menu, 'm3', 'Về chúng tôi', { size: 14, weight: 'Medium', color: C.text });
  pbtn(menu, 'Đăng nhập', 'ghost');
  pbtn(menu, 'Đăng ký', 'primary');
  const ln = rect(f, 'nav-line', 1440, 1, { bg: C.line });
  ln.x = 0; ln.y = 64;
}

function buildFooter(f, y) {
  const foot = row(f, 'footer', 1440, 190, { bg: C.ink, gap: 120, padX: 96, padY: 40, alignItems: 'MIN' });
  foot.y = y;
  const cols = [
    ['PhysicsSim', 'Hệ thống hỗ trợ giảng dạy và học tập\nmôn Vật lý đại cương'],
    ['Chuyên đề', 'Cơ học\nNhiệt học\nĐiện - Từ học\nQuang học'],
    ['Liên kết', 'Khóa học\nThư viện thí nghiệm\nĐăng ký tài khoản'],
    ['Liên hệ', 'physicssim@edu.vn\nGitHub: BTL-04 · Nhóm 3 SV'],
  ];
  cols.forEach(cd => {
    const c = col(foot, cd[0], 240, { gap: 8, alignItems: 'MIN' });
    text(c, 't', cd[0], { size: 14, weight: 'Semi Bold', color: '#CBD5E1' });
    text(c, 'd', cd[1], { size: 12, color: '#94A3B8', lh: 18 });
  });
  const cr = text(f, 'copyright', '© 2026 PhysicsSim — BTL-04 · CSE122 · Nhóm 3 sinh viên', { size: 12, color: '#64748B' });
  cr.x = 96;
  cr.y = y + 160;
  return foot;
}

// ---------- Khung app (sidebar + topbar + nội dung) ----------
function buildShell(parent, o) {
  const w = 1440;
  const h = o.h || 960;
  const f = frame(parent, o.name, w, h, { bg: C.bg, clip: true });

  const side = col(f, 'sidebar', 256, {
    h: h, bg: C.surface, border: C.line, padX: 16, padY: 20, justify: 'SPACE_BETWEEN',
  });
  const menu = col(side, 'menu', 224, { gap: 4 });
  text(menu, 'logo', 'PhysicsSim', { size: 18, weight: 'Bold', color: C.primary });
  rect(menu, 'logo-space', 10, 14, {});
  o.menu.forEach((mi, i) => {
    const active = i === o.active;
    const it = row(menu, 'mi · ' + mi, 224, 40, { padX: 12, gap: 12, bg: active ? SOFT.primary : null, radius: 8 });
    rect(it, 'icon', 20, 20, { bg: active ? C.primary : SOFT.primary, radius: 4 });
    text(it, 'label', mi, { size: 14, weight: 'Medium', color: active ? C.primary : C.ink });
  });
  const bottom = col(side, 'bottom', 224, { gap: 6, padY: 10 });
  const urow = row(bottom, 'user', 224, null, { gap: 10 });
  avatarChip(urow, (o.user || 'A').charAt(0), 36);
  const un = col(urow, 'info', 10, { hug: true, gap: 0 });
  text(un, 'name', o.user || 'Sinh viên', { size: 13, weight: 'Semi Bold', color: C.ink });
  text(un, 'role', o.role || 'Sinh viên', { size: 11, color: C.muted });
  text(bottom, 'logout', 'Đăng xuất', { size: 12, weight: 'Medium', color: C.danger });

  const top = row(f, 'topbar', w - 256, 64, { bg: C.surface, border: C.line, padX: 24, gap: 12 });
  top.x = 256;
  text(top, 'crumb', 'PhysicsSim / ' + (o.title || ''), { size: 13, color: C.muted });
  const sp = rect(top, 'sp', 1, 1, {});
  sp.layoutGrow = 1;
  searchBox(top, 'Tìm kiếm…', 220, 36);
  const bell = figma.createEllipse();
  bell.resize(36, 36);
  bell.fills = [solid(C.bg)];
  top.appendChild(bell);
  avatarChip(top, (o.user || 'A').charAt(0), 32);

  const content = frame(f, 'content', w - 256, h - 64, {
    layout: 'VERTICAL', primarySize: 'FIXED', counterSize: 'FIXED',
    gap: 20, padX: 32, padY: 28,
  });
  content.resize(w - 256, h - 64);
  content.x = 256;
  content.y = 64;
  text(content, 'title', o.title || '', { size: 24, weight: 'Bold', color: C.ink });
  o.content(content);
  return f;
}

// ---------- Bố trí màn hình lên page ----------
let SX = 80;
const SY = 150;
function placeScreen(p, name, h, builder) {
  const label = text(p, name + ' · nhãn', name, { size: 15, weight: 'Semi Bold', color: C.ink });
  label.x = SX;
  label.y = SY - 34;
  const f = frame(p, name, 1440, h, { bg: C.bg, clip: true });
  f.x = SX;
  f.y = SY;
  builder(f);
  SX += 1520;
  return f;
}

function pageHeader(p, kicker, title, sub) {
  const k = text(p, 'kicker', kicker, { size: 12, weight: 'Medium', color: C.muted });
  k.x = 80; k.y = 44;
  const t = text(p, 'title', title, { size: 28, weight: 'Bold', color: C.ink });
  t.x = 80; t.y = 66;
  if (sub) {
    const s = text(p, 'sub', sub, { size: 13, color: C.muted });
    s.x = 80; s.y = 108;
  }
}

// ============================================================
// PAGE 3 · KHÁCH
// ============================================================
function buildHome(f) {
  buildNavbarGuest(f);

  const hero = frame(f, 'hero', 1440, 320, {
    bg: C.primary, layout: 'VERTICAL', gap: 14, padX: 96, padY: 56,
    primarySize: 'FIXED', counterSize: 'FIXED', alignItems: 'MIN',
  });
  hero.resize(1440, 320);
  hero.y = 64;
  text(hero, 'kick', 'VẬT LÝ ĐẠI CƯƠNG · CƠ – NHIỆT – ĐIỆN – QUANG', { size: 12, weight: 'Medium', color: '#93C5FD' });
  text(hero, 'title', 'Học Vật lý không còn khô khan với thí nghiệm ảo', { size: 32, weight: 'Bold', color: '#FFFFFF', w: 900 });
  text(hero, 'sub', 'Chạy thí nghiệm ảo, vẽ biểu đồ lực, luyện flashcard và làm đề kiểm tra ngay trên trình duyệt.', { size: 14, color: '#DBEAFE', w: 760 });
  const ctas = row(hero, 'ctas', 10, null, { hug: true, gap: 12 });
  pbtn(ctas, 'Bắt đầu học miễn phí', 'secondary');
  pbtn(ctas, 'Xem thí nghiệm mẫu', 'accent');

  const ft = text(f, 'features-title', 'Vì sao chọn PhysicsSim?', { size: 20, weight: 'Semi Bold', color: C.ink });
  ft.x = 96; ft.y = 424;
  const feats = row(f, 'features', 1440, 190, { padX: 96, gap: 24, alignItems: 'MIN' });
  feats.y = 464;
  const featData = [
    ['Mô phỏng thí nghiệm', 'Đổi tham số và xem quỹ đạo, dao động, mạch điện thay đổi theo thời gian thực.'],
    ['Vẽ biểu đồ lực', 'Kéo thả vectơ lực lên vật, hệ thống kiểm tra phương chiều và chấm điểm.'],
    ['Flashcard & trắc nghiệm', 'Ôn công thức bằng thẻ lật hai mặt và quiz nhanh kèm giải thích đáp án.'],
  ];
  featData.forEach(fd => {
    const c = card(feats, fd[0], 410, { gap: 10, padX: 24, padY: 24 });
    rect(c, 'icon', 40, 40, { bg: SOFT.primary, radius: 8 });
    text(c, 't', fd[0], { size: 16, weight: 'Semi Bold', color: C.ink });
    text(c, 'd', fd[1], { size: 13, color: C.muted, lh: 20, w: 360 });
  });

  const ct = text(f, 'topics-title', 'Các chuyên đề', { size: 20, weight: 'Semi Bold', color: C.ink });
  ct.x = 96; ct.y = 694;
  const topics = row(f, 'topics', 1440, 170, { padX: 96, gap: 24, alignItems: 'MIN' });
  topics.y = 734;
  const topicData = [
    ['Chương 1 · Cơ học', 'Định luật Newton, ném xiên, ma sát, công – năng lượng.', '12 bài giảng · 4 thí nghiệm'],
    ['Chương 2 · Nhiệt học', 'Khí lý tưởng, định luật I nhiệt động lực học.', '9 bài giảng · 2 thí nghiệm'],
    ['Chương 3 · Điện học', 'Điện trường, mạch một chiều, định luật Ohm.', '11 bài giảng · 3 thí nghiệm'],
    ['Chương 4 · Quang học', 'Giao thoa, khúc xạ, thí nghiệm khe Y-âng.', '8 bài giảng · 2 thí nghiệm'],
  ];
  topicData.forEach(td => {
    const c = card(topics, td[0], 298, { gap: 8, padX: 20, padY: 20 });
    pbadge(c, td[0].split('·')[0].trim(), 'info');
    text(c, 't', td[0], { size: 15, weight: 'Semi Bold', color: C.ink });
    text(c, 'd', td[1], { size: 12, color: C.muted, lh: 18, w: 258 });
    text(c, 'm', td[2], { size: 11, color: C.primary, weight: 'Medium' });
  });

  const rt = text(f, 'roles-title', 'Một hệ thống, ba vai trò', { size: 20, weight: 'Semi Bold', color: C.ink });
  rt.x = 96; rt.y = 944;
  const roles = row(f, 'roles', 1440, 150, { padX: 96, gap: 24, alignItems: 'MIN' });
  roles.y = 984;
  const roleData = [
    ['Sinh viên', 'Học bài, chạy thí nghiệm, làm bài tập và theo dõi tiến độ.'],
    ['Giảng viên', 'Soạn bài giảng, thiết kế thí nghiệm, chấm điểm và xem thống kê.'],
    ['Quản trị viên', 'Quản lý tài khoản, chuyên đề và giám sát hoạt động hệ thống.'],
  ];
  roleData.forEach(rd => {
    const c = card(roles, rd[0], 410, { gap: 8, padX: 24, padY: 24 });
    const r0 = row(c, 'head', 10, null, { hug: true, gap: 10 });
    avatarChip(r0, rd[0].charAt(0), 36, C.primary);
    text(r0, 't', rd[0], { size: 15, weight: 'Semi Bold', color: C.ink });
    text(c, 'd', rd[1], { size: 13, color: C.muted, lh: 20, w: 360 });
  });

  const cta = frame(f, 'cta', 1440, 150, {
    bg: C.primary, layout: 'VERTICAL', gap: 12, alignItems: 'CENTER', justify: 'CENTER',
    primarySize: 'FIXED', counterSize: 'FIXED',
  });
  cta.resize(1440, 150);
  cta.y = 1154;
  text(cta, 'cta-t', 'Sẵn sàng chinh phục Vật lý đại cương?', { size: 24, weight: 'Bold', color: '#FFFFFF' });
  text(cta, 'cta-s', 'Tạo tài khoản miễn phí để chạy thí nghiệm, làm bài tập và theo dõi tiến độ.', { size: 14, color: '#DBEAFE' });
  pbtn(cta, 'Đăng ký học ngay', 'accent');

  buildFooter(f, 1310);
}

function buildCourses(f) {
  buildNavbarGuest(f);
  const t = text(f, 'title', 'Danh sách khóa học', { size: 28, weight: 'Bold', color: C.ink });
  t.x = 96; t.y = 100;
  const s = text(f, 'sub', 'Chọn chuyên đề và bắt đầu hành trình chinh phục Vật lý đại cương.', { size: 14, color: C.muted });
  s.x = 96; s.y = 142;
  const filter = row(f, 'filter', 1440, null, { padX: 96, gap: 16 });
  filter.y = 186;
  searchBox(filter, 'Tìm khóa học, bài giảng…', 300);
  pillsRow(filter, ['Tất cả', 'Cơ học', 'Nhiệt học', 'Điện học', 'Quang học'], 0);

  const grid = frame(f, 'grid', 1440, 500, { padX: 96 });
  grid.y = 250;
  const data = [
    ['Cơ học', 'Định luật Newton & chuyển động', '12 bài giảng · 4 thí nghiệm', 65, 'Đang học', 'info'],
    ['Cơ học', 'Công và năng lượng', '10 bài giảng · 3 thí nghiệm', 40, 'Đang học', 'info'],
    ['Nhiệt học', 'Nhiệt động lực học cơ bản', '9 bài giảng · 2 thí nghiệm', 0, 'Chưa bắt đầu', 'neutral'],
    ['Điện học', 'Điện trường & mạch một chiều', '11 bài giảng · 3 thí nghiệm', 20, 'Đang học', 'info'],
    ['Quang học', 'Giao thoa & khúc xạ ánh sáng', '8 bài giảng · 2 thí nghiệm', 0, 'Chưa bắt đầu', 'neutral'],
    ['Tổng hợp', 'Ôn tập cuối kỳ', '20 câu trắc nghiệm', 10, 'Đang học', 'info'],
  ];
  data.forEach((d, i) => {
    const c = card(grid, d[1], 400, { gap: 8, padX: 20, padY: 20 });
    c.x = 96 + (i % 3) * 424;
    c.y = Math.floor(i / 3) * 250;
    const head = row(c, 'head', 360, null, { justify: 'SPACE_BETWEEN' });
    pbadge(head, d[0], 'info');
    pbadge(head, d[4], d[5]);
    text(c, 't', d[1], { size: 16, weight: 'Semi Bold', color: C.ink, w: 360 });
    text(c, 'm', d[2], { size: 12, color: C.muted });
    progressRow(c, 'Tiến độ', d[3], 360);
    const foot = row(c, 'foot', 360, null, { gap: 8 });
    pbtn(foot, 'Vào học', 'primary');
    pbtn(foot, 'Xem trước', 'ghost');
  });

  buildFooter(f, 790);
}

function buildSimLibrary(f) {
  buildNavbarGuest(f);
  const t = text(f, 'title', 'Thư viện thí nghiệm ảo', { size: 28, weight: 'Bold', color: C.ink });
  t.x = 96; t.y = 100;
  const s = text(f, 'sub', 'Chạy trực tiếp trên trình duyệt — đổi tham số và quan sát kết quả ngay lập tức.', { size: 14, color: C.muted });
  s.x = 96; s.y = 142;
  const filter = row(f, 'filter', 1440, null, { padX: 96, gap: 16 });
  filter.y = 186;
  pillsRow(filter, ['Tất cả', 'Cơ học', 'Nhiệt học', 'Điện học', 'Quang học'], 0);
  const sort = pselect(filter, null, 'Sắp xếp: Phổ biến nhất', 220);
  sort.y = 0;

  const grid = frame(f, 'grid', 1440, 520, { padX: 96 });
  grid.y = 250;
  const data = [
    ['Chuyển động ném xiên', 'Cơ học', 'α, v0, g', 'Phổ biến', 'warning', 'M 40 100 Q 150 20 260 100'],
    ['Con lắc đơn', 'Cơ học', 'L, g, θ0', '', null, 'M 150 20 L 150 90'],
    ['Mặt phẳng nghiêng', 'Cơ học', 'θ, μ, m', '', null, 'M 60 110 L 260 60'],
    ['Mạch điện một chiều', 'Điện học', 'U, R, I', 'Mới', 'success', 'M 60 80 L 120 80 L 120 40 L 200 40 L 200 80 L 260 80'],
    ['Giao thoa khe Y-âng', 'Quang học', 'λ, d, D', '', null, 'M 40 80 Q 90 30 140 80 Q 190 130 240 80'],
    ['Định luật Boyle', 'Nhiệt học', 'P, V, T', '', null, 'M 60 110 L 60 40 L 200 40 L 200 90'],
  ];
  data.forEach((d, i) => {
    const c = card(grid, d[0], 400, { gap: 8, padX: 20, padY: 20 });
    c.x = 96 + (i % 3) * 424;
    c.y = Math.floor(i / 3) * 250;
    const cv = frame(c, 'canvas', 360, 110, { bg: C.canvas, radius: 8, clip: true });
    const v = figma.createVector();
    v.vectorPaths = [{ windingRule: 'NONE', data: d[5] }];
    v.strokes = [solid(C.accent)];
    v.strokeWeight = 2.5;
    v.strokeCap = 'ROUND';
    cv.appendChild(v);
    const dot = figma.createEllipse();
    dot.resize(10, 10);
    dot.fills = [solid('#FFFFFF')];
    cv.appendChild(dot);
    dot.x = 170; dot.y = 55;
    const head = row(c, 'head', 360, null, { justify: 'SPACE_BETWEEN' });
    text(head, 't', d[0], { size: 15, weight: 'Semi Bold', color: C.ink });
    if (d[4]) pbadge(head, d[3], d[4]);
    const meta = row(c, 'meta', 360, null, { gap: 8 });
    pbadge(meta, d[1], 'info');
    text(meta, 'p', 'Tham số: ' + d[2], { size: 12, color: C.muted });
    const foot = row(c, 'foot', 360, null, { gap: 8 });
    pbtn(foot, 'Chạy mô phỏng', 'primary');
    pbtn(foot, 'Chi tiết', 'ghost');
  });

  buildFooter(f, 810);
}

function buildLogin(f) {
  buildNavbarGuest(f);
  const c = card(f, 'login-card', 400, { gap: 14, padX: 32, padY: 36, radius: 16 });
  c.x = 520; c.y = 150;
  text(c, 'logo', 'PhysicsSim', { size: 18, weight: 'Bold', color: C.primary });
  text(c, 'title', 'Chào mừng trở lại', { size: 24, weight: 'Bold', color: C.ink });
  text(c, 'sub', 'Đăng nhập để tiếp tục học tập', { size: 13, color: C.muted });
  pinput(c, 'Email', 'ban@edu.vn', 336);
  pinput(c, 'Mật khẩu', '••••••••', 336);
  const r0 = row(c, 'row', 336, null, { justify: 'SPACE_BETWEEN' });
  pcheckboxRow(r0, 'Ghi nhớ đăng nhập', false);
  text(r0, 'forgot', 'Quên mật khẩu?', { size: 12, weight: 'Medium', color: C.primary });
  pbtn(c, 'Đăng nhập', 'primary');
  pbtn(c, 'Tạo tài khoản mới', 'secondary');
  const demo = card(c, 'demo', 336, { bg: SOFT.primary, border: null, radius: 8, gap: 4, padX: 12, padY: 10 });
  text(demo, 'demo-t', 'Tài khoản demo (mật khẩu: 123456)', { size: 11, weight: 'Medium', color: C.primary });
  text(demo, 'demo-d', 'sinhvien@physicsim.vn\ngiangvien@physicsim.vn\nadmin@physicsim.vn', { size: 11, color: C.text, lh: 16 });
}

function buildRegister(f) {
  buildNavbarGuest(f);
  const c = card(f, 'register-card', 420, { gap: 12, padX: 32, padY: 36, radius: 16 });
  c.x = 510; c.y = 120;
  text(c, 'logo', 'PhysicsSim', { size: 18, weight: 'Bold', color: C.primary });
  text(c, 'title', 'Tạo tài khoản sinh viên', { size: 24, weight: 'Bold', color: C.ink });
  text(c, 'sub', 'Miễn phí — dùng email trường để được duyệt nhanh', { size: 13, color: C.muted, w: 356 });
  pinput(c, 'Họ và tên', 'Nguyễn Văn A', 356);
  pinput(c, 'Email', 'sinhvien@edu.vn', 356);
  pinput(c, 'Lớp', 'SE1601', 356);
  pinput(c, 'Mật khẩu', 'Tối thiểu 6 ký tự', 356, 'error');
  pinput(c, 'Nhập lại mật khẩu', '••••••••', 356);
  pcheckboxRow(c, 'Đồng ý với điều khoản sử dụng', true);
  pbtn(c, 'Đăng ký', 'primary');
  const r0 = row(c, 'row', 10, null, { hug: true, gap: 6 });
  text(r0, 'q', 'Đã có tài khoản?', { size: 12, color: C.muted });
  text(r0, 'a', 'Đăng nhập', { size: 12, weight: 'Medium', color: C.primary });
}

function buildForgot(f) {
  buildNavbarGuest(f);
  const c = card(f, 'forgot-card', 420, { gap: 12, padX: 32, padY: 36, radius: 16 });
  c.x = 510; c.y = 170;
  text(c, 'logo', 'PhysicsSim', { size: 18, weight: 'Bold', color: C.primary });
  text(c, 'title', 'Quên mật khẩu?', { size: 24, weight: 'Bold', color: C.ink });
  text(c, 'sub', 'Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.', { size: 13, color: C.muted, w: 356 });
  pinput(c, 'Email', 'ban@edu.vn', 356);
  pbtn(c, 'Gửi liên kết đặt lại', 'primary');
  noteBanner(c, 'success', 'Đã gửi! Vui lòng kiểm tra hộp thư của bạn.', 356);
  const r0 = row(c, 'row', 10, null, { hug: true, gap: 6 });
  text(r0, 'q', 'Nhớ ra mật khẩu rồi?', { size: 12, color: C.muted });
  text(r0, 'a', 'Quay lại đăng nhập', { size: 12, weight: 'Medium', color: C.primary });
}

// ============================================================
// PAGE 4 · SINH VIÊN
// ============================================================
const MENU_SV = ['Trang chủ', 'Bài giảng', 'Thực hành', 'Đề kiểm tra', 'Tiến độ'];

function buildLessonView(f) {
  buildShell(f, {
    name: 'lesson-view.html · Học bài tương tác',
    menu: MENU_SV, active: 1, title: 'Chương 1 · Định luật Newton',
    user: 'Hải Anh', role: 'Sinh viên', h: 940,
    content(content) {
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const left = col(cols, 'left', 740, { gap: 16 });
      const goals = card(left, 'goals', 740, { gap: 8 });
      text(goals, 'g-t', 'Mục tiêu bài học', { size: 16, weight: 'Semi Bold', color: C.ink });
      text(goals, 'g-d', '• Phát biểu được ba định luật Newton.\n• Vẽ đúng biểu đồ lực cho vật trên mặt phẳng nghiêng.\n• Áp dụng F = m·a để giải bài toán cơ bản.', { size: 13, color: C.text, lh: 22 });
      const theory = card(left, 'theory', 740, { gap: 12 });
      text(theory, 't-t', 'Định luật II — Gia tốc', { size: 16, weight: 'Semi Bold', color: C.ink, family: FONT.ui });
      text(theory, 't-d', 'Gia tốc của một vật tỉ lệ thuận với lực tổng hợp tác dụng lên vật và có cùng phương, chiều với lực đó; tỉ lệ nghịch với khối lượng của vật.', { size: 14, family: FONT.serif, color: C.text, lh: 24, w: 700 });
      const formula = col(theory, 'formula', 700, { bg: SOFT.primary, radius: 8, padX: 16, padY: 14, gap: 4, alignItems: 'CENTER' });
      text(formula, 'f-t', 'F = m · a', { size: 20, weight: 'Bold', family: FONT.serif, color: C.primary });
      text(formula, 'f-s', 'Áp dụng cho vật chỉ chịu lực F (hệ quy chiếu quán tính)', { size: 12, color: C.muted });
      const quiz = card(left, 'quiz', 740, { gap: 10 });
      const qh = row(quiz, 'q-head', 700, null, { gap: 10 });
      pbadge(qh, 'Câu hỏi kiểm tra nhanh', 'info');
      text(qh, 'q-n', 'Câu 1/3', { size: 12, color: C.muted });
      text(quiz, 'q-t', 'Một vật khối lượng 2 kg chịu lực tổng hợp 4 N. Gia tốc của vật là bao nhiêu?', { size: 14, color: C.text, lh: 22, w: 700 });
      qOption(quiz, 'A.', '2 m/s²', 'selected', 700);
      qOption(quiz, 'B.', '4 m/s²', 'idle', 700);
      qOption(quiz, 'C.', '8 m/s²', 'idle', 700);
      const right = col(cols, 'right', 340, { gap: 16 });
      const toc = card(right, 'toc', 340, { gap: 6 });
      text(toc, 'toc-t', 'Mục lục', { size: 16, weight: 'Semi Bold', color: C.ink });
      ['Định luật I — Quán tính', 'Định luật II — Gia tốc', 'Định luật III — Tương tác', 'Ví dụ minh họa', 'Câu hỏi kiểm tra'].forEach((s0, i) => {
        const active = i === 1;
        text(toc, 'toc-' + i, (i + 1) + '. ' + s0, { size: 13, weight: active ? 'Medium' : 'Regular', color: active ? C.primary : C.text });
      });
      const sim = card(right, 'mini-sim', 340, { gap: 8 });
      text(sim, 'sim-t', 'Mô phỏng kèm theo', { size: 16, weight: 'Semi Bold', color: C.ink });
      const cv = frame(sim, 'cv', 300, 140, { bg: C.canvas, radius: 8, clip: true });
      const p0 = figma.createVector();
      p0.vectorPaths = [{ windingRule: 'NONE', data: 'M 50 110 Q 150 30 250 110' }];
      p0.strokes = [solid(C.accent)];
      p0.strokeWeight = 2.5;
      p0.strokeCap = 'ROUND';
      cv.appendChild(p0);
      btn2(cv, 245, 100);
      pbtn(sim, 'Mở thí nghiệm', 'primary');
      pbtn(right, 'Đánh dấu đã học', 'secondary');
    },
  });
}

function btn2(canvas, x, y) {
  const dot = figma.createEllipse();
  dot.resize(12, 12);
  dot.fills = [solid('#FFFFFF')];
  canvas.appendChild(dot);
  dot.x = x; dot.y = y;
}

function buildSimulation(f) {
  buildShell(f, {
    name: 'simulation.html · Thí nghiệm ảo',
    menu: MENU_SV, active: 2, title: 'Thí nghiệm: Chuyển động ném xiên',
    user: 'Hải Anh', role: 'Sinh viên', h: 940,
    content(content) {
      const head = row(content, 'head', 1120, null, { gap: 12 });
      pbadge(head, 'Đang chạy', 'success');
      text(head, 'desc', 'Chương 1 · Cơ học — đổi tham số rồi nhấn Chạy', { size: 13, color: C.muted });
      const sp = rect(head, 'sp', 1, 1, {});
      sp.layoutGrow = 1;
      pbtn(head, 'Đặt lại mặc định', 'ghost');
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const params = card(cols, 'params', 250, { gap: 14 });
      text(params, 'p-t', 'Tham số', { size: 16, weight: 'Semi Bold', color: C.ink });
      slider(params, 'angle', 'Góc ném α', '45°', 210);
      slider(params, 'speed', 'Vận tốc đầu v0', '20 m/s', 210);
      slider(params, 'g', 'Gia tốc trọng trường g', '9.8 m/s²', 210);
      slider(params, 'h', 'Độ cao ban đầu h0', '0 m', 210);
      const controls = row(params, 'controls', 10, null, { hug: true, gap: 8 });
      pbtn(controls, 'Chạy', 'primary');
      pbtn(controls, 'Dừng', 'secondary');
      const canvas = frame(cols, 'canvas', 560, 420, { bg: C.canvas, radius: 12, clip: true });
      const ax = rect(canvas, 'ox', 480, 2, { bg: '#334155' });
      ax.x = 40; ax.y = 360;
      const ay = rect(canvas, 'oy', 2, 320, { bg: '#334155' });
      ay.x = 40; ay.y = 40;
      for (let gx = 1; gx < 6; gx++) {
        const g0 = rect(canvas, 'grid', 1, 320, { bg: '#1E293B' });
        g0.x = 40 + gx * 80; g0.y = 40;
      }
      const par = figma.createVector();
      par.vectorPaths = [{ windingRule: 'NONE', data: 'M 60 360 Q 280 80 500 360' }];
      par.strokes = [solid(C.accent)];
      par.strokeWeight = 2.5;
      par.strokeCap = 'ROUND';
      canvas.appendChild(par);
      const dot = figma.createEllipse();
      dot.resize(12, 12);
      dot.fills = [solid('#FFFFFF')];
      canvas.appendChild(dot);
      dot.x = 274; dot.y = 118;
      const vec = figma.createVector();
      vec.vectorPaths = [{ windingRule: 'NONE', data: 'M 280 124 L 330 84' }];
      vec.strokes = [solid(C.success)];
      vec.strokeWeight = 2;
      vec.strokeCap = 'ROUND';
      canvas.appendChild(vec);
      const lbl = text(canvas, 'formula', 'y(x) = x·tanα − g·x² / (2·v0²·cos²α)', { size: 12, color: '#94A3B8' });
      lbl.x = 60; lbl.y = 380;
      const time = text(canvas, 't', 't = 1.45 s', { size: 12, weight: 'Medium', color: C.accent });
      time.x = 60; time.y = 56;
      const results = card(cols, 'results', 270, { gap: 10 });
      text(results, 'r-t', 'Kết quả', { size: 16, weight: 'Semi Bold', color: C.ink });
      statRow(results, 'Tầm xa R', '40.8 m', 230);
      statRow(results, 'Độ cao cực đại H', '10.2 m', 230);
      statRow(results, 'Thời gian bay T', '2.9 s', 230);
      rect(results, 'div', 230, 1, { bg: C.line });
      const formula = col(results, 'formula', 230, { bg: SOFT.primary, radius: 8, padX: 12, padY: 10, gap: 4, alignItems: 'CENTER' });
      text(formula, 'f-t', 'R = v0² · sin(2α) / g', { size: 13, weight: 'Bold', family: FONT.serif, color: C.primary });
      text(results, 'r-e', 'Giải thích: tầm xa đạt cực đại khi α = 45°.', { size: 12, color: C.muted, lh: 18, w: 230 });
    },
  });
}

function buildPractice(f) {
  buildShell(f, {
    name: 'practice.html · Làm bài tập',
    menu: MENU_SV, active: 2, title: 'Bài tập',
    user: 'Hải Anh', role: 'Sinh viên', h: 980,
    content(content) {
      const filter = row(content, 'filter', 1120, null, { gap: 12 });
      pillsRow(filter, ['Tất cả', 'Chương 1', 'Chương 2', 'Chương 3'], 0);
      pselect(filter, null, 'Loại: Tất cả', 180);
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const list = col(cols, 'list', 760, { gap: 12 });
      const data = [
        ['Bài tập 3 · Ném xiên', 'Trắc nghiệm · 10 câu · Chương 1', 'Hạn: 05/12 · 23:59', 'warning', 'Sắp đến hạn', 'warning', 'Làm bài', 'primary'],
        ['Bài tập 2 · Ma sát', 'Tự luận · 3 bài · Chương 1', 'Đã nộp: 20/11', 'neutral', 'Chờ chấm', 'info', 'Xem bài nộp', 'secondary'],
        ['Quiz chương 2 · Nhiệt học', 'Trắc nghiệm · 15 câu · Chương 2', 'Hạn: 12/12 · 23:59', 'neutral', 'Chưa làm', 'neutral', 'Làm bài', 'primary'],
        ['Bài tập 1 · Định luật Newton', 'Trắc nghiệm · 10 câu · Chương 1', 'Đã chấm', 'neutral', 'Điểm 9.0', 'success', 'Xem nhận xét', 'secondary'],
      ];
      data.forEach(d => {
        const c = card(list, d[0], 760, { gap: 8, padX: 20, padY: 16 });
        const head = row(c, 'head', 720, null, { gap: 10 });
        text(head, 't', d[0], { size: 15, weight: 'Semi Bold', color: C.ink });
        const sp = rect(head, 'sp', 1, 1, {});
        sp.layoutGrow = 1;
        pbadge(head, d[4], d[5]);
        text(c, 'm', d[1] + '  ·  ' + d[2], { size: 12, color: C.muted });
        const foot = row(c, 'foot', 720, null, { gap: 8 });
        pbtn(foot, d[6], d[7]);
      });
      const side = col(cols, 'side', 340, { gap: 16 });
      const due = card(side, 'due', 340, { gap: 10 });
      text(due, 'd-t', 'Sắp đến hạn', { size: 16, weight: 'Semi Bold', color: C.ink });
      noteBanner(due, 'warning', 'Bài tập 3 · Ném xiên — còn 2 ngày', 300);
      statRow(due, 'Quiz chương 2', 'còn 9 ngày', 300);
      statRow(due, 'Bài đã hoàn thành', '3/4 tuần này', 300);
      const recent = card(side, 'recent', 340, { gap: 10 });
      text(recent, 'r-t', 'Điểm gần đây', { size: 16, weight: 'Semi Bold', color: C.ink });
      statRow(recent, 'Bài tập 1 · Newton', '9.0', 300);
      statRow(recent, 'Đề 15′ chương 1', '8.5', 300);
      statRow(recent, 'Quiz chương 2', '7.5', 300);
      const tip = card(side, 'tip', 340, { bg: SOFT.primary, border: null, gap: 8 });
      text(tip, 'tip-t', 'Mẹo ôn tập', { size: 14, weight: 'Semi Bold', color: C.primary });
      text(tip, 'tip-d', 'Làm quiz nhanh trước khi vào đề để nhớ công thức. Xem lại phần giải thích sau mỗi câu sai.', { size: 12, color: C.text, lh: 18, w: 300 });
    },
  });
}

function buildExamTaking(f) {
  buildShell(f, {
    name: 'exam-taking.html · Làm đề kiểm tra',
    menu: MENU_SV, active: 3, title: 'Đề giữa kỳ — Chương 1: Cơ học',
    user: 'Hải Anh', role: 'Sinh viên', h: 960,
    content(content) {
      const head = row(content, 'head', 1120, null, { gap: 16 });
      pbadge(head, 'Câu 3/20', 'info');
      pbadge(head, 'Đang làm bài', 'success');
      const sp = rect(head, 'sp', 1, 1, {});
      sp.layoutGrow = 1;
      clockBox(head, '01:24:36', 'còn lại');
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const main = col(cols, 'main', 760, { gap: 16 });
      const q = card(main, 'question', 760, { gap: 12 });
      text(q, 'q-n', 'Câu 3', { size: 12, weight: 'Medium', color: C.muted });
      text(q, 'q-t', 'Một vật khối lượng 2 kg chuyển động trên mặt phẳng ngang, hệ số ma sát giữa vật và mặt phẳng μ = 0.2. Lấy g = 9.8 m/s². Gia tốc của vật là bao nhiêu?', { size: 15, color: C.text, lh: 24, w: 720 });
      const given = col(q, 'given', 720, { bg: SOFT.primary, radius: 8, padX: 14, padY: 10, gap: 2 });
      text(given, 'g-t', 'Cho: m = 2 kg · μ = 0.2 · g = 9.8 m/s²', { size: 13, family: FONT.serif, color: C.primary, weight: 'Medium' });
      text(given, 'g-f', 'Gợi ý: a = μ·g (vật chuyển động chậm dần)', { size: 12, color: C.muted });
      qOption(q, 'A.', '1.96 m/s²', 'selected', 720);
      qOption(q, 'B.', '2.00 m/s²', 'idle', 720);
      qOption(q, 'C.', '9.80 m/s²', 'idle', 720);
      qOption(q, 'D.', '19.6 m/s²', 'idle', 720);
      const nav = row(q, 'nav', 720, null, { gap: 10 });
      pbtn(nav, 'Câu trước', 'secondary');
      pbtn(nav, 'Đánh dấu', 'ghost');
      const sp2 = rect(nav, 'sp', 1, 1, {});
      sp2.layoutGrow = 1;
      pbtn(nav, 'Câu sau', 'primary');
      const side = col(cols, 'side', 340, { gap: 16 });
      const map = card(side, 'map', 340, { gap: 10 });
      text(map, 'm-t', 'Bản đồ câu hỏi', { size: 16, weight: 'Semi Bold', color: C.ink });
      qPalette(map, 20, 8, 2, [0, 1, 3, 4, 5, 6]);
      const legend = row(map, 'legend', 300, null, { gap: 12 });
      text(legend, 'l1', '■ Đã trả lời (7)', { size: 11, color: C.primary });
      text(legend, 'l2', '□ Chưa trả lời (13)', { size: 11, color: C.muted });
      const submit = card(side, 'submit', 340, { gap: 10 });
      noteBanner(submit, 'warning', 'Bài sẽ tự động nộp khi hết giờ.', 300);
      pbtn(submit, 'Nộp bài', 'danger');
      pbtn(submit, 'Lưu tạm thời', 'secondary');
    },
  });
}

function buildMyProgress(f) {
  buildShell(f, {
    name: 'my-progress.html · Bảng điểm & tiến độ',
    menu: MENU_SV, active: 4, title: 'Điểm & tiến độ',
    user: 'Hải Anh', role: 'Sinh viên', h: 1040,
    content(content) {
      const kpis = row(content, 'kpis', 1120, null, { gap: 20, alignItems: 'MIN' });
      kpiCard(kpis, 'Điểm trung bình', '8.2', '+0.4 so với tháng trước', 'success', 265);
      kpiCard(kpis, 'Bài đã hoàn thành', '14/20', '70% chương trình', 'info', 265);
      kpiCard(kpis, 'Thí nghiệm đã chạy', '9', 'Cơ học: 5 · Điện: 4', 'primary', 265);
      kpiCard(kpis, 'Chuỗi học tập', '6 ngày', 'Duy trì đều đặn!', 'accent', 265);
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const left = col(cols, 'left', 740, { gap: 16 });
      const prog = card(left, 'prog', 740, { gap: 14 });
      text(prog, 'p-t', 'Tiến độ theo chuyên đề', { size: 16, weight: 'Semi Bold', color: C.ink });
      progressRow(prog, 'Chương 1 · Cơ học', 75, 700, C.primary);
      progressRow(prog, 'Chương 2 · Nhiệt học', 40, 700, C.info);
      progressRow(prog, 'Chương 3 · Điện học', 25, 700, C.accent);
      progressRow(prog, 'Chương 4 · Quang học', 10, 700, C.success);
      const chart = card(left, 'chart-wrap', 740, { gap: 14 });
      lineChart(chart, 740, 240, 'Điểm kiểm tra theo thời gian', ['KT1', 'KT2', 'Quiz 1', 'KT3', 'Giữa kỳ', 'Quiz 2'], [0.65, 0.7, 0.75, 0.8, 0.85, 0.82], { yLabel: v => Math.round(v * 10 * 10) / 10 + ' điểm' });
      const right = col(cols, 'right', 360, { gap: 16 });
      table(right, 360, [['Bài kiểm tra', 170], ['Ngày', 80], ['Điểm', 90]], [
        [{ t: 'two', v: 'Đề 15′ · Chương 1', sub: 'Trắc nghiệm' }, { t: 't', v: '10/11' }, { t: 'badge', v: '8.5', kind: 'info' }],
        [{ t: 'two', v: 'Đề 1 tiết · Chương 1', sub: 'Tự luận + TN' }, { t: 't', v: '05/11' }, { t: 'badge', v: '7.0', kind: 'info' }],
        [{ t: 'two', v: 'Quiz · Chương 2', sub: '15 câu' }, { t: 't', v: '28/10' }, { t: 'badge', v: '6.5', kind: 'warning' }],
        [{ t: 'two', v: 'Đề 15′ · Chương 3', sub: 'Trắc nghiệm' }, { t: 't', v: '18/10' }, { t: 'badge', v: '9.0', kind: 'success' }],
      ], { name: 'grades' });
      const goal = card(right, 'goal', 360, { bg: SOFT.primary, border: null, gap: 8 });
      text(goal, 'g-t', 'Mục tiêu của bạn', { size: 14, weight: 'Semi Bold', color: C.primary });
      text(goal, 'g-d', 'Hoàn thành 80% chương trình trước ngày 20/12 để đủ điều kiện dự thi cuối kỳ.', { size: 12, color: C.text, lh: 18, w: 320 });
      progressRow(goal, 'Hoàn thành mục tiêu', 70, 320);
    },
  });
}

// ============================================================
// PAGE 5 · GIẢNG VIÊN
// ============================================================
const MENU_GV = ['Bài giảng', 'Thí nghiệm', 'Bài tập & chấm', 'Thống kê'];

function buildLessonEditor(f) {
  buildShell(f, {
    name: 'lesson-editor.html · Soạn bài giảng',
    menu: MENU_GV, active: 0, title: 'Soạn bài giảng',
    user: 'Hương Giang', role: 'Giảng viên', h: 980,
    content(content) {
      const head = row(content, 'head', 1120, null, { gap: 12 });
      pbtn(head, '+ Soạn bài mới', 'primary');
      const sp = rect(head, 'sp', 1, 1, {});
      sp.layoutGrow = 1;
      searchBox(head, 'Tìm bài giảng…', 240);
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      table(cols, 700, [['Tiêu đề', 250], ['Chương', 130], ['Trạng thái', 150], ['Thao tác', 130]], [
        [{ t: 't', v: 'Định luật Newton', weight: 'Medium', color: C.ink }, { t: 't', v: 'Cơ học' }, { t: 'badge', v: 'Đã xuất bản', kind: 'success' }, { t: 'actions', items: [{ label: 'Sửa' }, { label: 'Đóng', color: C.danger }] }],
        [{ t: 't', v: 'Chuyển động ném xiên', weight: 'Medium', color: C.ink }, { t: 't', v: 'Cơ học' }, { t: 'badge', v: 'Đã xuất bản', kind: 'success' }, { t: 'actions', items: [{ label: 'Sửa' }, { label: 'Đóng', color: C.danger }] }],
        [{ t: 't', v: 'Mạch điện một chiều', weight: 'Medium', color: C.ink }, { t: 't', v: 'Điện học' }, { t: 'badge', v: 'Bản nháp', kind: 'warning' }, { t: 'actions', items: [{ label: 'Sửa' }, { label: 'Xóa', color: C.danger }] }],
        [{ t: 't', v: 'Giao thoa ánh sáng', weight: 'Medium', color: C.ink }, { t: 't', v: 'Quang học' }, { t: 'badge', v: 'Bản nháp', kind: 'warning' }, { t: 'actions', items: [{ label: 'Sửa' }, { label: 'Xóa', color: C.danger }] }],
      ], { name: 'lessons-table' });
      const form = card(cols, 'form', 400, { gap: 12, padX: 24, padY: 24 });
      text(form, 'f-t', 'Soạn bài giảng', { size: 16, weight: 'Semi Bold', color: C.ink });
      pinput(form, 'Tiêu đề bài giảng', 'VD: Định luật bảo toàn năng lượng', 352);
      pselect(form, 'Chuyên đề', 'Chương 1 · Cơ học', 352);
      ptextarea(form, 'Nội dung lý thuyết', 'Soạn nội dung bài giảng tại đây…', 352, 110);
      pcheckboxRow(form, 'Nhúng mô phỏng ném xiên vào bài', true);
      const btns = row(form, 'btns', 10, null, { hug: true, gap: 10 });
      pbtn(btns, 'Lưu nháp', 'secondary');
      pbtn(btns, 'Xuất bản', 'primary');
      noteBanner(form, 'info', 'Bài giảng xuất bản sẽ hiển thị với tất cả sinh viên.', 352);
    },
  });
}

function buildSimEditor(f) {
  buildShell(f, {
    name: 'sim-editor.html · Thiết kế thí nghiệm ảo',
    menu: MENU_GV, active: 1, title: 'Thiết kế thí nghiệm ảo',
    user: 'Hương Giang', role: 'Giảng viên', h: 1000,
    content(content) {
      const head = row(content, 'head', 1120, null, { gap: 12 });
      pbtn(head, '+ Tạo thí nghiệm mới', 'primary');
      const sp = rect(head, 'sp', 1, 1, {});
      sp.layoutGrow = 1;
      pselect(head, null, 'Chuyên đề: Tất cả', 200);
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const left = col(cols, 'left', 660, { gap: 16 });
      table(left, 660, [['Thí nghiệm', 200], ['Bài giảng', 150], ['Bật/Tắt', 100], ['', 170]], [
        [{ t: 'two', v: 'Chuyển động ném xiên', sub: 'α, v0, g' }, { t: 't', v: 'Định luật Newton' }, { t: 'toggle', on: true }, { t: 'actions', items: [{ label: 'Sửa' }, { label: 'Xóa', color: C.danger }] }],
        [{ t: 'two', v: 'Con lắc đơn', sub: 'L, g, θ0' }, { t: 't', v: 'Chuẩn hóa dao động' }, { t: 'toggle', on: false }, { t: 'actions', items: [{ label: 'Sửa' }, { label: 'Xóa', color: C.danger }] }],
        [{ t: 'two', v: 'Mặt phẳng nghiêng', sub: 'θ, μ, m' }, { t: 't', v: 'Ma sát' }, { t: 'toggle', on: true }, { t: 'actions', items: [{ label: 'Sửa' }, { label: 'Xóa', color: C.danger }] }],
        [{ t: 'two', v: 'Mạch điện một chiều', sub: 'U, R, I' }, { t: 't', v: 'Định luật Ohm' }, { t: 'toggle', on: true }, { t: 'actions', items: [{ label: 'Sửa' }, { label: 'Xóa', color: C.danger }] }],
      ], { name: 'sims-table' });
      noteBanner(left, 'info', 'Thí nghiệm tắt sẽ không hiện trong bài giảng của sinh viên.', 660);
      const form = card(cols, 'form', 440, { gap: 12, padX: 24, padY: 24 });
      text(form, 'f-t', 'Chỉnh sửa thí nghiệm', { size: 16, weight: 'Semi Bold', color: C.ink });
      pinput(form, 'Tên thí nghiệm', 'Con lắc đơn', 392);
      pselect(form, 'Loại mô phỏng', 'Cơ học — Dao động', 392);
      text(form, 'params-t', 'Bảng tham số', { size: 13, weight: 'Medium', color: C.muted });
      table(form, 392, [['Tham số', 110], ['Ký hiệu', 70], ['Khoảng giá trị', 110], ['Mặc định', 90]], [
        [{ t: 't', v: 'Chiều dài dây', size: 12 }, { t: 't', v: 'L', size: 12 }, { t: 't', v: '0.5 – 2.0 m', size: 12 }, { t: 't', v: '1.0 m', size: 12 }],
        [{ t: 't', v: 'Gia tốc g', size: 12 }, { t: 't', v: 'g', size: 12 }, { t: 't', v: '1.6 – 24.8', size: 12 }, { t: 't', v: '9.8', size: 12 }],
        [{ t: 't', v: 'Góc lệch đầu', size: 12 }, { t: 't', v: 'θ0', size: 12 }, { t: 't', v: '0 – 60°', size: 12 }, { t: 't', v: '15°', size: 12 }],
      ], { name: 'param-table' });
      ptoggleRow(form, 'Công khai cho sinh viên', 'Hiện trong thư viện thí nghiệm', true, 392);
      const preview = frame(form, 'preview', 392, 110, { bg: C.canvas, radius: 8, clip: true });
      const rod = figma.createVector();
      rod.vectorPaths = [{ windingRule: 'NONE', data: 'M 196 20 L 240 100' }];
      rod.strokes = [solid('#94A3B8')];
      rod.strokeWeight = 2;
      preview.appendChild(rod);
      const ball = figma.createEllipse();
      ball.resize(16, 16);
      ball.fills = [solid(C.accent)];
      preview.appendChild(ball);
      ball.x = 232; ball.y = 94;
      const pivot = figma.createEllipse();
      pivot.resize(8, 8);
      pivot.fills = [solid('#FFFFFF')];
      preview.appendChild(pivot);
      pivot.x = 192; pivot.y = 16;
      const pt = text(preview, 'pt', 'Xem trước mô phỏng', { size: 11, color: '#64748B' });
      pt.x = 16; pt.y = 84;
      const btns = row(form, 'btns', 10, null, { hug: true, gap: 10 });
      pbtn(btns, 'Lưu', 'primary');
      pbtn(btns, 'Hủy', 'secondary');
    },
  });
}

function buildAssignmentManager(f) {
  buildShell(f, {
    name: 'assignment-manager.html · Quản lý bài & chấm điểm',
    menu: MENU_GV, active: 2, title: 'Quản lý bài & chấm điểm',
    user: 'Hương Giang', role: 'Giảng viên', h: 1010,
    content(content) {
      const filter = row(content, 'filter', 1120, null, { gap: 12 });
      pillsRow(filter, ['SE1601', 'SE1602', 'SE1603'], 0);
      pselect(filter, null, 'Loại: Tất cả', 170);
      pillsRow(filter, ['Cần chấm (12)', 'Đã chấm'], 0);
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const left = col(cols, 'left', 660, { gap: 16 });
      table(left, 660, [['Bài tập', 220], ['Lớp', 90], ['Đã nộp', 100], ['Trạng thái', 130], ['', 100]], [
        [{ t: 'two', v: 'Bài tập 3 · Ném xiên', sub: 'Hạn 05/12' }, { t: 't', v: 'SE1601' }, { t: 't', v: '28/30' }, { t: 'badge', v: 'Cần chấm', kind: 'warning' }, { t: 'actions', items: [{ label: 'Chấm' }] }],
        [{ t: 'two', v: 'Bài tập 2 · Ma sát', sub: 'Hạn 28/11' }, { t: 't', v: 'SE1601' }, { t: 't', v: '30/30' }, { t: 'badge', v: 'Đã chấm', kind: 'success' }, { t: 'actions', items: [{ label: 'Xem' }] }],
        [{ t: 'two', v: 'Bài tập 1 · Newton', sub: 'Hạn 21/11' }, { t: 't', v: 'SE1602' }, { t: 't', v: '27/30' }, { t: 'badge', v: 'Đã chấm', kind: 'success' }, { t: 'actions', items: [{ label: 'Xem' }] }],
        [{ t: 'two', v: 'Quiz chương 2', sub: 'Hạn 12/12' }, { t: 't', v: 'SE1603' }, { t: 't', v: '18/30' }, { t: 'badge', v: 'Đang mở', kind: 'info' }, { t: 'actions', items: [{ label: 'Xem' }] }],
      ], { name: 'assignments-table' });
      const sp = rect(left, 'sp', 1, 10, {});
      const grading = card(cols, 'grading', 440, { gap: 12, padX: 24, padY: 24 });
      const gh = row(grading, 'head', 392, null, { gap: 10 });
      text(gh, 'g-t', 'Chấm bài — Trần Văn Nam', { size: 16, weight: 'Semi Bold', color: C.ink });
      const sp2 = rect(gh, 'sp', 1, 1, {});
      sp2.layoutGrow = 1;
      pbadge(gh, 'Nộp đúng hạn', 'success');
      statRow(grading, 'Tệp nộp', 'bai3_nam.pdf', 392);
      statRow(grading, 'Thời gian nộp', '04/12 · 21:30', 392);
      rect(grading, 'div', 392, 1, { bg: C.line });
      text(grading, 'rubric-t', 'Bảng điểm chi tiết (rubric)', { size: 13, weight: 'Medium', color: C.muted });
      statRow(grading, '1. Biểu đồ lực đúng', '2.5/4', 392);
      statRow(grading, '2. Áp dụng công thức', '3.0/3', 392);
      statRow(grading, '3. Kết quả & kết luận', '2.5/3', 392);
      pinput(grading, 'Điểm tổng (0–10)', '8.0', 392);
      ptextarea(grading, 'Nhận xét cho sinh viên', 'Bài làm tốt, phần vẽ biểu đồ lực cần chú ý chiều lực ma sát…', 392, 84);
      const btns = row(grading, 'btns', 10, null, { hug: true, gap: 10 });
      pbtn(btns, 'Lưu điểm', 'primary');
      pbtn(btns, 'Trả lại để sửa', 'secondary');
    },
  });
}

function buildClassStats(f) {
  buildShell(f, {
    name: 'class-stats.html · Thống kê lớp',
    menu: MENU_GV, active: 3, title: 'Thống kê lớp',
    user: 'Hương Giang', role: 'Giảng viên', h: 1060,
    content(content) {
      const kpis = row(content, 'kpis', 1120, null, { gap: 20, alignItems: 'MIN' });
      kpiCard(kpis, 'Sĩ số', '60', '2 lớp: SE1601, SE1602', 'primary', 265);
      kpiCard(kpis, 'Tỷ lệ hoàn thành', '78%', 'Bài tập + đề kiểm tra', 'info', 265);
      kpiCard(kpis, 'Điểm trung bình', '7.4', '+0.3 so với giữa kỳ', 'success', 265);
      kpiCard(kpis, 'Cần chú ý', '8 SV', 'Điểm dưới 5.0', 'danger', 265);
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const left = col(cols, 'left', 700, { gap: 16 });
      barChart(left, 700, 280, 'Điểm trung bình theo chuyên đề', [
        ['C1 Cơ', 0.78], ['C2 Nhiệt', 0.64], ['C3 Điện', 0.52, C.accent], ['C4 Quang', 0.40, C.danger],
      ], { sub: 'Tính trên các đề đã chấm trong học kỳ này' });
      const dist = card(left, 'dist', 700, { gap: 12 });
      text(dist, 'd-t', 'Phân bố điểm của 60 sinh viên', { size: 16, weight: 'Semi Bold', color: C.ink });
      progressRow(dist, 'Giỏi (8.0 – 10)', 15, 660, C.success);
      progressRow(dist, 'Khá (6.5 – 7.9)', 42, 660, C.info);
      progressRow(dist, 'Trung bình (5.0 – 6.4)', 30, 660, C.warning);
      progressRow(dist, 'Yếu (dưới 5.0)', 13, 660, C.danger);
      const right = col(cols, 'right', 400, { gap: 16 });
      table(right, 400, [['Sinh viên', 150], ['Điểm TB', 80], ['Hoàn thành', 130]], [
        [{ t: 'two', v: 'Trần Văn Nam', sub: 'SE1601' }, { t: 'badge', v: '4.2', kind: 'danger' }, { t: 'progress', v: '30%', pct: 30, color: C.danger }],
        [{ t: 'two', v: 'Lê Thị Hồng', sub: 'SE1601' }, { t: 'badge', v: '4.8', kind: 'danger' }, { t: 'progress', v: '45%', pct: 45, color: C.danger }],
        [{ t: 'two', v: 'Phạm Quốc Duy', sub: 'SE1602' }, { t: 'badge', v: '4.5', kind: 'danger' }, { t: 'progress', v: '38%', pct: 38, color: C.danger }],
      ], { name: 'at-risk' });
      noteBanner(right, 'warning', 'Gợi ý: gửi nhắc học lại chương 3 cho 8 sinh viên dưới 5.0.', 400);
      pbtn(right, 'Gửi thông báo nhắc học', 'primary');
    },
  });
}

// ============================================================
// PAGE 6 · ADMIN
// ============================================================
const MENU_AD = ['Tổng quan', 'Người dùng', 'Chuyên đề', 'Thông báo'];

function statusRow(parent, label, value, tone, w = 360) {
  const r = row(parent, label, w, null, { gap: 8 });
  const d = figma.createEllipse();
  d.resize(8, 8);
  d.fills = [solid({ success: C.success, warning: C.warning, danger: C.danger, info: C.info }[tone] || C.success)];
  r.appendChild(d);
  text(r, 'l', label, { size: 12, color: C.muted });
  const sp = rect(r, 'sp', 1, 1, {});
  sp.layoutGrow = 1;
  text(r, 'v', value, { size: 13, weight: 'Semi Bold', color: ON[tone] || ON.success });
  return r;
}

function buildAdminDashboard(f) {
  buildShell(f, {
    name: 'admin-dashboard.html · Bảng điều khiển',
    menu: MENU_AD, active: 0, title: 'Bảng điều khiển',
    user: 'Minh Hiếu', role: 'Quản trị viên', h: 1030,
    content(content) {
      const kpis = row(content, 'kpis', 1120, null, { gap: 20, alignItems: 'MIN' });
      kpiCard(kpis, 'Người dùng', '1,248', '+38 trong tuần này', 'info', 265);
      kpiCard(kpis, 'Đang hoạt động', '96', 'Phiên trong 24h qua', 'success', 265);
      kpiCard(kpis, 'Bài giảng', '86', 'Thuộc 4 chuyên đề', 'primary', 265);
      kpiCard(kpis, 'Lượt chạy thí nghiệm', '5,432', '+12% so với tuần trước', 'accent', 265);
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const left = col(cols, 'left', 700, { gap: 16 });
      barChart(left, 700, 280, 'Lượt truy cập 7 ngày qua', [
        ['T2', 0.50], ['T3', 0.62], ['T4', 0.58], ['T5', 0.75], ['T6', 0.80], ['T7', 0.65], ['CN', 0.42, C.accent],
      ], { sub: 'Tổng 4,312 lượt — cao nhất vào T6' });
      const recent = card(left, 'recent', 700, { gap: 0, padX: 0, padY: 0 });
      const rh = row(recent, 'r-head', 700, null, { padX: 20, padY: 16 });
      text(rh, 'r-t', 'Hoạt động gần đây', { size: 16, weight: 'Semi Bold', color: C.ink });
      const sp0 = rect(rh, 'sp', 1, 1, {});
      sp0.layoutGrow = 1;
      text(rh, 'r-link', 'Xem tất cả', { size: 13, weight: 'Medium', color: C.primary });
      table(recent, 700, [['Người dùng', 220], ['Hành động', 280], ['Thời điểm', 160]], [
        [{ t: 'user', v: 'Hương Giang' }, { t: 't', v: 'Xuất bản bài giảng "Công và năng lượng"' }, { t: 't', v: 'Hôm nay · 09:12' }],
        [{ t: 'user', v: 'Trần Văn Nam' }, { t: 't', v: 'Nộp Bài tập 3 · Ném xiên' }, { t: 't', v: 'Hôm nay · 08:47' }],
        [{ t: 'user', v: 'Minh Hiếu' }, { t: 't', v: 'Tạo chuyên đề "Vật lý hiện đại"' }, { t: 't', v: 'Hôm qua · 16:20' }],
        [{ t: 'user', v: 'Hệ thống' }, { t: 't', v: 'Sao lưu dữ liệu định kỳ thành công' }, { t: 'Hôm qua · 03:00' }],
      ], { name: 'activity' });
      const right = col(cols, 'right', 400, { gap: 16 });
      const sys = card(right, 'sys', 400, { gap: 10 });
      text(sys, 's-t', 'Trạng thái hệ thống', { size: 16, weight: 'Semi Bold', color: C.ink });
      statusRow(sys, 'API server', 'Bình thường', 'success');
      statusRow(sys, 'Cơ sở dữ liệu', 'Bình thường', 'success');
      statusRow(sys, 'Dung lượng bộ nhớ', '62% đang dùng', 'warning');
      statusRow(sys, 'Job gửi email', 'Bình thường', 'success');
      rect(sys, 'div', 360, 1, { bg: C.line });
      statRow(sys, 'Người dùng mới (7 ngày)', '38', 360);
      statRow(sys, 'Báo cáo lỗi chưa xử lý', '2', 360);
      pbtn(sys, 'Xem báo cáo chi tiết', 'secondary');
      const qk = card(right, 'quick', 400, { gap: 10 });
      text(qk, 'q-t', 'Thao tác nhanh', { size: 16, weight: 'Semi Bold', color: C.ink });
      pbtn(qk, '+ Thêm chuyên đề', 'primary');
      pbtn(qk, 'Duyệt tài khoản chờ (3)', 'secondary');
    },
  });
}

function buildAdminUsers(f) {
  buildShell(f, {
    name: 'admin-users.html · Quản lý tài khoản',
    menu: MENU_AD, active: 1, title: 'Quản lý tài khoản',
    user: 'Minh Hiếu', role: 'Quản trị viên', h: 960,
    content(content) {
      const filter = row(content, 'filter', 1120, null, { gap: 12 });
      searchBox(filter, 'Tìm kiếm theo tên, email…', 300);
      pillsRow(filter, ['Tất cả', 'Sinh viên', 'Giảng viên', 'Admin'], 0);
      const sp = rect(filter, 'sp', 1, 1, {});
      sp.layoutGrow = 1;
      pbtn(filter, '+ Thêm tài khoản', 'primary');
      const tbl = table(content, 1120, [['Họ tên', 280], ['Email', 280], ['Vai trò', 140], ['Trạng thái', 150], ['Thao tác', 230]], [
        [{ t: 'user', v: 'Nguyễn Đắc Hải Anh', sub: 'SE1601' }, { t: 't', v: 'anh@edu.vn' }, { t: 'badge', v: 'Sinh viên', kind: 'neutral' }, { t: 'badge', v: 'Hoạt động', kind: 'success' }, { t: 'actions', items: [{ label: 'Sửa' }, { label: 'Vô hiệu', color: C.danger }] }],
        [{ t: 'user', v: 'Vũ Thị Hương Giang', sub: 'Giảng viên' }, { t: 't', v: 'giang@edu.vn' }, { t: 'badge', v: 'Giảng viên', kind: 'info' }, { t: 'badge', v: 'Hoạt động', kind: 'success' }, { t: 'actions', items: [{ label: 'Sửa' }, { label: 'Vô hiệu', color: C.danger }] }],
        [{ t: 'user', v: 'Đào Thị Minh Hiếu', sub: 'Quản trị' }, { t: 't', v: 'hieu@edu.vn' }, { t: 'badge', v: 'Admin', kind: 'danger' }, { t: 'badge', v: 'Hoạt động', kind: 'success' }, { t: 'actions', items: [{ label: 'Sửa' }] }],
        [{ t: 'user', v: 'Trần Văn Nam', sub: 'SE1601' }, { t: 't', v: 'nam@edu.vn' }, { t: 'badge', v: 'Sinh viên', kind: 'neutral' }, { t: 'badge', v: 'Chờ duyệt', kind: 'warning' }, { t: 'actions', items: [{ label: 'Duyệt' }, { label: 'Từ chối', color: C.danger }] }],
        [{ t: 'user', v: 'Lê Thị Hồng', sub: 'SE1602' }, { t: 't', v: 'hong@edu.vn' }, { t: 'badge', v: 'Sinh viên', kind: 'neutral' }, { t: 'badge', v: 'Bị khóa', kind: 'danger' }, { t: 'actions', items: [{ label: 'Mở khóa' }] }],
      ], { name: 'users-table' });
      const foot = row(content, 'foot', 1120, null, { gap: 12 });
      text(foot, 'f-l', 'Hiển thị 1–5 trong 1,248 tài khoản', { size: 12, color: C.muted });
      const sp2 = rect(foot, 'sp', 1, 1, {});
      sp2.layoutGrow = 1;
      pbtn(foot, 'Trước', 'secondary');
      pbtn(foot, 'Sau', 'secondary');
    },
  });
}

function buildAdminTopics(f) {
  buildShell(f, {
    name: 'admin-topics.html · Quản lý chuyên đề',
    menu: MENU_AD, active: 2, title: 'Quản lý chuyên đề',
    user: 'Minh Hiếu', role: 'Quản trị viên', h: 990,
    content(content) {
      const head = row(content, 'head', 1120, null, { gap: 12 });
      pbtn(head, '+ Thêm chuyên đề', 'primary');
      const sp = rect(head, 'sp', 1, 1, {});
      sp.layoutGrow = 1;
      searchBox(head, 'Tìm chuyên đề…', 240);
      const grid = frame(content, 'grid', 1120, 480, {});
      const data = [
        ['Chương 1 · Cơ học', 'Định luật Newton, chuyển động, công – năng lượng.', '12 bài giảng · 4 thí nghiệm', 'Đang mở', 'success'],
        ['Chương 2 · Nhiệt học', 'Khí lý tưởng, nhiệt động lực học cơ bản.', '9 bài giảng · 2 thí nghiệm', 'Đang mở', 'success'],
        ['Chương 3 · Điện học', 'Điện trường, mạch một chiều, định luật Ohm.', '11 bài giảng · 3 thí nghiệm', 'Đang mở', 'success'],
        ['Chương 4 · Quang học', 'Giao thoa, khúc xạ, thí nghiệm khe Y-âng.', '8 bài giảng · 2 thí nghiệm', 'Đang mở', 'success'],
        ['Ngân hàng câu hỏi', 'Kho đề trắc nghiệm và tự luận dùng chung.', '180 câu hỏi', 'Bảo trì', 'warning'],
        ['Tài liệu tham khảo', 'Slide, sách và đề thi các năm trước.', '24 tài liệu', 'Ẩn', 'neutral'],
      ];
      data.forEach((d, i) => {
        const c = card(grid, d[0], 352, { gap: 8, padX: 20, padY: 20 });
        c.x = (i % 3) * 384;
        c.y = Math.floor(i / 3) * 250;
        const head2 = row(c, 'h', 312, null, { justify: 'SPACE_BETWEEN' });
        text(head2, 't', d[0], { size: 15, weight: 'Semi Bold', color: C.ink });
        pbadge(head2, d[3], d[4]);
        text(c, 'd', d[1], { size: 13, color: C.muted, lh: 20, w: 312 });
        text(c, 'm', d[2], { size: 12, color: C.primary, weight: 'Medium' });
        const sp2 = rect(c, 'sp', 1, 10, {});
        const acts = row(c, 'acts', 312, null, { gap: 8 });
        pbtn(acts, 'Sửa', 'secondary');
        pbtn(acts, 'Xóa', 'ghost');
      });
      noteBanner(content, 'info', 'Chuyên đề bị ẩn sẽ không hiển thị với sinh viên nhưng vẫn giữ nguyên dữ liệu.', 1120);
    },
  });
}

function buildNotifications(f) {
  buildShell(f, {
    name: 'notifications.html · Thông báo',
    menu: MENU_AD, active: 3, title: 'Thông báo',
    user: 'Minh Hiếu', role: 'Quản trị viên', h: 980,
    content(content) {
      const head = row(content, 'head', 1120, null, { gap: 12 });
      pillsRow(head, ['Tất cả (6)', 'Chưa đọc (3)'], 1);
      const sp = rect(head, 'sp', 1, 1, {});
      sp.layoutGrow = 1;
      text(head, 'mark', 'Đánh dấu tất cả đã đọc', { size: 13, weight: 'Medium', color: C.primary });
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const list = card(cols, 'list', 740, { gap: 0, padX: 0, padY: 0 });
      const data = [
        ['Bài tập 3 · Ném xiên sắp đến hạn', 'Còn 2 ngày — hạn 05/12 · 23:59', 'Hôm nay · 10:15', 'warning', true],
        ['Điểm đề kiểm tra 15′ đã có', 'Bài của bạn đạt 8.5/10 — xem nhận xét', 'Hôm nay · 09:02', 'success', true],
        ['Bài giảng mới: Công và năng lượng', 'Giảng viên Hương Giang vừa xuất bản', 'Hôm qua · 16:20', 'info', true],
        ['Lời nhắc: chạy thí nghiệm Con lắc đơn', 'Bài giảng "Chuẩn hóa dao động" có mô phỏng kèm', 'Hôm qua · 20:00', 'neutral', false],
        ['Tài khoản đã được duyệt', 'Chào mừng bạn đến với PhysicsSim!', '20/11 · 08:30', 'success', false],
        ['Bảo trì hệ thống định kỳ', 'Hệ thống tạm dừng 23:00 – 23:30 ngày 25/11', '18/11 · 12:00', 'neutral', false],
      ];
      data.forEach((d, i) => {
        const r = row(list, 'n · ' + i, 740, null, { padX: 20, padY: 16, gap: 12 });
        if (i > 0) topLine(r);
        const dot = figma.createEllipse();
        dot.resize(10, 10);
        dot.fills = [solid(d[4] ? C.accent : C.line)];
        r.appendChild(dot);
        const body = col(r, 'body', 560, { gap: 2 });
        text(body, 't', d[0], { size: 14, weight: d[4] ? 'Semi Bold' : 'Medium', color: d[4] ? C.ink : C.text });
        text(body, 's', d[1], { size: 12, color: C.muted });
        const sp2 = rect(r, 'sp', 1, 1, {});
        sp2.layoutGrow = 1;
        pbadge(r, d[3] === 'neutral' ? 'Đã đọc' : 'Mới', d[3] === 'neutral' ? 'neutral' : d[3]);
        text(r, 'time', d[2], { size: 11, color: C.muted });
      });
      const side = col(cols, 'side', 360, { gap: 16 });
      const pref = card(side, 'pref', 360, { gap: 12 });
      text(pref, 'p-t', 'Cài đặt nhận thông báo', { size: 16, weight: 'Semi Bold', color: C.ink });
      ptoggleRow(pref, 'Nhắc hạn nộp bài', 'Trước hạn 2 ngày', true, 320);
      ptoggleRow(pref, 'Điểm mới', 'Khi giảng viên chấm xong', true, 320);
      ptoggleRow(pref, 'Bài giảng mới', 'Cập nhật từ chuyên đề theo dõi', false, 320);
      noteBanner(side, 'info', 'Bật nhắc hạn nộp để không bỏ lỡ bài tập nào.', 360);
    },
  });
}

// ============================================================
// PAGE 7 · CHUNG (Hồ sơ, Cài đặt, Lỗi, Trạng thái)
// ============================================================
function buildProfile(f) {
  buildShell(f, {
    name: 'profile.html · Hồ sơ cá nhân',
    menu: MENU_SV, active: 0, title: 'Hồ sơ cá nhân',
    user: 'Hải Anh', role: 'Sinh viên', h: 950,
    content(content) {
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const form = card(cols, 'form', 740, { gap: 14, padX: 24, padY: 24 });
      const head = row(form, 'head', 10, null, { hug: true, gap: 16 });
      avatarChip(head, 'A', 72);
      const hn = col(head, 'info', 10, { hug: true, gap: 2 });
      text(hn, 'name', 'Nguyễn Đắc Hải Anh', { size: 20, weight: 'Bold', color: C.ink });
      text(hn, 'meta', 'Lớp SE1601 · Sinh viên năm 2 · CSE', { size: 13, color: C.muted });
      rect(form, 'div', 692, 1, { bg: C.line });
      pinput(form, 'Họ và tên', 'Nguyễn Đắc Hải Anh', 692);
      pinput(form, 'Email (không đổi được)', 'anh@edu.vn', 692);
      const two = row(form, 'two', 692, null, { gap: 16 });
      pinput(two, 'Mã sinh viên', '202612345', 338);
      pinput(two, 'Số điện thoại', '09xx xxx xxx', 338);
      pselect(form, 'Ngành học', 'Khoa học máy tính — CSE', 692);
      const btns = row(form, 'btns', 10, null, { hug: true, gap: 10 });
      pbtn(btns, 'Lưu thay đổi', 'primary');
      pbtn(btns, 'Hủy', 'secondary');
      const side = col(cols, 'side', 360, { gap: 16 });
      const act = card(side, 'act', 360, { gap: 10 });
      text(act, 'a-t', 'Hoạt động học tập', { size: 16, weight: 'Semi Bold', color: C.ink });
      statRow(act, 'Bài đã học', '14', 320);
      statRow(act, 'Thí nghiệm đã chạy', '9', 320);
      statRow(act, 'Đề đã làm', '6', 320);
      statRow(act, 'Điểm trung bình', '8.2', 320);
      const goal = card(side, 'goal', 360, { gap: 10 });
      text(goal, 'g-t', 'Hoàn thành chương trình', { size: 16, weight: 'Semi Bold', color: C.ink });
      progressRow(goal, 'Tổng tiến độ', 70, 320);
      noteBanner(goal, 'success', 'Bạn đang ahead 2 bài so với kế hoạch!', 320);
    },
  });
}

function buildSettings(f) {
  buildShell(f, {
    name: 'settings.html · Cài đặt',
    menu: MENU_SV, active: 0, title: 'Cài đặt',
    user: 'Hải Anh', role: 'Sinh viên', h: 1070,
    content(content) {
      const cols = row(content, 'cols', 1120, null, { alignItems: 'MIN', gap: 20 });
      const main = col(cols, 'main', 740, { gap: 16 });
      const gen = card(main, 'gen', 740, { gap: 16 });
      text(gen, 'g-t', 'Tùy chọn chung', { size: 16, weight: 'Semi Bold', color: C.ink });
      pselect(gen, 'Ngôn ngữ hiển thị', 'Tiếng Việt', 692);
      ptoggleRow(gen, 'Chế độ tối', 'Giao diện nền tối, dễ mắt khi học buổi tối', false, 692);
      ptoggleRow(gen, 'Nhận email thông báo', 'Nhắc hạn nộp bài, điểm mới, bài giảng mới', true, 692);
      ptoggleRow(gen, 'Xác thực hai lớp', 'Tăng cường bảo mật cho tài khoản', false, 692);
      const pwd = card(main, 'pwd', 740, { gap: 12 });
      text(pwd, 'p-t', 'Đổi mật khẩu', { size: 16, weight: 'Semi Bold', color: C.ink });
      pinput(pwd, 'Mật khẩu hiện tại', '••••••••', 692);
      pinput(pwd, 'Mật khẩu mới', 'Tối thiểu 6 ký tự', 692);
      pinput(pwd, 'Nhập lại mật khẩu mới', '••••••••', 692);
      pbtn(pwd, 'Cập nhật mật khẩu', 'primary');
      const danger = card(main, 'danger', 740, { border: C.danger, gap: 10 });
      text(danger, 'd-t', 'Vùng nguy hiểm', { size: 16, weight: 'Semi Bold', color: C.danger });
      text(danger, 'd-d', 'Xóa tài khoản sẽ xóa vĩnh viễn toàn bộ điểm số, bài nộp và tiến độ học tập. Hành động này không thể hoàn tác.', { size: 13, color: C.muted, lh: 20, w: 692 });
      pbtn(danger, 'Xóa tài khoản', 'danger');
      const help = card(cols, 'help', 360, { gap: 10 });
      text(help, 'h-t', 'Trung tâm trợ giúp', { size: 16, weight: 'Semi Bold', color: C.ink });
      text(help, 'h-d', 'Gặp sự cố khi sử dụng? Đọc hướng dẫn sử dụng hoặc liên hệ giảng viên phụ trách lớp.', { size: 13, color: C.muted, lh: 20, w: 320 });
      pbtn(help, 'Mở hướng dẫn sử dụng', 'secondary');
      pbtn(help, 'Liên hệ hỗ trợ', 'ghost');
    },
  });
}

function buildErrorPage(f, code, title, desc, name) {
  buildNavbarGuest(f);
  const c = card(f, name, 440, { gap: 10, padX: 32, padY: 40, radius: 16, alignItems: 'CENTER' });
  c.x = 500; c.y = 200;
  text(c, 'code', code, { size: 64, weight: 'Bold', color: C.danger });
  text(c, 't', title, { size: 18, weight: 'Semi Bold', color: C.ink });
  text(c, 'd', desc, { size: 13, color: C.muted, lh: 20, w: 360 });
  const btns = row(c, 'btns', 10, null, { hug: true, gap: 10 });
  pbtn(btns, 'Về trang chủ', 'primary');
  pbtn(btns, 'Liên hệ hỗ trợ', 'secondary');
}

function build403(f) {
  buildErrorPage(f, '403', 'Bạn không có quyền truy cập', 'Trang này chỉ dành cho giảng viên hoặc quản trị viên. Nếu bạn cho rằng đây là nhầm lẫn, hãy liên hệ quản trị viên.', '403-card');
}

function build404(f) {
  buildErrorPage(f, '404', 'Trang không tồn tại', 'Trang bạn tìm không tồn tại hoặc đã bị di chuyển. Kiểm tra lại đường dẫn hoặc quay về trang chủ.', '404-card');
}

function buildStatesScreen(f) {
  const t = text(f, 'title', 'Bộ trạng thái dùng chung — áp dụng cho mọi màn hình có dữ liệu', { size: 18, weight: 'Semi Bold', color: C.ink });
  t.x = 48; t.y = 40;
  const wrap = row(f, 'states', 1440, 440, { padX: 48, gap: 24, alignItems: 'MIN' });
  wrap.y = 90;
  const cards = [
    {
      name: 'Empty — Danh sách trống', build(c) {
        const ring = figma.createEllipse();
        ring.resize(64, 64);
        ring.fills = [solid(SOFT.primary)];
        c.appendChild(ring);
        const inner = figma.createEllipse();
        inner.resize(36, 36);
        inner.strokes = [solid(C.primary)];
        inner.strokeWeight = 2;
        inner.fills = [];
        c.appendChild(inner);
        inner.x = 128; inner.y = 14 + 14;
        text(c, 'title', 'Chưa có bài nộp nào', { size: 15, weight: 'Semi Bold', color: C.ink });
        text(c, 'desc', 'Khi danh sách rỗng, hiển thị minh họa + gợi ý hành động tiếp theo.', { size: 12, color: C.muted, lh: 18, w: 250 });
        pbtn(c, 'Làm bài đầu tiên', 'primary');
      },
    },
    {
      name: 'Loading — Đang tải', build(c) {
        for (let i = 0; i < 3; i++) {
          const b1 = rect(c, 'sk1', 260, 12, { bg: C.line, radius: 6 });
          const b2 = rect(c, 'sk2', 170, 12, { bg: C.line, radius: 6 });
          b1.y = 10 + i * 34;
          b2.y = 28 + i * 34;
        }
        text(c, 'note', 'Dùng skeleton xám nhấp nháy, giữ nguyên bố cục trang.', { size: 12, color: C.muted, lh: 18, w: 250 });
      },
    },
    {
      name: 'Error — Lỗi tải dữ liệu', build(c) {
        const banner = row(c, 'banner', 280, null, { bg: SOFT.danger, radius: 8, padX: 12, padY: 12, gap: 10 });
        text(banner, 'msg', 'Đã xảy ra lỗi khi tải dữ liệu.', { size: 13, weight: 'Medium', color: ON.danger, w: 180 });
        text(c, 'note', 'Kèm nút Thử lại. Không hiển thị nội dung rỗng khi đang lỗi.', { size: 12, color: C.muted, lh: 18, w: 250 });
        pbtn(c, 'Thử lại', 'primary');
      },
    },
    {
      name: 'Success — Thao tác thành công', build(c) {
        const toast = row(c, 'toast', 280, null, { bg: C.success, radius: 8, padX: 14, padY: 12, gap: 10 });
        const dot = figma.createEllipse();
        dot.resize(8, 8);
        dot.fills = [solid('#FFFFFF')];
        toast.appendChild(dot);
        text(toast, 'msg', 'Lưu thành công!', { size: 13, weight: 'Medium', color: '#FFFFFF' });
        text(c, 'note', 'Toast trắng chữ xanh, tự ẩn sau 3 giây, góc phải màn hình.', { size: 12, color: C.muted, lh: 18, w: 250 });
        pbtn(c, 'Tiếp tục', 'primary');
      },
    },
    {
      name: '404 — Không tìm thấy trang', build(c) {
        text(c, 'code', '404', { size: 48, weight: 'Bold', color: C.ink });
        text(c, 'msg', 'Trang bạn tìm không tồn tại hoặc đã bị di chuyển.', { size: 12, color: C.muted, lh: 18, w: 250 });
        pbtn(c, 'Về trang chủ', 'primary');
      },
    },
  ];
  cards.forEach(cd => {
    const c = card(wrap, cd.name, 250, { gap: 12, padX: 20, padY: 20, alignItems: 'CENTER' });
    text(c, 'label', cd.name.split(' — ')[0], { size: 13, weight: 'Semi Bold', color: C.ink });
    cd.build(c);
  });
}

// ============================================================
// PAGE 8 · SƠ ĐỒ LUỒNG (PROTOTYPE MAP)
// ============================================================
function flowNode(parent, x, y, w, title, sub, strip) {
  const n = frame(parent, title, w, 56, { bg: C.surface, border: C.line, radius: 10, clip: false });
  n.x = x; n.y = y;
  if (strip) {
    const s = rect(n, 'strip', 4, 56, { bg: strip });
    s.x = 0; s.y = 0;
  }
  const t = text(n, 't', title, { size: 13, weight: 'Semi Bold', color: C.ink });
  t.x = strip ? 16 : 14;
  t.y = 12;
  const s2 = text(n, 's', sub, { size: 10, color: C.muted });
  s2.x = strip ? 16 : 14;
  s2.y = 32;
  return n;
}

function hArrow(parent, x0, x1, y, label) {
  const ln = rect(parent, 'hline', Math.max(2, x1 - x0), 2, { bg: C.muted });
  ln.x = x0; ln.y = y;
  if (label) {
    const l = text(parent, 'label', label, { size: 10, color: C.muted });
    l.x = (x0 + x1) / 2 - l.width / 2;
    l.y = y - 16;
  }
}

function vArrow(parent, x, y0, y1, label) {
  const ln = rect(parent, 'vline', 2, Math.max(2, y1 - y0), { bg: C.muted });
  ln.x = x; ln.y = y0;
  if (label) {
    const l = text(parent, 'label', label, { size: 10, weight: 'Medium', color: C.primary });
    l.x = x + 8;
    l.y = (y0 + y1) / 2 - 8;
  }
}

function buildFlowMap(p) {
  const title = text(p, 'flow-title', 'Sơ đồ luồng người dùng — nối prototype theo sơ đồ này (On click → Navigate to)', { size: 20, weight: 'Semi Bold', color: C.ink });
  title.x = 80; title.y = 60;
  const sub = text(p, 'flow-sub', 'Khách duyệt nội dung công khai → đăng nhập → hệ thống chuyển đến đúng khu vực theo vai trò', { size: 13, color: C.muted });
  sub.x = 80; sub.y = 92;

  // Hàng 1: Khách
  flowNode(p, 80, 150, 220, 'index.html', 'Trang chủ — khách', C.accent);
  flowNode(p, 380, 150, 220, 'courses.html', 'Danh sách khóa học');
  flowNode(p, 680, 150, 220, 'sim-library.html', 'Thư viện thí nghiệm');
  hArrow(p, 300, 380, 178, 'Xem khóa học');
  hArrow(p, 600, 680, 178, 'Xem thí nghiệm');

  // Hàng 2: Xác thực
  flowNode(p, 80, 280, 220, 'register.html', 'Đăng ký tài khoản');
  flowNode(p, 380, 280, 220, 'login.html', 'Đăng nhập', C.primary);
  flowNode(p, 680, 280, 220, 'forgot-password.html', 'Quên mật khẩu');
  hArrow(p, 300, 380, 308, 'Tạo tài khoản');
  hArrow(p, 600, 680, 308, 'Quên mật khẩu?');
  vArrow(p, 488, 206, 280, 'Đăng ký / Đăng nhập');

  // Bus xuống 3 vai trò
  vArrow(p, 488, 336, 400);
  const bus = rect(p, 'bus', 980, 2, { bg: C.muted });
  bus.x = 190; bus.y = 400;
  vArrow(p, 190, 400, 460, 'Sinh viên');
  vArrow(p, 620, 400, 460, 'Giảng viên');
  vArrow(p, 1170, 400, 460, 'Admin');

  // Khối Sinh viên
  const sv = frame(p, 'KHU VỰC SINH VIÊN', 380, 380, { bg: C.surface, border: C.line, radius: 16 });
  sv.x = 80; sv.y = 460;
  const svT = text(sv, 'role', 'SINH VIÊN', { size: 12, weight: 'Medium', color: C.primary });
  svT.x = 20; svT.y = 18;
  flowNode(sv, 20, 50, 160, 'lesson-view.html', 'Học bài');
  flowNode(sv, 200, 50, 160, 'simulation.html', 'Thí nghiệm ảo');
  hArrow(sv, 180, 200, 78);
  flowNode(sv, 20, 150, 160, 'practice.html', 'Bài tập');
  flowNode(sv, 200, 150, 160, 'exam-taking.html', 'Đề kiểm tra');
  hArrow(sv, 180, 200, 178);
  flowNode(sv, 20, 250, 160, 'my-progress.html', 'Điểm & tiến độ');
  flowNode(sv, 200, 250, 160, 'profile.html', 'Hồ sơ · Cài đặt');
  hArrow(sv, 180, 200, 278);

  // Khối Giảng viên
  const gv = frame(p, 'KHU VỰC GIẢNG VIÊN', 380, 380, { bg: C.surface, border: C.line, radius: 16 });
  gv.x = 530; gv.y = 460;
  const gvT = text(gv, 'role', 'GIẢNG VIÊN', { size: 12, weight: 'Medium', color: C.info });
  gvT.x = 20; gvT.y = 18;
  flowNode(gv, 20, 50, 160, 'lesson-editor.html', 'Soạn bài giảng');
  flowNode(gv, 200, 50, 160, 'sim-editor.html', 'Thiết kế TN ảo');
  hArrow(gv, 180, 200, 78);
  flowNode(gv, 20, 150, 160, 'assignment-manager.html', 'Chấm điểm');
  flowNode(gv, 200, 150, 160, 'class-stats.html', 'Thống kê lớp');
  hArrow(gv, 180, 200, 178);
  flowNode(gv, 20, 250, 160, 'notifications.html', 'Thông báo hệ thống');
  const gvNote = text(gv, 'note', 'Chấm điểm và thống kê dùng dữ liệu chung của lớp', { size: 10, color: C.muted });
  gvNote.x = 20; gvNote.y = 320;

  // Khối Admin
  const ad = frame(p, 'KHU VỰC ADMIN', 380, 380, { bg: C.surface, border: C.line, radius: 16 });
  ad.x = 1080; ad.y = 460;
  const adT = text(ad, 'role', 'ADMIN', { size: 12, weight: 'Medium', color: C.danger });
  adT.x = 20; adT.y = 18;
  flowNode(ad, 20, 50, 160, 'admin-dashboard.html', 'Bảng điều khiển');
  flowNode(ad, 200, 50, 160, 'admin-users.html', 'Quản lý tài khoản');
  hArrow(ad, 180, 200, 78);
  flowNode(ad, 20, 150, 160, 'admin-topics.html', 'Quản lý chuyên đề');
  flowNode(ad, 200, 150, 160, 'notifications.html', 'Thông báo');
  hArrow(ad, 180, 200, 178);
  const adNote = text(ad, 'note', 'Admin giám sát toàn bộ hệ thống và phân quyền', { size: 10, color: C.muted });
  adNote.x = 20; adNote.y = 320;

  const legend = text(p, 'legend', 'Chú thích: khung viền = màn hình · đường mảnh = liên kết Navigate · màu cạnh khung = điểm bắt đầu luồng', { size: 11, color: C.muted });
  legend.x = 80; legend.y = 880;
}

// ============================================================
// ĐỊNH NGHĨA 6 PAGE + CHẠY CHÍNH
// ============================================================
const PAGES = [
  {
    name: '3 · Khách — Trang chủ & Khóa học',
    kicker: 'PAGE 3 · WIREFRAME — KHÁCH (CHƯA ĐĂNG NHẬP)',
    title: 'Khách — 6 màn hình công khai',
    sub: 'Trang chủ, danh sách khóa học, thư viện thí nghiệm và 3 màn hình xác thực',
    screens: [
      ['index.html · Trang chủ', 1560, buildHome],
      ['courses.html · Danh sách khóa học', 1040, buildCourses],
      ['sim-library.html · Thư viện thí nghiệm ảo', 1060, buildSimLibrary],
      ['login.html · Đăng nhập', 860, buildLogin],
      ['register.html · Đăng ký', 900, buildRegister],
      ['forgot-password.html · Quên mật khẩu', 800, buildForgot],
    ],
  },
  {
    name: '4 · Sinh viên — Học tập & Kiểm tra',
    kicker: 'PAGE 4 · WIREFRAME — SINH VIÊN',
    title: 'Sinh viên — 5 màn hình học tập',
    sub: 'Học bài tương tác, thí nghiệm ảo, làm bài tập, làm đề kiểm tra, bảng điểm & tiến độ',
    screens: [
      ['lesson-view.html · Học bài tương tác', 940, buildLessonView],
      ['simulation.html · Thí nghiệm ảo', 940, buildSimulation],
      ['practice.html · Làm bài tập', 980, buildPractice],
      ['exam-taking.html · Làm đề kiểm tra', 960, buildExamTaking],
      ['my-progress.html · Bảng điểm & tiến độ', 1040, buildMyProgress],
    ],
  },
  {
    name: '5 · Giảng viên — Quản lý lớp học',
    kicker: 'PAGE 5 · WIREFRAME — GIẢNG VIÊN',
    title: 'Giảng viên — 4 màn hình quản lý',
    sub: 'Soạn bài giảng, thiết kế thí nghiệm, quản lý bài & chấm điểm, thống kê lớp',
    screens: [
      ['lesson-editor.html · Soạn bài giảng', 980, buildLessonEditor],
      ['sim-editor.html · Thiết kế thí nghiệm ảo', 1000, buildSimEditor],
      ['assignment-manager.html · Quản lý bài & chấm', 1010, buildAssignmentManager],
      ['class-stats.html · Thống kê lớp', 1060, buildClassStats],
    ],
  },
  {
    name: '6 · Admin — Quản trị hệ thống',
    kicker: 'PAGE 6 · WIREFRAME — QUẢN TRỊ VIÊN',
    title: 'Admin — 4 màn hình quản trị',
    sub: 'Bảng điều khiển, quản lý tài khoản, quản lý chuyên đề, thông báo',
    screens: [
      ['admin-dashboard.html · Bảng điều khiển', 1030, buildAdminDashboard],
      ['admin-users.html · Quản lý tài khoản', 960, buildAdminUsers],
      ['admin-topics.html · Quản lý chuyên đề', 990, buildAdminTopics],
      ['notifications.html · Thông báo', 980, buildNotifications],
    ],
  },
  {
    name: '7 · Chung — Hồ sơ, Cài đặt, Lỗi & Trạng thái',
    kicker: 'PAGE 7 · WIREFRAME — MÀN HÌNH CHUNG & BỘ TRẠNG THÁI',
    title: 'Chung — Hồ sơ, cài đặt, trang lỗi và bộ trạng thái',
    sub: 'Hồ sơ cá nhân, cài đặt, 403, 404 và 5 trạng thái dùng chung (Empty · Loading · Error · Success · 404)',
    screens: [
      ['profile.html · Hồ sơ cá nhân', 950, buildProfile],
      ['settings.html · Cài đặt', 1070, buildSettings],
      ['403.html · Không có quyền truy cập', 840, build403],
      ['404.html · Không tìm thấy trang', 840, build404],
      ['Trạng thái dùng chung · Empty, Loading, Error, Success, 404', 560, buildStatesScreen],
    ],
  },
  {
    name: '8 · Sơ đồ luồng Prototype',
    kicker: 'PAGE 8 · SƠ ĐỒ LUỒNG — NỐI PROTOTYPE THEO SƠ ĐỒ NÀY',
    title: 'Sơ đồ luồng người dùng (prototype map)',
    sub: 'Khách duyệt nội dung công khai → đăng nhập → vào đúng khu vực theo vai trò. Dùng để nối On click → Navigate to.',
    flow: buildFlowMap,
  },
];

async function buildPage(spec) {
  let page = null;
  for (const pg of figma.root.children) {
    if (pg.name === spec.name) { page = pg; break; }
  }
  if (!page) page = figma.createPage();
  page.name = spec.name;

  for (let i = page.children.length - 1; i >= 0; i--) {
    try { page.children[i].remove(); } catch (e) { /* bỏ qua */ }
  }

  pageHeader(page, spec.kicker, spec.title, spec.sub);
  SX = 80;
  if (spec.flow) {
    spec.flow(page);
  } else {
    spec.screens.forEach(s0 => placeScreen(page, s0[0], s0[1], s0[2]));
  }
  return page;
}

async function main() {
  await loadFonts();
  await makePaintStyles();
  await makeTextStyles();

  // Xóa page do lần chạy v2 trước tạo ra — nhận diện qua tên do plugin đặt; giữ nguyên page bạn tự làm
  const ourNames = new Set(PAGES.map(p0 => p0.name));
  for (const pg of figma.root.children.slice()) {
    if (ourNames.has(pg.name)) {
      try { pg.remove(); } catch (e) { /* bỏ qua */ }
    }
  }

  const created = [];
  for (const spec of PAGES) {
    created.push(await buildPage(spec));
  }

  try {
    figma.currentPage = created[0];
    figma.viewport.scrollAndZoomIntoView(created[0].children);
  } catch (e) { /* bỏ qua */ }

  figma.notify('Đã tạo xong 6 page thiết kế PhysicsSim (23 màn hình + sơ đồ luồng)!');
  figma.closePlugin();
}

main().catch(err => {
  const stackLines = err && err.stack ? String(err.stack).split('\n').slice(0, 5) : [];
  figma.notify('Lỗi plugin: ' + (err && err.message ? err.message : String(err)) + (stackLines.length ? '\n' + stackLines.join('\n') : ''), { error: true, timeout: 30000 });
  figma.closePlugin();
});
