// ===== Trang Lịch học & Pomodoro =====
const DAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

// ----- Đồng hồ -----
function drawTimer() {
  const t = getTimer(), left = timerLeft(t);
  const full = t.mode === "focus" ? FOCUS : BREAK;
  $("time").textContent = pad(Math.floor(left / 60)) + ":" + pad(left % 60);
  $("start").textContent = t.end ? "Tạm dừng" : left < full ? "Tiếp tục" : t.mode === "focus" ? "Bắt đầu" : "Bắt đầu nghỉ";
  $("timer-status").textContent = t.mode === "break" ? "Giờ nghỉ" : t.end ? "Đang tập trung" : "Sẵn sàng tập trung";
}
$("start").onclick = () => {
  const t = getTimer(), left = timerLeft(t);
  save("timer", t.end ? { mode: t.mode, left, end: 0 } : { mode: t.mode, left, end: Date.now() + left * 1000 });
  drawTimer();
};
$("reset").onclick = () => { save("timer", { mode: "focus", left: FOCUS, end: 0 }); drawTimer(); };
setInterval(() => { checkTimer(); drawTimer(); }, 250);

// ----- Danh sách -----
function renderList(boxId, key, items, emptyText, describe) {
  fill($(boxId), items, emptyText, item => {
    const [title, detail] = describe(item);
    return h("div", { className: "row line" },
      h("div", { className: "grow" }, h("b", { textContent: title }), h("small", { textContent: detail })),
      btn("Xóa", () => {
        if (!confirm(`Xóa "${title}"?`)) return;
        removeById(key, item.id);
        render();
      }));
  });
}

function render() {
  renderList("class-list", "classes",
    load("classes").sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start.localeCompare(b.start)),
    "Chưa có môn học nào trong thời khóa biểu.",
    c => [c.name, `${c.day} · ${c.start} - ${c.end} · ${c.repeat}`]);
  renderList("deadline-list", "deadlines",
    load("deadlines").sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    "Chưa có deadline nào. Thêm ở form phía trên nhé.",
    d => [d.title, `${d.type} · ${viDate(d.date)} lúc ${d.time} · ${d.remind}`]);
}

function handleAdd(formId, key, textField, check) {
  $(formId).addEventListener("submit", e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    data[textField] = data[textField].trim();
    if (!data[textField]) return alert("Bạn chưa nhập nội dung.");
    const error = check(data);
    if (error) return alert(error);
    save(key, [...load(key), { id: newId(), ...data }]);
    e.target.reset();
    render();
    toast("Đã thêm " + data[textField]);
  });
}
handleAdd("class-form", "classes", "name", d => d.end <= d.start ? "Giờ kết thúc phải sau giờ bắt đầu." : "");
handleAdd("deadline-form", "deadlines", "title", () => "");

window.addEventListener("storage", render);
render();
drawTimer();
