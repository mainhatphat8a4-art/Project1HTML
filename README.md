# Penny — Quản lí thời gian và chi tiêu cho sinh viên

## Cách chạy
Giải nén, để các file trong cùng một thư mục, mở `index.html` bằng trình duyệt. Mỗi lần mở web sẽ hiện trang đăng nhập trước.
Muốn có logo: chép ảnh `penny.jpg` vào cùng thư mục (chưa có thì hiện chữ P).

Icon nằm trong thư mục `icons/`.

## Các trang

| Trang | File | Chức năng |
|---|---|---|
| Tổng quan | `index.html`, `tongquan.js` | Số dư, mức chi mỗi ngày, giờ học hôm nay, nhập nhanh có Hoàn tác |
| Lịch học & Pomodoro | `schedule.html`, `schedule.js` | Đồng hồ 25/5 phút, thời khóa biểu, deadline, nhắc lịch |
| Chi tiêu | `chitieu.html`, `chitieu.js` | Ghi thu chi, lọc, xóa |
| Ngân sách | `ngansach.html`, `ngansach.js` | Hạn mức theo danh mục, tự tính số đã chi trong tháng |
| Tiết kiệm | `tietkiem.html`, `tietkiem.js` | Kế hoạch tiền, mục tiêu tiết kiệm |
| Thống kê | `thongke.html`, `thongke.js` | Thu chi 6 tháng, giờ học trong tuần |
| Cài đặt | `caidat.html`, `caidat.js` | Đăng xuất, sao lưu, khôi phục, báo lỗi, đặt lại |
| Đăng nhập | `dangnhap.html` | Nhập tên để vào web |

Dùng chung: `style.css` (giao diện, sáng/tối) và `common.js` (menu, lưu dữ liệu, thông báo).

## Lưu ý
- Dữ liệu lưu bằng `localStorage` trên trình duyệt đang dùng, tải lại trang không mất.
- Đăng nhập chỉ để hiển thị tên, không phải bảo mật bằng mật khẩu.
- Thông báo và nhắc lịch chỉ hoạt động khi đang mở một trang Penny.
- Tiền góp vào mục tiêu tiết kiệm được theo dõi riêng, không trừ vào số dư.
