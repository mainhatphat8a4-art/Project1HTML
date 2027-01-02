// ===== Trang Chi tiêu =====
const form = $("transaction-form");
let type = "out";    // "in" = thu, "out" = chi
let filter = "all";  // "all", "in", "out"

CATEGORIES.forEach(c => $("category").append(new Option(c)));
form.elements.date.value = isoDate();

// Một nhóm nút chỉ có một nút được chọn
function group(selector, onPick) {
  const buttons = document.querySelectorAll(selector);
  buttons.forEach(b => b.onclick = () => {
    buttons.forEach(x => x.setAttribute("aria-pressed", x === b));
    onPick(b);
  });
}
group(".tab", b => {
  type = b.dataset.type;
  $("category-group").hidden = type === "in";   // tiền thu thì ẩn danh mục
});
group(".filter", b => { filter = b.dataset.filter; render(); });

form.addEventListener("submit", e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  save("transactions", [...load("transactions"), {
    id: newId(), type, amount: Number(data.amount),
    category: type === "out" ? data.category : "",
    note: data.note.trim(), date: data.date
  }]);
  form.reset();
  form.elements.date.value = isoDate();
  render();
  toast("Đã lưu giao dịch");
});

function render() {
  const t = totals();
  $("balance").textContent = money(t.balance);
  $("total-in").textContent = money(t.income);
  $("total-out").textContent = money(t.expense);

  const shown = load("transactions")
    .filter(x => filter === "all" || x.type === filter)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  fill($("history-list"), shown, "Chưa có giao dịch nào.", x =>
    h("div", { className: "row line" },
      h("div", { className: "grow" },
        x.type === "in" ? h("b", { textContent: "Tiền thu vào" }) : categoryName(x.category),
        h("small", { textContent: viDate(x.date) + (x.note ? " · " + x.note : "") })),
      h("b", { className: x.type === "in" ? "green" : "red", textContent: (x.type === "in" ? "+" : "-") + money(x.amount) }),
      btn("Xóa", () => {
        if (!confirm("Xóa giao dịch này?")) return;
        removeById("transactions", x.id);
        render();
      })));
}

window.addEventListener("storage", render);
render();
