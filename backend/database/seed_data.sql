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
('levanc@gmail.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2, 'Active', 12000);

INSERT INTO user_profiles (user_id, full_name, phone, dob, membership_id) VALUES
(1, 'Admin Galaxy', '0901234567', '1990-01-01', 4),
(2, 'Quản Lý Rạp', '0902345678', '1985-05-15', 3),
(3, 'Nhân Viên Quầy', '0903456789', '1995-08-20', 1),
(4, 'Nguyễn Văn A', '0904567890', '2000-03-10', 1),
(5, 'Trần Thị B', '0905678901', '1998-07-25', 2),
(6, 'Lê Văn C', '0906789012', '1988-12-05', 4);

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
-- NOW SHOWING (AUG - SEP 2026)
('Alien: Romulus', 119, 'T18', 'International', 'https://image.tmdb.org/t/p/original/b33nnKl1GSFbao4l3fZDDqsMx0F.jpg', 'https://www.youtube.com/watch?v=OzY2r2JXsDM', 'Một nhóm thực dân không gian đối mặt với dạng sống đáng sợ nhất vũ trụ.', '2026-08-16', 'Now Showing'),
('Deadpool & Wolverine', 127, 'T18', 'International', 'https://image.tmdb.org/t/p/original/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg', 'https://www.youtube.com/watch?v=73_1biulkYk', 'Deadpool và Wolverine hợp tác trong một cuộc phiêu lưu điên rồ xuyên đa vũ trụ.', '2026-08-25', 'Now Showing'),
('Joker: Folie à Deux', 138, 'T18', 'International', 'https://image.tmdb.org/t/p/original/AVWlQpVhpudyFsSh3OQIieHHYf.jpg', 'https://www.youtube.com/watch?v=_OKAwz2MsJs', 'Arthur Fleck gặp gỡ Harley Quinn tại Arkham Asylum.', '2026-09-25', 'Now Showing'),
('Inside Out 2', 100, 'P', 'International', 'https://image.tmdb.org/t/p/original/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg', 'https://www.youtube.com/watch?v=LEjhY15eCx0', 'Riley bước vào tuổi dậy thì với những cảm xúc hoàn toàn mới.', '2026-08-10', 'Now Showing'),
('Evil Dead Rise: Quỷ Dữ Tỉnh Giấc', 110, 'T18', 'International', 'https://image.tmdb.org/t/p/original/mIBCtPvKZQlxubxKMeViO2UrP3q.jpg', 'https://www.youtube.com/watch?v=BqQNO7BzN08', 'Cuộc hội ngộ của hai chị em biến thành cơn ác mộng máu me.', '2026-09-15', 'Now Showing'),
('Lật Mặt 7: Một Điều Ước', 140, 'T13', 'Vietnam', 'https://image.tmdb.org/t/p/original/1K7pHhCZprfDXB7LkCquIK62yCb.jpg', 'https://www.youtube.com/watch?v=2ozP8jlZdCk', 'Câu chuyện cảm động về tình cảm gia đình và những điều ước giản dị.', '2026-09-02', 'Now Showing'),

-- COMING SOON (OCT 2026 - 2027)
('The Batman Part II', 150, 'T16', 'International', 'https://image.tmdb.org/t/p/original/74xTEgt7R36Fpooo50r9T25onhq.jpg', 'https://www.youtube.com/watch?v=wY8XcmrIujE', 'Người Dơi bảo vệ thành phố Gotham trước những thế lực tội phạm mới.', '2026-10-02', 'Coming Soon'),
('Dune: Messiah', 165, 'T16', 'International', 'https://image.tmdb.org/t/p/original/8b8R8l88Qje9dn9OE8v1D32n221.jpg', 'https://www.youtube.com/watch?v=3_9vCamtuPY', 'Paul Atreides phải đối mặt với nguy cơ chiến tranh quy mô toàn vũ trụ.', '2026-12-18', 'Coming Soon'),
('Avengers: Secret Wars', 180, 'T13', 'International', 'https://image.tmdb.org/t/p/original/or06FN3Dka5tukK1e9sl16pB3iy.jpg', 'https://www.youtube.com/watch?v=nf1Xv-qTsuw&t=819', 'Trận chiến đa vũ trụ vĩ đại nhất của các siêu anh hùng Marvel.', '2027-05-07', 'Coming Soon'),
('Spider-Man: Beyond the Spider-Verse', 140, 'P', 'International', 'https://image.tmdb.org/t/p/original/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg', NULL, 'Miles Morales dấn thân sâu hơn vào đa vũ trụ Spider-Verse.', '2027-03-15', 'Coming Soon'),
('Avatar: Fire and Ash', 190, 'T13', 'International', 'https://image.tmdb.org/t/p/original/t6HIqrHezINNdIEjzG7RCCH8141.jpg', 'https://www.youtube.com/watch?v=nb_fFj_0rq8', 'Hành trình mới của Jake Sully và Neytiri tại Pandora.', '2026-12-19', 'Coming Soon'),
('Mufasa: The Lion King', 120, 'P', 'International', 'https://image.tmdb.org/t/p/original/b0Ej6fnXAP8fK75hlyi2jKqdhHz.jpg', 'https://www.youtube.com/watch?v=o17MF9vnabg', 'Câu chuyện chưa kể về vị vua vĩ đại Mufasa.', '2026-10-25', 'Coming Soon'),

-- OLD MOVIES (ADDED BACK)
('Spider-Man: Khởi Đầu Mới', 135, 'T13', 'International', 'https://image.tmdb.org/t/p/w500/wqGZVSCUSXE92WH2zyol2REaqT4.jpg', 'https://www.youtube.com/watch?v=aBlsrtxuwss', 'Peter buộc phải đơn thân độc mã đối diện với phe đối đầu bí ẩn khi không còn Tony Stark, MJ hay Ned.', '2026-07-29', 'Now Showing'),
('Vùng Đất Quỷ Dữ', 110, 'T18', 'International', 'https://image.tmdb.org/t/p/w500/jlFMvLuzjwt7aI1QVtiNVnFHNBe.jpg', 'https://www.youtube.com/watch?v=mNd1gb19A-c', 'Phần khởi động lại của loạt phim kinh dị sinh tồn kinh điển, mang đến những trải nghiệm rùng rợn và đẫm máu nhất.', '2026-09-16', 'Now Showing'),
('Coyote vs. Acme', 95, 'P', 'International', 'https://image.tmdb.org/t/p/w500/kYDCl2y0VPvhT5eYWbMRInPoB03.jpg', 'https://www.youtube.com/watch?v=iKSj6OhSV7s', 'Wile E. Coyote quyết định thuê một luật sư để kiện tập đoàn Acme ra tòa.', '2026-08-20', 'Now Showing'),
('Trái Tim Quái Thú', 120, 'T16', 'International', 'https://image.tmdb.org/t/p/w500/2nVdUaSsD4cV2GwwZpuXbiHIXM.jpg', 'https://www.youtube.com/watch?v=3zst2fycIK4', 'Sĩ quan Lực lượng Đặc nhiệm James Belmont và chú chó chiến đấu Odin bị mắc kẹt giữa vùng hoang dã sâu thẳm của Alaska.', '2026-09-19', 'Now Showing'),
('Sợi Chỉ Đỏ', 115, 'T18', 'Vietnam', 'https://image.tmdb.org/t/p/w500/15qLAM3QM8DoPL9Fps4JOTdqWqt.jpg', 'https://www.youtube.com/watch?v=ROixEVzSPmw', 'Sau khi bẻ gãy "Liễu Ước Nguyện" thần bí để có được người mình thầm yêu, gã si tình rốt cuộc cũng kinh hãi nhận ra cái giá tăm tối.', '2026-08-14', 'Now Showing'),
('Hope: Vùng Tử Địa', 140, 'T16', 'International', 'https://image.tmdb.org/t/p/w500/lzI70txBtLH5kCUixYMJQffKkL9.jpg', 'https://www.youtube.com/watch?v=WjcyzHQkumU', 'Khi một loại virus đột biến lây lan, chính quyền phong tỏa toàn bộ khu vực, biến nơi đây thành vùng tử địa không lối thoát.', '2026-09-04', 'Now Showing');

INSERT INTO movie_genres (movie_id, genre_id) VALUES
(1, 4), (1, 6), -- Alien: Kinh dị, Khoa học viễn tưởng
(2, 1), (2, 2), -- Deadpool: Hành động, Hài
(3, 7), (3, 1), -- Joker: Tâm lý, Hành động
(4, 5), (4, 2), -- Inside Out 2: Hoạt hình, Hài
(5, 4), (5, 7), -- Evil Dead: Kinh dị, Tâm lý
(6, 7), (6, 3), -- Lật Mặt 7: Tâm lý, Tình cảm
(7, 1), (7, 7), -- The Batman 2: Hành động, Tâm lý
(8, 1), (8, 6), -- Dune Messiah: Hành động, Khoa học viễn tưởng
(9, 1), (9, 6), -- Avengers: Hành động, Khoa học viễn tưởng
(10, 1), (10, 5), -- Spider-Man: Hành động, Hoạt hình
(11, 1), (11, 6), -- Avatar: Hành động, Khoa học viễn tưởng
(12, 5), (12, 1), -- Mufasa: Hoạt hình, Hành động
(13, 3), (13, 7), -- Spider-Man: Tình cảm, Tâm lý (dữ liệu cũ)
(14, 3), (14, 7), -- Vùng Đất Quỷ Dữ: Tình cảm, Tâm lý (dữ liệu cũ)
(15, 1), (15, 5), (15, 2), -- Coyote vs. Acme: Hành động, Hoạt hình, Hài (dữ liệu cũ)
(16, 1), (16, 6), -- Trái Tim Quái Thú: Hành động, Khoa học viễn tưởng (dữ liệu cũ)
(17, 1), (17, 6), -- Sợi Chỉ Đỏ: Hành động, Khoa học viễn tưởng (dữ liệu cũ)
(18, 1), (18, 7); -- Hope: Vùng Tử Địa: Hành động, Tâm lý (dữ liệu cũ)

-- ============================================
-- 4. CINEMAS, HALLS, SEAT TYPES, SEATS
-- ============================================
INSERT INTO cinemas (name, address, manager_id) VALUES
('Galaxy Nguyễn Du', '116 Nguyễn Du, Q.1, TP.HCM', 2),
('Galaxy Tân Bình', '246 Nguyễn Hồng Đào, Q.Tân Bình, TP.HCM', 2),
('Galaxy Kinh Dương Vương', '718bis Kinh Dương Vương, Q.6, TP.HCM', NULL);

-- Gán tài khoản nhân viên mẫu vào rạp để các chức năng vận hành có đúng phạm vi dữ liệu
INSERT INTO cinema_staff (cinema_id, user_id, created_at)
SELECT c.id, u.id, NOW()
FROM cinemas c
JOIN users u ON u.email = 'staff@galaxy.vn'
WHERE c.name = 'Galaxy Nguyễn Du'
ON DUPLICATE KEY UPDATE cinema_id = VALUES(cinema_id);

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
