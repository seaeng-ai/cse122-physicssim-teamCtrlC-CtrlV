/* ============================================================
   PhysicsSim — Mock API
   Mô phỏng REST API bằng localStorage (đóng vai trò json-server).
   Mỗi hàm trả về Promise + độ trễ 250ms để thấy rõ trạng thái Loading.
   ============================================================ */

const API = (function () {
  const STORE_KEY = 'physicsim_db_v2';
  const SESSION_KEY = 'physicsim_session';
  const LATENCY = 250;

  // ---------- Bộ nhớ ----------
  function loadDB() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* localStorage hỏng → dùng seed */ }
    const seed = JSON.parse(JSON.stringify(window.DB_SEED));
    saveDB(seed);
    return seed;
  }

  function saveDB(db) {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  }

  const db = loadDB();

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function nextId(col) {
    let max = 0;
    db[col].forEach(function (row) {
      const n = parseInt(String(row.id).replace(/\D/g, ''), 10);
      if (n > max) max = n;
    });
    return col + '-' + Date.now();
  }

  // ---------- CRUD tổng quát ----------
  function getAll(col) {
    return wait(LATENCY).then(function () {
      return JSON.parse(JSON.stringify(db[col] || []));
    });
  }

  function getById(col, id) {
    return wait(LATENCY).then(function () {
      const row = (db[col] || []).find(function (r) { return r.id === id; });
      if (!row) throw new Error('Không tìm thấy bản ghi ' + id);
      return JSON.parse(JSON.stringify(row));
    });
  }

  function create(col, obj) {
    return wait(LATENCY).then(function () {
      const row = Object.assign({}, obj, { id: nextId(col), createdAt: new Date().toISOString().slice(0, 10) });
      db[col].unshift(row);
      saveDB(db);
      return JSON.parse(JSON.stringify(row));
    });
  }

  function update(col, id, patch) {
    return wait(LATENCY).then(function () {
      const row = (db[col] || []).find(function (r) { return r.id === id; });
      if (!row) throw new Error('Không tìm thấy bản ghi ' + id);
      Object.assign(row, patch);
      saveDB(db);
      return JSON.parse(JSON.stringify(row));
    });
  }

  function remove(col, id) {
    return wait(LATENCY).then(function () {
      const list = db[col] || [];
      const idx = list.findIndex(function (r) { return r.id === id; });
      if (idx === -1) throw new Error('Không tìm thấy bản ghi ' + id);
      list.splice(idx, 1);
      saveDB(db);
      return { ok: true };
    });
  }

  // ---------- Xác thực ----------
  function login(email, password) {
    return wait(LATENCY).then(function () {
      const user = db.users.find(function (u) {
        return u.email.toLowerCase() === String(email).toLowerCase();
      });
      if (!user) throw new Error('Email không tồn tại trong hệ thống');
      if (user.password !== password) throw new Error('Mật khẩu không đúng');
      localStorage.setItem(SESSION_KEY, user.id);
      return JSON.parse(JSON.stringify(user));
    });
  }

  function register(name, email, password) {
    return wait(LATENCY).then(function () {
      const exists = db.users.some(function (u) {
        return u.email.toLowerCase() === String(email).toLowerCase();
      });
      if (exists) throw new Error('Email đã được đăng ký');
      return create('users', {
        name: name, email: email, password: password,
        role: 'sinh_vien', class: '', createdAt: new Date().toISOString().slice(0, 10),
      }).then(function (row) {
        // Tự động đăng nhập sau khi đăng ký thành công
        localStorage.setItem(SESSION_KEY, row.id);
        return row;
      });
    });
  }

  function me() {
    const uid = localStorage.getItem(SESSION_KEY);
    if (!uid) return null;
    return db.users.find(function (u) { return u.id === uid; }) || null;
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  // ---------- Tiện ích theo miền ----------
  function notificationsFor(userId) {
    return getAll('notifications').then(function (list) {
      return list.filter(function (n) { return n.userId === 'all' || n.userId === userId; });
    });
  }

  function unreadCount(userId) {
    return notificationsFor(userId).then(function (list) {
      return list.filter(function (n) { return !n.read; }).length;
    });
  }

  function resetDB() {
    const seed = JSON.parse(JSON.stringify(window.DB_SEED));
    saveDB(seed);
    Object.assign(db, seed);
  }

  return {
    db: db,
    getAll: getAll,
    getById: getById,
    create: create,
    update: update,
    remove: remove,
    login: login,
    register: register,
    me: me,
    logout: logout,
    notificationsFor: notificationsFor,
    unreadCount: unreadCount,
    resetDB: resetDB,
  };
})();

window.API = API;
