// ===== Trang Tổng quan =====
CATEGORIES.forEach(c => $("quickCat").append(new Option(c)));

function render() {
  $("balance").textContent = money(totals().balance);
  const a = dailyAllowance();
  $("perDay").textContent = a ? money(a.perDay) : "—";
  $("perDayNote").textContent = a ? `Còn ${a.days} ngày đến ngày nhận tiền` : "Đặt ngày nhận tiền ở trang Tiết kiệm";
  $("studied").textContent = hourText(minutesOn(isoDate()));

  fill($("upcoming"), reminders().slice(0, 5), "Chưa có lịch nào.", r =>
    h("div", { className: "row" }, h("b", { textContent: r.title }), h("small", { textContent: r.text })));

  fill($("recent"), load("transactions").slice(-5).reverse(), "Chưa có giao dịch nào.", t =>
    h("div", { className: "row line" },
      h("div", { className: "grow" },
        t.type === "in" ? h("b", { textContent: "Tiền thu vào" }) : categoryName(t.category),
        h("small", { textContent: viDate(t.date) + (t.note ? " · " + t.note : "") })),
      h("b", { className: t.type === "in" ? "green" : "red", textContent: (t.type === "in" ? "+" : "-") + money(t.amount) })));
}

$("quick").addEventListener("submit", e => {
  e.preventDefault();
  const data = new FormData(e.target);
  const item = {
    id: newId(), type: "out", amount: Number(data.get("amount")),
    category: data.get("category"), note: data.get("note").trim(), date: isoDate()
  };
  save("transactions", [...load("transactions"), item]);
  e.target.reset();
  render();
  toast("Đã ghi khoản chi " + money(item.amount), "Hoàn tác", () => { removeById("transactions", item.id); render(); });
});

window.addEventListener("storage", render);
window.addEventListener("penny:change", render);
setInterval(render, 1000);
render();
