# Penny — Giao diện Ngân sách và Tiết kiệm

## Giới thiệu

Penny là website hỗ trợ sinh viên quản lí thời gian và chi tiêu. Trong phạm vi phần việc này, em thực hiện hai giao diện thuộc nhóm **Tiền bạc**:

- **Mục 05 — Ngân sách:** giúp người dùng đặt hạn mức chi tiêu theo từng danh mục trong tháng.
- **Mục 06 — Tiết kiệm:** giúp người dùng ghi lại kế hoạch tiền và tạo các mục tiêu tiết kiệm.

Hai giao diện được xây dựng theo bản thiết kế Figma, giữ nguyên bố cục, màu sắc, nội dung và hình ảnh. Thanh menu bên trái hiển thị đầy đủ các mục của website, trong đó hai mục **Ngân sách** và **Tiết kiệm** bấm được để chuyển qua lại giữa hai trang.

## Mục 05 — Ngân sách

Trang Ngân sách gồm hai thẻ nội dung:

1. **Đặt hạn mức chi tiêu tháng**
   - Người dùng chọn danh mục chi tiêu: Ăn uống, Đi lại, Học tập, Giải trí, Mua sắm, Nhà ở hoặc Khác.
   - Người dùng nhập số tiền hạn mức cho một tháng rồi bấm nút **Lưu hạn mức**.
   - Nếu nhập số tiền không hợp lệ, trang sẽ hiện thông báo nhắc nhập lại.
   - Nếu danh mục đã có hạn mức từ trước, số tiền mới sẽ thay thế số tiền cũ.

2. **Hạn mức tháng này**
   - Hiển thị danh sách các hạn mức đã đặt, gồm tên danh mục, số tiền còn lại, số tiền đã chi và thanh tiến độ.
   - Khi chưa đặt hạn mức nào, thẻ hiển thị dòng chữ: *“Chưa đặt hạn mức nào. Dùng form phía trên để đặt hạn mức đầu tiên.”*
   - Người dùng có thể bấm nút **✕** để xóa một hạn mức.

## Mục 06 — Tiết kiệm

Trang Tiết kiệm gồm ba thẻ nội dung:

1. **Kế hoạch tiền thông minh**
   - Giới thiệu cách tính số tiền có thể chi mỗi ngày: *(số dư – chi cố định còn phải trả) + số ngày đến ngày nhận tiền tiếp theo*.
   - Người dùng nhập ngày nhận tiền tiếp theo và số tiền chi cố định còn phải trả.

2. **Tạo mục tiêu tiết kiệm**
   - Người dùng nhập tên mục tiêu và số tiền đích, sau đó bấm nút **+ Tạo mục tiêu**.
   - Nếu chưa nhập đủ thông tin, trang sẽ hiện thông báo nhắc nhập lại.

3. **Mục tiêu của bạn**
   - Hiển thị danh sách các mục tiêu đã tạo, gồm số tiền đã để dành, số tiền đích, số tiền còn thiếu và thanh tiến độ theo phần trăm.
   - Khi chưa có mục tiêu nào, thẻ hiển thị dòng chữ: *“Chưa có mục tiêu nào.”*
   - Nút **+ Góp tiền** dùng để cộng thêm tiền vào mục tiêu; khi góp đủ số tiền đích, trang hiện thông báo chúc mừng.
   - Nút **Xóa** dùng để xóa một mục tiêu khỏi danh sách.

## Công nghệ sử dụng

- **HTML:** xây dựng nội dung và bố cục của hai giao diện.
- **CSS:** định dạng màu sắc, khoảng cách, thẻ nội dung, thanh menu và nút bấm theo bản thiết kế Figma.
- **JavaScript:** xử lí chuyển trang, lưu hạn mức, tạo mục tiêu, góp tiền, xóa dữ liệu và hiển thị danh sách.

## Cấu trúc thư mục

```text
penny-ngan-sach-tiet-kiem/
├── index.html   (nội dung hai giao diện Ngân sách và Tiết kiệm)
├── style.css    (định dạng giao diện)
├── script.js    (xử lí hoạt động)
├── penny.jpg    (hình ảnh logo)
└── README.md    (file giới thiệu này)
```

## Cách chạy

1. Để tất cả các file trong cùng một thư mục và không đổi tên file.
2. Mở file `index.html` bằng trình duyệt.
3. Bấm mục **Ngân sách** hoặc **Tiết kiệm** ở thanh menu bên trái để chuyển giữa hai giao diện.

## Lưu ý

Dữ liệu hạn mức và mục tiêu được lưu tạm trong lúc trang đang mở. Khi tải lại trang, dữ liệu đã nhập sẽ mất và hai danh sách trở về trạng thái trống ban đầu.
