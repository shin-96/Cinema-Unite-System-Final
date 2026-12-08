# Galaxy Cinema - Database Scripts

Thư mục này chứa các script gốc để khởi tạo và cấu hình cơ sở dữ liệu cho dự án Galaxy Cinema.

## Cấu trúc chuẩn

- **schema.sql**: Chứa toàn bộ cấu trúc CSDL (DDL). 
  - Bao gồm định nghĩa của 33 bảng, các khoá ngoại (Foreign Keys), Triggers, Events, và Views.
  - Chứa dữ liệu hệ thống (Roles, Permissions cơ bản).
- **seed_data.sql**: Chứa toàn bộ dữ liệu mẫu (DML).
  - Khởi tạo users mẫu, nhân viên (staff, manager), cinemas, halls, ghế ngồi, lịch chiếu, phim, bắp nước (inventory) v.v.
- **migrations/archive/**: Chứa các file migration cũ trong quá trình phát triển (để lưu lịch sử). Tất cả nội dung trong các migration này đã được tích hợp hoàn toàn vào schema.sql.

## Hướng dẫn cài đặt CSDL

### Cách 1: Chạy tự động (Khuyên dùng)
Tại thư mục ackend/, chạy lệnh:
`ash
php setup_database.php
`
Script này sẽ tự động xóa CSDL cũ, nạp schema.sql rồi đến seed_data.sql.

### Cách 2: Import thủ công (qua phpMyAdmin / MySQL CLI)
1. Import schema.sql vào database galaxy_cinema.
2. Import seed_data.sql vào database galaxy_cinema.

---
*Lưu ý: Không dùng lại các file dump_schema cũ (đã được dọn dẹp).*
