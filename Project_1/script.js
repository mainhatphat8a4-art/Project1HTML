const KEY = "penny_data";
let data = { daDangNhap: false, khoanChi: [], hanMucNgay: 0, mucTieu: null };

try {
    Object.assign(data, JSON.parse(localStorage.getItem(KEY)));
} catch (e) {
    console.warn("Không đọc được dữ liệu đã lưu", e);
}

function luu() {
    try {
        localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
        console.warn("Không lưu được dữ liệu", e);
    }
}

const $ = (selector) => document.querySelector(selector);

function dinhDangTien(so) {
    return so.toLocaleString("vi-VN") + "₫";
}

function chuoiNgay(d) {
    const thang = String(d.getMonth() + 1).padStart(2, "0");
    const ngay = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${thang}-${ngay}`;
}

const DANH_MUC = {
    "Ăn uống": ["ăn", "cơm", "phở", "bún", "mì", "bánh", "cà phê", "cafe", "trà sữa", "nước"],
    "Đi lại": ["xe", "xăng", "grab", "bus", "taxi"],
    "Học tập": ["sách", "vở", "bút", "photo", "in", "học phí"],
    "Giải trí": ["phim", "game", "karaoke", "du lịch"],
};

function timDanhMuc(ten) {
    const cau = ` ${ten.toLowerCase()} `;
    for (const [danhMuc, tuKhoa] of Object.entries(DANH_MUC)) {
        if (tuKhoa.some((tu) => cau.includes(` ${tu} `))) return danhMuc;
    }
    return "Khác";
}
function phanTich(cauNhap) {
    let cau = cauNhap.normalize("NFC").trim();
    const ngay = new Date();
    if (/hôm qua/i.test(cau)) {
        ngay.setDate(ngay.getDate() - 1);
        cau = cau.replace(/hôm qua/i, "");
    }
    cau = cau.replace(/hôm nay/i, "");

    const mau = /(\d+(?:[.,]\d+)*)(?:\s*(triệu|tr|nghìn|ngàn|k|vnd|đ|₫)(\d{1,3})?(?!\p{L}))?/giu;
    const cacSo = [...cau.matchAll(mau)];
    if (cacSo.length === 0) return null;

    const khop = cacSo.findLast((m) => m[2]) || cacSo[cacSo.length - 1];
    const [chuoi, phanSo, donVi = "", phanLe = ""] = khop;

    const coDauNghin = /^\d{1,3}([.,]\d{3})+$/.test(phanSo);
    let so = Number(coDauNghin ? phanSo.replace(/[.,]/g, "") : phanSo.replace(",", "."));

    const dv = donVi.toLowerCase();
    if (dv === "tr" || dv === "triệu") {
        so *= 1000000;
        if (phanLe) so += Number(phanLe.padEnd(3, "0")) * 1000;
    } else if (dv === "k" || dv === "nghìn" || dv === "ngàn") {
        so *= 1000;
    } else if (!dv && so < 1000) {
        so *= 1000;
    }

    so = Math.round(so);
    if (!so) return null;

    const ten = cau.replace(chuoi, "").replace(/\s+/g, " ").trim() || "Khoản chi";
    return { ten, soTien: so, danhMuc: timDanhMuc(ten), ngay: chuoiNgay(ngay) };
}

const oNhap = $("#nhap_chi");

function themKhoanChi(cauNhap) {
    const khoan = phanTich(cauNhap);
    if (!khoan) {
        alert("Bạn nhập thêm số tiền nhé, ví dụ: ăn trưa 35k");
        return;
    }
    data.khoanChi.push(khoan);
    luu();
    capNhat();
    oNhap.value = "";
    oNhap.placeholder = `Đã thêm: ${khoan.ten} · ${dinhDangTien(khoan.soTien)} · ${khoan.danhMuc}`;
}

$("#them").addEventListener("click", () => themKhoanChi(oNhap.value));

oNhap.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) themKhoanChi(oNhap.value);
});

document.querySelectorAll(".o_ls").forEach((nut) => {
    nut.addEventListener("click", () => themKhoanChi(nut.querySelector("p").textContent));
});

$("#o_ls_repeat").addEventListener("click", () => {
    const cuoi = data.khoanChi[data.khoanChi.length - 1];
    if (!cuoi) {
        alert("Chưa có khoản nào để lặp lại.");
        return;
    }
    data.khoanChi.push({ ...cuoi, ngay: chuoiNgay(new Date()) });
    luu();
    capNhat();
});

const MAU = {
    "Ăn uống": "#C97B2D",
    "Đi lại": "#5C3D1E",
    "Học tập": "#F0C060",
    "Giải trí": "#8A6D3B",
    "Khác": "#C9A86A",
};

function tong(danhSach) {
    return danhSach.reduce((s, k) => s + k.soTien, 0);
}

function capNhatNgay() {
    const now = new Date();
    const thu = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"][now.getDay()];
    const ngay = `${thu}, ngày ${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
    $("#title_info h2").textContent = `Chào Bạn! Hôm nay là ${ngay}`;
    $("#warning h2").textContent = `Bản tin sáng — ${ngay}`;
}

function capNhatBieuDo(khoanThangNay) {
    const vong = $("#vongtron");
    const chu = $("#khung_vong_tron p");
    const tongThang = tong(khoanThangNay);
    if (!tongThang) return;

    const theoDanhMuc = {};
    khoanThangNay.forEach((k) => {
        theoDanhMuc[k.danhMuc] = (theoDanhMuc[k.danhMuc] || 0) + k.soTien;
    });
    const xep = Object.entries(theoDanhMuc).sort((a, b) => b[1] - a[1]);

    let batDau = 0;
    const lat = xep.map(([ten, tien]) => {
        const ketThuc = batDau + (tien / tongThang) * 100;
        const doan = `${MAU[ten]} ${batDau}% ${ketThuc}%`;
        batDau = ketThuc;
        return doan;
    });

    const duc = "radial-gradient(circle, transparent 23px, black 24px)";
    Object.assign(vong.style, {
        width: "64px",
        height: "64px",
        flexShrink: "0",
        border: "none",
        background: `conic-gradient(${lat.join(", ")})`,
        maskImage: duc,
        webkitMaskImage: duc,
    });

    chu.style.whiteSpace = "pre-line";
    chu.textContent = xep
        .slice(0, 3)
        .map(([ten, tien]) => `${ten}: ${Math.round((tien / tongThang) * 100)}%`)
        .join("\n");
}

function capNhatMucTieu() {
    if (!data.mucTieu) return;
    const { ten, soTien } = data.mucTieu;
    $("#khung_tao_muc").parentElement.querySelector("h1").textContent =
        `${ten}: ${dinhDangTien(soTien)}`;
    $("#khung_tao_muc p").textContent = "Đổi mục tiêu";
}

function capNhat() {
    const homNay = chuoiNgay(new Date());
    const daChi = tong(data.khoanChi.filter((k) => k.ngay === homNay));
    const thangNay = data.khoanChi.filter((k) => k.ngay.startsWith(homNay.slice(0, 7)));

    $("#today h3").textContent = dinhDangTien(Math.max(data.hanMucNgay - daChi, 0));
    $("#today h4").textContent =
        `Hạn mức ngày ${dinhDangTien(data.hanMucNgay)} · đã chi hôm nay ${dinhDangTien(daChi)}`;
    $(".quanli:nth-child(2) h1").textContent = dinhDangTien(tong(thangNay));

    const vuot = data.hanMucNgay > 0 && daChi > data.hanMucNgay;
    $("#warning h4").textContent = vuot
        ? `Bạn đã tiêu vượt hạn mức ${dinhDangTien(daChi - data.hanMucNgay)}.`
        : "Không có cảnh báo nào. Mọi thứ đang ổn.";

    capNhatBieuDo(thangNay);
    capNhatMucTieu();
}

function hoiSoTien(cauHoi) {
    const traLoi = prompt(cauHoi);
    if (traLoi === null) return null;
    const kq = phanTich(traLoi);
    if (!kq) alert("Số tiền chưa đúng, ví dụ: 100k hoặc 2tr");
    return kq ? kq.soTien : null;
}

$("#today h4").style.cursor = "pointer";
$("#today h4").title = "Bấm để đặt hạn mức ngày";
$("#today h4").addEventListener("click", () => {
    const so = hoiSoTien("Hạn mức chi mỗi ngày? (vd: 100k)");
    if (so === null) return;
    data.hanMucNgay = so;
    luu();
    capNhat();
});

$("#khung_tao_muc").addEventListener("click", () => {
    const ten = prompt("Bạn muốn tiết kiệm để làm gì?");
    if (!ten || !ten.trim()) return;
    const soTien = hoiSoTien("Cần bao nhiêu tiền? (vd: 5tr)");
    if (soTien === null) return;
    data.mucTieu = { ten: ten.trim(), soTien };
    luu();
    capNhat();
});

function hienManHinh() {
    $(".background_logo").style.display = data.daDangNhap ? "none" : "flex";
    $(".background_tongquan").style.display = data.daDangNhap ? "flex" : "none";
}

$("#sign_in_gg").addEventListener("click", () => {
    data.daDangNhap = true;
    luu();
    hienManHinh();
});

$("#avt").title = "Đăng xuất";
$("#avt").addEventListener("click", () => {
    if (!confirm("Bạn muốn đăng xuất?")) return;
    data.daDangNhap = false;
    luu();
    hienManHinh();
});

hienManHinh();
capNhatNgay();
capNhat();