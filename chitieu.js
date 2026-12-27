const KEY = "penny_transactions";
const form = document.getElementById("transaction-form");
const tabs = document.querySelectorAll(".tab");
const filters = document.querySelectorAll(".filter button");
const categoryGroup = document.getElementById("category-group");

let type = "out";    // loại đang nhập: "in" = thu, "out" = chi
let filter = "all";  // nút lọc đang chọn: "all", "in", "out"

// ===== LƯU DỮ LIỆU =====
function getList() {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
        return [];
    }
}

function saveList(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
}

const money = n => n.toLocaleString("vi-VN") + "đ";

function today() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
}

// ===== CHUYỂN TIỀN THU / KHOẢN CHI =====
tabs.forEach(tab => {
    tab.onclick = () => {
        type = tab.dataset.type;
        tabs.forEach(t => t.classList.toggle("selected", t === tab));
        categoryGroup.style.display = type === "in" ? "none" : "";// tiền thu thì ẩn danh mục
    };
});

// ===== BA NÚT LỌC =====
filters.forEach(button => {
    button.onclick = () => {
        filter = button.dataset.filter;
        filters.forEach(b => b.classList.toggle("filter-active", b === button));
        render();
    };
});

// ===== THÊM GIAO DỊCH =====
form.addEventListener("submit", event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));

    const item = {
        id: Date.now(),
        type: type,
        amount: Number(data.amount),
        category: type === "out" ? data.category : "",
        note: data.note.trim(),
        date: data.date
    };
    saveList([...getList(), item]);

    form.reset();
    form.elements.date.value = today();
    render();
});

// ===== HIỂN THỊ =====
function render() {
    const list = getList();
    const sum = t => list.filter(x => x.type === t).reduce((s, x) => s + x.amount, 0);
    const totalIn = sum("in");
    const totalOut = sum("out");

    // Ba ô thống kê luôn tính trên tất cả giao dịch
    document.getElementById("balance").textContent = money(totalIn - totalOut);
    document.getElementById("total-in").textContent = money(totalIn);
    document.getElementById("total-out").textContent = money(totalOut);

    const shown = list
        .filter(x => filter === "all" || x.type === filter)
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

    const box = document.getElementById("history-list");
    box.replaceChildren();

    if (shown.length === 0) {
        const p = document.createElement("p");
        p.className = "empty";
        p.textContent = "Chưa có giao dịch nào.";
        box.append(p);
        return;
    }

    shown.forEach(x => {
        const row = document.createElement("div");
        row.className = "item " + x.type;

        const info = document.createElement("div");
        info.className = "item-info";
        const title = document.createElement("b");
        title.textContent = x.type === "in" ? "Tiền thu vào" : x.category;
        const detail = document.createElement("small");
        detail.textContent = x.date.split("-").reverse().join("/") + (x.note ? " · " + x.note : "");
        info.append(title, detail);

        const amount = document.createElement("strong");
        amount.textContent = (x.type === "in" ? "+" : "-") + money(x.amount);

        const del = document.createElement("button");
        del.type = "button";
        del.textContent = "Xóa";
        del.onclick = () => {
            if (!confirm("Xóa giao dịch này?")) return;
            saveList(getList().filter(i => i.id !== x.id));
            render();
        };

        row.append(info, amount, del);
        box.append(row);
    });
}

window.addEventListener("storage", render);
form.elements.date.value = today();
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