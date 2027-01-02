// ===== Trang Cài đặt =====
// Chỉ đụng tới các khóa của Penny, không xóa dữ liệu của trang web khác
const pennyKeys = () => Object.keys(localStorage).filter(k => k.startsWith("penny_"));
const DATA_LISTS = ["transactions", "classes", "deadlines", "sessions", "budgets", "goals"];

$("logout").onclick = () => {
  sessionStorage.removeItem("penny_login");
  location.href = "dangnhap.html";
};

$("export").onclick = () => {
  const data = Object.fromEntries(pennyKeys().map(k => [k, localStorage.getItem(k)]));
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  h("a", { href: url, download: `penny-sao-luu-${isoDate()}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

$("import").onclick = () => $("file").click();
$("file").onchange = async () => {
  const file = $("file").files[0];
  $("file").value = "";
  if (!file) return;
  let entries;
  try {
    entries = Object.entries(JSON.parse(await file.text()));
    const valid = entries.length && entries.every(([key, value]) => {
      if (!key.startsWith("penny_")) return false;
      const parsed = JSON.parse(value);
      return !DATA_LISTS.includes(key.slice(6)) || Array.isArray(parsed);
    });
    if (!valid) throw new Error();
  } catch (e) {
    return alert("Đây không phải file sao lưu của Penny.");
  }
  if (!confirm("Dữ liệu hiện tại sẽ được thay bằng dữ liệu trong file. Tiếp tục?")) return;
  pennyKeys().forEach(k => localStorage.removeItem(k));
  entries.forEach(([key, value]) => localStorage.setItem(key, value));
  alert("Đã khôi phục dữ liệu.");
  location.reload();
};

$("report").onclick = async () => {
  const text = prompt("Mô tả lỗi bạn gặp:");
  if (!text || !text.trim()) return;
  const report = `[Penny - Báo lỗi ${viDate(isoDate())}]\n${text.trim()}\nTrình duyệt: ${navigator.userAgent}`;
  try {
    await navigator.clipboard.writeText(report);
    toast("Đã sao chép. Dán vào tin nhắn gửi nhóm phát triển.");
  } catch (e) {
    prompt("Hãy sao chép nội dung này:", report);
  }
};

$("wipe").onclick = () => {
  if (!confirm("Xóa toàn bộ dữ liệu Penny? Không thể hoàn tác.")) return;
  pennyKeys().forEach(k => localStorage.removeItem(k));
  location.href = "index.html";
};
