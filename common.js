// ===== Penny: phần dùng chung cho mọi trang =====
// Menu, thanh trên, lưu dữ liệu, thông báo, nhắc lịch, sáng/tối, Pomodoro chạy nền.

const $ = id => document.getElementById(id);
const CATEGORIES = ["Ăn uống", "Đi lại", "Học tập", "Giải trí", "Mua sắm", "Nhà ở", "Khác"];
const FOCUS = 25 * 60, BREAK = 5 * 60;

// ----- Lưu dữ liệu (mọi khóa đều bắt đầu bằng "penny_") -----
function load(key, fallback = []) {
  try {
    const v = JSON.parse(localStorage.getItem("penny_" + key));
    if (v === null || Array.isArray(v) !== Array.isArray(fallback) || typeof v !== typeof fallback) return fallback;
    return v;
  } catch (e) {
    return fallback;
  }
}
const save = (key, value) => localStorage.setItem("penny_" + key, JSON.stringify(value));
const newId = () => Date.now() + Math.floor(Math.random() * 1000) / 1000;
const removeById = (key, id) => save(key, load(key).filter(x => x.id !== id));

// ----- Định dạng -----
const money = n => Math.round(n).toLocaleString("vi-VN") + "₫";
const pad = n => String(n).padStart(2, "0");
const isoDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const viDate = s => String(s).split("-").reverse().join("/");

// ----- Tạo phần tử (dùng textContent nên chữ người dùng nhập không chạy thành mã) -----
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  Object.assign(el, props);
  el.append(...kids.filter(k => k !== null && k !== ""));
  return el;
}
const btn = (text, onclick, className = "btn small ghost") => h("button", { type: "button", textContent: text, onclick, className });

function fill(box, items, emptyText, makeRow) {
  box.replaceChildren(...(items.length ? items.map(makeRow) : [h("p", { className: "empty", textContent: emptyText })]));
}

function toast(text, actionText, action) {
  document.querySelector(".toast")?.remove();
  const box = h("div", { className: "toast", role: "status" }, h("span", { textContent: text }));
  if (action) box.append(btn(actionText, () => { action(); box.remove(); }, ""));
  document.body.append(box);
  setTimeout(() => box.remove(), 5000);
}

function notify(title, body = "") {
  toast(body ? `${title} · ${body}` : title);
  try {
    if (window.Notification && Notification.permission === "granted") new Notification(title, { body });
  } catch (e) { /* một số điện thoại không cho tạo thông báo kiểu này */ }
}

// ----- Tính toán dùng chung -----
function totals() {
  const sum = type => load("transactions").filter(t => t.type === type).reduce((s, t) => s + t.amount, 0);
  const income = sum("in"), expense = sum("out");
  return { income, expense, balance: income - expense };
}

// Số tiền được chi mỗi ngày = (số dư – chi cố định còn phải trả) ÷ số ngày đến ngày nhận tiền
function dailyAllowance() {
  const plan = load("plan", {});
  if (!plan.payday) return null;
  const days = Math.round((new Date(plan.payday + "T00:00") - new Date(isoDate() + "T00:00")) / 86400000);
  if (days <= 0) return null;
  const left = totals().balance - (plan.fixed || 0);
  return { days, left, perDay: Math.max(0, left / days) };
}

// Phút học theo ngày, lấy từ các phiên Pomodoro đã hoàn thành
const minutesOn = date => load("sessions")
  .filter(s => isoDate(new Date(s.at)) === date)
  .reduce((sum, s) => sum + (s.minutes || 25), 0);
const hourText = m => m < 60 ? m + "p" : Math.floor(m / 60) + "g" + (m % 60 ? pad(m % 60) : "");

// Buổi học gần nhất chưa kết thúc
function nextClass(c) {
  const week = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  const once = c.repeat === "Không lặp lại";
  const base = new Date(once ? c.id : Date.now());
  for (let i = 0; i <= 7; i++) {
    const start = new Date(base);
    start.setDate(base.getDate() + i);
    if (week[start.getDay()] !== c.day) continue;
    const end = new Date(start);
    start.setHours(...c.start.split(":"), 0, 0);
    end.setHours(...c.end.split(":"), 0, 0);
    if (end > base) return end > Date.now() ? { start, end } : null;
  }
  return null;
}

function countdown(ms) {
  const s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
  const hms = [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map(pad).join(":");
  return (d ? d + " ngày " : "") + hms;
}

function reminders() {
  const now = Date.now(), list = [];
  const remindDays = { "Trước 1 ngày": 1, "Trước 2 ngày": 2, "Trước 1 tuần": 7, "Trước 2 tuần": 14 };
  load("deadlines").forEach(d => {
    const left = new Date(`${d.date}T${d.time}`) - now;
    list.push({
      key: "d" + d.id, order: left,
      title: `${d.type}: ${d.title}`,
      text: left > 0 ? "Còn " + countdown(left) : "Đã quá hạn",
      alert: left > 0 && left <= (remindDays[d.remind] || 1) * 86400000
    });
  });
  load("classes").forEach(c => {
    const n = nextClass(c);
    if (!n) return;
    const left = n.start - now;
    list.push({
      key: "c" + c.id + n.start.getTime(), order: Math.max(left, 0),
      title: "Môn " + c.name,
      text: left > 0 ? "Bắt đầu sau " + countdown(left) : "Đang học, còn " + countdown(n.end - now),
      alert: left > 0 && left <= 15 * 60000
    });
  });
  return list.sort((a, b) => a.order - b.order);
}

// ----- Pomodoro: lưu mốc kết thúc nên chuyển trang vẫn chạy đúng giờ -----
const getTimer = () => load("timer", { mode: "focus", left: FOCUS, end: 0 });
const timerLeft = t => t.end ? Math.max(0, Math.ceil((t.end - Date.now()) / 1000)) : t.left;

function checkTimer() {
  const t = getTimer();
  if (!t.end || Date.now() < t.end) return;
  if (t.mode === "focus") {
    save("sessions", [...load("sessions"), { at: new Date(t.end).toISOString(), minutes: FOCUS / 60 }]);
    save("timer", { mode: "break", left: BREAK, end: 0 });
    notify("Hoàn thành phiên học!", "Nghỉ 5 phút nhé.");
  } else {
    save("timer", { mode: "focus", left: FOCUS, end: 0 });
    notify("Hết giờ nghỉ", "Sẵn sàng cho phiên mới.");
  }
  window.dispatchEvent(new Event("penny:change"));
}

// ----- Dựng menu và thanh trên -----
const ICONS = {
  home: "M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM9 21v-7h6v7",
  calendar: "M4 5h16v16H4zM3 10h18M8 3v4M16 3v4",
  wallet: "M3 6h16v4M3 6v14h18V10H5a2 2 0 0 1-2-2zM17 15h1",
  pie: "M21 16A10 10 0 1 1 8 3M22 12A10 10 0 0 0 12 2v10z",
  save: "M4 11c0-4 4-6 8-6s8 2 8 7c0 3-2 5-4 6v3h-3v-2h-3v2H7v-3c-2-1-3-4-3-7zM9 9h4",
  bar: "M4 20v-9M10 20V4M16 20v-7M2 20h20",
  gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M10 21h4",
  moon: "M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"
};
// Icon trong thư mục icons/. Mục nào chưa có ảnh (ví, biểu đồ tròn, heo đất) thì vẽ bằng SVG.
const png = (file, className = "ic") => h("img", { src: `icons/icon-${file}.png`, className, alt: "" });
const MENU_PNG = { home: "home", calendar: "calendar", bar: "bar", gear: "gear" };
const BUTTON_PNG = { bell: "bell", moon: "moon", gear: "gear_1" };
// Tên danh mục kèm icon (nếu có)
const CATEGORY_PNG = { "Ăn uống": "bowl", "Đi lại": "bike", "Học tập": "news", "Giải trí": "coffee" };
const categoryName = (name, className = "") => h("b", { className: "cat " + className },
  CATEGORY_PNG[name] ? png(CATEGORY_PNG[name], "ic tint") : null, name);
const icon = name => {
  if (MENU_PNG[name]) return png(MENU_PNG[name]);
  const span = h("span");
  span.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
  return span.firstChild;
};
// Có file penny.jpg thì hiện ảnh, chưa có thì hiện chữ P
const avatar = () => {
  const img = h("img", { src: "penny.jpg", alt: "" });
  img.onerror = () => img.replaceWith("P");
  return h("span", { className: "avatar" }, img);
};

function buildLayout() {
  const page = document.body.dataset.page;
  const nav = h("nav", { className: "sidebar" }, h("div", { className: "brand" }, avatar(), "Penny"));
  [
    ["Chung", [["index", "home", "Tổng quan"]]],
    ["Thời gian", [["schedule", "calendar", "Lịch học & Pomodoro"]]],
    ["Tiền bạc", [["chitieu", "wallet", "Chi tiêu"], ["ngansach", "pie", "Ngân sách"], ["tietkiem", "save", "Tiết kiệm"]]],
    ["Đúc kết", [["thongke", "bar", "Thống kê"]]],
    ["Hệ thống", [["caidat", "gear", "Cài đặt"]]]
  ].forEach(([section, links]) => {
    nav.append(h("div", { className: "nav-sec", textContent: section }));
    links.forEach(([file, ic, label]) => nav.append(
      h("a", { href: file + ".html", className: "nav-item" + (file === page ? " active" : "") }, icon(ic), label)));
  });
  nav.append(h("div", { className: "side-user" }, avatar(),
    h("div", {}, h("b", { textContent: load("user", "") || "Bạn" }), h("small", { textContent: "Sinh viên" }))));

  const main = document.querySelector("main");
  const panel = h("div", { id: "panel", hidden: true });
  const iconBtn = (ic, label, onclick) => {
    const b = btn("", onclick, "icon-btn");
    b.title = label;
    b.setAttribute("aria-label", label);
    b.append(png(BUTTON_PNG[ic], "ic tint"));
    return b;
  };
  const bell = iconBtn("bell", "Thông báo", () => {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) { save("seen", Date.now()); drawPanel(); tick(); }
  });
  bell.append(h("span", { id: "badge", hidden: true }));
  const theme = iconBtn("moon", "Đổi giao diện sáng/tối", () =>
    save("theme", document.body.classList.toggle("dark") ? "dark" : "light"));
  const gear = iconBtn("gear", "Cài đặt", () => location.href = "caidat.html");

  main.prepend(h("header", { className: "topbar" },
    h("div", {}, h("h1", { textContent: main.dataset.title }), h("p", { textContent: main.dataset.sub })),
    h("div", { className: "actions" }, bell, theme, gear, panel)));
  document.body.prepend(nav);
  document.body.classList.toggle("dark", load("theme", "light") === "dark");
}

function drawPanel() {
  const panel = $("panel");
  const list = reminders();
  panel.replaceChildren(h("h3", { textContent: "Lịch học & deadline" }),
    ...list.map(r => h("div", {}, h("b", { textContent: r.title }), h("small", { textContent: r.text }))));
  if (!list.length) panel.append(h("p", { className: "empty", textContent: "Chưa có lịch nào." }));
  panel.append(h("h3", { textContent: "Giao dịch gần đây" }),
    ...load("transactions").slice(-5).reverse().map(t =>
      h("div", { textContent: `${t.type === "in" ? "Thu +" : "Chi -"}${money(t.amount)}` })));
  if (window.Notification && Notification.permission === "default") {
    panel.append(btn("Bật thông báo trên máy", () => Notification.requestPermission().then(drawPanel), "btn small"));
  }
}

function tick() {
  checkTimer();
  const list = reminders(), sent = load("notified");
  list.filter(r => r.alert && !sent.includes(r.key)).forEach(r => {
    notify(r.title, r.text);
    sent.push(r.key);
    save("notified", sent);
  });
  const seen = load("seen", 0);
  const count = list.filter(r => r.alert).length + load("transactions").filter(t => t.id > seen).length;
  $("badge").textContent = count;
  $("badge").hidden = count === 0;
  if (!$("panel").hidden) drawPanel();
}

// Chưa đăng nhập trong lần mở này thì về trang đăng nhập
if (!sessionStorage.getItem("penny_login")) location.replace("dangnhap.html");
buildLayout();
tick();
setInterval(tick, 1000);
