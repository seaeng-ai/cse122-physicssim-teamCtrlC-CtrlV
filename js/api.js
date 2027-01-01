/* API giả lập (mock API) trên LocalStorage.
   Mọi hàm trả về Promise và trễ 250ms để giống gọi máy chủ thật.
   Thêm ?state=error hoặc ?state=empty vào địa chỉ để xem trạng thái lỗi / rỗng. */
(function () {
  var KEY = "physicssim_db_v2";
  var memory = null; // dùng khi trình duyệt chặn LocalStorage
  var memOnly = false; // true khi ghi LocalStorage thất bại

  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  /* Sinh mã mới: bỏ qua mã không phải số và không trùng mã đã có */
  function nextId(rows) {
    var max = 0;
    rows.forEach(function (r) {
      var n = Number(r && r.id);
      if (isFinite(n) && n > max) max = Math.floor(n);
    });
    var id = max + 1;
    while (rows.some(function (r) { return r && r.id === id; })) id++;
    return id;
  }

  function load() {
    if (memOnly && memory) return memory; /* ghi LocalStorage lỗi: dùng bản trong bộ nhớ */
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var old = JSON.parse(raw);
        var changed = false;
        /* bản dữ liệu cũ thiếu bảng mới thì bổ sung từ dữ liệu mẫu */
        Object.keys(window.SEED).forEach(function (t) { if (!old[t]) { old[t] = copy(window.SEED[t]); changed = true; } });
        /* chỉ thêm thí nghiệm mẫu mới một lần, để xoá rồi không bị thêm lại */
        if (!old.migrated || !old.migrated.buoyancy) {
          var sims = old.simulations;
          window.SEED.simulations.forEach(function (s) {
            if (s.type === "buoyancy" && !sims.some(function (x) { return x.type === s.type; }))
              sims.push(Object.assign(copy(s), { id: nextId(sims) }));
          });
          old.migrated = Object.assign({}, old.migrated, { buoyancy: true });
          changed = true;
        }
        if (changed) save(old);
        return old;
      }
    } catch (e) { if (memory) return memory; }
    var db = copy(window.SEED);
    save(db);
    return db;
  }
  function save(db) {
    memory = db;
    try { localStorage.setItem(KEY, JSON.stringify(db)); memOnly = false; }
    catch (e) { memOnly = true; /* không ghi được thì vẫn giữ dữ liệu trong bộ nhớ */ }
  }
  /* Trường bắt buộc của từng bảng khi tạo bản ghi mới */
  var REQUIRED = {
    users: ["name", "email", "password", "role", "status"],
    courses: ["title", "semester", "description", "syllabus", "status"],
    chapters: ["title", "courseId", "status"],
    lessons: ["title", "chapterId", "content", "status"],
    flashcards: ["lessonId", "front", "back", "status"],
    simulations: ["title", "type", "params", "description", "status"],
    assignments: ["title", "lessonId", "prompt", "answer", "unit", "steps", "difficulty", "due", "status"],
    exams: ["title", "questionIds", "minutes", "status"],
    questions: ["text", "chapterId", "options", "answer", "explain", "difficulty", "status"],
    cases: ["title", "chapter", "story", "clues", "question", "answer", "tol", "hint", "solve", "verdict", "right", "status"],
    learned: ["studentId", "lessonId"],
    results: ["studentId", "title"],
    submissions: ["studentId", "kind", "refId", "status", "createdAt"]
  };
  function badValue(v) {
    if (typeof v === "function" || typeof v === "symbol" || typeof v === "undefined") return true;
    if (typeof v === "number" && !isFinite(v)) return true;
    if (Array.isArray(v)) return v.some(badValue);
    if (v && typeof v === "object") return Object.keys(v).some(function (k) { return badValue(v[k]); });
    return false;
  }
  function validateNew(table, data) {
    if (typeof table !== "string" || !table || !window.SEED[table]) throw new Error("Bảng dữ liệu không tồn tại.");
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Dữ liệu tạo mới không hợp lệ.");
    if (badValue(data)) throw new Error("Dữ liệu tạo mới chứa giá trị không hợp lệ.");
    var missing = (REQUIRED[table] || []).filter(function (k) {
      var v = data[k];
      return v === undefined || v === null || (typeof v === "string" && !v.trim());
    });
    if (missing.length) throw new Error("Thiếu trường bắt buộc: " + missing.join(", ") + ".");
  }
  function respond(work) {
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        if (location.search.indexOf("state=error") > -1) return reject(new Error("Không kết nối được máy chủ (giả lập)."));
        try { resolve(work()); } catch (e) { reject(e); }
      }, 250);
    });
  }

  window.API = {
    list: function (table) {
      return respond(function () {
        if (location.search.indexOf("state=empty") > -1) return [];
        return copy(load()[table] || []);
      });
    },
    get: function (table, id) {
      return respond(function () {
        return copy((load()[table] || []).find(function (r) { return r.id === Number(id); }) || null);
      });
    },
    create: function (table, data) {
      return respond(function () {
        validateNew(table, data);
        var db = load();
        var rows = db[table] || (db[table] = []);
        var id = nextId(rows);
        var row = Object.assign({}, data, { id: id });
        rows.push(row); save(db);
        return copy(row);
      });
    },
    update: function (table, id, changes) {
      return respond(function () {
        var db = load();
        var rows = db[table];
        var row = rows && rows.find(function (r) { return r.id === Number(id); });
        if (!row) throw new Error("Không tìm thấy dữ liệu.");
        if (!changes || typeof changes !== "object") throw new Error("Dữ liệu cập nhật không hợp lệ.");
        var patch = Object.assign({}, changes);
        delete patch.id; /* không cho đổi mã bản ghi */
        Object.assign(row, patch); save(db);
        return copy(row);
      });
    },
    remove: function (table, id) {
      return respond(function () {
        var db = load();
        var rows = db[table];
        var row = rows && rows.find(function (r) { return r.id === Number(id); });
        if (!row) throw new Error("Không tìm thấy dữ liệu.");
        db[table] = rows.filter(function (r) { return r.id !== Number(id); });
        save(db);
        return true;
      });
    },
    reset: function () { save(copy(window.SEED)); }
  };
})();
