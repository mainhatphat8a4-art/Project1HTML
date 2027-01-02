// ===== Trang Thống kê =====
const short = n => n >= 1e6 ? +(n / 1e6).toFixed(1) + "tr" : n >= 1e3 ? +(n / 1e3).toFixed(1) + "k" : String(n);

// cols: [{label, top, detail, bars: [[giá trị, lớp CSS]]}]
function drawChart(box, cols) {
  const max = Math.max(1, ...cols.flatMap(c => c.bars.map(b => b[0])));
  box.replaceChildren(...cols.map(c => {
    const bars = h("div", { className: "bars" }, ...c.bars.map(([value, cls]) => {
      const bar = h("div", { className: "bar " + cls });
      bar.style.height = value / max * 100 + "%";
      return bar;
    }));
    return h("div", { className: "col", title: c.detail },
      h("span", { textContent: c.top }), bars, h("span", { textContent: c.label }));
  }));
}

function render() {
  const now = new Date();
  drawChart($("moneyChart"), [5, 4, 3, 2, 1, 0].map(back => {
    const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
    const month = isoDate(d).slice(0, 7);
    const sum = type => load("transactions")
      .filter(t => t.type === type && t.date.startsWith(month))
      .reduce((s, t) => s + t.amount, 0);
    const income = sum("in"), expense = sum("out");
    return {
      label: "T" + (d.getMonth() + 1), top: short(income - expense),
      detail: `Thu ${money(income)}, chi ${money(expense)}`,
      bars: [[income, "in"], [expense, "out"]]
    };
  }));

  const monday = new Date(now);
  monday.setDate(now.getDate() - (now.getDay() + 6) % 7);
  drawChart($("studyChart"), ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const minutes = minutesOn(isoDate(d));
    return { label, top: hourText(minutes), detail: viDate(isoDate(d)), bars: [[minutes, ""]] };
  }));
}

window.addEventListener("storage", render);
window.addEventListener("penny:change", render);
render();
