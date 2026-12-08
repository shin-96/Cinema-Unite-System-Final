USE galaxy_cinema;

-- Additional staff accounts. Password for every account: password
INSERT IGNORE INTO users (email, password_hash, role_id, status, current_points) VALUES
('staff_demo1@galaxy.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 3, 'Active', 0),
('staff_demo2@galaxy.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 3, 'Active', 0),
('staff_demo3@galaxy.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 3, 'Active', 0);

INSERT IGNORE INTO user_profiles (user_id, full_name, phone, dob, membership_id)
SELECT id, 'Nguyễn Thị Nhân Viên A', '0901234001', '1996-01-15', 1
FROM users WHERE email = 'staff_demo1@galaxy.com';

INSERT IGNORE INTO user_profiles (user_id, full_name, phone, dob, membership_id)
SELECT id, 'Trần Văn Nhân Viên B', '0901234002', '1997-06-20', 1
FROM users WHERE email = 'staff_demo2@galaxy.com';

INSERT IGNORE INTO user_profiles (user_id, full_name, phone, dob, membership_id)
SELECT id, 'Lê Thị Nhân Viên C', '0901234003', '1998-11-10', 1
FROM users WHERE email = 'staff_demo3@galaxy.com';

-- Assign the original and additional staff accounts to cinemas.
INSERT IGNORE INTO cinema_staff (cinema_id, user_id)
SELECT 1, id FROM users WHERE email = 'staff@galaxy.vn';
INSERT IGNORE INTO cinema_staff (cinema_id, user_id)
SELECT 1, id FROM users WHERE email = 'staff_demo1@galaxy.com';
INSERT IGNORE INTO cinema_staff (cinema_id, user_id)
SELECT 2, id FROM users WHERE email = 'staff_demo2@galaxy.com';
INSERT IGNORE INTO cinema_staff (cinema_id, user_id)
SELECT 3, id FROM users WHERE email = 'staff_demo3@galaxy.com';

-- Create inventory for every cinema/product pair.
INSERT IGNORE INTO cinema_concession_inventory (cinema_id, concession_id, quantity)
SELECT c.id, co.id, 100
FROM cinemas c
CROSS JOIN concessions co;

-- Move the demo schedule to the current period only when every showtime is past.
SET @all_showtimes_are_past = (
    SELECT CASE WHEN MAX(end_time) < NOW() THEN 1 ELSE 0 END FROM showtimes
);
SET @showtime_shift_days = (
    SELECT CASE
        WHEN @all_showtimes_are_past = 1 THEN DATEDIFF(CURDATE(), DATE(MIN(start_time)))
        ELSE 0
    END
    FROM showtimes
);
UPDATE showtimes
SET start_time = DATE_ADD(start_time, INTERVAL @showtime_shift_days DAY),
    end_time = DATE_ADD(end_time, INTERVAL @showtime_shift_days DAY)
WHERE @showtime_shift_days > 0;
