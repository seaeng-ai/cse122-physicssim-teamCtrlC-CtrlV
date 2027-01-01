/* Màn hình quản lý của Giảng viên và Quản trị viên.
   Hàm crud() dùng chung: danh sách + tìm kiếm + lọc trạng thái + thêm / sửa / đổi trạng thái. */
(function () {
  if (!App.ready) return;
  var $ = App.$, $$ = App.$$, esc = App.esc, page = document.body.dataset.page;

  function crud(cfg) {
    var root = $(cfg.el);
    root.innerHTML = '<div class="toolbar"><label>Tìm kiếm<input type="search" class="q"></label><label>Trạng thái<select class="st"><option value="">Tất cả</option></select></label>' + (cfg.filter ? '<label>' + cfg.filter.label + '<select class="ft"><option value="">Tất cả</option></select></label>' : "") + '<button type="button" class="btn add">+ Thêm ' + cfg.noun + '</button></div><div class="out"></div>';
    var out = $(".out", root), q = $(".q", root), st = $(".st", root), ft = $(".ft", root);
    if (ft) { cfg.filter.values.forEach(function (v) { ft.add(new Option(App.label(v), v)); }); ft.onchange = function () { reload(); }; }
    if (cfg.readOnly) $(".add", root).remove();
    cfg.statuses.forEach(function (s) { st.add(new Option(App.label(s), s)); });
    function draw() {
      return API.list(cfg.table).then(function (rows) {
        var shown = rows.filter(function (r) {
          var word = q.value.trim().toLowerCase();
          return (!st.value || r.status === st.value) && (!ft || !ft.value || r[cfg.filter.key] === ft.value) &&
            [].concat(cfg.search).some(function (k) { return String(r[k] || "").toLowerCase().indexOf(word) > -1; });
        });
        if (cfg.sort) shown.sort(cfg.sort);
        out.innerHTML = App.table(cfg.columns.concat([
          ["Trạng thái", function (r) { return App.badge(r.status); }],
          ["Thao tác", function (r) {
            return (cfg.readOnly ? "" : '<button type="button" class="btn small" data-act="edit" data-id="' + r.id + '">Sửa</button> ') +
              cfg.actions(r).map(function (a) { return '<button type="button" class="btn small ghost" data-act="' + a[0] + '" data-id="' + r.id + '">' + a[1] + "</button>"; }).join(" ");
          }]
        ]), shown);
        $$("[data-act]", out).forEach(function (b) {
          b.onclick = function () {
            var row = rows.find(function (r) { return r.id === Number(b.dataset.id); }), act = b.dataset.act;
            if (act === "edit") return edit(row, rows);
            if (cfg.onAction && cfg.onAction(act, row, rows)) return;
            if (act === "delete" && !confirm("Xoá vĩnh viễn mục này?")) return;
            b.disabled = true;
            var job = act === "delete" ? API.remove(cfg.table, row.id)
              : act === "up" || act === "down" ? move(rows, row, act === "up" ? -1 : 1)
              : API.update(cfg.table, row.id, { status: act });
            job.then(function () { App.toast("Đã cập nhật."); reload(); }).catch(function (e) { App.toast((e && e.message) || "Không cập nhật được dữ liệu.", "error"); reload(); });
          };
        });
      });
    }
    function move(rows, row, dir) {
      var sorted = rows.filter(function (r) { return !cfg.group || r[cfg.group] === row[cfg.group]; }).sort(cfg.sort), other = sorted[sorted.findIndex(function (r) { return r.id === row.id; }) + dir];
      if (!other) return Promise.resolve();
      return API.update(cfg.table, row.id, { order: other.order }).then(function () { return API.update(cfg.table, other.id, { order: row.order }); });
    }
    function edit(row, rows) {
      var values = row ? (cfg.toForm ? cfg.toForm(row) : row) : cfg.defaults;
      var dialog = App.formDialog((row ? "Sửa " : "Thêm ") + cfg.noun, cfg.fields, values, function (data) {
        var record = cfg.fromForm ? cfg.fromForm(data) : data;
        var problem = cfg.validate && cfg.validate(record, row, rows);
        if (problem) throw new Error(problem);
        if (!row && cfg.onNew) cfg.onNew(record, rows);
        var job = row ? API.update(cfg.table, row.id, record) : API.create(cfg.table, record);
        return job.then(function () { App.toast(!row && cfg.created || "Đã lưu."); reload(); }, function (e) {
          throw new Error((e && e.message) || "Không lưu được dữ liệu. Vui lòng thử lại.");
        });
      });
      if (cfg.onForm && dialog) cfg.onForm(dialog, row, rows);
    }
    function reload() { App.loadInto(out, draw); }
    if (!cfg.readOnly) $(".add", root).onclick = function () { API.list(cfg.table).then(function (rows) { edit(null, rows); }).catch(function (e) { App.toast(e.message, "error"); }); };
    if (location.hash === "#pending" && page === "admin-users") st.value = "pending";
    q.oninput = reload; st.onchange = reload; reload();
    if (location.hash === "#add" && page === "admin-topics" && cfg.el === "#crud") $(".add", root).click();
  }

  function options(list) { return list.map(function (v) { return [v, App.label(v)]; }); }
  function byId(rows, id) { var r = rows.find(function (x) { return x.id === id; }); return r ? r.title || r.name : "-"; }
  function col(title, key) { return [title, function (r) { return esc(r[key]); }]; }
  function need(table, fn) {
    API.list(table).then(fn).catch(function (e) { $("#main").insertAdjacentHTML("beforeend", '<p class="state error">' + esc(e.message) + " Hãy tải lại trang.</p>"); });
  }
  function pick(rows) { return rows.map(function (r) { return [r.id, r.title]; }); }

  if (page === "lesson-editor") need("chapters", function (chapters) {
    var sims = [["", "Không có"], ["fbd", "Biểu đồ lực"]].concat(Object.keys(Sim.TYPES).map(function (k) { return [k, Sim.TYPES[k].name]; }));
    crud({
      el: "#crud", table: "lessons", noun: "bài giảng",
      onNew: function (rec, rows) { /* số thứ tự tính riêng trong từng chương */
        rec.order = rows.filter(function (l) { return l.chapterId === rec.chapterId; }).reduce(function (n, l) { return Math.max(n, l.order || 0); }, 0) + 1;
      },
      search: "title", statuses: ["draft", "published", "closed"], defaults: { status: "draft", chapterId: 1 },
      group: "chapterId", sort: function (a, b) { return a.chapterId - b.chapterId || a.order - b.order; },
      columns: [col("Tên bài", "title"), ["Chương", function (r) { return esc(byId(chapters, r.chapterId)); }], ["Mô phỏng", function (r) { return esc((sims.find(function (s) { return s[0] === r.sim; }) || sims[0])[1]); }]],
      fields: [{ name: "title", label: "Tên bài", required: true }, { name: "chapterId", label: "Chương", type: "select", options: pick(chapters), number: true }, { name: "content", label: "Nội dung", type: "textarea", required: true }, { name: "sim", label: "Nhúng mô phỏng", type: "select", options: sims }, { name: "status", label: "Trạng thái", type: "select", options: options(["draft", "published", "closed"]) }],
      validate: function (rec, row, rows) {
        if (!chapters.some(function (c) { return c.id === rec.chapterId; })) return "Chương không tồn tại.";
        if (rows.some(function (l) { return l.title.trim().toLowerCase() === rec.title.trim().toLowerCase() && (!row || l.id !== row.id); })) return "Tên bài giảng đã tồn tại.";
        return "";
      },
      actions: function (r) { return [["up", "↑ Lên"], ["down", "↓ Xuống"], r.status === "published" ? ["closed", "Đóng"] : ["published", "Xuất bản"], ["delete", "Xoá"]]; }
    });
  });

  if (page === "flashcard-editor") need("lessons", function (lessons) {
    crud({
      el: "#crud", table: "flashcards", noun: "flashcard", search: "front", statuses: ["active", "closed"], defaults: { status: "active", lessonId: lessons[0] && lessons[0].id },
      sort: function (a, b) { return a.lessonId - b.lessonId || a.id - b.id; },
      columns: [["Bài", function (r) { return esc(byId(lessons, r.lessonId)); }], col("Mặt trước (câu hỏi)", "front"), col("Mặt sau (đáp án)", "back")],
      fields: [{ name: "lessonId", label: "Thuộc bài", type: "select", options: pick(lessons), number: true }, { name: "front", label: "Mặt trước (câu hỏi)", type: "textarea", required: true }, { name: "back", label: "Mặt sau (đáp án)", type: "textarea", required: true }, { name: "status", label: "Trạng thái", type: "select", options: options(["active", "closed"]) }],
      validate: function (rec) {
        if (!lessons.some(function (l) { return l.id === rec.lessonId; })) return "Bài giảng không tồn tại.";
        if (rec.front.trim().toLowerCase() === rec.back.trim().toLowerCase()) return "Câu hỏi và đáp án không được trùng nhau.";
        return "";
      },
      actions: function (r) { return [r.status === "active" ? ["closed", "Ẩn"] : ["active", "Hiện"], ["delete", "Xoá"]]; }
    });
  });

  if (page === "sim-editor") need("lessons", function (lessons) {
    var preview, ptype = $("#ptype");
    var types = Object.keys(Sim.TYPES).map(function (k) { return [k, Sim.TYPES[k].name]; });
    /* Tham số mặc định hợp lệ cho từng loại thí nghiệm */
    var DEFAULTS = {
      projectile: { angle: 45, speed: 20 },
      pendulum: { length: 1.5, amplitude: 20 },
      circuit: { voltage: 12, r1: 4, r2: 8 },
      refraction: { incident: 40, n1: 1, n2: 1.5 },
      buoyancy: { density: 600, volume: 4 },
      newton: { force: 20, mass: 4, friction: 0.1 }
    };
    function defaultParams(type) {
      var out = {}, def = Sim.TYPES[type];
      if (!def) return out;
      def.params.forEach(function (d) {
        out[d[0]] = DEFAULTS[type] && DEFAULTS[type][d[0]] != null ? DEFAULTS[type][d[0]] : d[2];
      });
      return out;
    }
    crud({
      el: "#crud", table: "simulations", noun: "thí nghiệm", search: "title", statuses: ["active", "closed"], defaults: { type: "projectile", status: "active", params: toText(defaultParams("projectile")) },
      columns: [col("Tên", "title"), ["Loại", function (r) { return esc((Sim.TYPES[r.type] || { name: r.type }).name); }], ["Tham số", function (r) { return esc(toText(r.params)); }]],
      fields: [{ name: "title", label: "Tên thí nghiệm", required: true }, { name: "type", label: "Loại", type: "select", options: types }, { name: "lessonId", label: "Thuộc bài", type: "select", options: pick(lessons), number: true }, { name: "params", label: "Tham số (dạng ten=giá trị, cách nhau dấu phẩy)", required: true }, { name: "description", label: "Mô tả", type: "textarea", required: true }, { name: "status", label: "Trạng thái", type: "select", options: options(["active", "closed"]) }],
      toForm: function (r) { return Object.assign({}, r, { params: toText(r.params || {}) }); },
      fromForm: function (d) {
        var p = {}, def = Sim.TYPES[d.type];
        String(d.params || "").split(",").forEach(function (part) {
          if (!part.trim()) return;
          var kv = part.split("=");
          var raw = String(kv[1] == null ? "" : kv[1]).trim();
          p[kv[0].trim()] = raw === "" ? NaN : Number(raw);
        });
        var keep = {};
        if (def) def.params.forEach(function (x) { keep[x[0]] = p[x[0]]; });
        return Object.assign({}, d, { params: keep });
      },
      validate: function (rec) {
        var def = Sim.TYPES[rec.type];
        if (!def) return "Loại thí nghiệm không tồn tại.";
        var bad = def.params.find(function (d) { var v = rec.params[d[0]]; return !(v >= d[2] && v <= d[3]); });
        return bad ? "Cần có " + bad[0] + " trong khoảng " + bad[2] + " đến " + bad[3] + "." : "";
      },
      onForm: function (dialog, row) { /* đổi loại thì gợi ý tham số hợp lệ của loại mới */
        var form = $("form", dialog), typeEl = form.elements.type, paramsEl = form.elements.params;
        typeEl.onchange = function () { paramsEl.value = toText(defaultParams(typeEl.value)); };
      },
      onAction: function (act, row) { /* xem trước đúng loại và tham số của thí nghiệm đang chọn */
        if (act !== "preview") return false;
        if (!Sim.TYPES[row.type]) { App.toast("Loại thí nghiệm không tồn tại.", "error"); return true; }
        ptype.value = row.type;
        show(row.params);
        return true;
      },
      actions: function (r) { return [["preview", "Xem trước"], r.status === "active" ? ["closed", "Đóng"] : ["active", "Mở"], ["delete", "Xoá"]]; }
    });
    function toText(p) { return Object.keys(p || {}).map(function (k) { return k + "=" + p[k]; }).join(", "); }
    Object.keys(Sim.TYPES).forEach(function (k) { ptype.add(new Option(Sim.TYPES[k].name, k)); });
    var show = function (params) {
      if (preview) preview.stop();
      preview = Sim.mount($("#stage"), ptype.value, params || defaultParams(ptype.value));
    };
    ptype.onchange = function () { show(); }; show();
  });

  if (page === "assignment-manager") {
    need("lessons", function (lessons) {
      crud({
        el: "#assignments", table: "assignments", noun: "bài tập", search: "title", statuses: ["active", "closed"], defaults: { status: "active", difficulty: "trung_binh", type: "essay" },
        columns: [col("Tên bài", "title"), ["Độ khó", function (r) { return App.label(r.difficulty); }], col("Hạn", "due")],
        fields: [{ name: "title", label: "Tên bài tập", required: true }, { name: "lessonId", label: "Thuộc bài", type: "select", options: pick(lessons), number: true }, { name: "prompt", label: "Đề bài", type: "textarea", required: true }, { name: "answer", label: "Đáp số", type: "number", step: "any", required: true }, { name: "unit", label: "Đơn vị", required: true }, { name: "steps", label: "Lời giải (mỗi dòng một bước)", type: "textarea", required: true }, { name: "difficulty", label: "Độ khó", type: "select", options: options(["de", "trung_binh", "kho"]) }, { name: "due", label: "Hạn nộp", type: "date", required: true }, { name: "status", label: "Trạng thái", type: "select", options: options(["active", "closed"]) }],
        toForm: function (r) { return Object.assign({}, r, { steps: (r.steps || []).join("\n") }); },
        fromForm: function (d) { return Object.assign({}, d, { type: "essay", steps: d.steps.split("\n").map(function (s) { return s.trim(); }).filter(Boolean) }); },
        validate: function (rec) {
          if (!lessons.some(function (l) { return l.id === rec.lessonId; })) return "Bài giảng không tồn tại.";
          if (!isFinite(rec.due && new Date(rec.due).getTime())) return "Hạn nộp không hợp lệ.";
          if (typeof rec.answer !== "number" || !isFinite(rec.answer)) return "Đáp số phải là một số.";
          if (!rec.steps.length) return "Cần ít nhất một bước lời giải.";
          return "";
        },
        actions: function (r) { return [r.status === "active" ? ["closed", "Đóng"] : ["active", "Mở lại"]]; }
      });
    });
    need("questions", function (questions) {
      crud({
        el: "#exams", table: "exams", noun: "đề", search: "title", statuses: ["active", "cancelled"], defaults: { status: "active", minutes: 10 },
        columns: [col("Tên đề", "title"), ["Số câu", function (r) { return r.questionIds.length; }], col("Phút", "minutes")],
        fields: [{ name: "title", label: "Tên đề", required: true }, { name: "questionIds", label: "Mã câu hỏi (1 đến " + questions.length + ", cách nhau dấu phẩy)", required: true }, { name: "minutes", label: "Thời gian (phút)", type: "number", min: 1, max: 180, required: true }, { name: "status", label: "Trạng thái", type: "select", options: options(["active", "cancelled"]) }],
        toForm: function (r) { return Object.assign({}, r, { questionIds: r.questionIds.join(",") }); },
        fromForm: function (d) { return Object.assign({}, d, { questionIds: d.questionIds.split(",").map(function (s) { return s.trim(); }).filter(Boolean).map(Number) }); },
        validate: function (rec) {
          if (!rec.questionIds.length) return "Cần ít nhất một câu hỏi.";
          var dup = rec.questionIds.some(function (id, i) { return rec.questionIds.indexOf(id) !== i; });
          if (dup) return "Có mã câu hỏi bị trùng.";
          return rec.questionIds.every(function (id) { return questions.some(function (q) { return q.id === id; }); }) ? "" : "Có mã câu hỏi không tồn tại.";
        },
        actions: function (r) { return [r.status === "active" ? ["cancelled", "Huỷ đề"] : ["active", "Khôi phục"]]; }
      });
    });
    need("chapters", function (chapters) {
      crud({
        el: "#questions", table: "questions", noun: "câu hỏi", search: "text", statuses: ["active", "archived"], defaults: { status: "active", difficulty: "de", answer: 1 },
        columns: [["Mã", function (r) { return r.id; }], col("Câu hỏi", "text"), ["Chương", function (r) { return esc(byId(chapters, r.chapterId)); }], ["Độ khó", function (r) { return App.label(r.difficulty); }]],
        fields: [{ name: "text", label: "Nội dung câu hỏi", type: "textarea", required: true }, { name: "chapterId", label: "Chương", type: "select", options: pick(chapters), number: true }, { name: "options", label: "Các phương án (mỗi dòng một phương án)", type: "textarea", required: true }, { name: "answer", label: "Phương án đúng là dòng số", type: "number", min: 1, max: 6, required: true }, { name: "explain", label: "Giải thích", type: "textarea", required: true }, { name: "difficulty", label: "Độ khó", type: "select", options: options(["de", "trung_binh", "kho"]) }, { name: "status", label: "Trạng thái", type: "select", options: options(["active", "archived"]) }],
        toForm: function (r) { return Object.assign({}, r, { options: r.options.join("\n"), answer: r.answer + 1 }); },
        fromForm: function (d) { return Object.assign({}, d, { type: "choice", options: d.options.split("\n").map(function (o) { return o.trim(); }).filter(Boolean), answer: d.answer - 1 }); },
        validate: function (rec) {
          if (rec.options.length < 2 || !Number.isInteger(rec.answer) || rec.answer < 0 || rec.answer >= rec.options.length) return "Cần ít nhất 2 phương án và số dòng đúng phải hợp lệ.";
          var dup = rec.options.some(function (o, i) { return rec.options.indexOf(o) !== i; });
          return dup ? "Các phương án không được trùng nhau." : "";
        },
        actions: function (r) { return [r.status === "active" ? ["archived", "Lưu trữ"] : ["active", "Khôi phục"]]; }
      });
    });
    var chapterNames = ["Cơ học", "Nhiệt học", "Điện học", "Quang học"].map(function (n) { return [n, n]; });
    crud({
      el: "#casefiles", table: "cases", noun: "vụ án", search: "title", statuses: ["active", "closed"], defaults: { status: "active", chapter: "Cơ học", tol: 1, right: 0 },
      columns: [col("Tên vụ án", "title"), col("Chương", "chapter"), col("Đáp số", "answer")],
      fields: [
        { name: "title", label: "Tên vụ án", required: true },
        { name: "chapter", label: "Chương", type: "select", options: chapterNames },
        { name: "story", label: "Câu chuyện (có lời khai)", type: "textarea", required: true },
        { name: "clues", label: "Manh mối (mỗi dòng: Tên manh mối: nội dung)", type: "textarea", required: true },
        { name: "question", label: "Câu hỏi tính toán", type: "textarea", required: true },
        { name: "answer", label: "Đáp số (chỉ ghi số)", type: "number", step: "any", required: true },
        { name: "tol", label: "Sai số cho phép", type: "number", step: "any", min: 0, required: true },
        { name: "hint", label: "Gợi ý khi trả lời sai", required: true },
        { name: "solve", label: "Lời giải", type: "textarea", required: true },
        { name: "verdict1", label: "Kết luận 1", required: true },
        { name: "verdict2", label: "Kết luận 2", required: true },
        { name: "right", label: "Kết luận đúng", type: "select", options: [[0, "Kết luận 1"], [1, "Kết luận 2"]], number: true },
        { name: "status", label: "Trạng thái", type: "select", options: options(["active", "closed"]) }
      ],
      toForm: function (r) { return Object.assign({}, r, { clues: r.clues.map(function (k) { return k[0] + ": " + k[1]; }).join("\n"), verdict1: r.verdict[0], verdict2: r.verdict[1] }); },
      fromForm: function (d) {
        var record = Object.assign({}, d, {
          clues: d.clues.split("\n").filter(function (l) { return l.trim(); }).map(function (l) {
            var i = l.indexOf(":");
            return i < 0 ? [l.trim(), ""] : [l.slice(0, i).trim(), l.slice(i + 1).trim()];
          }),
          verdict: [d.verdict1, d.verdict2]
        });
        delete record.verdict1; delete record.verdict2;
        return record;
      },
      validate: function (rec) {
        if (!rec.clues.every(function (k) { return k[0] && k[1]; })) return "Mỗi manh mối viết theo dạng: Tên manh mối: nội dung.";
        if (typeof rec.answer !== "number" || !isFinite(rec.answer)) return "Đáp số phải là một số.";
        if (typeof rec.tol !== "number" || !isFinite(rec.tol) || rec.tol < 0) return "Sai số cho phép phải là số không âm.";
        return "";
      },
      onNew: function (rec) { rec.code = "case" + Date.now(); },
      actions: function (r) { return [r.status === "active" ? ["closed", "Ẩn"] : ["active", "Hiện"], ["delete", "Xoá"]]; }
    });

    var gFilter = "";
    var grading = function () {
      App.loadInto($("#grading"), function () {
        return Promise.all([API.list("submissions"), API.list("users"), API.list("assignments")]).then(function (r) {
          var all = r[0].filter(function (s) { return s.kind === "assignment"; }).reverse();
          var rows = all.filter(function (s) { return !gFilter || s.status === gFilter; });
          var pending = all.filter(function (s) { return s.status === "pending"; }).length;
          var graded = all.filter(function (s) { return s.status === "graded" && typeof s.score === "number" && isFinite(s.score); });
          var avg = graded.length ? graded.reduce(function (t, s) { return t + s.score; }, 0) / graded.length : null;
          $("#grading").innerHTML = '<div class="toolbar"><label>Lọc trạng thái<select class="gf"><option value="">Tất cả</option><option value="pending">Chờ chấm</option><option value="graded">Đã chấm</option><option value="disabled">Vô hiệu hoá</option></select></label></div>' +
            '<p>Chờ chấm: ' + pending + ' · Đã chấm: ' + graded.length + ' · Điểm trung bình: ' + (avg == null ? "-" : avg.toFixed(1)) + "</p>" +
            App.table([
            ["Sinh viên", function (s) { return esc(byId(r[1], s.studentId)); }],
            ["Bài", function (s) { return esc(byId(r[2], s.refId)); }],
            ["Trả lời / đáp số", function (s) { var a = r[2].find(function (x) { return x.id === s.refId; }); return esc(s.answer) + " / " + (a ? esc(a.answer) : "-"); }],
            ["Điểm", function (s) { return s.score == null ? "-" : esc(s.score); }],
            ["Trạng thái", function (s) { return App.badge(s.status); }],
            ["Thao tác", function (s) { return '<button type="button" class="btn small" data-grade="' + s.id + '"' + (s.status === "disabled" ? " disabled" : "") + '>Chấm</button> <button type="button" class="btn small ghost" data-toggle="' + s.id + '">' + (s.status === "disabled" ? "Khôi phục" : "Vô hiệu hoá") + "</button>"; }]
          ], rows);
          var gf = $(".gf", $("#grading")); gf.value = gFilter;
          gf.onchange = function () { gFilter = gf.value; grading(); };
          $$("[data-toggle]").forEach(function (b) {
            b.onclick = function () {
              var s = rows.find(function (x) { return x.id === Number(b.dataset.toggle); });
              var status = s.status !== "disabled" ? "disabled" : s.score == null ? "pending" : "graded";
              b.disabled = true;
              API.update("submissions", s.id, { status: status }).then(function () { App.toast("Đã cập nhật bài nộp."); grading(); })
                .catch(function (e) { App.toast((e && e.message) || "Không cập nhật được bài nộp.", "error"); b.disabled = false; });
            };
          });
          $$("[data-grade]").forEach(function (b) {
            b.onclick = function () {
              var s = rows.find(function (x) { return x.id === Number(b.dataset.grade); });
              App.formDialog("Chấm bài", [{ name: "score", label: "Điểm (0 đến 10)", type: "number", min: 0, max: 10, step: "0.1", required: true }, { name: "feedback", label: "Nhận xét", type: "textarea" }], s, function (d) {
                return API.update("submissions", s.id, { score: d.score, feedback: d.feedback, status: "graded" }).then(function () { App.toast("Đã chấm bài."); grading(); }, function (e) {
                  throw new Error((e && e.message) || "Không lưu được điểm. Vui lòng thử lại.");
                });
              });
            };
          });
        });
      });
    };
    grading();
  }

  if (page === "class-stats") {
    App.loadInto($("#stats"), function () {
      return Promise.all([API.list("submissions"), API.list("users"), API.list("questions")]).then(function (r) {
        /* chỉ tính điểm hợp lệ từ 0 đến 10, bỏ bài đã vô hiệu hoá */
        var scored = r[0].filter(function (s) {
          return s.status !== "disabled" && typeof s.score === "number" && isFinite(s.score) && s.score >= 0 && s.score <= 10;
        });
        if (!scored.length) {
          $("#stats").innerHTML = App.empty("Chưa có bài được chấm.");
          $("#weak").innerHTML = App.empty("Chưa có dữ liệu để thống kê câu hỏi khó.");
          return;
        }
        var mean = function (a) { return a.reduce(function (t, s) { return t + s.score; }, 0) / a.length; };
        var students = r[1].filter(function (u) { return u.role === "student" && u.status === "active"; }).map(function (u) {
          var mine = scored.filter(function (s) { return s.studentId === u.id; });
          return { name: u.name, count: mine.length, avg: mine.length ? mean(mine) : null };
        });
        var withData = students.filter(function (s) { return s.avg != null; });
        var passed = withData.filter(function (s) { return s.avg >= 5; }).length;
        var failed = withData.length - passed;
        var noData = students.length - withData.length;
        var classAvg = withData.length ? withData.reduce(function (t, s) { return t + s.avg; }, 0) / withData.length : mean(scored);
        var exams = scored.filter(function (s) { return s.kind === "exam"; });
        var wrong = r[2].map(function (q) {
          var n = exams.filter(function (s) { return (s.wrong || []).indexOf(q.id) > -1; }).length;
          return { text: q.text, n: n };
        }).filter(function (q) { return q.n; }).sort(function (a, b) { return b.n - a.n; });
        $("#stats").innerHTML = '<div class="readout">' +
          '<div class="stat">Điểm trung bình lớp<strong>' + classAvg.toFixed(1) + '</strong></div>' +
          '<div class="stat">Bài đã chấm<strong>' + scored.length + '</strong></div>' +
          '<div class="stat">Đạt (từ 5.0)<strong>' + passed + '</strong></div>' +
          '<div class="stat">Chưa đạt (dưới 5.0)<strong>' + failed + '</strong></div>' +
          '<div class="stat">Chưa có điểm<strong>' + noData + '</strong></div></div>' +
          '<h2>Theo sinh viên</h2>' +
          App.table([["Họ tên", function (s) { return esc(s.name); }], ["Số bài", function (s) { return s.count; }], ["Trung bình", function (s) { return s.avg == null ? "-" : s.avg.toFixed(1); }], ["Đánh giá", function (s) { return s.avg == null ? "Chưa có dữ liệu" : s.avg < 5 ? "⚠ Yếu" : s.avg < 8 ? "Đạt" : "Tốt"; }]], students);
        $("#weak").innerHTML = wrong.length ? wrong.map(function (q) {
          var pct = exams.length ? Math.min(100, Math.round(q.n / exams.length * 100)) : 0;
          return "<p>" + esc(q.text) + " (" + q.n + ' lượt sai)</p><div class="bar"><span style="width:' + pct + '%"></span></div>';
        }).join("") : App.empty("Chưa có câu nào bị sai.");
      });
    });
  }

  if (page === "admin-users") {
    crud({
      el: "#crud", table: "users", noun: "tài khoản", search: ["name", "email"], filter: { key: "role", label: "Vai trò", values: ["student", "teacher", "admin"] }, created: "Đã tạo tài khoản. Mật khẩu mặc định: 123456", statuses: ["active", "pending", "rejected", "disabled"], defaults: { role: "student", status: "active" },
      columns: [col("Họ tên", "name"), col("Email", "email"), ["Vai trò", function (r) { return App.label(r.role); }]],
      fields: [{ name: "name", label: "Họ tên", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "role", label: "Vai trò", type: "select", options: options(["student", "teacher", "admin"]) }, { name: "status", label: "Trạng thái", type: "select", options: options(["active", "pending", "rejected", "disabled"]) }],
      validate: function (rec, row, rows) {
        if (rows.some(function (u) { return u.email.toLowerCase() === rec.email.toLowerCase() && (!row || u.id !== row.id); })) return "Email đã tồn tại.";
        if (row && row.id === App.user.id && (rec.role !== "admin" || rec.status !== "active")) return "Không thể tự khoá hoặc hạ quyền chính mình.";
        return "";
      },
      onNew: function (rec) { rec.password = "123456"; },
      actions: function (r) {
        if (r.id === App.user.id) return [];
        var a = r.status === "pending" ? [["active", "Duyệt"], ["rejected", "Từ chối"]] : r.status === "active" ? [["disabled", "Vô hiệu hoá"]] : [["active", "Kích hoạt"]];
        return a.concat([["delete", "Xoá"]]);
      }
    });
  }

  if (page === "admin-topics") {
    crud({
      el: "#courses", table: "courses", noun: "khoá học", search: "title", statuses: ["active", "archived"], defaults: { status: "active", semester: "HKI" },
      columns: [col("Tên khoá", "title"), col("Học kỳ", "semester")],
      fields: [{ name: "title", label: "Tên khoá học", required: true }, { name: "semester", label: "Học kỳ", type: "select", options: [["HKI", "HKI"], ["HKII", "HKII"], ["Hè", "Hè"]] }, { name: "description", label: "Mô tả", type: "textarea", required: true }, { name: "syllabus", label: "Đề cương (các mục cách nhau dấu ;)", required: true }, { name: "status", label: "Trạng thái", type: "select", options: options(["active", "archived"]) }],
      actions: function (r) { return [r.status === "active" ? ["archived", "Lưu trữ"] : ["active", "Khôi phục"]]; }
    });
    need("chapters", function (chapters) {
      crud({
        el: "#lesson-order", table: "lessons", noun: "bài giảng", search: "title", statuses: ["draft", "published", "closed"], readOnly: true, group: "chapterId",
        sort: function (a, b) { return a.chapterId - b.chapterId || a.order - b.order; },
        columns: [["Chương", function (r) { return esc(byId(chapters, r.chapterId)); }], col("Bài giảng", "title")],
        actions: function () { return [["up", "↑ Lên"], ["down", "↓ Xuống"]]; }
      });
    });
    need("courses", function (courses) {
    crud({
      el: "#crud", table: "chapters", noun: "chương", search: "title", statuses: ["active", "cancelled"], defaults: { status: "active", courseId: 1 },
      sort: function (a, b) { return a.order - b.order; },
      columns: [col("Thứ tự", "order"), col("Tên chương", "title"), ["Khoá học", function (r) { return esc(byId(courses, r.courseId)); }]],
      fields: [{ name: "title", label: "Tên chương", required: true }, { name: "courseId", label: "Khoá học", type: "select", options: pick(courses), number: true }, { name: "status", label: "Trạng thái", type: "select", options: options(["active", "cancelled"]) }],
      onNew: function (rec, rows) { rec.order = rows.reduce(function (m, c) { return Math.max(m, c.order); }, 0) + 1; },
      actions: function (r) { return [["up", "↑ Lên"], ["down", "↓ Xuống"], r.status === "active" ? ["cancelled", "Huỷ"] : ["active", "Khôi phục"]]; }
    });
    });
  }

  if (page === "admin-dashboard") {
    App.loadInto($("#dash"), function () {
      return Promise.all([API.list("users"), API.list("simulations"), API.list("lessons"), API.list("submissions")]).then(function (r) {
        var stat = function (t, n) { return '<div class="stat">' + t + "<strong>" + n + "</strong></div>"; };
        var count = function (rows, key, val) { return rows.filter(function (x) { return x[key] === val; }).length; };
        $("#dash").innerHTML = '<div class="readout">' + stat("Người dùng", r[0].length) + stat("Chờ duyệt", count(r[0], "status", "pending")) + stat("Thí nghiệm hoạt động", count(r[1], "status", "active")) + stat("Bài đã xuất bản", count(r[2], "status", "published")) + stat("Lượt nộp bài", r[3].length) + '</div><h2>Thao tác nhanh</h2><div class="chips"><a class="chip" href="admin-topics.html#add">+ Thêm chương</a><a class="chip" href="admin-users.html#pending">Duyệt tài khoản chờ (' + count(r[0], "status", "pending") + ")</a></div><h2>Người dùng theo vai trò</h2>" +
          ["student", "teacher", "admin"].map(function (role) {
            var n = count(r[0], "role", role);
            return "<p>" + App.label(role) + ": " + n + '</p><div class="bar"><span style="width:' + (r[0].length ? n / r[0].length * 100 : 0) + '%"></span></div>';
          }).join("");
      });
    });
    var form = $("#config");
    $("button", form).disabled = true; /* chờ tải xong cấu hình mới cho lưu */
    API.get("config", 1).then(function (c) {
      form.elements.siteName.value = c.siteName; form.elements.allowRegister.checked = c.allowRegister;
      $("button", form).disabled = false;
    }).catch(function (e) { $(".form-error", form).textContent = e.message; });
    form.onsubmit = function (e) {
      e.preventDefault();
      var name = form.elements.siteName.value.trim();
      if (!name) { $(".form-error", form).textContent = "Tên hệ thống không được để trống."; return; }
      $(".form-error", form).textContent = "";
      API.update("config", 1, { siteName: name, allowRegister: form.elements.allowRegister.checked }).then(function () { App.setSiteName(name); App.toast("Đã lưu cấu hình."); })
        .catch(function (e) { $(".form-error", form).textContent = (e && e.message) || "Không lưu được cấu hình. Vui lòng thử lại."; });
    };
  }
})();
