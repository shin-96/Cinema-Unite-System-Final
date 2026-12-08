# Cinema-Unite-System-Final

Hệ thống đặt vé và quản lý rạp chiếu phim — đồ án học phần Quản lý dự án phần mềm (841111), Nhóm 1, Trường Đại học Sài Gòn.

Repo này là bản nộp ngày 11/12/2026, lấy nguyên trạng từ nhánh `shin_12_8` (commit `ec95296`, cập nhật từ nhánh `Thành-Tài`) của repo gốc Cinema-Unite-System.

## Công nghệ

- Frontend: React 18, TypeScript, Vite (thư mục `source-code/galaxy-cinema-hub-main`)
- Backend: PHP thuần theo mô hình MVC tùy biến, REST API, MySQL qua PDO (thư mục `backend`)
- Thời gian thực: Pusher (giữ ghế), thanh toán Sandbox MoMo / VNPay / SePay test
- Triển khai: Docker, AWS EC2

## Chạy thử

Xem `HUONG_DAN_CHAY_DU_AN.md` và `QUICK_START.md`. Khởi tạo CSDL bằng `backend/setup_database.php` (script dùng `backend/database/dump_schema.sql`).

## Lưu ý về khóa và mật khẩu

Trước khi công khai repo, nhóm đã thay toàn bộ khóa/mật khẩu thật trong code (JWT secret, mật khẩu SMTP, khóa MoMo/VNPay, khóa API bản đồ và Gemini...) bằng giá trị mẫu dạng `YOUR_..._HERE`. Muốn chạy thật, hãy điền lại khóa của bạn vào `backend/config/Config.php` và các file `.env` theo mẫu `.env.example`.

Dữ liệu trong các file dump/seed SQL là dữ liệu demo phục vụ học tập.
