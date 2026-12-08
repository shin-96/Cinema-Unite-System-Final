# Báo cáo sự cố ghế

## Sử dụng

- Staff: `/staff/seat-incidents`. Chọn phòng và ghế tại rạp được phân công, nhập mô tả, bấm **Kiểm tra và gửi báo cáo**, sau đó **Xác nhận và gửi admin**.
- Admin: `/admin/seat-incidents`. Xem báo cáo và duyệt, từ chối hoặc xác nhận đã sửa xong. Chuông thông báo nhận thông báo mới; danh sách tự cập nhật mỗi 15 giây.
- Staff phải có phân công trong `cinema_staff`. Tài khoản chưa được phân công sẽ thấy hướng dẫn liên hệ quản lý.

| Trạng thái báo cáo | Ghế | Sức chứa phòng (`total_seats`) |
| --- | --- | --- |
| Pending | Khóa tạm, không cho giữ/đặt vé mới | Chưa trừ |
| Approved | Khóa chính thức | Trừ đúng 1 khi duyệt |
| Rejected | Mở lại | Không đổi |
| Resolved | Mở lại sau sửa chữa | Cộng lại đúng 1 |

`active_seats` phản ánh ghế thực sự hoạt động nên giảm ngay từ lúc khóa tạm. `seats.status = Broken` được dùng cho cả hai giai đoạn khóa; bảng `seat_incidents` phân biệt khóa tạm/chính thức và lưu người báo cáo, người xử lý, ghi chú, thời gian.

Các thao tác chạy trong transaction và khóa hàng để tránh báo cáo/duyệt trùng. Nhân viên chỉ thao tác trong rạp được phân công; chỉ Admin được duyệt. Không sửa sức chứa hoặc ghi đè sơ đồ phòng khi còn sự cố chưa xử lý xong. Lịch sử sự cố được giữ lại.

Vé đã bán không bị tự hủy. Báo cáo hiển thị số vé bị ảnh hưởng ở các suất chưa kết thúc; nhân viên cần xử lý đổi ghế/hoàn tiền theo nghiệp vụ hiện có. Booking đang chờ chứa ghế hỏng sẽ không được xác nhận bán vé. Chưa bổ sung luồng tự động đổi vé hoặc hoàn tiền từ cổng thanh toán.

## Cài đặt

Chạy migration trước khi dùng phiên bản này (đã chạy trên máy local hiện tại):

```powershell
C:\xampp\mysql\bin\mysql.exe -u root galaxy_cinema -e "source backend/database/migrations/add_seat_incidents.sql"
```

Thay thông tin kết nối theo môi trường; migration chỉ thêm bảng, không xóa dữ liệu hiện có.

## Kiểm thử

Từ thư mục gốc:

```powershell
php backend/tests/seat_incidents_test.php
php backend/tests/seat_incidents_http_test.php
cd source-code/galaxy-cinema-hub-main
npm.cmd test -- src/pages/SeatIncidentsPage.test.tsx
npm.cmd exec -- tsc --noEmit -p tsconfig.app.json
npm.cmd run build
```

Test model dùng database tạm `cinema_incident_test_<random>`, chỉ sao chép cấu trúc và tự xóa sau test; cần quyền tạo/xóa database. Test HTTP cần backend ở cổng 8000, tài khoản Active của các vai trò Admin/Staff/Member và một staff đã được gán rạp. Test HTTP chỉ đọc và gửi các yêu cầu bị từ chối, không sửa ghế thật.
