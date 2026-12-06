// ============================================================
// PhysicsSim Design Generator — Figma plugin
// BTL-04 · CSE122 · Hệ thống hỗ trợ dạy và học Vật lý đại cương
// Cách chạy: Figma → Plugins → Development → Import plugin from manifest
//            → chọn manifest.json → chạy plugin (chạy lại = tạo lại từ đầu)
// ============================================================

// ---------- Bảng màu (design tokens) ----------
const C = {
  primary: '#1E3A8A', primaryHover: '#172A66', primarySoft: '#E8EDF8',
  accent: '#F59E0B', success: '#10B981', danger: '#EF4444',
  warning: '#F59E0B', info: '#3B82F6',
  ink: '#0F172A', text: '#334155', muted: '#64748B',
  line: '#E2E8F0', bg: '#F1F5F9', surface: '#FFFFFF',
  canvas: '#0F172A',
};
const FONT = { ui: 'Inter', serif: 'Noto Serif' };
const COMP = {}; // tên component → ComponentNode

function rgb(hex) {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 };
}
const solid = (hex, opacity = 1) => ({ type: 'SOLID', color: rgb(hex), opacity });

async function loadFonts() {
  for (const [family, style] of [
    ['Inter', 'Regular'], ['Inter', 'Medium'], ['Inter', 'Semi Bold'], ['Inter', 'Bold'],
    ['Noto Serif', 'Regular'], ['Noto Serif', 'Bold'],
  ]) {
    await figma.loadFontAsync({ family, style });
  }
}

// ---------- Các hàm tạo node cơ bản ----------
function frame(parent, name, w, h, o = {}) {
  const f = figma.createFrame();
  f.name = name;
  f.resize(w, h);
  f.fills = o.bg ? [solid(o.bg)] : [];
  if (o.border) { f.strokes = [solid(o.border)]; f.strokeWeight = 1; }
  if (o.radius) f.cornerRadius = o.radius;
  if (o.clip) f.clipsContent = true;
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
  if (o.layoutAlign) r.layoutAlign = o.layoutAlign;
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
  parent.appendChild(t);
  return t;
}

// ---------- Styles toàn cục (Color + Text) ----------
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

// ---------- Components (thư viện dùng chung) ----------
function makeButton(fullName, bg, fg, borderHex = null) {
  const b = figma.createFrame();
  b.name = fullName;
  b.layoutMode = 'HORIZONTAL';
  b.primaryAxisSizingMode = 'AUTO';
  b.counterAxisSizingMode = 'FIXED';
  b.counterAxisAlignItems = 'CENTER';
  b.resize(140, 40);
  b.cornerRadius = 8;
  b.paddingLeft = b.paddingRight = 20;
  b.itemSpacing = 8;
  b.fills = bg ? [solid(bg)] : [];
  if (borderHex) { b.strokes = [solid(borderHex)]; b.strokeWeight = 1; }
  const t = figma.createText();
  t.name = 'label';
  t.fontName = { family: FONT.ui, style: 'Semi Bold' };
  t.characters = 'Nút';
  t.fontSize = 14;
  t.fills = [solid(fg)];
  b.appendChild(t);
  const comp = figma.createComponent();
  comp.name = fullName;
  comp.appendChild(b);
  return comp;
}

function makeBadge(fullName, bg, fg) {
  const b = figma.createFrame();
  b.name = fullName;
  b.layoutMode = 'HORIZONTAL';
  b.primaryAxisSizingMode = 'AUTO';
  b.counterAxisSizingMode = 'AUTO';
  b.counterAxisAlignItems = 'CENTER';
  b.resize(80, 24);
  b.cornerRadius = 999;
  b.paddingLeft = b.paddingRight = 10;
  b.fills = [solid(bg)];
  const t = figma.createText();
  t.name = 'label';
  t.fontName = { family: FONT.ui, style: 'Medium' };
  t.characters = 'Badge';
  t.fontSize = 12;
  t.fills = [solid(fg)];
  b.appendChild(t);
  const comp = figma.createComponent();
  comp.name = fullName;
  comp.appendChild(b);
  return comp;
}

function makeInput(fullName, border, msgColor = null, msgText = '') {
  const root = figma.createFrame();
  root.name = fullName;
  root.layoutMode = 'VERTICAL';
  root.primaryAxisSizingMode = 'AUTO';
  root.counterAxisSizingMode = 'FIXED';
  root.resize(320, 10);
  root.itemSpacing = 6;
  const lbl = text(root, 'label', 'Nhãn trường', { size: 12, color: C.muted });
  const box = figma.createFrame();
  box.name = 'box';
  box.layoutMode = 'HORIZONTAL';
  box.primaryAxisSizingMode = 'AUTO';
  box.counterAxisSizingMode = 'FIXED';
  box.counterAxisAlignItems = 'CENTER';
  box.layoutAlign = 'STRETCH';
  box.resize(320, 40);
  box.paddingLeft = box.paddingRight = 12;
  box.cornerRadius = 8;
  box.strokes = [solid(border)];
  box.strokeWeight = 1;
  box.fills = [solid(C.surface)];
  const ph = figma.createText();
  ph.name = 'placeholder';
  ph.fontName = { family: FONT.ui, style: 'Regular' };
  ph.characters = 'Nhập nội dung…';
  ph.fontSize = 14;
  ph.fills = [solid('#94A3B8')];
  box.appendChild(ph);
  root.appendChild(box);
  if (msgText) text(root, 'message', msgText, { size: 12, color: msgColor });
  const comp = figma.createComponent();
  comp.name = fullName;
  comp.appendChild(root);
  return comp;
}

function makeToast(fullName, bg) {
  const b = figma.createFrame();
  b.name = fullName;
  b.layoutMode = 'HORIZONTAL';
  b.primaryAxisSizingMode = 'AUTO';
  b.counterAxisSizingMode = 'AUTO';
  b.counterAxisAlignItems = 'CENTER';
  b.itemSpacing = 10;
  b.resize(240, 44);
  b.paddingLeft = b.paddingRight = 14;
  b.cornerRadius = 8;
  b.fills = [solid(bg)];
  const dot = figma.createEllipse();
  dot.resize(8, 8);
  dot.fills = [solid('#FFFFFF')];
  b.appendChild(dot);
  const t = figma.createText();
  t.name = 'message';
  t.fontName = { family: FONT.ui, style: 'Medium' };
  t.characters = 'Lưu thành công';
  t.fontSize = 13;
  t.fills = [solid('#FFFFFF')];
  b.appendChild(t);
  const comp = figma.createComponent();
  comp.name = fullName;
  comp.appendChild(b);
  return comp;
}

function makeSkeletonRow() {
  const f = figma.createFrame();
  f.name = 'SkeletonRow/Default';
  f.layoutMode = 'VERTICAL';
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'FIXED';
  f.resize(320, 10);
  f.itemSpacing = 8;
  const b1 = figma.createRectangle();
  b1.resize(320, 12);
  b1.cornerRadius = 6;
  b1.fills = [solid(C.line)];
  f.appendChild(b1);
  const b2 = figma.createRectangle();
  b2.resize(200, 12);
  b2.cornerRadius = 6;
  b2.fills = [solid(C.line)];
  f.appendChild(b2);
  const comp = figma.createComponent();
  comp.name = 'SkeletonRow/Default';
  comp.appendChild(f);
  return comp;
}

function makeAvatar() {
  const wrap = figma.createFrame();
  wrap.resize(36, 36);
  const c = figma.createEllipse();
  c.resize(36, 36);
  c.fills = [solid(C.primary)];
  const t = figma.createText();
  t.name = 'letter';
  t.fontName = { family: FONT.ui, style: 'Semi Bold' };
  t.characters = 'A';
  t.fontSize = 13;
  t.fills = [solid('#FFFFFF')];
  wrap.appendChild(c);
  wrap.appendChild(t);
  // căn giữa chữ trong hình tròn
  t.x = (36 - t.width) / 2;
  t.y = (36 - t.height) / 2;
  const comp = figma.createComponent();
  comp.name = 'Avatar/Default';
  comp.appendChild(wrap);
  return comp;
}

function makeSidebarItem(fullName, active) {
  const b = figma.createFrame();
  b.name = fullName;
  b.layoutMode = 'HORIZONTAL';
  b.primaryAxisSizingMode = 'AUTO';
  b.counterAxisSizingMode = 'FIXED';
  b.counterAxisAlignItems = 'CENTER';
  b.resize(224, 40);
  b.itemSpacing = 12;
  b.paddingLeft = b.paddingRight = 12;
  b.cornerRadius = 8;
  b.fills = active ? [solid(C.primarySoft)] : [];
  const icon = figma.createRectangle();
  icon.resize(20, 20);
  icon.cornerRadius = 4;
  icon.fills = [solid(active ? C.primary : C.primarySoft)];
  b.appendChild(icon);
  const t = figma.createText();
  t.name = 'label';
  t.fontName = { family: FONT.ui, style: 'Medium' };
  t.characters = 'Menu';
  t.fontSize = 14;
  t.fills = [solid(active ? C.primary : C.ink)];
  b.appendChild(t);
  const comp = figma.createComponent();
  comp.name = fullName;
  comp.appendChild(b);
  return comp;
}

function makeEmptyState() {
  const f = figma.createFrame();
  f.name = 'EmptyState/Default';
  f.layoutMode = 'VERTICAL';
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'AUTO';
  f.counterAxisAlignItems = 'CENTER';
  f.itemSpacing = 10;
  f.resize(360, 200);
  f.paddingLeft = f.paddingRight = 32;
  f.paddingTop = f.paddingBottom = 32;
  const ring = figma.createEllipse();
  ring.resize(64, 64);
  ring.fills = [solid(C.primarySoft)];
  f.appendChild(ring);
  const inner = figma.createEllipse();
  inner.resize(36, 36);
  inner.strokes = [solid(C.primary)];
  inner.strokeWeight = 2;
  inner.fills = [];
  f.appendChild(inner);
  const t = text(f, 'title', 'Chưa có dữ liệu', { size: 16, weight: 'Semi Bold', color: C.ink });
  text(f, 'desc', 'Mô tả ngắn về trạng thái trống và gợi ý hành động tiếp theo.', { size: 13, color: C.muted });
  inner.x = ring.x + 14;
  inner.y = ring.y + 14;
  const comp = figma.createComponent();
  comp.name = 'EmptyState/Default';
  comp.appendChild(f);
  return comp;
}

// ---------- Các hàm dùng instance ----------
function btn(parent, label, kind = 'Primary/Default') {
  const src = COMP['Button/' + kind];
  if (!src) return null;
  const inst = src.createInstance();
  const t = inst.findChild(n => n.type === 'TEXT');
  if (t) t.characters = label;
  parent.appendChild(inst);
  return inst;
}

function badgeInst(parent, label, kind = 'Neutral') {
  const src = COMP['Badge/' + kind];
  if (!src) return null;
  const inst = src.createInstance();
  const t = inst.findChild(n => n.type === 'TEXT');
  if (t) t.characters = label;
  parent.appendChild(inst);
  return inst;
}

function inputInst(parent, label, placeholder, kind = 'Input/Default') {
  const src = COMP[kind];
  if (!src) return null;
  const inst = src.createInstance();
  const l = inst.findChild(n => n.name === 'label');
  const p = inst.findChild(n => n.name === 'placeholder');
  if (l) l.characters = label;
  if (p) p.characters = placeholder;
  parent.appendChild(inst);
  return inst;
}

function sidebarInst(parent, label, active = false) {
  const src = COMP[active ? 'SidebarItem/Active' : 'SidebarItem/Default'];
  if (!src) return null;
  const inst = src.createInstance();
  const t = inst.findChild(n => n.type === 'TEXT');
  if (t) t.characters = label;
  parent.appendChild(inst);
  return inst;
}

function avatarInst(parent, letter) {
  const src = COMP['Avatar/Default'];
  if (!src) return null;
  const inst = src.createInstance();
  const t = inst.findChild(n => n.type === 'TEXT');
  if (t) t.characters = letter;
  parent.appendChild(inst);
  return inst;
}

function card(parent, name, w, o = {}) {
  return frame(parent, name, w, o.h || 10, {
    bg: C.surface, border: C.line, radius: 12,
    layout: 'VERTICAL', gap: o.gap || 12, padX: o.padX || 20, padY: o.padY || 20,
    ...o,
  });
}

// ---------- Mục 2: Design System ----------
function buildDesignSystem(p) {
  // Màu
  const colorTitle = text(p, 'c-title', 'Color tokens', { size: 16, weight: 'Semi Bold', color: C.ink });
  colorTitle.x = 80; colorTitle.y = 130;
  const entries = [
    ['Primary/600', C.primary], ['Primary/700', C.primaryHover], ['Primary/Soft', C.primarySoft],
    ['Accent', C.accent], ['Success', C.success], ['Danger', C.danger], ['Warning', C.warning],
    ['Info', C.info], ['Ink', C.ink], ['Text', C.text], ['Muted', C.muted],
    ['Line', C.line], ['Bg', C.bg], ['Surface', C.surface],
  ];
  entries.forEach(([name, hex], i) => {
    const col = i % 7, row = Math.floor(i / 7);
    const x = 80 + col * 190, y = 170 + row * 170;
    const sw = rect(p, name, 140, 80, { bg: hex, radius: 8, border: C.line });
    sw.x = x; sw.y = y;
    const lbl = text(p, name + '-n', name, { size: 12, color: C.muted });
    lbl.x = x; lbl.y = y + 92;
    const val = text(p, name + '-v', hex.toUpperCase(), { size: 12, weight: 'Medium', color: C.ink });
    val.x = x; val.y = y + 110;
  });

  // Kiểu chữ
  const typeTitle = text(p, 't-title', 'Typography', { size: 16, weight: 'Semi Bold', color: C.ink });
  typeTitle.x = 80; typeTitle.y = 540;
  const typeSpec = [
    ['Display', 32, 'Bold', 'Tiêu đề lớn'], ['H1', 24, 'Bold', 'Tiêu đề trang'],
    ['H2', 20, 'Semi Bold', 'Tiêu đề mục'], ['H3', 16, 'Semi Bold', 'Tiêu đề nhỏ'],
    ['Body', 14, 'Regular', 'Nội dung'], ['Small', 12, 'Regular', 'Chữ phụ'],
    ['Caption', 11, 'Medium', 'Nhãn in hoa'],
  ];
  let ty = 580;
  for (const [name, size, weight, use] of typeSpec) {
    const t = text(p, name, name + ' · ' + size + 'px · ' + weight + '  — ' + use, { size, weight, color: C.ink });
    t.x = 80; t.y = ty;
    ty += size + 40;
  }
  const ser = text(p, 'serif', 'Noto Serif — dùng cho nội dung lý thuyết bài giảng', { size: 16, family: FONT.serif, color: C.text });
  ser.x = 480; ser.y = 580;

  // Khoảng cách (bội số 4)
  const spTitle = text(p, 'sp-title', 'Spacing (bội số của 4)', { size: 16, weight: 'Semi Bold', color: C.ink });
  spTitle.x = 80; spTitle.y = 960;
  let sx = 80;
  for (const s of [4, 8, 12, 16, 24, 32, 48]) {
    const b = rect(p, 'sp-' + s, s, 40, { bg: C.primarySoft, radius: 4 });
    b.x = sx; b.y = 1000;
    const lbl = text(p, 'sp-' + s + '-l', s + 'px', { size: 11, color: C.muted });
    lbl.x = sx; lbl.y = 1048;
    sx += s + 60;
  }

  // Components
  const compTitle = text(p, 'comp-title', 'Components (dùng lại cho mọi màn hình)', { size: 16, weight: 'Semi Bold', color: C.ink });
  compTitle.x = 80; compTitle.y = 1120;

  const buttons = [
    ['Button/Primary/Default', C.primary, '#FFFFFF', null],
    ['Button/Primary/Hover', C.primaryHover, '#FFFFFF', null],
    ['Button/Secondary/Default', C.surface, C.ink, C.line],
    ['Button/Danger/Default', C.danger, '#FFFFFF', null],
    ['Button/Ghost/Default', null, C.primary, null],
  ];
  buttons.forEach((args, i) => {
    let comp = null;
    try {
      comp = makeButton(...args);
    } catch (e) {
      figma.notify('Không tạo được component ' + args[0] + ': ' + e.message, { error: true });
      return;
    }
    COMP[comp.name] = comp;
    comp.x = 80 + i * 200;
    comp.y = 1160;
    const cap = text(p, comp.name, comp.name.replace('Button/', ''), { size: 11, color: C.muted });
    cap.x = 80 + i * 200;
    cap.y = 1210;
  });

  const badges = [
    ['Badge/Neutral', '#F1F5F9', C.text], ['Badge/Success', '#D1FAE5', '#047857'],
    ['Badge/Warning', '#FEF3C7', '#92400E'], ['Badge/Danger', '#FEE2E2', '#B91C1C'],
    ['Badge/Info', '#DBEAFE', '#1D4ED8'],
  ];
  badges.forEach((args, i) => {
    let comp = null;
    try {
      comp = makeBadge(...args);
    } catch (e) {
      figma.notify('Không tạo được component ' + args[0] + ': ' + e.message, { error: true });
      return;
    }
    COMP[comp.name] = comp;
    comp.x = 80 + i * 160;
    comp.y = 1270;
  });

  const inputs = [
    ['Input/Default', C.line, null, ''],
    ['Input/Error', C.danger, C.danger, 'Trường này là bắt buộc'],
  ];
  inputs.forEach((args, i) => {
    let comp = null;
    try {
      comp = makeInput(...args);
    } catch (e) {
      figma.notify('Không tạo được component ' + args[0] + ': ' + e.message, { error: true });
      return;
    }
    COMP[comp.name] = comp;
    comp.x = 80 + i * 380;
    comp.y = 1360;
  });

  const extras = [
    ['Toast/Success', 'toast'], ['SkeletonRow/Default', 'skeleton'],
    ['Avatar/Default', 'avatar'], ['SidebarItem/Default', 'sidebar'],
    ['SidebarItem/Active', 'sidebarActive'],
  ];
  for (let i = 0; i < extras.length; i++) {
    const name = extras[i][0];
    const kind = extras[i][1];
    let comp = null;
    try {
      if (kind === 'toast') comp = makeToast(name, C.success);
      else if (kind === 'skeleton') comp = makeSkeletonRow();
      else if (kind === 'avatar') comp = makeAvatar();
      else if (kind === 'sidebar') comp = makeSidebarItem(name, false);
      else comp = makeSidebarItem(name, true);
    } catch (e) {
      figma.notify('Không tạo được component ' + name + ': ' + e.message, { error: true });
      continue;
    }
    COMP[name] = comp;
    comp.x = 80 + i * 280;
    comp.y = 1530;
  }

  let empty = null;
  try {
    empty = makeEmptyState();
  } catch (e) {
    figma.notify('Không tạo được EmptyState/Default: ' + e.message, { error: true });
  }
  if (empty) {
    COMP['EmptyState/Default'] = empty;
    empty.x = 80;
    empty.y = 1800;
    const ecap = text(p, 'empty-cap', 'EmptyState/Default', { size: 11, color: C.muted });
    ecap.x = 80; ecap.y = 2020;
  }
}

// ---------- Mục 1: Kiểm kê & Luồng ----------
function buildInventory(p) {
  // Sitemap
  const root = frame(p, 'root', 220, 48, { bg: C.primary, radius: 8, layout: 'VERTICAL', alignItems: 'CENTER', justify: 'CENTER', counterSize: 'FIXED' });
  root.x = 80; root.y = 140;
  text(root, 'root-t', 'PhysicsSim', { size: 16, weight: 'Bold', color: '#FFFFFF' });

  const groups = [
    ['Khách', '3 màn hình', 'index.html\ncourses.html\nsim-library.html'],
    ['Sinh viên', '5 màn hình', 'lesson-view.html\nsimulation.html\npractice.html\nexam-taking.html\nmy-progress.html'],
    ['Giảng viên', '4 màn hình', 'lesson-editor.html\nsim-editor.html\nassignment-manager.html\nclass-stats.html'],
    ['Admin', '3 màn hình', 'admin-users.html\nadmin-topics.html\nadmin-dashboard.html'],
  ];
  const centers = [];
  groups.forEach(([role, count, files], i) => {
    const x = 80 + i * 340;
    centers.push(x + 140);
    const box = frame(p, role, 280, 150, { bg: C.surface, border: C.line, radius: 12, layout: 'VERTICAL', gap: 4, padX: 16, padY: 14 });
    box.x = x; box.y = 270;
    text(box, role + '-t', role + ' · ' + count, { size: 15, weight: 'Semi Bold', color: C.ink });
    text(box, role + '-f', files, { size: 11, color: C.muted, lh: 16 });
  });
  // Đường nối root → các nhánh
  const bus = rect(p, 'bus', centers[centers.length - 1] - 190, 2, { bg: C.line });
  bus.x = 190;
  bus.y = 205;
  centers.forEach(cx => {
    const v = rect(p, 'vline', 2, 50, { bg: C.line });
    v.x = cx; v.y = 218;
  });

  // Bảng kiểm kê
  const rows = [
    ['Vai trò', 'Tên màn hình', 'Tệp', 'CRUD', 'Phụ trách'],
    ['Khách', 'Trang chủ giới thiệu', 'index.html', 'R', 'SV1'],
    ['Khách', 'Danh sách khóa học', 'courses.html', 'R', 'SV1'],
    ['Khách', 'Thư viện thí nghiệm ảo', 'sim-library.html', 'R', 'SV1'],
    ['Sinh viên', 'Học bài tương tác', 'lesson-view.html', 'R', 'SV1'],
    ['Sinh viên', 'Thí nghiệm ảo', 'simulation.html', 'R/C/U', 'SV1'],
    ['Sinh viên', 'Làm bài tập', 'practice.html', 'R/C', 'SV1'],
    ['Sinh viên', 'Làm đề kiểm tra', 'exam-taking.html', 'R/C', 'SV1'],
    ['Sinh viên', 'Bảng điểm & tiến độ', 'my-progress.html', 'R', 'SV1'],
    ['Giảng viên', 'Soạn bài giảng', 'lesson-editor.html', 'C/R/U/D', 'SV2'],
    ['Giảng viên', 'Thiết kế thí nghiệm ảo', 'sim-editor.html', 'C/R/U/D', 'SV2'],
    ['Giảng viên', 'Quản lý bài & chấm', 'assignment-manager.html', 'C/R/U', 'SV2'],
    ['Giảng viên', 'Thống kê lớp', 'class-stats.html', 'R', 'SV2'],
    ['Admin', 'Quản lý tài khoản', 'admin-users.html', 'C/R/U/D', 'SV3'],
    ['Admin', 'Quản lý chương', 'admin-topics.html', 'C/R/U/D', 'SV3'],
    ['Admin', 'Bảng điều khiển', 'admin-dashboard.html', 'R/U', 'SV3'],
    ['Chung', 'login / register / forgot-password / profile / settings / notifications / 403 / 404', '—', '—', 'Chia đều'],
  ];
  const cols = [80, 260, 520, 800, 900];
  let y = 500;
  rows.forEach((r, ri) => {
    if (ri === 0) {
      r.forEach((c, ci) => {
        const t = text(p, 'th-' + ci, c.toUpperCase(), { size: 11, weight: 'Medium', color: C.muted });
        t.x = cols[ci]; t.y = y;
      });
      y += 32;
      return;
    }
    r.forEach((c, ci) => {
      const t = text(p, 'r' + ri + '-' + ci, c, {
        size: 12,
        weight: ci === 1 ? 'Medium' : 'Regular',
        color: ci === 0 ? C.muted : C.text,
      });
      t.x = cols[ci]; t.y = y;
    });
    const sep = rect(p, 'sep-' + ri, 1000, 1, { bg: C.line });
    sep.x = 80;
    sep.y = y + 24;
    y += 34;
  });
}

// ---------- Mục 3: Mockup Desktop ----------
let SX = 80;
function placeScreen(p, name, h, builder) {
  const label = text(p, name + '-label', name, { size: 16, weight: 'Semi Bold', color: C.ink });
  label.x = SX; label.y = 60;
  const f = frame(p, name, 1440, h, { bg: C.bg, clip: true });
  f.x = SX; f.y = 96;
  builder(f);
  SX += 1520;
  return f;
}

function buildNavbarGuest(f) {
  const nav = frame(f, 'navbar', 1440, 64, { bg: C.surface, layout: 'HORIZONTAL', padX: 48, alignItems: 'CENTER', justify: 'SPACE_BETWEEN', counterSize: 'FIXED' });
  nav.resize(1440, 64);
  text(nav, 'logo', 'PhysicsSim', { size: 18, weight: 'Bold', color: C.primary });
  const menu = frame(nav, 'menu', 10, 10, { layout: 'HORIZONTAL', gap: 20, alignItems: 'CENTER' });
  text(menu, 'm1', 'Khóa học', { size: 14, weight: 'Medium', color: C.text });
  text(menu, 'm2', 'Thư viện thí nghiệm', { size: 14, weight: 'Medium', color: C.text });
  text(menu, 'm3', 'Về chúng tôi', { size: 14, weight: 'Medium', color: C.text });
  btn(menu, 'Đăng nhập', 'Ghost/Default');
  btn(menu, 'Đăng ký', 'Primary/Default');
  rect(f, 'nav-line', 1440, 1, { bg: C.line }).y = 64;
}

function buildFooter(f, y) {
  const foot = frame(f, 'footer', 1440, 190, { bg: C.ink, layout: 'HORIZONTAL', gap: 120, padX: 96, padY: 40, counterSize: 'FIXED' });
  foot.resize(1440, 190);
  foot.y = y;
  for (const [title, lines] of [
    ['PhysicsSim', 'Hệ thống hỗ trợ giảng dạy và học tập\nmôn Vật lý đại cương'],
    ['Khóa học', 'Cơ học\nNhiệt học\nĐiện - Từ học\nQuang học'],
    ['Liên hệ', 'physicssim@edu.vn\nGitHub: cse122-physicssim-teamXX'],
  ]) {
    const col = frame(foot, title, 240, 10, { layout: 'VERTICAL', gap: 8 });
    text(col, title + '-t', title, { size: 14, weight: 'Semi Bold', color: '#CBD5E1' });
    text(col, title + '-d', lines, { size: 12, color: '#94A3B8', lh: 18 });
  }
  const cr = text(f, 'copyright', '© 2026 PhysicsSim — BTL-04 · Nhóm 3 sinh viên · CSE122', { size: 12, color: '#64748B' });
  cr.x = 96;
  cr.y = y + 160;
  return foot;
}

function buildHome(f) {
  buildNavbarGuest(f);

  // Hero
  const hero = frame(f, 'hero', 1440, 340, { bg: C.primary, layout: 'VERTICAL', gap: 14, padX: 96, padY: 64, counterSize: 'FIXED', primarySize: 'FIXED' });
  hero.resize(1440, 340);
  hero.y = 64;
  text(hero, 'kick', 'VẬT LÝ ĐẠI CƯƠNG · CƠ – NHIỆT – ĐIỆN – QUANG', { size: 12, weight: 'Medium', color: '#93C5FD' });
  text(hero, 'title', 'Học Vật lý trực quan với mô phỏng tương tác', { size: 32, weight: 'Bold', color: '#FFFFFF' });
  text(hero, 'sub', 'Chạy thí nghiệm ảo, vẽ biểu đồ lực, luyện flashcard và làm đề kiểm tra ngay trên trình duyệt.', { size: 14, color: '#DBEAFE' });
  const ctas = frame(hero, 'ctas', 10, 10, { layout: 'HORIZONTAL', gap: 12, alignItems: 'CENTER' });
  btn(ctas, 'Bắt đầu học miễn phí', 'Secondary/Default');
  btn(ctas, 'Xem thí nghiệm mẫu', 'Secondary/Default');

  // 3 tính năng
  const feats = frame(f, 'features', 1440, 220, { layout: 'HORIZONTAL', gap: 24, padX: 96, padY: 24, counterSize: 'FIXED' });
  feats.resize(1440, 220);
  feats.y = 404;
  const featData = [
    ['Mô phỏng thí nghiệm', 'Đổi tham số và xem quỹ đạo, dao động, mạch điện thay đổi theo thời gian thực.'],
    ['Vẽ biểu đồ lực', 'Kéo thả vectơ lực lên vật, hệ thống kiểm tra phương chiều và chấm điểm.'],
    ['Flashcard & trắc nghiệm', 'Ôn công thức bằng thẻ lật hai mặt và quiz nhanh kèm giải thích đáp án.'],
  ];
  featData.forEach(([title, desc]) => {
    const c = card(feats, title, 384, { gap: 10, padX: 24, padY: 24 });
    rect(c, 'icon', 40, 40, { bg: C.primarySoft, radius: 8 });
    text(c, 't', title, { size: 16, weight: 'Semi Bold', color: C.ink });
    text(c, 'd', desc, { size: 13, color: C.muted, lh: 20 });
  });

  // Bài giảng mẫu
  const lessonsTitle = text(f, 'lessons-title', 'Bài giảng mẫu', { size: 20, weight: 'Semi Bold', color: C.ink });
  lessonsTitle.x = 96;
  lessonsTitle.y = 640;
  const lessons = frame(f, 'lessons', 1440, 210, { layout: 'HORIZONTAL', gap: 24, padX: 96, padY: 16, counterSize: 'FIXED' });
  lessons.resize(1440, 210);
  lessons.y = 676;
  const lessonData = [
    ['Định luật Newton', 'Cơ học', 'Ba định luật nền tảng và biểu đồ lực.'],
    ['Chuyển động ném xiên', 'Cơ học', 'Quỹ đạo parabol với mô phỏng động.'],
    ['Định luật Ohm', 'Điện học', 'Mạch điện một chiều, đổi tham số trực tiếp.'],
  ];
  lessonData.forEach(([title, chap, desc]) => {
    const c = card(lessons, title, 384, { gap: 8, padX: 24, padY: 20 });
    badgeInst(c, chap, 'Info');
    text(c, 't', title, { size: 16, weight: 'Semi Bold', color: C.ink });
    text(c, 'd', desc, { size: 13, color: C.muted });
    btn(c, 'Xem bài', 'Ghost/Default');
  });

  // CTA
  const cta = frame(f, 'cta', 1440, 170, { bg: C.primary, layout: 'VERTICAL', gap: 12, alignItems: 'CENTER', justify: 'CENTER', counterSize: 'FIXED' });
  cta.resize(1440, 170);
  cta.y = 906;
  text(cta, 'cta-t', 'Sẵn sàng học Vật lý theo cách mới?', { size: 24, weight: 'Bold', color: '#FFFFFF' });
  text(cta, 'cta-s', 'Tạo tài khoản miễn phí để chạy thí nghiệm, làm bài tập và theo dõi tiến độ.', { size: 14, color: '#DBEAFE' });
  const b = frame(cta, 'cta-btn', 10, 10, { bg: C.accent, radius: 8, layout: 'VERTICAL', alignItems: 'CENTER', justify: 'CENTER', counterSize: 'FIXED' });
  b.resize(200, 44);
  text(b, 'cta-bt', 'Đăng ký học ngay', { size: 14, weight: 'Semi Bold', color: '#FFFFFF' });

  buildFooter(f, 1096);
}

function buildLogin(f) {
  buildNavbarGuest(f);
  const c = frame(f, 'login-card', 400, 520, { bg: C.surface, border: C.line, radius: 16, layout: 'VERTICAL', gap: 14, padX: 32, padY: 36 });
  c.x = 520; c.y = 150;
  text(c, 'logo', 'PhysicsSim', { size: 18, weight: 'Bold', color: C.primary });
  text(c, 'title', 'Đăng nhập', { size: 24, weight: 'Bold', color: C.ink });
  text(c, 'sub', 'Chào mừng bạn quay trở lại!', { size: 13, color: C.muted });
  inputInst(c, 'Email', 'ban@edu.vn');
  inputInst(c, 'Mật khẩu', '••••••••');
  const row = frame(c, 'row', 10, 10, { layout: 'HORIZONTAL', gap: 8, alignItems: 'CENTER' });
  rect(row, 'cb', 16, 16, { border: C.line, radius: 4 });
  text(row, 'remember', 'Ghi nhớ đăng nhập', { size: 12, color: C.muted });
  text(row, 'forgot', 'Quên mật khẩu?', { size: 12, weight: 'Medium', color: C.primary });
  btn(c, 'Đăng nhập', 'Primary/Default');
  btn(c, 'Tạo tài khoản mới', 'Secondary/Default');
  const demo = frame(c, 'demo', 320, 10, { bg: C.primarySoft, radius: 8, layout: 'VERTICAL', gap: 4, padX: 12, padY: 10 });
  text(demo, 'demo-t', 'Tài khoản demo (mật khẩu: 123456)', { size: 11, weight: 'Medium', color: C.primary });
  text(demo, 'demo-d', 'sv@physicssim.vn · gv@physicssim.vn · admin@physicssim.vn', { size: 11, color: C.text });
}

// Bộ khung app: sidebar + topbar + nội dung
function buildShell(p, x, y, name, menu, activeIdx, contentTitle, buildContent) {
  const f = frame(p, name, 1440, 900, { bg: C.bg, clip: true });
  f.x = x; f.y = y;

  const side = frame(f, 'sidebar', 256, 900, { bg: C.surface, border: C.line, layout: 'VERTICAL', padY: 16, primarySize: 'AUTO', counterSize: 'FIXED', justify: 'SPACE_BETWEEN' });
  side.resize(256, 900);
  side.paddingTop = 24;
  side.paddingBottom = 16;
  const menuWrap = frame(side, 'menu', 10, 10, { layout: 'VERTICAL', gap: 4, padX: 16, primarySize: 'AUTO', counterSize: 'FIXED' });
  menuWrap.resize(256, 10);
  text(menuWrap, 'logo', 'PhysicsSim', { size: 18, weight: 'Bold', color: C.primary });
  rect(menuWrap, 'logo-space', 10, 12, {});
  menu.forEach((mi, i) => sidebarInst(menuWrap, mi, i === activeIdx));
  const bottom = frame(side, 'bottom', 10, 10, { layout: 'VERTICAL', gap: 6, padX: 16, primarySize: 'AUTO', counterSize: 'FIXED' });
  bottom.resize(256, 10);
  avatarInst(bottom, 'A');
  text(bottom, 'name', 'Nguyễn Đắc Hải Anh', { size: 13, weight: 'Semi Bold', color: C.ink });
  text(bottom, 'role', 'Sinh viên', { size: 11, color: C.muted });
  text(bottom, 'logout', 'Đăng xuất', { size: 12, weight: 'Medium', color: C.danger });

  const top = frame(f, 'topbar', 1184, 64, { bg: C.surface, border: C.line, layout: 'HORIZONTAL', gap: 12, padX: 24, alignItems: 'CENTER', counterSize: 'FIXED' });
  top.resize(1184, 64);
  top.x = 256;
  text(top, 'crumb', 'Trang chủ / ' + name.replace('.html', ''), { size: 13, color: C.muted });
  const spacer = rect(top, 'spacer', 1, 1, {});
  spacer.layoutGrow = 1;
  const search = frame(top, 'search', 10, 10, { layout: 'HORIZONTAL', gap: 8, padX: 12, alignItems: 'CENTER', counterSize: 'FIXED' });
  search.resize(220, 36);
  search.cornerRadius = 8;
  search.strokes = [solid(C.line)];
  search.strokeWeight = 1;
  search.fills = [solid(C.surface)];
  text(search, 'search-ph', 'Tìm kiếm…', { size: 13, color: '#94A3B8' });
  const bell = figma.createEllipse();
  bell.resize(36, 36);
  bell.fills = [solid(C.bg)];
  top.appendChild(bell);
  avatarInst(top, 'A');

  const content = frame(f, 'content', 1184, 836, { layout: 'VERTICAL', gap: 20, padX: 32, padY: 28, primarySize: 'AUTO', counterSize: 'FIXED' });
  content.resize(1184, 836);
  content.x = 256; content.y = 64;
  text(content, 'title', contentTitle, { size: 24, weight: 'Bold', color: C.ink });
  buildContent(content);
  return f;
}

function buildLessonView(f) {
  buildShell(f, 0, 0, 'lesson-view.html',
    ['Trang chủ', 'Bài giảng', 'Thực hành', 'Đề kiểm tra', 'Tiến độ'], 1,
    'Chương 1 · Định luật Newton', (content) => {
      const cols = frame(content, 'cols', 10, 10, { layout: 'HORIZONTAL', gap: 20, primarySize: 'AUTO', counterSize: 'AUTO' });
      const left = frame(cols, 'left', 720, 10, { layout: 'VERTICAL', gap: 16 });
      const goals = card(left, 'goals', 720, { gap: 8 });
      text(goals, 'g-t', 'Mục tiêu bài học', { size: 16, weight: 'Semi Bold', color: C.ink });
      text(goals, 'g-d', '• Phát biểu được ba định luật Newton.\n• Vẽ đúng biểu đồ lực cho vật trên mặt phẳng nghiêng.\n• Áp dụng F = m·a để giải bài toán cơ bản.', { size: 13, color: C.text, lh: 22 });
      const theory = card(left, 'theory', 720, { gap: 12 });
      text(theory, 't-t', '1. Định luật I Newton', { size: 16, weight: 'Semi Bold', color: C.ink });
      text(theory, 't-d', 'Một vật giữ nguyên trạng thái đứng yên hoặc chuyển động thẳng đều nếu không chịu lực tác dụng hoặc tổng các lực tác dụng lên nó bằng không.', { size: 14, family: FONT.serif, color: C.text, lh: 24 });
      const formula = frame(theory, 'formula', 680, 10, { bg: C.primarySoft, radius: 8, layout: 'VERTICAL', alignItems: 'CENTER', padX: 16, padY: 14 });
      text(formula, 'f-t', 'F = m · a', { size: 20, weight: 'Bold', family: FONT.serif, color: C.primary });
      text(formula, 'f-s', 'Định luật II Newton — gia tốc tỉ lệ thuận với lực, tỉ lệ nghịch với khối lượng', { size: 12, color: C.muted });
      const right = frame(cols, 'right', 320, 10, { layout: 'VERTICAL', gap: 16 });
      const toc = card(right, 'toc', 320, { gap: 6 });
      text(toc, 'toc-t', 'Mục lục', { size: 16, weight: 'Semi Bold', color: C.ink });
      ['1. Định luật I Newton', '2. Định luật II Newton', '3. Định luật III Newton', '4. Ví dụ minh họa'].forEach(s =>
        text(toc, s, s, { size: 13, color: s.startsWith('1.') ? C.primary : C.text, weight: s.startsWith('1.') ? 'Medium' : 'Regular' }));
      const sim = card(right, 'mini-sim', 320, { gap: 8 });
      text(sim, 'sim-t', 'Mô phỏng kèm theo', { size: 16, weight: 'Semi Bold', color: C.ink });
      const cv = frame(sim, 'cv', 280, 140, { bg: C.canvas, radius: 8, clip: true });
      const p = figma.createVector();
      p.vectorPaths = [{ windingRule: 'NONE', data: 'M 40 110 Q 140 20 240 110' }];
      p.strokes = [solid(C.accent)];
      p.strokeWeight = 2.5;
      p.strokeCap = 'ROUND';
      cv.appendChild(p);
      btn(sim, 'Mở thí nghiệm', 'Ghost/Default');
      btn(right, 'Đánh dấu đã học', 'Primary/Default');
    });
}

function slider(parent, name, label, val, w = 220) {
  const s = frame(parent, name, w, 46, {});
  const l = text(s, name + '-l', label, { size: 12, color: C.muted });
  const v = text(s, name + '-v', val, { size: 12, weight: 'Medium', color: C.ink });
  v.x = w - v.width;
  const track = rect(s, name + '-track', w, 4, { bg: C.line, radius: 2 });
  track.y = 30;
  const fill = rect(s, name + '-fill', w * 0.55, 4, { bg: C.primary, radius: 2 });
  fill.y = 30;
  const knob = figma.createEllipse();
  knob.resize(14, 14);
  knob.fills = [solid(C.surface)];
  knob.strokes = [solid(C.primary)];
  knob.strokeWeight = 2;
  s.appendChild(knob);
  knob.x = w * 0.55 - 7;
  knob.y = 25;
  return s;
}

function statRow(parent, label, value, w = 200) {
  const r = frame(parent, label, w, 20, { layout: 'HORIZONTAL', justify: 'SPACE_BETWEEN', counterSize: 'FIXED' });
  text(r, label + '-l', label, { size: 12, color: C.muted });
  text(r, label + '-v', value, { size: 13, weight: 'Semi Bold', color: C.ink });
  return r;
}

function buildSimulation(f) {
  buildShell(f, 0, 0, 'simulation.html',
    ['Thí nghiệm', 'Bài tập', 'Đề kiểm tra'], 0,
    'Thí nghiệm: Chuyển động ném xiên', (content) => {
      const head = frame(content, 'head', 10, 10, { layout: 'HORIZONTAL', gap: 12, alignItems: 'CENTER' });
      badgeInst(head, 'Đang chạy', 'Success');
      text(head, 'desc', 'Chương 1 · Cơ học — đổi tham số rồi nhấn Chạy', { size: 13, color: C.muted });
      const cols = frame(content, 'cols', 10, 10, { layout: 'HORIZONTAL', gap: 20, primarySize: 'AUTO', counterSize: 'AUTO' });
      // Tham số
      const params = card(cols, 'params', 240, { gap: 14 });
      text(params, 'p-t', 'Tham số', { size: 16, weight: 'Semi Bold', color: C.ink });
      slider(params, 'angle', 'Góc ném α', '45°', 200);
      slider(params, 'speed', 'Vận tốc đầu v0', '20 m/s', 200);
      slider(params, 'g', 'Gia tốc trọng trường g', '9.8 m/s²', 200);
      const controls = frame(params, 'controls', 10, 10, { layout: 'HORIZONTAL', gap: 8 });
      btn(controls, 'Chạy', 'Primary/Default');
      btn(controls, 'Dừng', 'Ghost/Default');
      // Canvas
      const canvas = frame(cols, 'canvas', 560, 360, { bg: C.canvas, radius: 12, clip: true });
      const ax = rect(canvas, 'ax', 480, 2, { bg: '#334155' });
      ax.x = 40;
      ax.y = 300;
      const ay = rect(canvas, 'ay', 2, 260, { bg: '#334155' });
      ay.x = 40;
      ay.y = 40;
      const par = figma.createVector();
      par.vectorPaths = [{ windingRule: 'NONE', data: 'M 60 300 Q 280 40 500 300' }];
      par.strokes = [solid(C.accent)];
      par.strokeWeight = 2.5;
      par.strokeCap = 'ROUND';
      canvas.appendChild(par);
      const dot = figma.createEllipse();
      dot.resize(12, 12);
      dot.fills = [solid('#FFFFFF')];
      canvas.appendChild(dot);
      dot.x = 274;
      dot.y = 100;
      const lbl = text(canvas, 'formula', 'y(x) = x·tanα − g·x² / (2·v0²·cos²α)', { size: 12, color: '#94A3B8' });
      lbl.x = 60;
      lbl.y = 320;
      // Kết quả
      const results = card(cols, 'results', 260, { gap: 10 });
      text(results, 'r-t', 'Kết quả', { size: 16, weight: 'Semi Bold', color: C.ink });
      statRow(results, 'Tầm xa R', '40.8 m');
      statRow(results, 'Độ cao cực đại H', '10.2 m');
      statRow(results, 'Thời gian bay T', '2.9 s');
      rect(results, 'div', 220, 1, { bg: C.line });
      text(results, 'r-e', 'Giải thích: tầm xa đạt cực đại khi α = 45°.', { size: 12, color: C.muted, lh: 18 });
      const formula = frame(results, 'formula', 220, 10, { bg: C.primarySoft, radius: 8, layout: 'VERTICAL', alignItems: 'CENTER', padX: 12, padY: 10 });
      text(formula, 'f-t', 'R = v0² · sin(2α) / g', { size: 13, weight: 'Bold', family: FONT.serif, color: C.primary });
    });
}

function buildLessonEditor(f) {
  buildShell(f, 0, 0, 'lesson-editor.html',
    ['Bài giảng', 'Thí nghiệm', 'Bài tập & chấm', 'Thống kê'], 0,
    'Quản lý bài giảng', (content) => {
      btn(content, '+ Soạn bài mới', 'Primary/Default');
      const cols = frame(content, 'cols', 10, 10, { layout: 'HORIZONTAL', gap: 20, primarySize: 'AUTO', counterSize: 'AUTO' });
      // Bảng bài giảng
      const table = card(cols, 'table', 680, { gap: 0, padX: 0, padY: 0 });
      const head = frame(table, 'head', 10, 10, { bg: '#F8FAFC', layout: 'HORIZONTAL', padX: 20, alignItems: 'CENTER', counterSize: 'FIXED' });
      head.resize(680, 40);
      [['Tiêu đề', 240], ['Chương', 140], ['Trạng thái', 120], ['Thao tác', 140]].forEach(([s, w]) => {
        const cell = frame(head, s, w, 20, {});
        text(cell, 'c', s.toUpperCase(), { size: 11, weight: 'Medium', color: C.muted });
      });
      const data = [
        ['Định luật Newton', 'Cơ học', 'Đã xuất bản', 'Success'],
        ['Chuyển động ném xiên', 'Cơ học', 'Đã xuất bản', 'Success'],
        ['Mạch điện một chiều', 'Điện học', 'Bản nháp', 'Warning'],
      ];
      data.forEach(([title, chap, status, kind]) => {
        const row = frame(table, title, 10, 10, { layout: 'HORIZONTAL', padX: 20, alignItems: 'CENTER', counterSize: 'FIXED' });
        row.resize(680, 56);
        row.strokes = [solid(C.line)];
        row.strokeWeight = 0;
        row.strokeTopWeight = 1;
        const c1 = frame(row, 'c1', 240, 20, {});
        text(c1, 't', title, { size: 14, weight: 'Semi Bold', color: C.ink });
        const c2 = frame(row, 'c2', 140, 20, {});
        text(c2, 't', chap, { size: 13, color: C.muted });
        const c3 = frame(row, 'c3', 120, 20, {});
        badgeInst(c3, status, kind);
        const c4 = frame(row, 'c4', 140, 20, { layout: 'HORIZONTAL', gap: 8 });
        text(c4, 'edit', 'Sửa', { size: 13, weight: 'Medium', color: C.primary });
        text(c4, 'del', 'Đóng', { size: 13, weight: 'Medium', color: C.danger });
      });
      // Form soạn bài
      const form = card(cols, 'form', 380, { gap: 12, padX: 24, padY: 24 });
      text(form, 'f-t', 'Soạn bài giảng', { size: 16, weight: 'Semi Bold', color: C.ink });
      inputInst(form, 'Tiêu đề bài giảng', 'VD: Định luật bảo toàn năng lượng');
      inputInst(form, 'Chương', 'Chương 1 · Cơ học');
      const area = frame(form, 'textarea', 10, 10, { border: C.line, radius: 8, layout: 'VERTICAL', gap: 6, padX: 12, padY: 12 });
      area.resize(330, 96);
      text(area, 'ta-t', 'Nội dung lý thuyết…', { size: 13, color: '#94A3B8' });
      text(area, 'ta-d', 'Hỗ trợ Markdown, công thức và nhúng mô phỏng.', { size: 12, color: C.muted });
      const chk = frame(form, 'chk', 10, 10, { layout: 'HORIZONTAL', gap: 8, alignItems: 'CENTER' });
      rect(chk, 'cb', 16, 16, { border: C.line, radius: 4 });
      text(chk, 'chk-t', 'Nhúng mô phỏng ném xiên', { size: 13, color: C.text });
      const btns = frame(form, 'btns', 10, 10, { layout: 'HORIZONTAL', gap: 10 });
      btn(btns, 'Lưu nháp', 'Secondary/Default');
      btn(btns, 'Xuất bản', 'Primary/Default');
    });
}

function buildAdminUsers(f) {
  buildShell(f, 0, 0, 'admin-users.html',
    ['Tổng quan', 'Người dùng', 'Chương'], 1,
    'Quản lý tài khoản', (content) => {
      // Bộ lọc
      const filter = frame(content, 'filter', 10, 10, { layout: 'HORIZONTAL', gap: 10, alignItems: 'CENTER' });
      const search = frame(filter, 'search', 10, 10, { layout: 'HORIZONTAL', gap: 8, padX: 12, alignItems: 'CENTER', counterSize: 'FIXED' });
      search.resize(260, 36);
      search.cornerRadius = 8;
      search.strokes = [solid(C.line)];
      search.strokeWeight = 1;
      search.fills = [solid(C.surface)];
      text(search, 'ph', 'Tìm kiếm theo tên, email…', { size: 13, color: '#94A3B8' });
      const pills = frame(filter, 'pills', 10, 10, { layout: 'HORIZONTAL', gap: 8 });
      ['Tất cả', 'Sinh viên', 'Giảng viên', 'Admin'].forEach((s, i) => {
        const pill = frame(pills, s, 10, 10, { bg: i === 0 ? C.primary : C.surface, border: i === 0 ? null : C.line, radius: 999, layout: 'VERTICAL', alignItems: 'CENTER', justify: 'CENTER', counterSize: 'FIXED' });
        pill.resize(90, 32);
        text(pill, 't', s, { size: 13, weight: 'Medium', color: i === 0 ? '#FFFFFF' : C.text });
      });
      // Bảng
      const table = card(content, 'table', 1040, { gap: 0, padX: 0, padY: 0 });
      const head = frame(table, 'head', 10, 10, { bg: '#F8FAFC', layout: 'HORIZONTAL', padX: 20, alignItems: 'CENTER', counterSize: 'FIXED' });
      head.resize(1040, 40);
      [['Họ tên', 260], ['Email', 300], ['Vai trò', 140], ['Trạng thái', 130], ['Thao tác', 150]].forEach(([s, w]) => {
        const cell = frame(head, s, w, 20, {});
        text(cell, 'c', s.toUpperCase(), { size: 11, weight: 'Medium', color: C.muted });
      });
      const data = [
        ['Nguyễn Đắc Hải Anh', 'anh@edu.vn', 'Admin', 'Admin', 'Hoạt động', 'Success'],
        ['Vũ Thị Hương Giang', 'giang@edu.vn', 'Giảng viên', 'Info', 'Hoạt động', 'Success'],
        ['Đào Thị Minh Hiếu', 'hieu@edu.vn', 'Sinh viên', 'Neutral', 'Hoạt động', 'Success'],
        ['Trần Văn Nam', 'nam@edu.vn', 'Sinh viên', 'Neutral', 'Chờ duyệt', 'Warning'],
      ];
      data.forEach(([name, email, role, roleKind, status, statusKind]) => {
        const row = frame(table, name, 10, 10, { layout: 'HORIZONTAL', padX: 20, alignItems: 'CENTER', counterSize: 'FIXED' });
        row.resize(1040, 60);
        row.strokes = [solid(C.line)];
        row.strokeWeight = 0;
        row.strokeTopWeight = 1;
        const c1 = frame(row, 'c1', 260, 20, { layout: 'HORIZONTAL', gap: 10, alignItems: 'CENTER' });
        avatarInst(c1, name.split(' ').pop().charAt(0));
        text(c1, 't', name, { size: 14, weight: 'Semi Bold', color: C.ink });
        const c2 = frame(row, 'c2', 300, 20, {});
        text(c2, 't', email, { size: 13, color: C.muted });
        const c3 = frame(row, 'c3', 140, 20, {});
        badgeInst(c3, role, roleKind);
        const c4 = frame(row, 'c4', 130, 20, {});
        badgeInst(c4, status, statusKind);
        const c5 = frame(row, 'c5', 150, 20, { layout: 'HORIZONTAL', gap: 10 });
        text(c5, 'edit', 'Sửa', { size: 13, weight: 'Medium', color: C.primary });
        text(c5, 'del', 'Vô hiệu', { size: 13, weight: 'Medium', color: C.danger });
      });
    });
}

function buildMockups(p) {
  placeScreen(p, 'index.html (Khách)', 1320, buildHome);
  placeScreen(p, 'login.html (Chung)', 900, buildLogin);
  placeScreen(p, 'lesson-view.html (SV)', 900, buildLessonView);
  placeScreen(p, 'simulation.html (SV)', 900, buildSimulation);
  placeScreen(p, 'lesson-editor.html (GV)', 900, buildLessonEditor);
  placeScreen(p, 'admin-users.html (Admin)', 940, buildAdminUsers);
}

// ---------- Mục 4: Trạng thái ----------
function buildStates(p) {
  const states = [
    {
      name: 'Empty', desc: 'Danh sách trống', build(c) {
        if (COMP['EmptyState/Default']) c.appendChild(COMP['EmptyState/Default'].createInstance());
        btn(c, 'Tạo bài giảng mới', 'Ghost/Default');
      },
    },
    {
      name: 'Loading', desc: 'Đang tải dữ liệu', build(c) {
        if (COMP['SkeletonRow/Default']) {
          for (let i = 0; i < 3; i++) c.appendChild(COMP['SkeletonRow/Default'].createInstance());
        }
      },
    },
    {
      name: 'Error', desc: 'Lỗi khi tải', build(c) {
        const banner = frame(c, 'banner', 380, 10, { bg: '#FEE2E2', radius: 8, layout: 'HORIZONTAL', gap: 10, padX: 12, padY: 12, alignItems: 'CENTER' });
        text(banner, 'msg', 'Đã xảy ra lỗi khi tải dữ liệu.', { size: 13, weight: 'Medium', color: '#B91C1C' });
        btn(banner, 'Thử lại', 'Ghost/Default');
        text(c, 'note', 'Nội dung không hiển thị được cho tới khi tải lại thành công.', { size: 12, color: C.muted, lh: 18 });
      },
    },
    {
      name: '404', desc: 'Không tìm thấy trang', build(c) {
        text(c, 'code', '404', { size: 64, weight: 'Bold', color: C.ink });
        text(c, 'msg', 'Trang bạn tìm không tồn tại.', { size: 13, color: C.muted });
        btn(c, 'Về trang chủ', 'Primary/Default');
      },
    },
  ];

  states.forEach((st, i) => {
    const cardFrame = frame(p, st.name, 440, 480, { bg: C.surface, border: C.line, radius: 16, layout: 'VERTICAL', gap: 12, padX: 28, padY: 28, alignItems: 'CENTER', counterSize: 'FIXED' });
    cardFrame.resize(440, 480);
    cardFrame.x = 80 + i * 500;
    cardFrame.y = 140;
    text(cardFrame, 't', st.desc, { size: 16, weight: 'Semi Bold', color: C.ink });
    st.build(cardFrame);
  });
}

// ---------- Chạy chính ----------
function maxRight(nodes) {
  let m = 0;
  for (const n of nodes) {
    if (typeof n.x === 'number' && typeof n.width === 'number') m = Math.max(m, n.x + n.width);
  }
  return m;
}

function bounds(nodes) {
  let r = 0, b = 0;
  for (const n of nodes) {
    if (typeof n.x === 'number' && typeof n.width === 'number') r = Math.max(r, n.x + n.width);
    if (typeof n.y === 'number' && typeof n.height === 'number') b = Math.max(b, n.y + n.height);
  }
  return [r, b];
}

// Vẽ 1 mục trên tấm nền trắng, có tiêu đề; nội dung dồn xuống dưới mục trước
function section(root, cursor, title, builder) {
  const panel = figma.createFrame();
  panel.name = 'panel';
  panel.fills = [solid(C.surface)];
  panel.cornerRadius = 16;
  root.appendChild(panel);
  panel.x = 0;
  panel.y = cursor - 40;
  panel.resize(1200, 240);

  const t = text(root, 'section-title', title, { size: 28, weight: 'Bold', color: C.ink });
  t.x = 80;
  t.y = cursor;
  const before = new Set(root.children);
  builder(root);
  const shift = cursor + 64;
  const shifted = [];
  for (const n of root.children) {
    if (!before.has(n) && typeof n.y === 'number') {
      n.y += shift;
      shifted.push(n);
    }
  }
  const [r, b] = bounds([t, ...shifted]);
  panel.resize(Math.max(560, r + 40), b - panel.y + 40);
  return { next: panel.y + panel.height + 200, panel, shift };
}

async function main() {
  await loadFonts();
  await makePaintStyles();
  await makeTextStyles();

  const page = figma.currentPage;

  // Chạy lại: xóa khung của lần trước và component master mồ côi (nếu có)
  const MASTER_NAMES = [
    'Button/Primary/Default', 'Button/Primary/Hover', 'Button/Secondary/Default',
    'Button/Danger/Default', 'Button/Ghost/Default',
    'Badge/Neutral', 'Badge/Success', 'Badge/Warning', 'Badge/Danger', 'Badge/Info',
    'Input/Default', 'Input/Error',
    'Toast/Success', 'SkeletonRow/Default', 'Avatar/Default',
    'SidebarItem/Default', 'SidebarItem/Active', 'EmptyState/Default',
  ];
  const kids = page.children;
  for (let i = kids.length - 1; i >= 0; i--) {
    const n = kids[i];
    const isOurs = n.name === 'PhysicsSim Design' || (n.type === 'COMPONENT' && MASTER_NAMES.indexOf(n.name) !== -1);
    if (isOurs) {
      try { n.remove(); } catch (e) { /* bỏ qua */ }
    }
  }

  // Đặt khung mới vào vùng trống bên phải nội dung đang có trên page
  let startX = 0;
  for (const n of page.children) {
    if (typeof n.x === 'number' && typeof n.width === 'number') startX = Math.max(startX, n.x + n.width);
  }
  if (startX > 0) startX += 400;

  const root = figma.createFrame();
  root.name = 'PhysicsSim Design';
  root.fills = [];
  root.clipsContent = false;
  page.appendChild(root);
  root.x = startX;
  root.y = 0;

  let cursor = 0;
  cursor = section(root, cursor, '1 · KIỂM KÊ & LUỒNG MÀN HÌNH', buildInventory).next;
  const s2 = section(root, cursor, '2 · DESIGN SYSTEM — tokens & components', buildDesignSystem);
  cursor = s2.next;
  cursor = section(root, cursor, '3 · MOCKUP DESKTOP — 6 màn hình tiêu biểu (1440px)', buildMockups).next;
  cursor = section(root, cursor, '4 · BỘ TRẠNG THÁI DÙNG CHUNG — Empty · Loading · Error · 404', buildStates).next;

  // Các bước phụ sau khi đã vẽ xong 4 mục — lỗi ở đây không làm hỏng thiết kế
  try {
    // Component master được tạo trên page (ngoài khung) — đưa vào lưới của mục 2
    const masters = Object.values(COMP);
    for (const comp of masters) {
      if (comp.parent !== root) {
        root.appendChild(comp);
        comp.x -= startX;
      }
      comp.y += s2.shift;
    }
    const [mr, mb] = bounds(masters);
    s2.panel.resize(Math.max(s2.panel.width, mr + 40), Math.max(s2.panel.height, mb - s2.panel.y + 40));

    root.resize(maxRight(root.children) + 80, cursor);

    const screens = [];
    for (const n of root.children) {
      if (n.name.indexOf('.html') !== -1) screens.push(n);
    }
    figma.viewport.scrollAndZoomIntoView(screens.length ? screens.slice(0, 2) : [root]);
  } catch (e) { /* bỏ qua — phần chính đã vẽ xong */ }

  figma.notify('Đã tạo xong thiết kế PhysicsSim! Nội dung nằm trong khung "PhysicsSim Design".');
  figma.closePlugin();
}

main().catch(err => {
  const stackLines = err && err.stack ? String(err.stack).split('\n').slice(0, 5) : [];
  figma.notify('Lỗi plugin: ' + (err && err.message ? err.message : String(err)) + (stackLines.length ? '\n' + stackLines.join('\n') : ''), { error: true, timeout: 30000 });
  figma.closePlugin();
});
