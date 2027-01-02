// ===== Trang Tiết kiệm =====
const plan = load("plan", {});
$("setPayday").value = plan.payday || "";
$("setFixed").value = plan.fixed || "";

function drawPlan() {
  const a = dailyAllowance();
  const box = $("planResult");
  if (!a) {
    box.className = "muted";
    box.textContent = "Chọn một ngày nhận tiền sau hôm nay để xem kết quả.";
  } else if (a.left < 0) {
    box.className = "red";
    box.textContent = `Số dư đang thiếu ${money(-a.left)} so với khoản cố định phải trả.`;
  } else {
    box.className = "green";
    box.textContent = `Bạn có thể chi ${money(a.perDay)} mỗi ngày trong ${a.days} ngày tới.`;
  }
}
["setPayday", "setFixed"].forEach(id => $(id).addEventListener("input", () => {
  save("plan", { payday: $("setPayday").value, fixed: Math.max(0, Number($("setFixed").value)) });
  drawPlan();
}));

function render() {
  drawPlan();
  fill($("goalList"), load("goals"), "Chưa có mục tiêu nào.", g => {
    const percent = Math.min(100, Math.floor(g.saved / g.target * 100));
    const done = g.saved >= g.target;
    const bar = h("i");
    bar.style.width = percent + "%";
    return h("div", { className: "row" },
      h("div", { className: "line" },
        h("b", { textContent: g.name }),
        h("b", { className: done ? "green" : "gold", textContent: done ? "Hoàn thành" : "Còn thiếu " + money(g.target - g.saved) })),
      h("div", { className: "pbar" }, bar),
      h("div", { className: "line muted" },
        h("span", { textContent: "Đã để dành " + money(g.saved) }),
        h("span", { textContent: `Đích ${money(g.target)} · ${percent}%` })),
      h("div", { className: "chips" },
        btn("+ Góp tiền", () => addMoney(g.id), "btn small"),
        btn("Xóa", () => {
          if (!confirm(`Xóa mục tiêu "${g.name}"?`)) return;
          removeById("goals", g.id);
          render();
        })));
  });
}

function addMoney(id) {
  const input = prompt("Bạn muốn góp thêm bao nhiêu tiền vào mục tiêu này? (₫)");
  if (input === null) return;
  const amount = Number(input.replace(/[.,\s₫đ]/g, ""));   // nhận cả "50.000"
  if (!Number.isFinite(amount) || amount <= 0) return alert("Số tiền chưa hợp lệ.");
  const goals = load("goals");
  const goal = goals.find(g => g.id === id);
  const wasDone = goal.saved >= goal.target;
  goal.saved += amount;
  save("goals", goals);
  render();
  if (!wasDone && goal.saved >= goal.target) toast(`Chúc mừng! Bạn đã đạt mục tiêu "${goal.name}"!`);
}

$("goal-form").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("gName").value.trim(), target = Number($("gTarget").value);
  if (!name) return alert("Nhập tên mục tiêu và số tiền đích trước nhé.");
  save("goals", [...load("goals"), { id: newId(), name, target, saved: 0 }]);
  e.target.reset();
  render();
});

window.addEventListener("storage", render);
render();
