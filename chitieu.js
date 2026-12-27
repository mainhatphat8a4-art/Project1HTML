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
        categoryGroup.hidden = type === "in"; // tiền thu thì ẩn danh mục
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