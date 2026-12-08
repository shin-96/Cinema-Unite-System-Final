-- Read Vietnamese seed text as UTF-8 regardless of the SQL client default.
SET NAMES utf8mb4;

-- ============================================================================
-- Galaxy Cinema - Full Database
-- Tệp tổng hợp tự chạy: cấu trúc CSDL + dữ liệu mẫu
-- Nguồn: schema.sql, sau đó seed_data.sql
-- ============================================================================

-- ============================================================================
-- PHẦN 1: CẤU TRÚC CƠ SỞ DỮ LIỆU
-- ============================================================================
-- ============================================
-- Galaxy Cinema Database Schema
-- Theo ERD đã cập nhật (Đã thêm SEAT_HOLDS, LOYALTY_HISTORY, USER_VOUCHERS, CINEMA_CONCESSION_INVENTORY)
-- ============================================

-- XÓA DATABASE CŨ (NẾU CÓ)
DROP DATABASE IF EXISTS galaxy_cinema;

-- TẠO DATABASE MỚI
CREATE DATABASE galaxy_cinema CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- SỬ DỤNG DATABASE
USE galaxy_cinema;

-- ============================================
-- NHÓM 1: NGƯỜI DÙNG, ĐỊNH DANH & LOYALTY
-- ============================================

-- Bảng Vai Trò
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE COMMENT 'Guest/Member/Staff/Manager/Admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Quyền Hạn Hệ Thống
CREATE TABLE permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE COMMENT 'Tên permission (vd: movies.create, users.delete)',
    display_name VARCHAR(255) NOT NULL COMMENT 'Tên hiển thị',
    description TEXT COMMENT 'Mô tả chi tiết',
    module VARCHAR(50) NOT NULL COMMENT 'Module/nhóm (movies, users, bookings, etc)',
    is_active TINYINT NOT NULL DEFAULT 1 COMMENT 'Trạng thái: 1=Hoạt động, 0=Đã khóa',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_module (module)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Mapping giữa Role và Permission
CREATE TABLE role_permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_role_permission (role_id, permission_id),
    INDEX idx_role (role_id),
    INDEX idx_permission (permission_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Hạng Thành Viên
CREATE TABLE memberships (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rank_name VARCHAR(50) NOT NULL UNIQUE COMMENT 'Bronze/Silver/Gold/Platinum',
    min_points_required INT NOT NULL DEFAULT 0,
    discount_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT 'Tỷ lệ giảm giá (%)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Người Dùng
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role_id INT NOT NULL DEFAULT 2 COMMENT 'Default: Member',
    status ENUM('Active', 'Banned') DEFAULT 'Active',
    current_points INT NOT NULL DEFAULT 0 COMMENT 'Tổng điểm loyalty hiện tại',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT,
    INDEX idx_email (email),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Hồ Sơ Người Dùng
CREATE TABLE user_profiles (
    user_id INT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    dob DATE COMMENT 'Ngày sinh để kiểm tra tuổi & tự động voucher sinh nhật',
    avatar VARCHAR(500),
    membership_id INT DEFAULT 1 COMMENT 'Default: Bronze',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (membership_id) REFERENCES memberships(id) ON DELETE SET NULL,
    INDEX idx_dob (dob),
    INDEX idx_membership (membership_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Lịch Sử Tích Điểm (MỚI - Audit Trail)
CREATE TABLE loyalty_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    points_change INT NOT NULL COMMENT '+ (Earn) hoặc - (Redeem)',
    type ENUM('PURCHASE', 'REDEEM', 'EVENT', 'ADMIN_ADJUST') NOT NULL,
    description TEXT,
    related_booking_id INT NULL COMMENT 'Nếu liên quan đến booking',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_type (user_id, type),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Khách Hàng Vãng Lai (POS)
CREATE TABLE pos_customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(20) UNIQUE NOT NULL COMMENT 'Số điện thoại khách',
    name VARCHAR(255) COMMENT 'Tên khách (tuỳ chọn)',
    guest_customer_code VARCHAR(50) UNIQUE COMMENT 'Mã khách vãng lai (GUEST-...)',
    total_bookings INT DEFAULT 0 COMMENT 'Số lần mua vé',
    first_visit_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by_staff_id INT NULL COMMENT 'Staff tạo bản ghi này',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by_staff_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_phone (phone),
    INDEX idx_guest_code (guest_customer_code),
    INDEX idx_first_visit (first_visit_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- NHÓM 2: PHIM & HẠ TẦNG RẠP
-- ============================================

-- Bảng Phim
CREATE TABLE movies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    duration_minutes INT NOT NULL,
    age_rating ENUM('P', 'K', 'T13', 'T16', 'T18', 'C') NOT NULL COMMENT 'Phân loại độ tuổi VN',
    origin ENUM('Vietnam', 'International') NOT NULL,
    poster_url VARCHAR(500),
    trailer_url VARCHAR(500),
    description TEXT,
    director VARCHAR(255) NULL COMMENT 'Movie director(s)',
    cast TEXT NULL COMMENT 'Movie cast (comma-separated names)',
    release_date DATE,
    status ENUM('Coming Soon', 'Now Showing', 'Ended') DEFAULT 'Coming Soon',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_origin (origin),
    INDEX idx_release_date (release_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Thể Loại
CREATE TABLE genres (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Phim - Thể Loại (Many-to-Many)
CREATE TABLE movie_genres (
    movie_id INT NOT NULL,
    genre_id INT NOT NULL,
    PRIMARY KEY (movie_id, genre_id),
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
    FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Poster Trang Chủ (Hero Banner)
CREATE TABLE home_posters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NULL COMMENT 'Tên chiến dịch/banner (tùy chọn)',
    image_url VARCHAR(500) NOT NULL COMMENT 'Đường dẫn ảnh đã upload lên Cloudinary',
    target_url VARCHAR(500) NULL COMMENT 'Link điều hướng khi user click',
    display_order INT DEFAULT 0 COMMENT 'Thứ tự ưu tiên hiển thị (số lớn hiển thị trước hoặc sau tùy chuẩn)',
    is_active BOOLEAN DEFAULT TRUE COMMENT 'Mở/tắt banner',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active_order (is_active, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Cụm Rạp
CREATE TABLE cinemas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    street VARCHAR(255) DEFAULT NULL COMMENT 'Địa chỉ chi tiết',
    district VARCHAR(100) DEFAULT NULL COMMENT 'Quận/Huyện',
    city VARCHAR(100) DEFAULT NULL COMMENT 'Thành phố/Tỉnh',
    lat DECIMAL(10, 8) DEFAULT NULL COMMENT 'Vĩ độ',
    lng DECIMAL(11, 8) DEFAULT NULL COMMENT 'Kinh độ',
    hotline VARCHAR(20) DEFAULT NULL COMMENT 'Số hotline của rạp',
    status ENUM('active', 'maintenance', 'closed') DEFAULT 'active' COMMENT 'Trạng thái hoạt động',
    manager_id INT NULL COMMENT 'FK -> users (role Manager)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_manager (manager_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Liên Kết Nhân Viên ↔ Rạp
-- Manager được gán qua cinemas.manager_id (1 manager/rạp)
-- Staff (role_id=3) được gán qua bảng này (nhiều staff/rạp)
CREATE TABLE cinema_staff (
    cinema_id  INT NOT NULL,
    user_id    INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT NOW(),
    PRIMARY KEY (cinema_id, user_id),
    CONSTRAINT fk_cs_cinema FOREIGN KEY (cinema_id) REFERENCES cinemas(id) ON DELETE CASCADE,
    CONSTRAINT fk_cs_user   FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
    INDEX idx_cs_cinema (cinema_id),
    INDEX idx_cs_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Phòng Chiếu
CREATE TABLE cinema_halls (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cinema_id INT NOT NULL,
    name VARCHAR(100) NOT NULL COMMENT 'Room 1/IMAX/4DX',
    total_seats INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cinema_id) REFERENCES cinemas(id) ON DELETE CASCADE,
    INDEX idx_cinema (cinema_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Loại Ghế
CREATE TABLE seat_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE COMMENT 'Standard/VIP/Sweetbox',
    price_multiplier DECIMAL(3,2) NOT NULL DEFAULT 1.00 COMMENT 'Hệ số nhân giá',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Ghế Ngồi
CREATE TABLE seats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cinema_hall_id INT NOT NULL,
    row_code VARCHAR(5) NOT NULL COMMENT 'A/B/C/D',
    number INT NOT NULL COMMENT 'Số ghế trong hàng',
    seat_type_id INT NOT NULL,
    status ENUM('Active', 'Broken', 'Inactive') DEFAULT 'Active' COMMENT 'Active: Hoạt động, Broken: Hỏng, Inactive: Khu vực không ngồi',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cinema_hall_id) REFERENCES cinema_halls(id) ON DELETE CASCADE,
    FOREIGN KEY (seat_type_id) REFERENCES seat_types(id) ON DELETE RESTRICT,
    UNIQUE KEY unique_seat (cinema_hall_id, row_code, number),
    INDEX idx_hall_status (cinema_hall_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- NHÓM 3: LỊCH CHIẾU & ĐẶT VÉ
-- ============================================

-- Bảng Lịch Chiếu
CREATE TABLE showtimes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    movie_id INT NOT NULL,
    cinema_hall_id INT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL COMMENT 'Thời gian kết thúc (start_time + duration + cleanup)',
    base_price DECIMAL(10,2) NOT NULL DEFAULT 90000 COMMENT 'Giá vé cơ sở',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
    FOREIGN KEY (cinema_hall_id) REFERENCES cinema_halls(id) ON DELETE CASCADE,
    INDEX idx_movie_time (movie_id, start_time),
    INDEX idx_hall_time (cinema_hall_id, start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Giữ Ghế Tạm Thời
CREATE TABLE seat_holds (
    id INT AUTO_INCREMENT PRIMARY KEY,
    showtime_id INT NOT NULL,
    seat_id INT NOT NULL,
    user_id INT NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_showtime_seat (showtime_id, seat_id),
    KEY idx_expires (expires_at),
    KEY idx_user (user_id, showtime_id),
    FOREIGN KEY (showtime_id) REFERENCES showtimes(id) ON DELETE CASCADE,
    FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Quy Tắc Giá
CREATE TABLE pricing_rules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    condition_type VARCHAR(100) NOT NULL COMMENT 'Weekend/Before10AM/Holiday',
    adjustment_amount DECIMAL(10,2) NOT NULL COMMENT 'Số tiền tăng/giảm',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Khuyến Mãi
CREATE TABLE promotions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Mã public',
    description TEXT,
    discount_amount DECIMAL(10,2) NOT NULL COMMENT 'Số tiền giảm cố định hoặc %',
    discount_type ENUM('FIXED', 'PERCENT') DEFAULT 'FIXED',
    min_order_value DECIMAL(10,2) DEFAULT 0 COMMENT 'Giá trị đơn hàng tối thiểu',
    max_discount DECIMAL(10,2) DEFAULT NULL COMMENT 'Số tiền giảm tối đa (chỉ áp dụng cho loại PERCENT)',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_auto_apply BOOLEAN DEFAULT FALSE COMMENT 'True cho sinh nhật/sự kiện hệ thống',
    usage_limit INT DEFAULT NULL COMMENT 'Giới hạn số lần dùng (NULL = unlimited)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_code (code),
    INDEX idx_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Kho Voucher Người Dùng (MỚI)
CREATE TABLE user_vouchers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    promotion_id INT NOT NULL,
    code VARCHAR(50) NULL COMMENT 'Mã cụ thể cho user (nếu cần)',
    status ENUM('ACTIVE', 'USED', 'EXPIRED') DEFAULT 'ACTIVE',
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    used_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (promotion_id) REFERENCES promotions(id) ON DELETE CASCADE,
    INDEX idx_user_status (user_id, status),
    INDEX idx_promotion (promotion_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Đơn Đặt Vé
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL COMMENT 'FK -> users nếu user đã đăng nhập, NULL nếu khách vãng lai',
    guest_customer_id INT NULL COMMENT 'FK -> pos_customers nếu khách vãng lai, NULL nếu user đã đăng nhập',
    showtime_id INT NOT NULL,
    booking_code VARCHAR(20) UNIQUE NOT NULL COMMENT 'Mã đặt vé duy nhất (GXY-YYYY-XXXXX)',
    user_voucher_id INT NULL COMMENT 'FK -> user_vouchers nếu dùng voucher',
    total_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    final_price DECIMAL(10,2) NOT NULL,
    status ENUM('Pending', 'Paid', 'Cancelled', 'Expired') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (guest_customer_id) REFERENCES pos_customers(id) ON DELETE CASCADE,
    FOREIGN KEY (showtime_id) REFERENCES showtimes(id) ON DELETE RESTRICT,
    FOREIGN KEY (user_voucher_id) REFERENCES user_vouchers(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_guest_customer (guest_customer_id),
    INDEX idx_showtime (showtime_id),
    INDEX idx_status (status),
    INDEX idx_created (created_at),
    INDEX idx_booking_code (booking_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Vé Xem Phim (CẬP NHẬT - Tích hợp logic HOLDING)
CREATE TABLE tickets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    seat_id INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    ticket_code VARCHAR(50) NOT NULL UNIQUE COMMENT 'QR Code unique',
    status ENUM('HOLDING', 'SOLD', 'USED', 'REFUNDED') DEFAULT 'HOLDING' COMMENT 'HOLDING = đang giữ chỗ',
    hold_expires_at DATETIME NULL COMMENT 'Thời gian hết hạn giữ ghế (10 phút)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE RESTRICT,
    INDEX idx_booking (booking_id),
    INDEX idx_seat_status (seat_id, status),
    INDEX idx_ticket_code (ticket_code),
    INDEX idx_hold_expires (hold_expires_at, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Lịch Sử Duyệt Vé Tại Cổng
CREATE TABLE ticket_scan_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    ticket_code_input VARCHAR(50) NOT NULL,
    scanned_by_user_id INT NULL COMMENT 'User staff duyệt vào cổng',
    scan_result ENUM('APPROVED') NOT NULL DEFAULT 'APPROVED',
    note VARCHAR(255) NULL,
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (scanned_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_booking_scan_time (booking_id, scanned_at),
    INDEX idx_scanned_by (scanned_by_user_id),
    INDEX idx_ticket_code_input (ticket_code_input)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Bắp Nước
CREATE TABLE concessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(500),
    category VARCHAR(100) COMMENT 'Popcorn/Drink/Combo',
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Tồn Kho Bắp Nước Theo Rạp
CREATE TABLE cinema_concession_inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cinema_id INT NOT NULL,
    concession_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_cinema_concession (cinema_id, concession_id),
    CONSTRAINT fk_cci_cinema FOREIGN KEY (cinema_id) REFERENCES cinemas(id) ON DELETE CASCADE,
    CONSTRAINT fk_cci_concession FOREIGN KEY (concession_id) REFERENCES concessions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Khởi tạo tồn kho mặc định cho tất cả rạp x sản phẩm hiện có
INSERT INTO cinema_concession_inventory (cinema_id, concession_id, quantity)
SELECT c.id, co.id, 100
FROM cinemas c
CROSS JOIN concessions co;

-- Bảng Chi Tiết Bắp Nước trong Booking
CREATE TABLE booking_concessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    concession_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    price DECIMAL(10,2) NOT NULL COMMENT 'Giá tại thời điểm đặt',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (concession_id) REFERENCES concessions(id) ON DELETE RESTRICT,
    INDEX idx_booking (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- NHÓM 4: HỆ THỐNG & TƯƠNG TÁC
-- ============================================

-- Bảng Giao Dịch
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    payment_method VARCHAR(50) NOT NULL COMMENT 'Momo/Card/Cash',
    amount DECIMAL(10,2) NOT NULL,
    transaction_code VARCHAR(100) UNIQUE,
    status ENUM('Pending', 'Success', 'Failed') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    INDEX idx_booking (booking_id),
    INDEX idx_status (status),
    INDEX idx_transaction_code (transaction_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Đánh Giá
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    movie_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending' COMMENT 'Review moderation status',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_movie (user_id, movie_id),
    INDEX idx_movie_rating (movie_id, rating),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Thông Báo
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) COMMENT 'BOOKING/PROMOTION/SYSTEM',
    target_audience ENUM('ALL', 'GUEST', 'USER', 'STAFF', 'ADMIN') NOT NULL DEFAULT 'ALL' COMMENT 'Nhóm nhận thông báo',
    target_user_id INT NULL COMMENT 'Chỉ định user nhận riêng (nếu có)',
    status ENUM('SCHEDULED', 'SENT', 'CANCELLED') NOT NULL DEFAULT 'SENT' COMMENT 'Trạng thái gửi thông báo',
    scheduled_at DATETIME NULL COMMENT 'Thời điểm hẹn gửi',
    sent_at DATETIME NULL COMMENT 'Thời điểm đã phát hành',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by INT NULL COMMENT 'Admin/Manager tạo thông báo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (target_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_target (target_audience),
    INDEX idx_target_user (target_user_id),
    INDEX idx_type_target (type, target_audience),
    INDEX idx_status_schedule (status, scheduled_at),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Theo Dõi Trạng Thái Đọc Thông Báo
CREATE TABLE notification_reads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    notification_id INT NOT NULL,
    user_id INT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT TRUE,
    read_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uq_notification_user (notification_id, user_id),
    INDEX idx_user_read (user_id, is_read),
    INDEX idx_notification (notification_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng Cấu Hình Hệ Thống
CREATE TABLE system_configs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL UNIQUE COMMENT 'e.g., min_vietnamese_movie_rate',
    config_value TEXT NOT NULL COMMENT 'e.g., 15',
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- DỮ LIỆU MẶC ĐỊNH: ROLES, MEMBERSHIPS, PERMISSIONS
-- ============================================

INSERT INTO roles (id, name) VALUES
(1, 'Guest'),
(2, 'Member'),
(3, 'Staff'),
(4, 'Manager'),
(5, 'Admin');

INSERT INTO memberships (id, rank_name, min_points_required, discount_rate) VALUES
(1, 'Bronze', 0, 0.00),
(2, 'Silver', 1000, 3.00),
(3, 'Gold', 3000, 5.00),
(4, 'Platinum', 7000, 8.00);

-- MODULE: MOVIES
INSERT INTO permissions (name, display_name, description, module) VALUES
('movies.view', 'Xem danh sách phim', 'Xem danh sách và chi tiết phim', 'movies'),
('movies.create', 'Tạo phim', 'Thêm phim mới vào hệ thống', 'movies'),
('movies.update', 'Cập nhật phim', 'Chỉnh sửa thông tin phim', 'movies'),
('movies.delete', 'Xóa phim', 'Xóa phim khỏi hệ thống', 'movies'),
('movies.upload_poster', 'Upload poster', 'Upload/thay đổi poster phim', 'movies'),
('movies.import', 'Import phim hàng loạt', 'Import nhiều phim cùng lúc', 'movies');

-- MODULE: USERS
INSERT INTO permissions (name, display_name, description, module) VALUES
('users.view_all', 'Xem tất cả users', 'Xem danh sách tất cả người dùng', 'users'),
('users.create', 'Tạo user', 'Tạo tài khoản người dùng mới', 'users'),
('users.update_all', 'Cập nhật tất cả users', 'Chỉnh sửa thông tin bất kỳ user nào', 'users'),
('users.delete', 'Xóa user', 'Xóa tài khoản người dùng', 'users'),
('users.change_role', 'Thay đổi role', 'Thay đổi vai trò của user', 'users'),
('users.view_own', 'Xem profile cá nhân', 'Xem và chỉnh sửa profile của chính mình', 'users');

-- MODULE: CINEMAS
INSERT INTO permissions (name, display_name, description, module) VALUES
('cinemas.view', 'Xem danh sách rạp', 'Xem thông tin các rạp chiếu', 'cinemas'),
('cinemas.create', 'Tạo rạp', 'Thêm rạp chiếu mới', 'cinemas'),
('cinemas.update', 'Cập nhật rạp', 'Chỉnh sửa thông tin rạp', 'cinemas'),
('cinemas.delete', 'Xóa rạp', 'Xóa rạp khỏi hệ thống', 'cinemas');

-- MODULE: HALLS
INSERT INTO permissions (name, display_name, description, module) VALUES
('halls.view', 'Xem phòng chiếu', 'Xem thông tin phòng chiếu', 'halls'),
('halls.create', 'Tạo phòng chiếu', 'Thêm phòng chiếu mới', 'halls'),
('halls.update', 'Cập nhật phòng chiếu', 'Chỉnh sửa thông tin phòng', 'halls'),
('halls.delete', 'Xóa phòng chiếu', 'Xóa phòng chiếu', 'halls'),
('halls.manage_layout', 'Quản lý layout ghế', 'Thiết lập sơ đồ ghế ngồi', 'halls');

-- MODULE: SHOWTIMES
INSERT INTO permissions (name, display_name, description, module) VALUES
('showtimes.view', 'Xem suất chiếu', 'Xem lịch chiếu phim', 'showtimes'),
('showtimes.create', 'Tạo suất chiếu', 'Thêm suất chiếu mới', 'showtimes'),
('showtimes.update', 'Cập nhật suất chiếu', 'Chỉnh sửa lịch chiếu', 'showtimes'),
('showtimes.delete', 'Xóa suất chiếu', 'Xóa suất chiếu', 'showtimes'),
('showtimes.auto_generate', 'Tự động tạo suất chiếu', 'Tạo lịch chiếu tự động', 'showtimes');

-- MODULE: BOOKINGS
INSERT INTO permissions (name, display_name, description, module) VALUES
('bookings.view_own', 'Xem booking cá nhân', 'Xem các booking của chính mình', 'bookings'),
('bookings.view_all', 'Xem tất cả bookings', 'Xem tất cả bookings trong hệ thống', 'bookings'),
('bookings.create', 'Tạo booking', 'Đặt vé mới', 'bookings'),
('bookings.update', 'Cập nhật booking', 'Chỉnh sửa booking', 'bookings'),
('bookings.cancel', 'Hủy booking', 'Hủy đặt vé', 'bookings'),
('bookings.refund', 'Hoàn tiền', 'Hoàn tiền cho booking', 'bookings'),
('bookings.pos', 'Bán vé POS', 'Bán vé tại quầy', 'bookings');

-- MODULE: TICKETS
INSERT INTO permissions (name, display_name, description, module) VALUES
('tickets.view_own', 'Xem vé cá nhân', 'Xem vé của chính mình', 'tickets'),
('tickets.view_all', 'Xem tất cả vé', 'Xem tất cả vé trong hệ thống', 'tickets'),
('tickets.scan', 'Scan vé', 'Scan QR code vé tại cổng', 'tickets'),
('tickets.approve_entry', 'Duyệt vào cổng', 'Cho phép khách vào rạp', 'tickets');

-- MODULE: TRANSACTIONS
INSERT INTO permissions (name, display_name, description, module) VALUES
('transactions.view_own', 'Xem giao dịch cá nhân', 'Xem lịch sử giao dịch của mình', 'transactions'),
('transactions.view_all', 'Xem tất cả giao dịch', 'Xem tất cả giao dịch', 'transactions'),
('transactions.process', 'Xử lý thanh toán', 'Xử lý các giao dịch thanh toán', 'transactions');

-- MODULE: REPORTS
INSERT INTO permissions (name, display_name, description, module) VALUES
('reports.dashboard', 'Xem dashboard', 'Xem bảng điều khiển thống kê', 'reports'),
('reports.revenue', 'Báo cáo doanh thu', 'Xem báo cáo doanh thu', 'reports'),
('reports.occupancy', 'Báo cáo công suất', 'Xem báo cáo tỷ lệ lấp đầy', 'reports'),
('reports.export', 'Export báo cáo', 'Xuất báo cáo ra file', 'reports');

-- MODULE: PROMOTIONS
INSERT INTO permissions (name, display_name, description, module) VALUES
('promotions.view', 'Xem khuyến mãi', 'Xem danh sách khuyến mãi', 'promotions'),
('promotions.create', 'Tạo khuyến mãi', 'Tạo chương trình khuyến mãi', 'promotions'),
('promotions.update', 'Cập nhật khuyến mãi', 'Chỉnh sửa khuyến mãi', 'promotions'),
('promotions.delete', 'Xóa khuyến mãi', 'Xóa khuyến mãi', 'promotions');

-- MODULE: CONCESSIONS
INSERT INTO permissions (name, display_name, description, module) VALUES
('concessions.view', 'Xem đồ ăn/nước', 'Xem menu đồ ăn nước', 'concessions'),
('concessions.create', 'Tạo món mới', 'Thêm món ăn/nước mới', 'concessions'),
('concessions.update', 'Cập nhật món', 'Chỉnh sửa thông tin món', 'concessions'),
('concessions.delete', 'Xóa món', 'Xóa món khỏi menu', 'concessions'),
('concessions.import', 'Import hàng loạt', 'Import nhiều món cùng lúc', 'concessions');

-- MODULE: REVIEWS
INSERT INTO permissions (name, display_name, description, module) VALUES
('reviews.view', 'Xem đánh giá', 'Xem đánh giá phim', 'reviews'),
('reviews.view_all', 'Xem tất cả đánh giá', 'Xem tất cả đánh giá (Admin)', 'reviews'),
('reviews.create', 'Viết đánh giá', 'Viết đánh giá phim', 'reviews'),
('reviews.update_own', 'Sửa đánh giá của mình', 'Chỉnh sửa đánh giá đã viết', 'reviews'),
('reviews.delete_any', 'Xóa bất kỳ đánh giá', 'Xóa đánh giá của người khác', 'reviews'),
('reviews.delete_own', 'Xóa đánh giá của mình', 'Xóa đánh giá do chính mình viết', 'reviews'),
('reviews.approve', 'Duyệt đánh giá', 'Duyệt đánh giá phim', 'reviews'),
('reviews.reject', 'Từ chối đánh giá', 'Từ chối đánh giá phim', 'reviews'),
('reviews.report', 'Report đánh giá', 'Báo cáo đánh giá vi phạm', 'reviews');

-- MODULE: SYSTEM
INSERT INTO permissions (name, display_name, description, module) VALUES
('system.settings', 'Quản lý cấu hình', 'Thay đổi cấu hình hệ thống', 'system'),
('system.permissions', 'Quản lý quyền hạn', 'Quản lý permissions và gán cho roles', 'system'),
('system.roles', 'Quản lý roles', 'Tạo/sửa/xóa roles', 'system');

-- GÁN PERMISSIONS MẶC ĐỊNH CHO CÁC ROLES
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions WHERE name IN (
    'movies.view',
    'cinemas.view',
    'showtimes.view',
    'promotions.view',
    'concessions.view',
    'reviews.view'
);

INSERT INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions WHERE name IN (
    'movies.view',
    'cinemas.view',
    'showtimes.view',
    'promotions.view',
    'concessions.view',
    'reviews.view',
    'users.view_own',
    'bookings.view_own',
    'bookings.create',
    'bookings.cancel',
    'transactions.view_own',
    'transactions.process',
    'reviews.create',
    'reviews.update_own',
    'reviews.delete_own'
);

INSERT INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions WHERE name IN (
    'movies.view',
    'cinemas.view',
    'showtimes.view',
    'promotions.view',
    'concessions.view',
    'reviews.view',
    'users.view_own',
    'bookings.view_own',
    'bookings.create',
    'bookings.cancel',
    'tickets.view_own',
    'transactions.view_own',
    'bookings.view_all',
    'bookings.pos',
    'tickets.scan',
    'tickets.approve_entry',
    'transactions.process'
);

INSERT INTO role_permissions (role_id, permission_id)
SELECT 4, id FROM permissions WHERE name IN (
    'movies.view',
    'cinemas.view',
    'halls.view',
    'showtimes.view',
    'promotions.view',
    'concessions.view',
    'reviews.view',
    'users.view_own',
    'bookings.view_own',
    'bookings.view_all',
    'bookings.create',
    'bookings.cancel',
    'bookings.pos',
    'tickets.view_own',
    'tickets.scan',
    'tickets.approve_entry',
    'transactions.view_own',
    'transactions.view_all',
    'transactions.process',
    'movies.create',
    'movies.update',
    'showtimes.create',
    'showtimes.update',
    'showtimes.delete',
    'showtimes.auto_generate',
    'promotions.create',
    'promotions.update',
    'concessions.create',
    'concessions.update',
    'concessions.delete',
    'reports.dashboard',
    'reports.revenue',
    'reports.occupancy',
    'reports.export',
    'reviews.view_all',
    'reviews.delete_any',
    'reviews.approve',
    'reviews.reject'
);

INSERT INTO role_permissions (role_id, permission_id)
SELECT 5, id FROM permissions;

-- ============================================
-- VIEW HỖ TRỢ QUẢN LÝ PHÂN QUYỀN
-- ============================================

CREATE OR REPLACE VIEW vw_role_permissions AS
SELECT
    r.id AS role_id,
    r.name AS role_name,
    p.id AS permission_id,
    p.name AS permission_name,
    p.display_name AS permission_display_name,
    p.module AS permission_module
FROM roles r
LEFT JOIN role_permissions rp ON r.id = rp.role_id
LEFT JOIN permissions p ON rp.permission_id = p.id
ORDER BY r.id, p.module, p.name;

CREATE OR REPLACE VIEW vw_role_permission_count AS
SELECT
    r.id AS role_id,
    r.name AS role_name,
    COUNT(rp.permission_id) AS permission_count
FROM roles r
LEFT JOIN role_permissions rp ON r.id = rp.role_id
GROUP BY r.id, r.name
ORDER BY r.id;

-- ============================================
-- TRIGGER: Tự động cập nhật current_points khi có loyalty_history
-- ============================================
DELIMITER $$
CREATE TRIGGER after_loyalty_insert
AFTER INSERT ON loyalty_history
FOR EACH ROW
BEGIN
    UPDATE users 
    SET current_points = current_points + NEW.points_change
    WHERE id = NEW.user_id;
END$$
DELIMITER ;

-- ============================================
-- TRIGGER: Tự động hủy tickets HOLDING quá hạn
-- ============================================
DELIMITER $$
CREATE EVENT expire_holding_tickets
ON SCHEDULE EVERY 1 MINUTE
DO
BEGIN
    UPDATE tickets
    SET status = 'REFUNDED'
    WHERE status = 'HOLDING' 
    AND hold_expires_at < NOW();
    
    -- Update booking status nếu tất cả tickets đều REFUNDED
    UPDATE bookings b
    SET b.status = 'Expired'
    WHERE b.status = 'Pending'
    AND NOT EXISTS (
        SELECT 1 FROM tickets t 
        WHERE t.booking_id = b.id 
        AND t.status IN ('HOLDING', 'SOLD')
    );
END$$
DELIMITER ;

SET GLOBAL event_scheduler = ON;

-- ============================================
-- INDEX bổ sung cho performance
-- ============================================
CREATE INDEX idx_movies_showing ON movies(status, release_date);
CREATE INDEX idx_showtimes_datetime ON showtimes(start_time, end_time);
CREATE INDEX idx_bookings_user_date ON bookings(user_id, created_at DESC);

-- ============================================
-- CINEMA MANAGER MODULE - 2026-03-29
-- Ghi chú:
--   cinemas.manager_id (INT NULL FK -> users) đã tồn tại từ schema gốc
--   Manager được nhận dạng bằng role_id = 4 (Manager)
--   Cinema được tìm theo: SELECT * FROM cinemas WHERE manager_id = :user_id
--   JWT payload khi login sẽ có thêm cinema_id (nếu user là Manager)
-- Migration thêm: /database/migrations/add_manager_module.sql
-- ============================================

-- ============================================================================
-- PHẦN 2: DỮ LIỆU MẪU
-- ============================================================================
-- ============================================
-- Galaxy Cinema - Sample Data
-- Dữ liệu mẫu để test hệ thống
-- ============================================

USE galaxy_cinema;
SET NAMES utf8mb4;

-- ============================================
-- 1. ROLES & MEMBERSHIPS
-- ============================================
INSERT IGNORE INTO roles (name) VALUES
('Guest'),
('Member'),
('Staff'),
('Manager'),
('Admin');

INSERT IGNORE INTO memberships (rank_name, min_points_required, discount_rate) VALUES
('Bronze', 0, 0.00),
('Silver', 2000, 5.00),
('Gold', 5000, 10.00),
('Platinum', 10000, 15.00);

-- ============================================
-- 2. USERS & PROFILES
-- ============================================
INSERT INTO users (email, password_hash, role_id, status, current_points) VALUES
('admin@galaxy.vn', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 5, 'Active', 0), -- password: password
('manager@galaxy.vn', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 4, 'Active', 0),
('staff@galaxy.vn', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 3, 'Active', 0),
('nguyenvana@gmail.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2, 'Active', 1500),
('tranthib@gmail.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2, 'Active', 3500),
('levanc@gmail.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2, 'Active', 12000),
('staff_demo1@galaxy.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 3, 'Active', 0),
('staff_demo2@galaxy.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 3, 'Active', 0),
('staff_demo3@galaxy.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 3, 'Active', 0); -- password: password

INSERT INTO user_profiles (user_id, full_name, phone, dob, membership_id) VALUES
(1, 'Admin Galaxy', '0901234567', '1990-01-01', 4),
(2, 'Quản Lý Rạp', '0902345678', '1985-05-15', 3),
(3, 'Nhân Viên Quầy', '0903456789', '1995-08-20', 1),
(4, 'Nguyễn Văn A', '0904567890', '2000-03-10', 1),
(5, 'Trần Thị B', '0905678901', '1998-07-25', 2),
(6, 'Lê Văn C', '0906789012', '1988-12-05', 4),
(7, 'Nguyễn Thị Nhân Viên A', '0901234001', '1996-01-15', 1),
(8, 'Trần Văn Nhân Viên B', '0901234002', '1997-06-20', 1),
(9, 'Lê Thị Nhân Viên C', '0901234003', '1998-11-10', 1);

-- ============================================
-- 3. GENRES & MOVIES
-- ============================================
INSERT INTO genres (name) VALUES
('Hành Động'),
('Hài'),
('Tình Cảm'),
('Kinh Dị'),
('Hoạt Hình'),
('Khoa Học Viễn Tưởng'),
('Tâm Lý'),
('Tài Liệu');

INSERT INTO movies (title, duration_minutes, age_rating, origin, poster_url, trailer_url, description, release_date, status) VALUES
('Spider-Man: Khởi Đầu Mới', 135, 'T13', 'International', 'https://image.tmdb.org/t/p/w500/wqGZVSCUSXE92WH2zyol2REaqT4.jpg', 'https://www.youtube.com/watch?v=aBlsrtxuwss', 'Peter buộc phải đơn thân độc mã đối diện với phe đối đầu bí ẩn khi không còn Tony Stark, MJ hay Ned.', '2026-07-29', 'Now Showing'),
('Vùng Đất Quỷ Dữ', 110, 'T18', 'International', 'https://image.tmdb.org/t/p/w500/jlFMvLuzjwt7aI1QVtiNVnFHNBe.jpg', 'https://www.youtube.com/watch?v=mNd1gb19A-c', 'Phần khởi động lại của loạt phim kinh dị sinh tồn kinh điển, mang đến những trải nghiệm rùng rợn và đẫm máu nhất.', '2026-09-16', 'Now Showing'),
('Coyote vs. Acme', 95, 'P', 'International', 'https://image.tmdb.org/t/p/w500/kYDCl2y0VPvhT5eYWbMRInPoB03.jpg', 'https://www.youtube.com/watch?v=iKSj6OhSV7s', 'Wile E. Coyote quyết định thuê một luật sư để kiện tập đoàn Acme ra tòa.', '2026-08-20', 'Now Showing'),
('Trái Tim Quái Thú', 120, 'T16', 'International', 'https://image.tmdb.org/t/p/w500/2nVdUaSsD4cV2GwwZpuXbiHIXM.jpg', 'https://www.youtube.com/watch?v=3zst2fycIK4', 'Sĩ quan Lực lượng Đặc nhiệm James Belmont và chú chó chiến đấu Odin bị mắc kẹt giữa vùng hoang dã sâu thẳm của Alaska.', '2026-09-19', 'Now Showing'),
('Sợi Chỉ Đỏ', 115, 'T18', 'Vietnam', 'https://image.tmdb.org/t/p/w500/15qLAM3QM8DoPL9Fps4JOTdqWqt.jpg', 'https://www.youtube.com/watch?v=ROixEVzSPmw', 'Sau khi bẻ gãy "Liễu Ước Nguyện" thần bí để có được người mình thầm yêu, gã si tình rốt cuộc cũng kinh hãi nhận ra cái giá tăm tối.', '2026-08-14', 'Now Showing'),
('Hope: Vùng Tử Địa', 140, 'T16', 'International', 'https://image.tmdb.org/t/p/w500/lzI70txBtLH5kCUixYMJQffKkL9.jpg', 'https://www.youtube.com/watch?v=WjcyzHQkumU', 'Khi một loại virus đột biến lây lan, chính quyền phong tỏa toàn bộ khu vực, biến nơi đây thành vùng tử địa không lối thoát.', '2026-09-04', 'Now Showing');

INSERT INTO movie_genres (movie_id, genre_id) VALUES
(1, 3), (1, 7), -- MAI: Tình cảm, Tâm lý
(2, 3), (2, 7), -- Đào Phở: Tình cảm, Tâm lý
(3, 1), (3, 5), (3, 2), -- Kung Fu Panda: Hành động, Hoạt hình, Hài
(4, 1), (4, 6), -- Dune: Hành động, Khoa học viễn tưởng
(5, 1), (5, 6), -- Godzilla: Hành động, Khoa học viễn tưởng
(6, 1), (6, 7); -- Lật Mặt: Hành động, Tâm lý

-- ============================================
-- 4. CINEMAS, HALLS, SEAT TYPES, SEATS
-- ============================================
INSERT INTO cinemas (name, address, manager_id) VALUES
('Galaxy Nguyễn Du', '116 Nguyễn Du, Q.1, TP.HCM', 2),
('Galaxy Tân Bình', '246 Nguyễn Hồng Đào, Q.Tân Bình, TP.HCM', 2),
('Galaxy Kinh Dương Vương', '718bis Kinh Dương Vương, Q.6, TP.HCM', NULL);

-- Phân công nhân viên mẫu theo rạp
INSERT INTO cinema_staff (cinema_id, user_id) VALUES
(1, 3),
(1, 7),
(2, 8),
(3, 9);

INSERT INTO cinema_halls (cinema_id, name, total_seats) VALUES
(1, 'Phòng 1', 120),
(1, 'Phòng 2', 120),
(1, 'IMAX', 150),
(2, 'Phòng 1', 100),
(2, '4DX', 80),
(3, 'Phòng 1', 120);

INSERT INTO seat_types (name, price_multiplier) VALUES
('Standard', 1.00),
('VIP', 1.50),
('Sweetbox', 2.00);

-- ============================================
-- GENERATE SEATS FOR ALL HALLS
-- ============================================

-- Hall 1: Phòng 1 - Galaxy Nguyễn Du (120 seats: 12 rows x 10 seats)
INSERT INTO seats (cinema_hall_id, row_code, number, seat_type_id, status)
SELECT 
    1 as cinema_hall_id,
    row_code,
    number,
    CASE 
        WHEN row_code IN ('F', 'G') AND number BETWEEN 4 AND 7 THEN 2 -- VIP
        WHEN row_code = 'H' AND number BETWEEN 5 AND 6 THEN 3 -- Sweetbox
        ELSE 1 -- Standard
    END as seat_type_id,
    'Active' as status
FROM 
    (SELECT 'A' as row_code UNION SELECT 'B' UNION SELECT 'C' UNION SELECT 'D' 
     UNION SELECT 'E' UNION SELECT 'F' UNION SELECT 'G' UNION SELECT 'H'
     UNION SELECT 'I' UNION SELECT 'J' UNION SELECT 'K' UNION SELECT 'L') AS row_codes
CROSS JOIN
    (SELECT 1 as number UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
     UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) AS seat_numbers
ORDER BY row_code, number;

-- Hall 2: Phòng 2 - Galaxy Nguyễn Du (120 seats: 12 rows x 10 seats)
INSERT INTO seats (cinema_hall_id, row_code, number, seat_type_id, status)
SELECT 
    2 as cinema_hall_id,
    row_code,
    number,
    CASE 
        WHEN row_code IN ('G', 'H') AND number BETWEEN 3 AND 8 THEN 2 -- VIP
        ELSE 1 -- Standard
    END as seat_type_id,
    'Active' as status
FROM 
    (SELECT 'A' as row_code UNION SELECT 'B' UNION SELECT 'C' UNION SELECT 'D' 
     UNION SELECT 'E' UNION SELECT 'F' UNION SELECT 'G' UNION SELECT 'H'
     UNION SELECT 'I' UNION SELECT 'J' UNION SELECT 'K' UNION SELECT 'L') AS row_codes
CROSS JOIN
    (SELECT 1 as number UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
     UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) AS seat_numbers
ORDER BY row_code, number;

-- Hall 3: IMAX - Galaxy Nguyễn Du (150 seats: 15 rows x 10 seats)
INSERT INTO seats (cinema_hall_id, row_code, number, seat_type_id, status)
SELECT 
    3 as cinema_hall_id,
    row_code,
    number,
    CASE 
        WHEN row_code IN ('H', 'I', 'J', 'K') AND number BETWEEN 3 AND 8 THEN 2 -- VIP (IMAX Premium)
        ELSE 1 -- Standard
    END as seat_type_id,
    'Active' as status
FROM 
    (SELECT 'A' as row_code UNION SELECT 'B' UNION SELECT 'C' UNION SELECT 'D' 
     UNION SELECT 'E' UNION SELECT 'F' UNION SELECT 'G' UNION SELECT 'H'
     UNION SELECT 'I' UNION SELECT 'J' UNION SELECT 'K' UNION SELECT 'L'
     UNION SELECT 'M' UNION SELECT 'N' UNION SELECT 'O') AS row_codes
CROSS JOIN
    (SELECT 1 as number UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
     UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) AS seat_numbers
ORDER BY row_code, number;

-- Hall 4: Phòng 1 - Galaxy Tân Bình (100 seats: 10 rows x 10 seats)
INSERT INTO seats (cinema_hall_id, row_code, number, seat_type_id, status)
SELECT 
    4 as cinema_hall_id,
    row_code,
    number,
    CASE 
        WHEN row_code IN ('E', 'F', 'G') AND number BETWEEN 4 AND 7 THEN 2 -- VIP
        ELSE 1 -- Standard
    END as seat_type_id,
    'Active' as status
FROM 
    (SELECT 'A' as row_code UNION SELECT 'B' UNION SELECT 'C' UNION SELECT 'D' 
     UNION SELECT 'E' UNION SELECT 'F' UNION SELECT 'G' UNION SELECT 'H'
     UNION SELECT 'I' UNION SELECT 'J') AS row_codes
CROSS JOIN
    (SELECT 1 as number UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
     UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) AS seat_numbers
ORDER BY row_code, number;

-- Hall 5: 4DX - Galaxy Tân Bình (80 seats: 8 rows x 10 seats)
INSERT INTO seats (cinema_hall_id, row_code, number, seat_type_id, status)
SELECT 
    5 as cinema_hall_id,
    row_code,
    number,
    CASE 
        WHEN row_code IN ('E', 'F') AND number BETWEEN 3 AND 8 THEN 2 -- VIP (4DX Premium)
        ELSE 1 -- Standard
    END as seat_type_id,
    'Active' as status
FROM 
    (SELECT 'A' as row_code UNION SELECT 'B' UNION SELECT 'C' UNION SELECT 'D' 
     UNION SELECT 'E' UNION SELECT 'F' UNION SELECT 'G' UNION SELECT 'H') AS row_codes
CROSS JOIN
    (SELECT 1 as number UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
     UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) AS seat_numbers
ORDER BY row_code, number;

-- Hall 6: Phòng 1 - Galaxy Kinh Dương Vương (120 seats: 12 rows x 10 seats)
INSERT INTO seats (cinema_hall_id, row_code, number, seat_type_id, status)
SELECT 
    6 as cinema_hall_id,
    row_code,
    number,
    CASE 
        WHEN row_code IN ('F', 'G', 'H') AND number BETWEEN 4 AND 7 THEN 2 -- VIP
        WHEN row_code = 'I' AND number BETWEEN 5 AND 6 THEN 3 -- Sweetbox
        ELSE 1 -- Standard
    END as seat_type_id,
    'Active' as status
FROM 
    (SELECT 'A' as row_code UNION SELECT 'B' UNION SELECT 'C' UNION SELECT 'D' 
     UNION SELECT 'E' UNION SELECT 'F' UNION SELECT 'G' UNION SELECT 'H'
     UNION SELECT 'I' UNION SELECT 'J' UNION SELECT 'K' UNION SELECT 'L') AS row_codes
CROSS JOIN
    (SELECT 1 as number UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
     UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) AS seat_numbers
ORDER BY row_code, number;

-- ============================================
-- 5. SHOWTIMES
-- ============================================
INSERT INTO showtimes (movie_id, cinema_hall_id, start_time, end_time) VALUES
-- ===== GALAXY NGUYỄN DU (Cinema 1) =====
-- Phòng 1 (Hall 1)
-- MAI - Hôm nay (23/02/2026)
(1, 1, '2026-02-23 10:00:00', '2026-02-23 12:15:00'),
(1, 1, '2026-02-23 14:30:00', '2026-02-23 16:45:00'),
(1, 1, '2026-02-23 19:00:00', '2026-02-23 21:15:00'),
(1, 1, '2026-02-23 21:30:00', '2026-02-23 23:45:00'),

-- Kung Fu Panda 4 - Hôm nay
(3, 1, '2026-02-23 09:00:00', '2026-02-23 10:35:00'),
(3, 1, '2026-02-23 13:00:00', '2026-02-23 14:35:00'),
(3, 1, '2026-02-23 17:00:00', '2026-02-23 18:35:00'),

-- MAI - Ngày mai (24/02/2026)
(1, 1, '2026-02-24 10:30:00', '2026-02-24 12:45:00'),
(1, 1, '2026-02-24 15:00:00', '2026-02-24 17:15:00'),
(1, 1, '2026-02-24 20:00:00', '2026-02-24 22:15:00'),

-- Đào, Phở và Piano - Ngày mai
(2, 1, '2026-02-24 09:00:00', '2026-02-24 10:50:00'),
(2, 1, '2026-02-24 13:00:00', '2026-02-24 14:50:00'),
(2, 1, '2026-02-24 18:00:00', '2026-02-24 19:50:00'),

-- Phòng 2 (Hall 2)
-- Dune: Part Two - Hôm nay
(4, 2, '2026-02-23 10:00:00', '2026-02-23 12:46:00'),
(4, 2, '2026-02-23 14:00:00', '2026-02-23 16:46:00'),
(4, 2, '2026-02-23 18:00:00', '2026-02-23 20:46:00'),
(4, 2, '2026-02-23 21:00:00', '2026-02-23 23:46:00'),

-- Kung Fu Panda 4 - Ngày mai
(3, 2, '2026-02-24 09:30:00', '2026-02-24 11:05:00'),
(3, 2, '2026-02-24 13:30:00', '2026-02-24 15:05:00'),
(3, 2, '2026-02-24 17:30:00', '2026-02-24 19:05:00'),
(3, 2, '2026-02-24 20:30:00', '2026-02-24 22:05:00'),

-- IMAX (Hall 3)
-- Dune: Part Two - Hôm nay & ngày mai (chiếu đặc biệt IMAX)
(4, 3, '2026-02-23 11:00:00', '2026-02-23 13:46:00'),
(4, 3, '2026-02-23 15:00:00', '2026-02-23 17:46:00'),
(4, 3, '2026-02-23 19:00:00', '2026-02-23 21:46:00'),
(4, 3, '2026-02-24 12:00:00', '2026-02-24 14:46:00'),
(4, 3, '2026-02-24 16:00:00', '2026-02-24 18:46:00'),
(4, 3, '2026-02-24 20:00:00', '2026-02-24 22:46:00'),

-- ===== GALAXY TÂN BÌNH (Cinema 2) =====
-- Phòng 1 (Hall 4)
-- MAI - Hôm nay
(1, 4, '2026-02-23 10:30:00', '2026-02-23 12:45:00'),
(1, 4, '2026-02-23 15:00:00', '2026-02-23 17:15:00'),
(1, 4, '2026-02-23 19:30:00', '2026-02-23 21:45:00'),

-- Đào, Phở và Piano - Hôm nay
(2, 4, '2026-02-23 09:00:00', '2026-02-23 10:50:00'),
(2, 4, '2026-02-23 13:00:00', '2026-02-23 14:50:00'),
(2, 4, '2026-02-23 17:30:00', '2026-02-23 19:20:00'),

-- Kung Fu Panda 4 - Ngày mai
(3, 4, '2026-02-24 09:00:00', '2026-02-24 10:35:00'),
(3, 4, '2026-02-24 11:00:00', '2026-02-24 12:35:00'),
(3, 4, '2026-02-24 14:00:00', '2026-02-24 15:35:00'),
(3, 4, '2026-02-24 16:00:00', '2026-02-24 17:35:00'),

-- 4DX (Hall 5)
-- Dune: Part Two - Hôm nay (4DX Special)
(4, 5, '2026-02-23 11:00:00', '2026-02-23 13:46:00'),
(4, 5, '2026-02-23 15:00:00', '2026-02-23 17:46:00'),
(4, 5, '2026-02-23 19:00:00', '2026-02-23 21:46:00'),

-- Kung Fu Panda 4 - Ngày mai (4DX Special)
(3, 5, '2026-02-24 10:00:00', '2026-02-24 11:35:00'),
(3, 5, '2026-02-24 13:00:00', '2026-02-24 14:35:00'),
(3, 5, '2026-02-24 15:30:00', '2026-02-24 17:05:00'),
(3, 5, '2026-02-24 18:00:00', '2026-02-24 19:35:00'),

-- ===== GALAXY KINH DƯƠNG VƯƠNG (Cinema 3) =====
-- Phòng 1 (Hall 6)
-- MAI - Hôm nay
(1, 6, '2026-02-23 10:00:00', '2026-02-23 12:15:00'),
(1, 6, '2026-02-23 14:00:00', '2026-02-23 16:15:00'),
(1, 6, '2026-02-23 18:00:00', '2026-02-23 20:15:00'),
(1, 6, '2026-02-23 21:00:00', '2026-02-23 23:15:00'),

-- Đào, Phở và Piano - Ngày mai
(2, 6, '2026-02-24 09:30:00', '2026-02-24 11:20:00'),
(2, 6, '2026-02-24 13:30:00', '2026-02-24 15:20:00'),
(2, 6, '2026-02-24 17:30:00', '2026-02-24 19:20:00'),
(2, 6, '2026-02-24 20:30:00', '2026-02-24 22:20:00'),

-- Dune: Part Two - Ngày 25/02
(4, 6, '2026-02-25 11:00:00', '2026-02-25 13:46:00'),
(4, 6, '2026-02-25 15:00:00', '2026-02-25 17:46:00'),
(4, 6, '2026-02-25 19:00:00', '2026-02-25 21:46:00'),

-- Kung Fu Panda 4 - Ngày 25/02
(3, 6, '2026-02-25 09:00:00', '2026-02-25 10:35:00'),
(3, 6, '2026-02-25 13:00:00', '2026-02-25 14:35:00'),
(3, 6, '2026-02-25 17:00:00', '2026-02-25 18:35:00'),

-- ===== SUẤT CHIẾU CUỐI TUẦN (26-27/02) =====
-- Galaxy Nguyễn Du
(1, 1, '2026-02-26 09:00:00', '2026-02-26 11:15:00'),
(1, 1, '2026-02-26 12:00:00', '2026-02-26 14:15:00'),
(1, 1, '2026-02-26 15:00:00', '2026-02-26 17:15:00'),
(1, 1, '2026-02-26 18:00:00', '2026-02-26 20:15:00'),
(1, 1, '2026-02-26 21:00:00', '2026-02-26 23:15:00'),

(3, 2, '2026-02-26 09:00:00', '2026-02-26 10:35:00'),
(3, 2, '2026-02-26 11:00:00', '2026-02-26 12:35:00'),
(3, 2, '2026-02-26 13:00:00', '2026-02-26 14:35:00'),
(3, 2, '2026-02-26 15:00:00', '2026-02-26 16:35:00'),
(3, 2, '2026-02-26 17:00:00', '2026-02-26 18:35:00'),
(3, 2, '2026-02-26 19:00:00', '2026-02-26 20:35:00'),

(4, 3, '2026-02-26 10:00:00', '2026-02-26 12:46:00'),
(4, 3, '2026-02-26 14:00:00', '2026-02-26 16:46:00'),
(4, 3, '2026-02-26 18:00:00', '2026-02-26 20:46:00'),
(4, 3, '2026-02-26 22:00:00', '2026-02-27 00:46:00'),

-- Chủ nhật 27/02
(2, 1, '2026-02-27 09:00:00', '2026-02-27 10:50:00'),
(2, 1, '2026-02-27 11:30:00', '2026-02-27 13:20:00'),
(2, 1, '2026-02-27 14:00:00', '2026-02-27 15:50:00'),
(2, 1, '2026-02-27 16:30:00', '2026-02-27 18:20:00'),
(2, 1, '2026-02-27 19:00:00', '2026-02-27 20:50:00'),

(4, 2, '2026-02-27 10:00:00', '2026-02-27 12:46:00'),
(4, 2, '2026-02-27 13:30:00', '2026-02-27 16:16:00'),
(4, 2, '2026-02-27 17:00:00', '2026-02-27 19:46:00'),
(4, 2, '2026-02-27 20:30:00', '2026-02-27 23:16:00');

-- Giữ lịch chiếu mẫu luôn còn hiệu lực: dịch toàn bộ lịch để ngày đầu tiên là hôm nay.
SET @showtime_shift_days = DATEDIFF(CURDATE(), '2026-02-23');
UPDATE showtimes
SET start_time = DATE_ADD(start_time, INTERVAL @showtime_shift_days DAY),
    end_time = DATE_ADD(end_time, INTERVAL @showtime_shift_days DAY);

-- ============================================
-- 6. PRICING RULES
-- ============================================
INSERT INTO pricing_rules (condition_type, adjustment_amount, is_active) VALUES
('Weekend', 20000, TRUE),
('Before10AM', -15000, TRUE),
('Holiday', 30000, TRUE);

-- ============================================
-- 7. PROMOTIONS
-- ============================================
INSERT INTO promotions (code, description, discount_amount, discount_type, min_order_value, start_date, end_date, is_auto_apply, usage_limit) VALUES
('WELCOME2026', 'Giảm 50K cho khách hàng mới', 50000, 'FIXED', 200000, '2026-01-01', '2026-12-31', FALSE, NULL),
('BIRTHDAY', 'Voucher sinh nhật - Giảm 20%', 20, 'PERCENT', 100000, '2026-01-01', '2026-12-31', TRUE, 1),
('WEEKEND20', 'Giảm 20% cuối tuần', 20, 'PERCENT', 150000, '2026-01-01', '2026-12-31', FALSE, NULL),
('MEMBER100', 'Ưu đãi thành viên - Giảm 100K', 100000, 'FIXED', 300000, '2026-01-01', '2026-12-31', FALSE, NULL),
('REWARD_20K', 'Voucher giảm 20.000đ (đổi điểm)', 20000, 'FIXED', 0, '2020-01-01', '2030-12-31', TRUE, NULL),
('REWARD_50K', 'Voucher giảm 50.000đ (đổi điểm)', 50000, 'FIXED', 0, '2020-01-01', '2030-12-31', TRUE, NULL),
('REWARD_FREE', 'Voucher vé miễn phí (đổi điểm)', 90000, 'FIXED', 0, '2020-01-01', '2030-12-31', TRUE, NULL),
('WELCOME_NEW', 'Chào mừng thành viên mới - Giảm 30K', 30000, 'FIXED', 0, '2020-01-01', '2030-12-31', TRUE, NULL),
('TIER_SILVER', 'Chúc mừng lên hạng Bạc - Giảm 30K', 30000, 'FIXED', 0, '2020-01-01', '2030-12-31', TRUE, NULL),
('TIER_GOLD', 'Chúc mừng lên hạng Vàng - Giảm 50K', 50000, 'FIXED', 0, '2020-01-01', '2030-12-31', TRUE, NULL),
('TIER_PLATINUM', 'Chúc mừng lên hạng Kim Cương - Giảm 100K', 100000, 'FIXED', 0, '2020-01-01', '2030-12-31', TRUE, NULL);

-- ============================================
-- 8. USER VOUCHERS (Assign vouchers cho users)
-- ============================================
INSERT INTO user_vouchers (user_id, promotion_id, status) VALUES
(4, 1, 'ACTIVE'), -- Nguyễn Văn A có voucher WELCOME2026
(5, 3, 'ACTIVE'), -- Trần Thị B có voucher WEEKEND20
(6, 4, 'ACTIVE'); -- Lê Văn C có voucher MEMBER100

-- ============================================
-- 9. CONCESSIONS
-- ============================================
INSERT INTO concessions (name, price, category, image_url) VALUES
('Bắp Rang Bơ (M)', 55000, 'Popcorn', 'https://example.com/popcorn-m.jpg'),
('Bắp Rang Bơ (L)', 70000, 'Popcorn', 'https://example.com/popcorn-l.jpg'),
('Coca Cola (M)', 30000, 'Drink', 'https://example.com/coke-m.jpg'),
('Coca Cola (L)', 40000, 'Drink', 'https://example.com/coke-l.jpg'),
('Combo 1 (Bắp M + Nước M)', 75000, 'Combo', 'https://example.com/combo1.jpg'),
('Combo 2 (Bắp L + 2 Nước M)', 120000, 'Combo', 'https://example.com/combo2.jpg'),
('Nachos', 45000, 'Snack', 'https://example.com/nachos.jpg'),
('Hot Dog', 40000, 'Snack', 'https://example.com/hotdog.jpg');

-- Khởi tạo đầy đủ tồn kho cho mọi cặp rạp x sản phẩm.
INSERT INTO cinema_concession_inventory (cinema_id, concession_id, quantity)
SELECT c.id, co.id, 100
FROM cinemas c
CROSS JOIN concessions co;

-- ============================================
-- 10. SAMPLE BOOKINGS
-- ============================================
-- Booking 1: User 4 đặt vé xem MAI
INSERT INTO bookings (user_id, showtime_id, booking_code, total_price, discount_amount, final_price, status) VALUES
(4, 1, 'GXY-2026-A1B2C', 180000, 0, 180000, 'Paid');

SET @booking_id = LAST_INSERT_ID();

-- Tickets cho booking 1 (2 ghế F5, F6)
INSERT INTO tickets (booking_id, seat_id, price, ticket_code, status) VALUES
(@booking_id, 55, 90000, CONCAT('GXY-', LPAD(@booking_id, 6, '0'), '-001'), 'SOLD'),
(@booking_id, 56, 90000, CONCAT('GXY-', LPAD(@booking_id, 6, '0'), '-002'), 'SOLD');

-- Concessions cho booking 1
INSERT INTO booking_concessions (booking_id, concession_id, quantity, price) VALUES
(@booking_id, 5, 1, 75000); -- Combo 1

-- Transaction cho booking 1
INSERT INTO transactions (booking_id, payment_method, amount, transaction_code, status) VALUES
(@booking_id, 'Momo', 255000, CONCAT('MOMO-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', @booking_id), 'Success');

-- Loyalty history cho booking 1 (Earn points: 180000 / 10000 = 18 points)
INSERT INTO loyalty_history (user_id, points_change, type, description, related_booking_id) VALUES
(4, 18, 'PURCHASE', 'Tích điểm từ booking #1 - MAI', @booking_id);

-- ============================================
-- 11. REVIEWS
-- ============================================
INSERT INTO reviews (user_id, movie_id, rating, comment, status) VALUES
(4, 1, 5, 'Phim hay, diễn xuất xuất sắc!', 'Approved'),
(5, 1, 4, 'Cảm động, đáng xem', 'Approved'),
(6, 3, 5, 'Con cái rất thích, hoạt hình đẹp', 'Approved'),
(4, 4, 5, 'Dune 2 siêu phẩm, hình ảnh choáng ngợp!', 'Approved');

-- ============================================
-- 12. NOTIFICATIONS
-- ============================================
INSERT INTO notifications (title, message, type, target_audience, status, sent_at, is_active, created_by) VALUES
('Đặt vé thành công', 'Bạn đã đặt vé xem phim MAI thành công. Mã vé: GXY-000001-001', 'BOOKING', 'USER', 'SENT', NOW(), TRUE, 5),
('Ưu đãi mới', 'Giảm 20% cho tất cả suất chiếu cuối tuần. Mã: WEEKEND20', 'PROMOTION', 'ALL', 'SENT', NOW(), TRUE, 5),
('Thông báo nhân sự', 'Nhân viên vui lòng kiểm tra lịch ca làm mới trong tuần này.', 'SYSTEM', 'STAFF', 'SENT', NOW(), TRUE, 5),
('Bảng điều hành', 'Báo cáo doanh thu tháng đã sẵn sàng trong mục quản trị.', 'SYSTEM', 'ADMIN', 'SENT', NOW(), TRUE, 5),
('Khách vãng lai', 'Đăng nhập ngay để nhận ưu đãi thành viên và tích điểm.', 'PROMOTION', 'GUEST', 'SENT', NOW(), TRUE, 5);

INSERT INTO notification_reads (notification_id, user_id, is_read, read_at)
SELECT n.id, 4, TRUE, NOW()
FROM notifications n
WHERE n.title IN ('Đặt vé thành công', 'Ưu đãi mới');

-- ============================================
-- 13. SYSTEM CONFIGS
-- ============================================
INSERT INTO system_configs (config_key, config_value, description) VALUES
('min_vietnamese_quota', '15', 'Tỷ lệ phim Việt tối thiểu (%)'),
('seat_hold_duration', '300', 'Thời gian giữ ghế (giây) - 5 phút'),
('cleanup_duration', '15', 'Thời gian dọn phòng giữa 2 suất chiếu (phút)'),
('curfew_u13', '22:00:00', 'Giờ giới nghiêm cho dưới 13 tuổi'),
('curfew_u16', '23:00:00', 'Giờ giới nghiêm cho dưới 16 tuổi'),
('loyalty_points_rate', '10000', 'Số tiền (VNĐ) = 1 điểm tích lũy'),
('base_ticket_price', '90000', 'Giá vé cơ bản (VNĐ)');

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Kiểm tra số lượng bản ghi
SELECT 'Users' as TableName, COUNT(*) as RecordCount FROM users
UNION ALL SELECT 'Movies', COUNT(*) FROM movies
UNION ALL SELECT 'Cinemas', COUNT(*) FROM cinemas
UNION ALL SELECT 'Seats', COUNT(*) FROM seats
UNION ALL SELECT 'Showtimes', COUNT(*) FROM showtimes
UNION ALL SELECT 'Bookings', COUNT(*) FROM bookings
UNION ALL SELECT 'Tickets', COUNT(*) FROM tickets
UNION ALL SELECT 'Promotions', COUNT(*) FROM promotions
UNION ALL SELECT 'User Vouchers', COUNT(*) FROM user_vouchers
UNION ALL SELECT 'Loyalty History', COUNT(*) FROM loyalty_history;
