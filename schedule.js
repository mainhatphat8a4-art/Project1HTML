let seconds = 25 * 60;
let timer = null;

function updateTimer() {

    let minutes = Math.floor(seconds / 60);
    let remaining = seconds % 60;

    document.getElementById("time").innerText =
        String(minutes).padStart(2, "0") + ":" +
        String(remaining).padStart(2, "0");

    if (seconds > 0) {
        seconds--;
    } else {
        clearInterval(timer);
        timer = null;
        saveList("sessions", [...getList("sessions"), { at: new Date().toISOString() }]);

        document.getElementById("timer-status").innerText =
            "Hoàn thành phiên học!";
    }
}

function startTimer() {

    if (timer !== null) {
        return;
    }

    if (seconds === 0) {
        return;
    }

    document.getElementById("timer-status").innerText =
        "Đang tập trung";

    updateTimer();

    timer = setInterval(updateTimer, 1000);
}

function resetTimer() {

    clearInterval(timer);
    timer = null;

    seconds = 25 * 60;

    document.getElementById("time").innerText = "25:00";

    document.getElementById("timer-status").innerText =
        "Sẵn sàng tập trung";
}

// Các trang khác dùng cùng tên khóa "penny_..." để đọc chung dữ liệu
function getList(key) {
    try {
        return JSON.parse(localStorage.getItem("penny_" + key)) || [];
    } catch (e) {
        return [];
    }
}

function saveList(key, list) {
    localStorage.setItem("penny_" + key, JSON.stringify(list));
}

const days = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

function renderList(boxId, key, items, emptyText, describe) {
    const box = document.getElementById(boxId);
    box.replaceChildren();

    if (items.length === 0) {
        const p = document.createElement("p");
        p.textContent = emptyText;
        box.append(p);
        return;
    }

    items.forEach(item => {
        const [title, detail] = describe(item);
        const row = document.createElement("div");
        row.className = "list-item";
        const info = document.createElement("div");
        const b = document.createElement("b");
        b.textContent = title;
        const small = document.createElement("small");
        small.textContent = detail;
        info.append(b, small);
        const del = document.createElement("button");
        del.textContent = "Xóa";
        del.onclick = () => {
            saveList(key, getList(key).filter(x => x.id !== item.id));
            render();
        };
        row.append(info, del);
        box.append(row);
    });
}

function render() {
    const classes = getList("classes").sort((a, b) =>
        days.indexOf(a.day) - days.indexOf(b.day) || a.start.localeCompare(b.start));
    renderList("class-list", "classes", classes,
        "Chưa có môn học nào trong thời khóa biểu.",
        c => [c.name, `${c.day} · ${c.start} - ${c.end} · ${c.repeat}`]);

    const deadlines = getList("deadlines").sort((a, b) =>
        (a.date + a.time).localeCompare(b.date + b.time));
    renderList("deadline-list", "deadlines", deadlines,
        "Chưa có deadline nào. Thêm ở form phía trên nhé.",
        d => [d.title, `${d.type} · ${d.date.split("-").reverse().join("/")} lúc ${d.time} · ${d.remind}`]);
}

function handleAdd(formId, key, textField, check) {
    document.getElementById(formId).addEventListener("submit", event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.target));
        data[textField] = data[textField].trim();
        if (!data[textField]) return alert("Bạn chưa nhập nội dung.");
        const error = check(data);
        if (error) return alert(error);
        saveList(key, [...getList(key), { id: Date.now(), ...data }]);
        event.target.reset();
        render();
    });
}

handleAdd("class-form", "classes", "name",
    d => d.end <= d.start ? "Giờ kết thúc phải sau giờ bắt đầu." : "");
handleAdd("deadline-form", "deadlines", "title", () => "");

window.addEventListener("storage", render);
render();
// ===== THÊM MỚI: THÔNG BÁO, ĐẾM NGƯỢC, SÁNG / TỐI =====
(() => {
    const $ = id => document.getElementById(id);
    const read = (key, fallback = []) => {
        try { return JSON.parse(localStorage.getItem("penny_" + key)) || fallback; }
        catch (e) { return fallback; }
    };
    const write = (key, value) => localStorage.setItem("penny_" + key, JSON.stringify(value));
    const money = n => n.toLocaleString("vi-VN") + "đ";
    const describe = t => `Đã ghi ${t.type === "in" ? "tiền thu +" : "khoản chi -"}${money(t.amount)}`;
    let open = "";                 // bảng đang mở: "bell", "gear" hoặc ""
    let lastId = Math.max(0, ...read("transactions").map(t => t.id));

    // Đổi mili giây thành "2 ngày 03:15:09"
    function countdown(ms) {
        const s = Math.floor(ms / 1000);
        const d = Math.floor(s / 86400);
        const hms = [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
            .map(n => String(n).padStart(2, "0")).join(":");
        return (d ? d + " ngày " : "") + hms;
    }

    // Buổi học gần nhất chưa kết thúc
    function nextClass(c) {
        const week = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
        const once = c.repeat === "Không lặp lại";
        const start = new Date(once ? c.id : Date.now());
        start.setDate(start.getDate() + (week.indexOf(c.day) - start.getDay() + 7) % 7);
        const [h, m] = c.start.split(":");
        const [eh, em] = c.end.split(":");
        start.setHours(h, m, 0, 0);
        const end = new Date(start);
        end.setHours(eh, em, 0, 0);
        const passed = once ? end <= c.id : end <= Date.now();
        if (passed) {
            start.setDate(start.getDate() + 7);
            end.setDate(end.getDate() + 7);
        }
        return end > Date.now() ? { start, end } : null;
    }

    function reminders() {
        const now = Date.now();
        const list = [];
        read("deadlines").forEach(d => {
            const left = new Date(`${d.date}T${d.time}`) - now;
            const days = d.remind.includes("tuần") ? 7 : d.remind.includes("2 ngày") ? 2 : 1;
            list.push({
                key: "d" + d.id, order: left,
                title: `${d.type}: ${d.title}`,
                text: left > 0 ? "Còn " + countdown(left) : "Đã quá hạn",
                alert: left > 0 && left <= days * 86400000
            });
        });
        read("classes").forEach(c => {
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

    function add(tag, text, parent = $("panel")) {
        const el = document.createElement(tag);
        el.textContent = text;
        parent.append(el);
        return el;
    }

    function popup(title, text) {
        const box = add("div", title + (text ? " · " + text : ""), document.body);
        box.className = "toast";
        setTimeout(() => box.remove(), 4000);
        if (window.Notification && Notification.permission === "granted") {
            new Notification(title, { body: text });
        }
    }

    function drawBell(list) {
        $("panel").replaceChildren();
        add("h4", "Đếm ngược lịch học & deadline");
        list.forEach(r => {
            const row = add("div", "");
            add("b", r.title, row);
            add("small", r.text, row);
        });
        if (!list.length) add("p", "Chưa có lịch nào.");
        add("h4", "Giao dịch gần đây");
        const money5 = read("transactions").slice(-5).reverse();
        money5.forEach(t => add("div", describe(t)));
        if (!money5.length) add("p", "Chưa có giao dịch nào.");
    }

    function drawGear() {
        $("panel").replaceChildren();
        add("h4", "Cài đặt");
        const state = window.Notification ? Notification.permission : "unsupported";
        const labels = {
            default: "Bật thông báo trên máy",
            granted: "Đã bật thông báo trên máy",
            denied: "Trình duyệt đang chặn thông báo",
            unsupported: "Trình duyệt không hỗ trợ"
        };
        const button = add("button", labels[state]);
        button.disabled = state !== "default";
        button.onclick = () => Notification.requestPermission().then(drawGear);
    }

    function tick() {
        const list = reminders();
        const sent = read("notified");
        list.filter(r => r.alert && !sent.includes(r.key)).forEach(r => {
            popup(r.title, r.text);
            sent.push(r.key);
            write("notified", sent);
        });

        const transactions = read("transactions");
        transactions.filter(t => t.id > lastId).forEach(t => popup(describe(t), t.note));
        lastId = Math.max(lastId, ...transactions.map(t => t.id));

        const seen = read("seen", 0);
        const count = list.filter(r => r.alert).length + transactions.filter(t => t.id > seen).length;
        $("badge").textContent = count;
        $("badge").hidden = count === 0;
        if (open === "bell") drawBell(list);
    }

    function toggle(name) {
        open = open === name ? "" : name;
        $("panel").hidden = !open;
        if (open === "bell") write("seen", Date.now());
        if (open === "gear") drawGear();
        tick();
    }

    $("btn-bell").onclick = () => toggle("bell");
    $("btn-gear").onclick = () => toggle("gear");
    $("btn-theme").onclick = () => write("theme", document.body.classList.toggle("dark") ? "dark" : "light");
    document.body.classList.toggle("dark", read("theme", "light") === "dark");
    tick();
    setInterval(tick, 1000);
})();
// Tự tô sáng menu theo trang đang mở
const currentPage = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".menu-item").forEach(link => {
    link.classList.toggle("active", link.getAttribute("href") === currentPage);
});