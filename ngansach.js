// ===== Trang Ngân sách =====
CATEGORIES.forEach(c => $("bdCat").append(new Option(c)));

function render() {
  const month = isoDate().slice(0, 7);   // ví dụ "2026-12"
  fill($("budgetList"), load("budgets"), "Chưa đặt hạn mức nào. Dùng form phía trên để đặt hạn mức đầu tiên.", b => {
    // Số đã chi lấy từ trang Chi tiêu, chỉ tính tháng này
    const spent = load("transactions")
      .filter(t => t.type === "out" && t.category === b.cat && t.date.startsWith(month))
      .reduce((s, t) => s + t.amount, 0);
    const percent = Math.round(spent / b.amount * 100);
    const over = spent > b.amount;
    const bar = h("i", { className: over ? "over" : "" });
    bar.style.width = Math.min(percent, 100) + "%";
    return h("div", { className: "row" },
      h("div", { className: "line" },
        categoryName(b.cat, "grow"),
        h("b", { className: over ? "red" : "green", textContent: over ? "Vượt " + money(spent - b.amount) : "Còn " + money(b.amount - spent) }),
        btn("✕", () => {
          if (!confirm(`Xóa hạn mức "${b.cat}"?`)) return;
          save("budgets", load("budgets").filter(x => x.cat !== b.cat));
          render();
        })),
      h("div", { className: "pbar" }, bar),
      h("div", { className: "line muted" },
        h("span", { textContent: "Đã chi " + money(spent) }),
        h("span", { textContent: `Hạn mức ${money(b.amount)} · ${percent}%` })));
  });
}

$("budget-form").addEventListener("submit", e => {
  e.preventDefault();
  const cat = $("bdCat").value, amount = Number($("bdAmount").value);
  // Danh mục đã có hạn mức thì thay số mới
  save("budgets", [...load("budgets").filter(b => b.cat !== cat), { cat, amount }]);
  $("bdAmount").value = "";
  render();
  toast("Đã lưu hạn mức " + cat);
});

window.addEventListener("storage", render);
render();
