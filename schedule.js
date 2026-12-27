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