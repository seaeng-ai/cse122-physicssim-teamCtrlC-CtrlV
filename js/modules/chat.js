/* Gia sư AI: gọi mô hình thật (Google Gemini) bằng khoá API do NGƯỜI DÙNG tự dán vào.
   Khoá chỉ lưu trong trình duyệt của người đó. KHÔNG viết khoá vào code, không đưa lên GitHub. */
(function () {
  if (!App.ready) return;
  var $ = App.$, esc = App.esc;
  var URL_AI = "https://generativelanguage.googleapis.com/v1beta/interactions";
  var MODEL = "gemini-3.8-flash"; /* nếu Google đổi tên mô hình thì sửa ở đây */
  var keyName = "physicssim_ai_key";
  var history = []; /* các lượt hỏi đáp, gửi kèm để AI nhớ câu trước */
  var box = $("#chat-log"), form = $("#chat"), keyForm = $("#key-form"), lessons = [];

  function ready() {
    var has = !!App.store(keyName);
    keyForm.hidden = has;
    form.hidden = !has;
    $("#forget").hidden = !has;
  }
  function bubble(who, text) {
    var d = document.createElement("div");
    d.className = "bubble " + who;
    d.textContent = text; /* textContent: chỉ hiện chữ, không chạy mã lạ */
    box.appendChild(d);
    box.scrollTop = box.scrollHeight;
    return d;
  }
  keyForm.onsubmit = function (e) {
    e.preventDefault();
    var k = keyForm.elements.apikey.value.trim();
    if (k.length < 20) { $(".form-error", keyForm).textContent = "Khoá có vẻ chưa đúng."; return; }
    App.store(keyName, k); keyForm.reset(); $(".form-error", keyForm).textContent = ""; ready();
  };
  $("#forget").onclick = function () { App.store(keyName, null); history = []; box.innerHTML = ""; ready(); };

  API.list("lessons").then(function (rows) {
    lessons = rows.filter(function (l) { return l.status === "published"; });
    lessons.forEach(function (l) { $("#context").add(new Option(l.title, l.id)); });
  }).catch(function () { /* không có danh sách bài thì vẫn hỏi được */ });

  form.onsubmit = function (e) {
    e.preventDefault();
    var input = form.elements.msg, question = input.value.trim(), button = $("button", form);
    if (!question || button.disabled) return;
    var lesson = lessons.find(function (l) { return String(l.id) === $("#context").value; });
    var turn = { type: "user_input", content: [{ type: "text", text: question }] };
    bubble("me", question);
    var wait = bubble("ai", "Đang suy nghĩ…");
    button.disabled = true; input.value = "";
    fetch(URL_AI, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": App.store(keyName) },
      body: JSON.stringify({
        model: MODEL,
        store: false,
        system_instruction: "Bạn là gia sư Vật lý đại cương cho sinh viên. Trả lời bằng tiếng Việt, rõ ràng, có ví dụ, viết công thức bằng chữ thường dễ đọc, không dùng Markdown hay LaTeX. Với bài tập, gợi ý từng bước và để sinh viên tự tính trước. Trả lời được các câu hỏi phục vụ việc học (toán, cách học, ôn thi); câu ngoài việc học thì nhắc nhẹ quay lại bài." +
          (lesson ? " Sinh viên đang học bài \"" + lesson.title + "\": " + lesson.content : ""),
        input: history.concat(turn)
      })
    }).then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok) throw new Error(res.status === 429 ? "Hết lượt miễn phí, thử lại sau." : (data.error && data.error.message) || "Lỗi " + res.status);
        return data;
      });
    }).then(function (data) {
      var answer = (data.steps || []).filter(function (s) { return s.type === "model_output"; }).map(function (s) {
        return (s.content || []).map(function (c) { return c.text || ""; }).join("");
      }).join("\n").trim();
      if (!answer) throw new Error("AI không trả về nội dung.");
      wait.textContent = answer;
      history = history.concat(turn, data.steps.filter(function (s) { return s.type !== "user_input"; }));
      if (history.length > 40) { history = []; bubble("ai", "(Cuộc trò chuyện dài quá, mình bắt đầu lại trí nhớ.)"); }
    }).catch(function (err) {
      wait.textContent = "Không hỏi được AI: " + err.message;
      wait.classList.add("fail");
      input.value = question; /* giữ câu hỏi để thử lại */
    }).then(function () { button.disabled = false; input.focus(); });
  };
  ready();
})();
