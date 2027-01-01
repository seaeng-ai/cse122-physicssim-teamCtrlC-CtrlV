/* API giả lập (mock API) trên LocalStorage.
   Mọi hàm trả về Promise và trễ 250ms để giống gọi máy chủ thật.
   Thêm ?state=error hoặc ?state=empty vào địa chỉ để xem trạng thái lỗi / rỗng. */
(function () {
  var KEY = "physicssim_db_v2";
  var memory = null; // dùng khi trình duyệt chặn LocalStorage

  function copy(x) { return JSON.parse(JSON.stringify(x)); }

  function load() {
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
              sims.push(Object.assign(copy(s), { id: sims.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1 }));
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
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* bỏ qua */ }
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
        var db = load();
        var rows = db[table] || (db[table] = []);
        var id = rows.reduce(function (m, r) { return Math.max(m, r.id); }, 0) + 1;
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
