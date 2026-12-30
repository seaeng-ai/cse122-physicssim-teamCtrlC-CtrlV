/* Gợi ý ôn tập: đếm câu làm sai trong đề kiểm tra theo chương rồi gợi ý bài cần học. */
(function () {
  if (!App.ready || !App.$("#analyze")) return;
  var $ = App.$, esc = App.esc, me = App.user.id;

  $("#analyze").onclick = function () {
    var box = $("#analysis");
    App.loadInto(box, function () {
      return Promise.all([API.list("submissions"), API.list("questions"), API.list("chapters"), API.list("lessons")]).then(function (r) {
        var exams = r[0].filter(function (s) { return s.studentId === me && s.kind === "exam" && s.status !== "disabled"; });
        if (!exams.length) { box.innerHTML = '<p class="state">Chưa đủ dữ liệu. Hãy <a href="exam-taking.html">làm một đề kiểm tra</a> trước.</p>'; return; }
        var count = {};
        exams.forEach(function (s) {
          (s.wrong || []).forEach(function (id) {
            var q = r[1].find(function (x) { return x.id === id; });
            if (q) count[q.chapterId] = (count[q.chapterId] || 0) + 1;
          });
        });
        var weak = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; });
        box.innerHTML = weak.length ? "<p>Dựa trên " + exams.length + " lần làm đề:</p>" + weak.map(function (id) {
          var ch = r[2].find(function (c) { return c.id === Number(id); });
          var ls = r[3].filter(function (l) { return l.chapterId === Number(id) && l.status === "published"; });
          return "<p><b>" + esc(ch ? ch.title : "Chương khác") + "</b>: sai " + count[id] + " câu. " +
            (ls.length ? "Nên ôn: " + ls.map(function (l) { return '<a href="lesson-view.html?lesson=' + l.id + '">' + esc(l.title) + "</a>"; }).join(", ") : "Chưa có bài học cho chương này.") + "</p>";
        }).join("") : '<p class="state">Bạn chưa sai câu nào. Làm tốt lắm!</p>';
      });
    });
  };
})();
