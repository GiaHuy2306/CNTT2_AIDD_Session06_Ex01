# Quy ước dự án

Các quyết định dưới đây tổng hợp từ trao đổi của nhóm và mockup (`docs/design/rooms.png`, `docs/design/my-bookings.png`) cho phần chưa có trong mã nguồn hiện tại. Mỗi mục đều kiểm tra được trực tiếp trên ứng dụng web.

1. **Điều hướng 3 màn hình:** Thanh đầu trang hiển thị tiêu đề `Đặt phòng họp` và 3 mục điều hướng: `Đặt phòng`, `Phòng họp`, `Lịch của tôi`.
2. **Màu thương hiệu `#b3121b`:** Tiêu đề ứng dụng, mục điều hướng đang chọn (kèm gạch chân) và các nút chính (`Đặt phòng`, `Đặt phòng này`) dùng màu `#b3121b`; nút `Hủy lịch` dùng viền và chữ `#b3121b` trên nền trắng.
3. **Định dạng ngày hiển thị `dd/mm/yyyy`:** Mọi ngày hiển thị cho người dùng (như bộ chọn ngày ở `Phòng họp`, ngày trên thẻ ở `Lịch của tôi`) viết dạng `ngày/tháng/năm` (ví dụ `14/12/2026`), trong khi dữ liệu gửi/lưu vẫn giữ `YYYY-MM-DD`.
4. **Danh sách dạng thẻ, không dùng bảng:** Các danh sách trên `Phòng họp` và `Lịch của tôi` trình bày bằng thẻ (card), không dùng `<table>`, hiển thị gọn trên màn hình điện thoại.
5. **Màn hình `Phòng họp`:** Có bộ chọn ngày; mỗi thẻ phòng hiển thị tên phòng, sức chứa (`Sức chứa: X người`), các khung giờ đang đặt trong ngày đó (`HH:MM–HH:MM đã đặt`, không tính lịch đã hủy) hoặc `Còn trống cả ngày`, và nút `Đặt phòng này` để chuyển sang `Đặt phòng` với phòng và ngày được chọn sẵn.
6. **Màn hình `Lịch của tôi`:** Không làm đăng nhập, chỉ hiển thị các lịch của người dùng thử `Nam`. Mỗi thẻ hiển thị tiêu đề cuộc họp, tên phòng, ngày và giờ (`dd/mm/yyyy · HH:MM–HH:MM`), kèm nhãn trạng thái (`Đã đặt` hoặc `Đã hủy`).
7. **Hủy lịch bằng đổi trạng thái, không xóa:** Khi hủy lịch, chỉ đổi trạng thái bản ghi sang đã hủy thay vì xóa dòng; thẻ chuyển sang nhãn `Đã hủy` và ẩn nút `Hủy lịch`, đồng thời khung giờ đó được giải phóng trên `Phòng họp` và khi đặt lịch mới.
8. **Xác nhận trước khi hủy:** Bấm `Hủy lịch` phải hỏi xác nhận lại người dùng; chỉ đổi trạng thái khi người dùng đồng ý.
9. **Không quản lý phòng và thông báo tiếng Việt:** Không thêm chức năng hay giao diện thêm, sửa, xóa phòng họp; mọi nhãn, thông báo và lỗi hiển thị cho người dùng đều bằng tiếng Việt.
10. **Không chép dữ liệu giả từ mockup:** Không đưa nội dung minh họa trong ảnh thiết kế (như `"Ôn tập sprint"`) vào dữ liệu mẫu hay mã nguồn; ứng dụng chỉ hiển thị dữ liệu từ API/CSDL.
