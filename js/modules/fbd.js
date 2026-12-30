/* Vẽ biểu đồ lực: kéo thả (chuột) hoặc bấm chọn lực rồi bấm ô (điện thoại, bàn phím). */
(function () {
  var FORCES = [["P", "Trọng lực P", "down", "↓"], ["N", "Phản lực N", "up", "↑"], ["F", "Lực kéo F", "right", "→"], ["M", "Ma sát Fms", "left", "←"]];
  var NAMES = { up: "Phía trên", down: "Phía dưới", left: "Bên trái", right: "Bên phải" };
  function mount(el) {
    var placed = {}, picked = null;
    el.innerHTML = "<p>Vật được <b>kéo sang phải</b> trên sàn ngang có ma sát. Đặt mỗi lực vào đúng hướng của nó.</p>" +
      '<div class="chips">' + FORCES.map(function (f) { return '<button type="button" class="chip" draggable="true" aria-pressed="false" data-id="' + f[0] + '">' + f[1] + "</button>"; }).join("") + "</div>" +
      '<div class="fbd"><div class="body">Vật</div>' + Object.keys(NAMES).map(function (z) { return '<button type="button" class="zone ' + z + '" data-zone="' + z + '">' + NAMES[z] + "</button>"; }).join("") + "</div>" +
      '<div class="actions"><button type="button" class="btn check">Chấm điểm</button><button type="button" class="btn ghost redo">Làm lại</button></div><p class="result" role="status"></p>';
    function find(id) { return FORCES.find(function (f) { return f[0] === id; }); }
    function put(zone, id) {
      if (!find(id)) return;
      App.$$(".zone", el).forEach(function (z) {
        if (placed[z.dataset.zone] === id) { delete placed[z.dataset.zone]; }
      });
      placed[zone] = id; picked = null; render();
    }
    function render() {
      App.$$(".zone", el).forEach(function (z) {
        var id = placed[z.dataset.zone];
        z.className = "zone " + z.dataset.zone;
        z.textContent = id ? find(id)[3] + " " + find(id)[1] : NAMES[z.dataset.zone];
      });
      App.$$(".chip", el).forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.id === picked); });
      App.$(".result", el).textContent = "";
    }
    App.$$(".chip", el).forEach(function (c) {
      c.onclick = function () { picked = c.dataset.id; render(); };
      c.ondragstart = function (e) { e.dataTransfer.setData("text/plain", c.dataset.id); };
    });
    App.$$(".zone", el).forEach(function (z) {
      z.onclick = function () { if (picked) put(z.dataset.zone, picked); };
      z.ondragover = function (e) { e.preventDefault(); };
      z.ondrop = function (e) { e.preventDefault(); put(z.dataset.zone, e.dataTransfer.getData("text/plain")); };
    });
    App.$(".check", el).onclick = function () {
      var right = 0;
      App.$$(".zone", el).forEach(function (z) {
        var id = placed[z.dataset.zone];
        if (!id) return;
        var ok = find(id)[2] === z.dataset.zone;
        if (ok) right++;
        z.classList.add(ok ? "ok" : "no");
      });
      if (right === 4 && App.award) { App.confetti(); App.award("fbd"); }
      App.$(".result", el).textContent = "Đúng " + right + "/4 lực, " + right * 2.5 + " điểm." +
        (right < 4 ? " Gợi ý: trọng lực hướng xuống, phản lực vuông góc mặt sàn, ma sát ngược chiều chuyển động." : " Chính xác!");
    };
    App.$(".redo", el).onclick = function () { placed = {}; picked = null; render(); };
  }
  window.FBD = { mount: mount };
})();
