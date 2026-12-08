DROP DATABASE IF EXISTS galaxy_cinema;
CREATE DATABASE galaxy_cinema CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE galaxy_cinema;
-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: galaxy_cinema
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `booking_concessions`
--

DROP TABLE IF EXISTS `booking_concessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `booking_concessions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `booking_id` int(11) NOT NULL,
  `concession_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `price` decimal(10,2) NOT NULL COMMENT 'Giá tại thời điểm đặt',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `concession_id` (`concession_id`),
  KEY `idx_booking` (`booking_id`),
  CONSTRAINT `booking_concessions_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `booking_concessions_ibfk_2` FOREIGN KEY (`concession_id`) REFERENCES `concessions` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_concessions`
--

LOCK TABLES `booking_concessions` WRITE;
/*!40000 ALTER TABLE `booking_concessions` DISABLE KEYS */;
INSERT INTO `booking_concessions` VALUES (1,1,5,1,75000.00,'2026-09-24 07:18:34');
/*!40000 ALTER TABLE `booking_concessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `bookings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL COMMENT 'FK -> users nếu user đã đăng nhập, NULL nếu khách vãng lai',
  `guest_customer_id` int(11) DEFAULT NULL COMMENT 'FK -> pos_customers nếu khách vãng lai, NULL nếu user đã đăng nhập',
  `showtime_id` int(11) NOT NULL,
  `booking_code` varchar(20) NOT NULL COMMENT 'Mã đặt vé duy nhất (GXY-YYYY-XXXXX)',
  `user_voucher_id` int(11) DEFAULT NULL COMMENT 'FK -> user_vouchers nếu dùng voucher',
  `total_price` decimal(10,2) NOT NULL,
  `discount_amount` decimal(10,2) DEFAULT 0.00,
  `final_price` decimal(10,2) NOT NULL,
  `status` enum('Pending','Paid','Cancelled','Expired') DEFAULT 'Pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_code` (`booking_code`),
  KEY `user_voucher_id` (`user_voucher_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_guest_customer` (`guest_customer_id`),
  KEY `idx_showtime` (`showtime_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created` (`created_at`),
  KEY `idx_booking_code` (`booking_code`),
  KEY `idx_bookings_user_date` (`user_id`,`created_at`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`guest_customer_id`) REFERENCES `pos_customers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bookings_ibfk_3` FOREIGN KEY (`showtime_id`) REFERENCES `showtimes` (`id`),
  CONSTRAINT `bookings_ibfk_4` FOREIGN KEY (`user_voucher_id`) REFERENCES `user_vouchers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,4,NULL,1,'GXY-2026-A1B2C',NULL,180000.00,0.00,180000.00,'Paid','2026-09-24 07:18:34','2026-09-24 07:18:34');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cinema_concession_inventory`
--

DROP TABLE IF EXISTS `cinema_concession_inventory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cinema_concession_inventory` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cinema_id` int(11) NOT NULL,
  `concession_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 0,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cinema_concession` (`cinema_id`,`concession_id`),
  KEY `fk_cci_concession` (`concession_id`),
  CONSTRAINT `fk_cci_cinema` FOREIGN KEY (`cinema_id`) REFERENCES `cinemas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cci_concession` FOREIGN KEY (`concession_id`) REFERENCES `concessions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinema_concession_inventory`
--

LOCK TABLES `cinema_concession_inventory` WRITE;
/*!40000 ALTER TABLE `cinema_concession_inventory` DISABLE KEYS */;
/*!40000 ALTER TABLE `cinema_concession_inventory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cinema_halls`
--

DROP TABLE IF EXISTS `cinema_halls`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cinema_halls` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cinema_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL COMMENT 'Room 1/IMAX/4DX',
  `total_seats` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_cinema` (`cinema_id`),
  CONSTRAINT `cinema_halls_ibfk_1` FOREIGN KEY (`cinema_id`) REFERENCES `cinemas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinema_halls`
--

LOCK TABLES `cinema_halls` WRITE;
/*!40000 ALTER TABLE `cinema_halls` DISABLE KEYS */;
INSERT INTO `cinema_halls` VALUES (1,1,'Phòng 1',120,'2026-09-24 07:18:34'),(2,1,'Phòng 2',120,'2026-09-24 07:18:34'),(3,1,'IMAX',150,'2026-09-24 07:18:34'),(4,2,'Phòng 1',100,'2026-09-24 07:18:34'),(5,2,'4DX',80,'2026-09-24 07:18:34'),(6,3,'Phòng 1',120,'2026-09-24 07:18:34');
/*!40000 ALTER TABLE `cinema_halls` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cinema_staff`
--

DROP TABLE IF EXISTS `cinema_staff`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cinema_staff` (
  `cinema_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`cinema_id`,`user_id`),
  KEY `idx_cs_cinema` (`cinema_id`),
  KEY `idx_cs_user` (`user_id`),
  CONSTRAINT `fk_cs_cinema` FOREIGN KEY (`cinema_id`) REFERENCES `cinemas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinema_staff`
--

LOCK TABLES `cinema_staff` WRITE;
/*!40000 ALTER TABLE `cinema_staff` DISABLE KEYS */;
/*!40000 ALTER TABLE `cinema_staff` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cinemas`
--

DROP TABLE IF EXISTS `cinemas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cinemas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `address` text NOT NULL,
  `street` varchar(255) DEFAULT NULL COMMENT 'Địa chỉ chi tiết',
  `district` varchar(100) DEFAULT NULL COMMENT 'Quận/Huyện',
  `city` varchar(100) DEFAULT NULL COMMENT 'Thành phố/Tỉnh',
  `lat` decimal(10,8) DEFAULT NULL COMMENT 'Vĩ độ',
  `lng` decimal(11,8) DEFAULT NULL COMMENT 'Kinh độ',
  `hotline` varchar(20) DEFAULT NULL COMMENT 'Số hotline của rạp',
  `status` enum('active','maintenance','closed') DEFAULT 'active' COMMENT 'Trạng thái hoạt động',
  `manager_id` int(11) DEFAULT NULL COMMENT 'FK -> users (role Manager)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_manager` (`manager_id`),
  CONSTRAINT `cinemas_ibfk_1` FOREIGN KEY (`manager_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinemas`
--

LOCK TABLES `cinemas` WRITE;
/*!40000 ALTER TABLE `cinemas` DISABLE KEYS */;
INSERT INTO `cinemas` VALUES (1,'Galaxy Nguyễn Du','116 Nguyễn Du, Q.1, TP.HCM',NULL,NULL,NULL,NULL,NULL,NULL,'active',2,'2026-09-24 07:18:34','2026-09-24 07:18:34'),(2,'Galaxy Tân Bình','246 Nguyễn Hồng Đào, Q.Tân Bình, TP.HCM',NULL,NULL,NULL,NULL,NULL,NULL,'active',2,'2026-09-24 07:18:34','2026-09-24 07:18:34'),(3,'Galaxy Kinh Dương Vương','718bis Kinh Dương Vương, Q.6, TP.HCM',NULL,NULL,NULL,NULL,NULL,NULL,'active',NULL,'2026-09-24 07:18:34','2026-09-24 07:18:34');
/*!40000 ALTER TABLE `cinemas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `concessions`
--

DROP TABLE IF EXISTS `concessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `concessions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL COMMENT 'Popcorn/Drink/Combo',
  `is_available` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `concessions`
--

LOCK TABLES `concessions` WRITE;
/*!40000 ALTER TABLE `concessions` DISABLE KEYS */;
INSERT INTO `concessions` VALUES (1,'Bắp Rang Bơ (M)',55000.00,'https://example.com/popcorn-m.jpg','Popcorn',1,'2026-09-24 07:18:34'),(2,'Bắp Rang Bơ (L)',70000.00,'https://example.com/popcorn-l.jpg','Popcorn',1,'2026-09-24 07:18:34'),(3,'Coca Cola (M)',30000.00,'https://example.com/coke-m.jpg','Drink',1,'2026-09-24 07:18:34'),(4,'Coca Cola (L)',40000.00,'https://example.com/coke-l.jpg','Drink',1,'2026-09-24 07:18:34'),(5,'Combo 1 (Bắp M + Nước M)',75000.00,'https://example.com/combo1.jpg','Combo',1,'2026-09-24 07:18:34'),(6,'Combo 2 (Bắp L + 2 Nước M)',120000.00,'https://example.com/combo2.jpg','Combo',1,'2026-09-24 07:18:34'),(7,'Nachos',45000.00,'https://example.com/nachos.jpg','Snack',1,'2026-09-24 07:18:34'),(8,'Hot Dog',40000.00,'https://example.com/hotdog.jpg','Snack',1,'2026-09-24 07:18:34');
/*!40000 ALTER TABLE `concessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `genres`
--

DROP TABLE IF EXISTS `genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `genres` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `genres`
--

LOCK TABLES `genres` WRITE;
/*!40000 ALTER TABLE `genres` DISABLE KEYS */;
INSERT INTO `genres` VALUES (1,'Hành Động','2026-09-24 07:18:33'),(2,'Hài','2026-09-24 07:18:33'),(3,'Tình Cảm','2026-09-24 07:18:33'),(4,'Kinh Dị','2026-09-24 07:18:33'),(5,'Hoạt Hình','2026-09-24 07:18:33'),(6,'Khoa Học Viễn Tưởng','2026-09-24 07:18:33'),(7,'Tâm Lý','2026-09-24 07:18:33'),(8,'Tài Liệu','2026-09-24 07:18:33');
/*!40000 ALTER TABLE `genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `home_posters`
--

DROP TABLE IF EXISTS `home_posters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `home_posters` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) DEFAULT NULL COMMENT 'Tên chiến dịch/banner (tùy chọn)',
  `image_url` varchar(500) NOT NULL COMMENT 'Đường dẫn ảnh đã upload lên Cloudinary',
  `target_url` varchar(500) DEFAULT NULL COMMENT 'Link điều hướng khi user click',
  `display_order` int(11) DEFAULT 0 COMMENT 'Thứ tự ưu tiên hiển thị (số lớn hiển thị trước hoặc sau tùy chuẩn)',
  `is_active` tinyint(1) DEFAULT 1 COMMENT 'Mở/tắt banner',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_active_order` (`is_active`,`display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `home_posters`
--

LOCK TABLES `home_posters` WRITE;
/*!40000 ALTER TABLE `home_posters` DISABLE KEYS */;
/*!40000 ALTER TABLE `home_posters` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loyalty_history`
--

DROP TABLE IF EXISTS `loyalty_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `loyalty_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `points_change` int(11) NOT NULL COMMENT '+ (Earn) hoặc - (Redeem)',
  `type` enum('PURCHASE','REDEEM','EVENT','ADMIN_ADJUST') NOT NULL,
  `description` text DEFAULT NULL,
  `related_booking_id` int(11) DEFAULT NULL COMMENT 'Nếu liên quan đến booking',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_user_type` (`user_id`,`type`),
  KEY `idx_created` (`created_at`),
  CONSTRAINT `loyalty_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loyalty_history`
--

LOCK TABLES `loyalty_history` WRITE;
/*!40000 ALTER TABLE `loyalty_history` DISABLE KEYS */;
INSERT INTO `loyalty_history` VALUES (1,4,18,'PURCHASE','Tích điểm từ booking #1 - MAI',1,'2026-09-24 07:18:34');
/*!40000 ALTER TABLE `loyalty_history` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'NO_AUTO_VALUE_ON_ZERO' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER after_loyalty_insert
AFTER INSERT ON loyalty_history
FOR EACH ROW
BEGIN
    UPDATE users 
    SET current_points = current_points + NEW.points_change
    WHERE id = NEW.user_id;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `memberships`
--

DROP TABLE IF EXISTS `memberships`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `memberships` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `rank_name` varchar(50) NOT NULL COMMENT 'Bronze/Silver/Gold/Platinum',
  `min_points_required` int(11) NOT NULL DEFAULT 0,
  `discount_rate` decimal(5,2) NOT NULL DEFAULT 0.00 COMMENT 'Tỷ lệ giảm giá (%)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `rank_name` (`rank_name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `memberships`
--

LOCK TABLES `memberships` WRITE;
/*!40000 ALTER TABLE `memberships` DISABLE KEYS */;
INSERT INTO `memberships` VALUES (1,'Bronze',0,0.00,'2026-09-24 07:18:33'),(2,'Silver',1000,3.00,'2026-09-24 07:18:33'),(3,'Gold',3000,5.00,'2026-09-24 07:18:33'),(4,'Platinum',7000,8.00,'2026-09-24 07:18:33');
/*!40000 ALTER TABLE `memberships` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movie_genres`
--

DROP TABLE IF EXISTS `movie_genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `movie_genres` (
  `movie_id` int(11) NOT NULL,
  `genre_id` int(11) NOT NULL,
  PRIMARY KEY (`movie_id`,`genre_id`),
  KEY `genre_id` (`genre_id`),
  CONSTRAINT `movie_genres_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movie_genres_ibfk_2` FOREIGN KEY (`genre_id`) REFERENCES `genres` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movie_genres`
--

LOCK TABLES `movie_genres` WRITE;
/*!40000 ALTER TABLE `movie_genres` DISABLE KEYS */;
INSERT INTO `movie_genres` VALUES (1,3),(1,7),(2,3),(2,7),(3,1),(3,2),(3,5),(4,1),(4,6),(5,1),(5,6),(6,1),(6,7);
/*!40000 ALTER TABLE `movie_genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movies`
--

DROP TABLE IF EXISTS `movies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `movies` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `duration_minutes` int(11) NOT NULL,
  `age_rating` enum('P','K','T13','T16','T18','C') NOT NULL COMMENT 'Phân loại độ tuổi VN',
  `origin` enum('Vietnam','International') NOT NULL,
  `poster_url` varchar(500) DEFAULT NULL,
  `trailer_url` varchar(500) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `director` varchar(255) DEFAULT NULL COMMENT 'Movie director(s)',
  `cast` text DEFAULT NULL COMMENT 'Movie cast (comma-separated names)',
  `release_date` date DEFAULT NULL,
  `status` enum('Coming Soon','Now Showing','Ended') DEFAULT 'Coming Soon',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_origin` (`origin`),
  KEY `idx_release_date` (`release_date`),
  KEY `idx_movies_showing` (`status`,`release_date`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movies`
--

LOCK TABLES `movies` WRITE;
/*!40000 ALTER TABLE `movies` DISABLE KEYS */;
INSERT INTO `movies` VALUES (1,'MAI',135,'T16','Vietnam','uploads/posters/MAI.jpg','https://youtube.com/watch?v=xyz','Câu chuyện về cuộc đời của Mai',NULL,NULL,'2026-02-10','Now Showing','2026-09-24 07:18:33','2026-09-24 07:18:33'),(2,'Đào, Phở và Piano',110,'K','Vietnam','uploads/posters/dao-pho-va-piano.jpg','https://youtube.com/watch?v=abc','Bối cảnh Hà Nội 1954',NULL,NULL,'2026-02-25','Now Showing','2026-09-24 07:18:33','2026-09-24 07:18:33'),(3,'Kung Fu Panda 4',95,'P','International','uploads/posters/kung-fu-panda-4.jpg','https://youtube.com/watch?v=def','Po trở lại với nhiệm vụ mới',NULL,NULL,'2026-03-08','Now Showing','2026-09-24 07:18:33','2026-09-24 07:18:33'),(4,'Dune: Part Two',166,'T13','International','uploads/posters/dune-part-two.jpg','https://youtube.com/watch?v=ghi','Hành trình báo thù của Paul Atreides',NULL,NULL,'2026-03-01','Now Showing','2026-09-24 07:18:33','2026-09-24 07:18:33'),(5,'Godzilla x Kong',115,'T13','International','uploads/posters/Godzilla_vs_Kong_VN_poster.jpg','https://youtube.com/watch?v=jkl','Hai titan đại chiến',NULL,NULL,'2026-03-29','Coming Soon','2026-09-24 07:18:33','2026-09-24 07:18:33'),(6,'Lật Mặt 7',140,'T16','Vietnam','uploads/posters/LatMat7.jpg','https://youtube.com/watch?v=mno','Phần tiếp theo của Lật Mặt',NULL,NULL,'2026-04-26','Coming Soon','2026-09-24 07:18:33','2026-09-24 07:18:33');
/*!40000 ALTER TABLE `movies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification_reads`
--

DROP TABLE IF EXISTS `notification_reads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notification_reads` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `notification_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 1,
  `read_at` timestamp NULL DEFAULT current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_notification_user` (`notification_id`,`user_id`),
  KEY `idx_user_read` (`user_id`,`is_read`),
  KEY `idx_notification` (`notification_id`),
  CONSTRAINT `notification_reads_ibfk_1` FOREIGN KEY (`notification_id`) REFERENCES `notifications` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notification_reads_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification_reads`
--

LOCK TABLES `notification_reads` WRITE;
/*!40000 ALTER TABLE `notification_reads` DISABLE KEYS */;
INSERT INTO `notification_reads` VALUES (1,1,4,1,'2026-09-24 07:18:34','2026-09-24 07:18:34'),(2,2,4,1,'2026-09-24 07:18:34','2026-09-24 07:18:34');
/*!40000 ALTER TABLE `notification_reads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `type` varchar(50) DEFAULT NULL COMMENT 'BOOKING/PROMOTION/SYSTEM',
  `target_audience` enum('ALL','GUEST','USER','STAFF','ADMIN') NOT NULL DEFAULT 'ALL' COMMENT 'Nhóm nhận thông báo',
  `target_user_id` int(11) DEFAULT NULL COMMENT 'Chỉ định user nhận riêng (nếu có)',
  `status` enum('SCHEDULED','SENT','CANCELLED') NOT NULL DEFAULT 'SENT' COMMENT 'Trạng thái gửi thông báo',
  `scheduled_at` datetime DEFAULT NULL COMMENT 'Thời điểm hẹn gửi',
  `sent_at` datetime DEFAULT NULL COMMENT 'Thời điểm đã phát hành',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) DEFAULT NULL COMMENT 'Admin/Manager tạo thông báo',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_target` (`target_audience`),
  KEY `idx_target_user` (`target_user_id`),
  KEY `idx_type_target` (`type`,`target_audience`),
  KEY `idx_status_schedule` (`status`,`scheduled_at`),
  KEY `idx_created` (`created_at`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`target_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,'Đặt vé thành công','Bạn đã đặt vé xem phim MAI thành công. Mã vé: GXY-000001-001','BOOKING','USER',NULL,'SENT',NULL,'2026-09-24 14:18:34',1,5,'2026-09-24 07:18:34'),(2,'Ưu đãi mới','Giảm 20% cho tất cả suất chiếu cuối tuần. Mã: WEEKEND20','PROMOTION','ALL',NULL,'SENT',NULL,'2026-09-24 14:18:34',1,5,'2026-09-24 07:18:34'),(3,'Thông báo nhân sự','Nhân viên vui lòng kiểm tra lịch ca làm mới trong tuần này.','SYSTEM','STAFF',NULL,'SENT',NULL,'2026-09-24 14:18:34',1,5,'2026-09-24 07:18:34'),(4,'Bảng điều hành','Báo cáo doanh thu tháng đã sẵn sàng trong mục quản trị.','SYSTEM','ADMIN',NULL,'SENT',NULL,'2026-09-24 14:18:34',1,5,'2026-09-24 07:18:34'),(5,'Khách vãng lai','Đăng nhập ngay để nhận ưu đãi thành viên và tích điểm.','PROMOTION','GUEST',NULL,'SENT',NULL,'2026-09-24 14:18:34',1,5,'2026-09-24 07:18:34');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `permissions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT 'Tên permission (vd: movies.create, users.delete)',
  `display_name` varchar(255) NOT NULL COMMENT 'Tên hiển thị',
  `description` text DEFAULT NULL COMMENT 'Mô tả chi tiết',
  `module` varchar(50) NOT NULL COMMENT 'Module/nhóm (movies, users, bookings, etc)',
  `is_active` tinyint(4) NOT NULL DEFAULT 1 COMMENT 'Trạng thái: 1=Hoạt động, 0=Đã khóa',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `idx_name` (`name`),
  KEY `idx_module` (`module`)
) ENGINE=InnoDB AUTO_INCREMENT=131 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES (1,'movies.view','Xem danh sách phim','Xem danh sách và chi tiết phim','movies',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(2,'movies.create','Tạo phim','Thêm phim mới vào hệ thống','movies',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(3,'movies.update','Cập nhật phim','Chỉnh sửa thông tin phim','movies',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(4,'movies.delete','Xóa phim','Xóa phim khỏi hệ thống','movies',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(5,'movies.upload_poster','Upload poster','Upload/thay đổi poster phim','movies',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(6,'movies.import','Import phim hàng loạt','Import nhiều phim cùng lúc','movies',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(7,'users.view_all','Xem tất cả users','Xem danh sách tất cả người dùng','users',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(8,'users.create','Tạo user','Tạo tài khoản người dùng mới','users',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(9,'users.update_all','Cập nhật tất cả users','Chỉnh sửa thông tin bất kỳ user nào','users',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(10,'users.delete','Xóa user','Xóa tài khoản người dùng','users',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(11,'users.change_role','Thay đổi role','Thay đổi vai trò của user','users',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(12,'users.view_own','Xem profile cá nhân','Xem và chỉnh sửa profile của chính mình','users',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(13,'cinemas.view','Xem danh sách rạp','Xem thông tin các rạp chiếu','cinemas',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(14,'cinemas.create','Tạo rạp','Thêm rạp chiếu mới','cinemas',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(15,'cinemas.update','Cập nhật rạp','Chỉnh sửa thông tin rạp','cinemas',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(16,'cinemas.delete','Xóa rạp','Xóa rạp khỏi hệ thống','cinemas',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(17,'halls.view','Xem phòng chiếu','Xem thông tin phòng chiếu','halls',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(18,'halls.create','Tạo phòng chiếu','Thêm phòng chiếu mới','halls',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(19,'halls.update','Cập nhật phòng chiếu','Chỉnh sửa thông tin phòng','halls',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(20,'halls.delete','Xóa phòng chiếu','Xóa phòng chiếu','halls',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(21,'halls.manage_layout','Quản lý layout ghế','Thiết lập sơ đồ ghế ngồi','halls',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(22,'showtimes.view','Xem suất chiếu','Xem lịch chiếu phim','showtimes',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(23,'showtimes.create','Tạo suất chiếu','Thêm suất chiếu mới','showtimes',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(24,'showtimes.update','Cập nhật suất chiếu','Chỉnh sửa lịch chiếu','showtimes',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(25,'showtimes.delete','Xóa suất chiếu','Xóa suất chiếu','showtimes',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(26,'showtimes.auto_generate','Tự động tạo suất chiếu','Tạo lịch chiếu tự động','showtimes',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(27,'bookings.view_own','Xem booking cá nhân','Xem các booking của chính mình','bookings',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(28,'bookings.view_all','Xem tất cả bookings','Xem tất cả bookings trong hệ thống','bookings',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(29,'bookings.create','Tạo booking','Đặt vé mới','bookings',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(30,'bookings.update','Cập nhật booking','Chỉnh sửa booking','bookings',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(31,'bookings.cancel','Hủy booking','Hủy đặt vé','bookings',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(32,'bookings.refund','Hoàn tiền','Hoàn tiền cho booking','bookings',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(33,'bookings.pos','Bán vé POS','Bán vé tại quầy','bookings',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(34,'tickets.view_own','Xem vé cá nhân','Xem vé của chính mình','tickets',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(35,'tickets.view_all','Xem tất cả vé','Xem tất cả vé trong hệ thống','tickets',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(36,'tickets.scan','Scan vé','Scan QR code vé tại cổng','tickets',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(37,'tickets.approve_entry','Duyệt vào cổng','Cho phép khách vào rạp','tickets',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(38,'transactions.view_own','Xem giao dịch cá nhân','Xem lịch sử giao dịch của mình','transactions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(39,'transactions.view_all','Xem tất cả giao dịch','Xem tất cả giao dịch','transactions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(40,'transactions.process','Xử lý thanh toán','Xử lý các giao dịch thanh toán','transactions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(41,'reports.dashboard','Xem dashboard','Xem bảng điều khiển thống kê','reports',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(42,'reports.revenue','Báo cáo doanh thu','Xem báo cáo doanh thu','reports',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(43,'reports.occupancy','Báo cáo công suất','Xem báo cáo tỷ lệ lấp đầy','reports',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(44,'reports.export','Export báo cáo','Xuất báo cáo ra file','reports',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(45,'promotions.view','Xem khuyến mãi','Xem danh sách khuyến mãi','promotions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(46,'promotions.create','Tạo khuyến mãi','Tạo chương trình khuyến mãi','promotions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(47,'promotions.update','Cập nhật khuyến mãi','Chỉnh sửa khuyến mãi','promotions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(48,'promotions.delete','Xóa khuyến mãi','Xóa khuyến mãi','promotions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(49,'concessions.view','Xem đồ ăn/nước','Xem menu đồ ăn nước','concessions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(50,'concessions.create','Tạo món mới','Thêm món ăn/nước mới','concessions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(51,'concessions.update','Cập nhật món','Chỉnh sửa thông tin món','concessions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(52,'concessions.delete','Xóa món','Xóa món khỏi menu','concessions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(53,'concessions.import','Import hàng loạt','Import nhiều món cùng lúc','concessions',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(54,'reviews.view','Xem đánh giá','Xem đánh giá phim','reviews',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(55,'reviews.view_all','Xem tất cả đánh giá','Xem tất cả đánh giá (Admin)','reviews',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(56,'reviews.create','Viết đánh giá','Viết đánh giá phim','reviews',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(57,'reviews.update_own','Sửa đánh giá của mình','Chỉnh sửa đánh giá đã viết','reviews',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(58,'reviews.delete_any','Xóa bất kỳ đánh giá','Xóa đánh giá của người khác','reviews',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(59,'reviews.delete_own','Xóa đánh giá của mình','Xóa đánh giá do chính mình viết','reviews',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(60,'reviews.approve','Duyệt đánh giá','Duyệt đánh giá phim','reviews',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(61,'reviews.reject','Từ chối đánh giá','Từ chối đánh giá phim','reviews',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(62,'reviews.report','Report đánh giá','Báo cáo đánh giá vi phạm','reviews',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(63,'system.settings','Quản lý cấu hình','Thay đổi cấu hình hệ thống','system',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(64,'system.permissions','Quản lý quyền hạn','Quản lý permissions và gán cho roles','system',1,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(65,'system.roles','Quản lý roles','Tạo/sửa/xóa roles','system',1,'2026-09-24 07:18:33','2026-09-24 07:18:33');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pos_customers`
--

DROP TABLE IF EXISTS `pos_customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pos_customers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `phone` varchar(20) NOT NULL COMMENT 'Số điện thoại khách',
  `name` varchar(255) DEFAULT NULL COMMENT 'Tên khách (tuỳ chọn)',
  `guest_customer_code` varchar(50) DEFAULT NULL COMMENT 'Mã khách vãng lai (GUEST-...)',
  `total_bookings` int(11) DEFAULT 0 COMMENT 'Số lần mua vé',
  `first_visit_date` datetime DEFAULT current_timestamp(),
  `created_by_staff_id` int(11) DEFAULT NULL COMMENT 'Staff tạo bản ghi này',
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `phone` (`phone`),
  UNIQUE KEY `guest_customer_code` (`guest_customer_code`),
  KEY `created_by_staff_id` (`created_by_staff_id`),
  KEY `idx_phone` (`phone`),
  KEY `idx_guest_code` (`guest_customer_code`),
  KEY `idx_first_visit` (`first_visit_date`),
  CONSTRAINT `pos_customers_ibfk_1` FOREIGN KEY (`created_by_staff_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pos_customers`
--

LOCK TABLES `pos_customers` WRITE;
/*!40000 ALTER TABLE `pos_customers` DISABLE KEYS */;
/*!40000 ALTER TABLE `pos_customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pricing_rules`
--

DROP TABLE IF EXISTS `pricing_rules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pricing_rules` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `condition_type` varchar(100) NOT NULL COMMENT 'Weekend/Before10AM/Holiday',
  `adjustment_amount` decimal(10,2) NOT NULL COMMENT 'Số tiền tăng/giảm',
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pricing_rules`
--

LOCK TABLES `pricing_rules` WRITE;
/*!40000 ALTER TABLE `pricing_rules` DISABLE KEYS */;
INSERT INTO `pricing_rules` VALUES (1,'Weekend',20000.00,1,'2026-09-24 07:18:34'),(2,'Before10AM',-15000.00,1,'2026-09-24 07:18:34'),(3,'Holiday',30000.00,1,'2026-09-24 07:18:34');
/*!40000 ALTER TABLE `pricing_rules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `promotions`
--

DROP TABLE IF EXISTS `promotions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `promotions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL COMMENT 'Mã public',
  `description` text DEFAULT NULL,
  `discount_amount` decimal(10,2) NOT NULL COMMENT 'Số tiền giảm cố định hoặc %',
  `discount_type` enum('FIXED','PERCENT') DEFAULT 'FIXED',
  `min_order_value` decimal(10,2) DEFAULT 0.00 COMMENT 'Giá trị đơn hàng tối thiểu',
  `max_discount` decimal(10,2) DEFAULT NULL COMMENT 'Số tiền giảm tối đa (chỉ áp dụng cho loại PERCENT)',
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `is_auto_apply` tinyint(1) DEFAULT 0 COMMENT 'True cho sinh nhật/sự kiện hệ thống',
  `usage_limit` int(11) DEFAULT NULL COMMENT 'Giới hạn số lần dùng (NULL = unlimited)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `idx_code` (`code`),
  KEY `idx_dates` (`start_date`,`end_date`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `promotions`
--

LOCK TABLES `promotions` WRITE;
/*!40000 ALTER TABLE `promotions` DISABLE KEYS */;
INSERT INTO `promotions` VALUES (1,'WELCOME2026','Giảm 50K cho khách hàng mới',50000.00,'FIXED',200000.00,NULL,'2026-01-01','2026-12-31',0,NULL,'2026-09-24 07:18:34'),(2,'BIRTHDAY','Voucher sinh nhật - Giảm 20%',20.00,'PERCENT',100000.00,NULL,'2026-01-01','2026-12-31',1,1,'2026-09-24 07:18:34'),(3,'WEEKEND20','Giảm 20% cuối tuần',20.00,'PERCENT',150000.00,NULL,'2026-01-01','2026-12-31',0,NULL,'2026-09-24 07:18:34'),(4,'MEMBER100','Ưu đãi thành viên - Giảm 100K',100000.00,'FIXED',300000.00,NULL,'2026-01-01','2026-12-31',0,NULL,'2026-09-24 07:18:34'),(5,'REWARD_20K','Voucher giảm 20.000đ (đổi điểm)',20000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-24 07:18:34'),(6,'REWARD_50K','Voucher giảm 50.000đ (đổi điểm)',50000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-24 07:18:34'),(7,'REWARD_FREE','Voucher vé miễn phí (đổi điểm)',90000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-24 07:18:34'),(8,'WELCOME_NEW','Chào mừng thành viên mới - Giảm 30K',30000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-24 07:18:34'),(9,'TIER_SILVER','Chúc mừng lên hạng Bạc - Giảm 30K',30000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-24 07:18:34'),(10,'TIER_GOLD','Chúc mừng lên hạng Vàng - Giảm 50K',50000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-24 07:18:34'),(11,'TIER_PLATINUM','Chúc mừng lên hạng Kim Cương - Giảm 100K',100000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-24 07:18:34');
/*!40000 ALTER TABLE `promotions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `reviews` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `movie_id` int(11) NOT NULL,
  `rating` int(11) NOT NULL CHECK (`rating` between 1 and 5),
  `comment` text DEFAULT NULL,
  `status` enum('Pending','Approved','Rejected') DEFAULT 'Pending' COMMENT 'Review moderation status',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_movie` (`user_id`,`movie_id`),
  KEY `idx_movie_rating` (`movie_id`,`rating`),
  KEY `idx_status` (`status`),
  CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,4,1,5,'Phim hay, diễn xuất xuất sắc!','Approved','2026-09-24 07:18:34','2026-09-24 07:18:34'),(2,5,1,4,'Cảm động, đáng xem','Approved','2026-09-24 07:18:34','2026-09-24 07:18:34'),(3,6,3,5,'Con cái rất thích, hoạt hình đẹp','Approved','2026-09-24 07:18:34','2026-09-24 07:18:34'),(4,4,4,5,'Dune 2 siêu phẩm, hình ảnh choáng ngợp!','Approved','2026-09-24 07:18:34','2026-09-24 07:18:34');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `role_permissions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `role_id` int(11) NOT NULL,
  `permission_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_role_permission` (`role_id`,`permission_id`),
  KEY `idx_role` (`role_id`),
  KEY `idx_permission` (`permission_id`),
  CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=249 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permissions`
--

LOCK TABLES `role_permissions` WRITE;
/*!40000 ALTER TABLE `role_permissions` DISABLE KEYS */;
INSERT INTO `role_permissions` VALUES (1,1,13,'2026-09-24 07:18:33'),(2,1,49,'2026-09-24 07:18:33'),(3,1,1,'2026-09-24 07:18:33'),(4,1,45,'2026-09-24 07:18:33'),(5,1,54,'2026-09-24 07:18:33'),(6,1,22,'2026-09-24 07:18:33'),(8,2,31,'2026-09-24 07:18:33'),(9,2,29,'2026-09-24 07:18:33'),(10,2,27,'2026-09-24 07:18:33'),(11,2,13,'2026-09-24 07:18:33'),(12,2,49,'2026-09-24 07:18:33'),(13,2,1,'2026-09-24 07:18:33'),(14,2,45,'2026-09-24 07:18:33'),(15,2,56,'2026-09-24 07:18:33'),(16,2,59,'2026-09-24 07:18:33'),(17,2,57,'2026-09-24 07:18:33'),(18,2,54,'2026-09-24 07:18:33'),(19,2,22,'2026-09-24 07:18:33'),(20,2,40,'2026-09-24 07:18:33'),(21,2,38,'2026-09-24 07:18:33'),(22,2,12,'2026-09-24 07:18:33'),(23,3,31,'2026-09-24 07:18:33'),(24,3,29,'2026-09-24 07:18:33'),(25,3,33,'2026-09-24 07:18:33'),(26,3,28,'2026-09-24 07:18:33'),(27,3,27,'2026-09-24 07:18:33'),(28,3,13,'2026-09-24 07:18:33'),(29,3,49,'2026-09-24 07:18:33'),(30,3,1,'2026-09-24 07:18:33'),(31,3,45,'2026-09-24 07:18:33'),(32,3,54,'2026-09-24 07:18:33'),(33,3,22,'2026-09-24 07:18:33'),(34,3,37,'2026-09-24 07:18:33'),(35,3,36,'2026-09-24 07:18:33'),(36,3,34,'2026-09-24 07:18:33'),(37,3,40,'2026-09-24 07:18:33'),(38,3,38,'2026-09-24 07:18:33'),(39,3,12,'2026-09-24 07:18:33'),(54,4,31,'2026-09-24 07:18:33'),(55,4,29,'2026-09-24 07:18:33'),(56,4,33,'2026-09-24 07:18:33'),(57,4,28,'2026-09-24 07:18:33'),(58,4,27,'2026-09-24 07:18:33'),(59,4,13,'2026-09-24 07:18:33'),(60,4,50,'2026-09-24 07:18:33'),(61,4,52,'2026-09-24 07:18:33'),(62,4,51,'2026-09-24 07:18:33'),(63,4,49,'2026-09-24 07:18:33'),(64,4,17,'2026-09-24 07:18:33'),(65,4,2,'2026-09-24 07:18:33'),(66,4,3,'2026-09-24 07:18:33'),(67,4,1,'2026-09-24 07:18:33'),(68,4,46,'2026-09-24 07:18:33'),(69,4,47,'2026-09-24 07:18:33'),(70,4,45,'2026-09-24 07:18:33'),(71,4,41,'2026-09-24 07:18:33'),(72,4,44,'2026-09-24 07:18:33'),(73,4,43,'2026-09-24 07:18:33'),(74,4,42,'2026-09-24 07:18:33'),(75,4,60,'2026-09-24 07:18:33'),(76,4,58,'2026-09-24 07:18:33'),(77,4,61,'2026-09-24 07:18:33'),(78,4,54,'2026-09-24 07:18:33'),(79,4,55,'2026-09-24 07:18:33'),(80,4,26,'2026-09-24 07:18:33'),(81,4,23,'2026-09-24 07:18:33'),(82,4,25,'2026-09-24 07:18:33'),(83,4,24,'2026-09-24 07:18:33'),(84,4,22,'2026-09-24 07:18:33'),(85,4,37,'2026-09-24 07:18:33'),(86,4,36,'2026-09-24 07:18:33'),(87,4,34,'2026-09-24 07:18:33'),(88,4,40,'2026-09-24 07:18:33'),(89,4,39,'2026-09-24 07:18:33'),(90,4,38,'2026-09-24 07:18:33'),(91,4,12,'2026-09-24 07:18:33'),(117,5,27,'2026-09-24 07:18:33'),(118,5,28,'2026-09-24 07:18:33'),(119,5,29,'2026-09-24 07:18:33'),(120,5,30,'2026-09-24 07:18:33'),(121,5,31,'2026-09-24 07:18:33'),(122,5,32,'2026-09-24 07:18:33'),(123,5,33,'2026-09-24 07:18:33'),(124,5,13,'2026-09-24 07:18:33'),(125,5,14,'2026-09-24 07:18:33'),(126,5,15,'2026-09-24 07:18:33'),(127,5,16,'2026-09-24 07:18:33'),(128,5,49,'2026-09-24 07:18:33'),(129,5,50,'2026-09-24 07:18:33'),(130,5,51,'2026-09-24 07:18:33'),(131,5,52,'2026-09-24 07:18:33'),(132,5,53,'2026-09-24 07:18:33'),(133,5,17,'2026-09-24 07:18:33'),(134,5,18,'2026-09-24 07:18:33'),(135,5,19,'2026-09-24 07:18:33'),(136,5,20,'2026-09-24 07:18:33'),(137,5,21,'2026-09-24 07:18:33'),(138,5,1,'2026-09-24 07:18:33'),(139,5,2,'2026-09-24 07:18:33'),(140,5,3,'2026-09-24 07:18:33'),(141,5,4,'2026-09-24 07:18:33'),(142,5,5,'2026-09-24 07:18:33'),(143,5,6,'2026-09-24 07:18:33'),(144,5,45,'2026-09-24 07:18:33'),(145,5,46,'2026-09-24 07:18:33'),(146,5,47,'2026-09-24 07:18:33'),(147,5,48,'2026-09-24 07:18:33'),(148,5,41,'2026-09-24 07:18:33'),(149,5,42,'2026-09-24 07:18:33'),(150,5,43,'2026-09-24 07:18:33'),(151,5,44,'2026-09-24 07:18:33'),(152,5,54,'2026-09-24 07:18:33'),(153,5,55,'2026-09-24 07:18:33'),(154,5,56,'2026-09-24 07:18:33'),(155,5,57,'2026-09-24 07:18:33'),(156,5,58,'2026-09-24 07:18:33'),(157,5,59,'2026-09-24 07:18:33'),(158,5,60,'2026-09-24 07:18:33'),(159,5,61,'2026-09-24 07:18:33'),(160,5,62,'2026-09-24 07:18:33'),(161,5,22,'2026-09-24 07:18:33'),(162,5,23,'2026-09-24 07:18:33'),(163,5,24,'2026-09-24 07:18:33'),(164,5,25,'2026-09-24 07:18:33'),(165,5,26,'2026-09-24 07:18:33'),(166,5,63,'2026-09-24 07:18:33'),(167,5,64,'2026-09-24 07:18:33'),(168,5,65,'2026-09-24 07:18:33'),(169,5,34,'2026-09-24 07:18:33'),(170,5,35,'2026-09-24 07:18:33'),(171,5,36,'2026-09-24 07:18:33'),(172,5,37,'2026-09-24 07:18:33'),(173,5,38,'2026-09-24 07:18:33'),(174,5,39,'2026-09-24 07:18:33'),(175,5,40,'2026-09-24 07:18:33'),(176,5,7,'2026-09-24 07:18:33'),(177,5,8,'2026-09-24 07:18:33'),(178,5,9,'2026-09-24 07:18:33'),(179,5,10,'2026-09-24 07:18:33'),(180,5,11,'2026-09-24 07:18:33'),(181,5,12,'2026-09-24 07:18:33');
/*!40000 ALTER TABLE `role_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL COMMENT 'Guest/Member/Staff/Manager/Admin',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Guest','2026-09-24 07:18:33'),(2,'Member','2026-09-24 07:18:33'),(3,'Staff','2026-09-24 07:18:33'),(4,'Manager','2026-09-24 07:18:33'),(5,'Admin','2026-09-24 07:18:33');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seat_holds`
--

DROP TABLE IF EXISTS `seat_holds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `seat_holds` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `showtime_id` int(11) NOT NULL,
  `seat_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_showtime_seat` (`showtime_id`,`seat_id`),
  KEY `idx_expires` (`expires_at`),
  KEY `idx_user` (`user_id`,`showtime_id`),
  KEY `seat_id` (`seat_id`),
  CONSTRAINT `seat_holds_ibfk_1` FOREIGN KEY (`showtime_id`) REFERENCES `showtimes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `seat_holds_ibfk_2` FOREIGN KEY (`seat_id`) REFERENCES `seats` (`id`) ON DELETE CASCADE,
  CONSTRAINT `seat_holds_ibfk_3` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seat_holds`
--

LOCK TABLES `seat_holds` WRITE;
/*!40000 ALTER TABLE `seat_holds` DISABLE KEYS */;
/*!40000 ALTER TABLE `seat_holds` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seat_types`
--

DROP TABLE IF EXISTS `seat_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `seat_types` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL COMMENT 'Standard/VIP/Sweetbox',
  `price_multiplier` decimal(3,2) NOT NULL DEFAULT 1.00 COMMENT 'Hệ số nhân giá',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seat_types`
--

LOCK TABLES `seat_types` WRITE;
/*!40000 ALTER TABLE `seat_types` DISABLE KEYS */;
INSERT INTO `seat_types` VALUES (1,'Standard',1.00,'2026-09-24 07:18:34'),(2,'VIP',1.50,'2026-09-24 07:18:34'),(3,'Sweetbox',2.00,'2026-09-24 07:18:34');
/*!40000 ALTER TABLE `seat_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seats`
--

DROP TABLE IF EXISTS `seats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `seats` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cinema_hall_id` int(11) NOT NULL,
  `row_code` varchar(5) NOT NULL COMMENT 'A/B/C/D',
  `number` int(11) NOT NULL COMMENT 'Số ghế trong hàng',
  `seat_type_id` int(11) NOT NULL,
  `status` enum('Active','Broken','Inactive') DEFAULT 'Active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_seat` (`cinema_hall_id`,`row_code`,`number`),
  KEY `seat_type_id` (`seat_type_id`),
  KEY `idx_hall_status` (`cinema_hall_id`,`status`),
  CONSTRAINT `seats_ibfk_1` FOREIGN KEY (`cinema_hall_id`) REFERENCES `cinema_halls` (`id`) ON DELETE CASCADE,
  CONSTRAINT `seats_ibfk_2` FOREIGN KEY (`seat_type_id`) REFERENCES `seat_types` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=891 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seats`
--

LOCK TABLES `seats` WRITE;
/*!40000 ALTER TABLE `seats` DISABLE KEYS */;
INSERT INTO `seats` VALUES (1,1,'A',1,1,'Active','2026-09-24 07:18:34'),(2,1,'A',2,1,'Active','2026-09-24 07:18:34'),(3,1,'A',3,1,'Active','2026-09-24 07:18:34'),(4,1,'A',4,1,'Active','2026-09-24 07:18:34'),(5,1,'A',5,1,'Active','2026-09-24 07:18:34'),(6,1,'A',6,1,'Active','2026-09-24 07:18:34'),(7,1,'A',7,1,'Active','2026-09-24 07:18:34'),(8,1,'A',8,1,'Active','2026-09-24 07:18:34'),(9,1,'A',9,1,'Active','2026-09-24 07:18:34'),(10,1,'A',10,1,'Active','2026-09-24 07:18:34'),(11,1,'B',1,1,'Active','2026-09-24 07:18:34'),(12,1,'B',2,1,'Active','2026-09-24 07:18:34'),(13,1,'B',3,1,'Active','2026-09-24 07:18:34'),(14,1,'B',4,1,'Active','2026-09-24 07:18:34'),(15,1,'B',5,1,'Active','2026-09-24 07:18:34'),(16,1,'B',6,1,'Active','2026-09-24 07:18:34'),(17,1,'B',7,1,'Active','2026-09-24 07:18:34'),(18,1,'B',8,1,'Active','2026-09-24 07:18:34'),(19,1,'B',9,1,'Active','2026-09-24 07:18:34'),(20,1,'B',10,1,'Active','2026-09-24 07:18:34'),(21,1,'C',1,1,'Active','2026-09-24 07:18:34'),(22,1,'C',2,1,'Active','2026-09-24 07:18:34'),(23,1,'C',3,1,'Active','2026-09-24 07:18:34'),(24,1,'C',4,1,'Active','2026-09-24 07:18:34'),(25,1,'C',5,1,'Active','2026-09-24 07:18:34'),(26,1,'C',6,1,'Active','2026-09-24 07:18:34'),(27,1,'C',7,1,'Active','2026-09-24 07:18:34'),(28,1,'C',8,1,'Active','2026-09-24 07:18:34'),(29,1,'C',9,1,'Active','2026-09-24 07:18:34'),(30,1,'C',10,1,'Active','2026-09-24 07:18:34'),(31,1,'D',1,1,'Active','2026-09-24 07:18:34'),(32,1,'D',2,1,'Active','2026-09-24 07:18:34'),(33,1,'D',3,1,'Active','2026-09-24 07:18:34'),(34,1,'D',4,1,'Active','2026-09-24 07:18:34'),(35,1,'D',5,1,'Active','2026-09-24 07:18:34'),(36,1,'D',6,1,'Active','2026-09-24 07:18:34'),(37,1,'D',7,1,'Active','2026-09-24 07:18:34'),(38,1,'D',8,1,'Active','2026-09-24 07:18:34'),(39,1,'D',9,1,'Active','2026-09-24 07:18:34'),(40,1,'D',10,1,'Active','2026-09-24 07:18:34'),(41,1,'E',1,1,'Active','2026-09-24 07:18:34'),(42,1,'E',2,1,'Active','2026-09-24 07:18:34'),(43,1,'E',3,1,'Active','2026-09-24 07:18:34'),(44,1,'E',4,1,'Active','2026-09-24 07:18:34'),(45,1,'E',5,1,'Active','2026-09-24 07:18:34'),(46,1,'E',6,1,'Active','2026-09-24 07:18:34'),(47,1,'E',7,1,'Active','2026-09-24 07:18:34'),(48,1,'E',8,1,'Active','2026-09-24 07:18:34'),(49,1,'E',9,1,'Active','2026-09-24 07:18:34'),(50,1,'E',10,1,'Active','2026-09-24 07:18:34'),(51,1,'F',1,1,'Active','2026-09-24 07:18:34'),(52,1,'F',2,1,'Active','2026-09-24 07:18:34'),(53,1,'F',3,1,'Active','2026-09-24 07:18:34'),(54,1,'F',4,2,'Active','2026-09-24 07:18:34'),(55,1,'F',5,2,'Active','2026-09-24 07:18:34'),(56,1,'F',6,2,'Active','2026-09-24 07:18:34'),(57,1,'F',7,2,'Active','2026-09-24 07:18:34'),(58,1,'F',8,1,'Active','2026-09-24 07:18:34'),(59,1,'F',9,1,'Active','2026-09-24 07:18:34'),(60,1,'F',10,1,'Active','2026-09-24 07:18:34'),(61,1,'G',1,1,'Active','2026-09-24 07:18:34'),(62,1,'G',2,1,'Active','2026-09-24 07:18:34'),(63,1,'G',3,1,'Active','2026-09-24 07:18:34'),(64,1,'G',4,2,'Active','2026-09-24 07:18:34'),(65,1,'G',5,2,'Active','2026-09-24 07:18:34'),(66,1,'G',6,2,'Active','2026-09-24 07:18:34'),(67,1,'G',7,2,'Active','2026-09-24 07:18:34'),(68,1,'G',8,1,'Active','2026-09-24 07:18:34'),(69,1,'G',9,1,'Active','2026-09-24 07:18:34'),(70,1,'G',10,1,'Active','2026-09-24 07:18:34'),(71,1,'H',1,1,'Active','2026-09-24 07:18:34'),(72,1,'H',2,1,'Active','2026-09-24 07:18:34'),(73,1,'H',3,1,'Active','2026-09-24 07:18:34'),(74,1,'H',4,1,'Active','2026-09-24 07:18:34'),(75,1,'H',5,3,'Active','2026-09-24 07:18:34'),(76,1,'H',6,3,'Active','2026-09-24 07:18:34'),(77,1,'H',7,1,'Active','2026-09-24 07:18:34'),(78,1,'H',8,1,'Active','2026-09-24 07:18:34'),(79,1,'H',9,1,'Active','2026-09-24 07:18:34'),(80,1,'H',10,1,'Active','2026-09-24 07:18:34'),(81,1,'I',1,1,'Active','2026-09-24 07:18:34'),(82,1,'I',2,1,'Active','2026-09-24 07:18:34'),(83,1,'I',3,1,'Active','2026-09-24 07:18:34'),(84,1,'I',4,1,'Active','2026-09-24 07:18:34'),(85,1,'I',5,1,'Active','2026-09-24 07:18:34'),(86,1,'I',6,1,'Active','2026-09-24 07:18:34'),(87,1,'I',7,1,'Active','2026-09-24 07:18:34'),(88,1,'I',8,1,'Active','2026-09-24 07:18:34'),(89,1,'I',9,1,'Active','2026-09-24 07:18:34'),(90,1,'I',10,1,'Active','2026-09-24 07:18:34'),(91,1,'J',1,1,'Active','2026-09-24 07:18:34'),(92,1,'J',2,1,'Active','2026-09-24 07:18:34'),(93,1,'J',3,1,'Active','2026-09-24 07:18:34'),(94,1,'J',4,1,'Active','2026-09-24 07:18:34'),(95,1,'J',5,1,'Active','2026-09-24 07:18:34'),(96,1,'J',6,1,'Active','2026-09-24 07:18:34'),(97,1,'J',7,1,'Active','2026-09-24 07:18:34'),(98,1,'J',8,1,'Active','2026-09-24 07:18:34'),(99,1,'J',9,1,'Active','2026-09-24 07:18:34'),(100,1,'J',10,1,'Active','2026-09-24 07:18:34'),(101,1,'K',1,1,'Active','2026-09-24 07:18:34'),(102,1,'K',2,1,'Active','2026-09-24 07:18:34'),(103,1,'K',3,1,'Active','2026-09-24 07:18:34'),(104,1,'K',4,1,'Active','2026-09-24 07:18:34'),(105,1,'K',5,1,'Active','2026-09-24 07:18:34'),(106,1,'K',6,1,'Active','2026-09-24 07:18:34'),(107,1,'K',7,1,'Active','2026-09-24 07:18:34'),(108,1,'K',8,1,'Active','2026-09-24 07:18:34'),(109,1,'K',9,1,'Active','2026-09-24 07:18:34'),(110,1,'K',10,1,'Active','2026-09-24 07:18:34'),(111,1,'L',1,1,'Active','2026-09-24 07:18:34'),(112,1,'L',2,1,'Active','2026-09-24 07:18:34'),(113,1,'L',3,1,'Active','2026-09-24 07:18:34'),(114,1,'L',4,1,'Active','2026-09-24 07:18:34'),(115,1,'L',5,1,'Active','2026-09-24 07:18:34'),(116,1,'L',6,1,'Active','2026-09-24 07:18:34'),(117,1,'L',7,1,'Active','2026-09-24 07:18:34'),(118,1,'L',8,1,'Active','2026-09-24 07:18:34'),(119,1,'L',9,1,'Active','2026-09-24 07:18:34'),(120,1,'L',10,1,'Active','2026-09-24 07:18:34'),(128,2,'A',1,1,'Active','2026-09-24 07:18:34'),(129,2,'A',2,1,'Active','2026-09-24 07:18:34'),(130,2,'A',3,1,'Active','2026-09-24 07:18:34'),(131,2,'A',4,1,'Active','2026-09-24 07:18:34'),(132,2,'A',5,1,'Active','2026-09-24 07:18:34'),(133,2,'A',6,1,'Active','2026-09-24 07:18:34'),(134,2,'A',7,1,'Active','2026-09-24 07:18:34'),(135,2,'A',8,1,'Active','2026-09-24 07:18:34'),(136,2,'A',9,1,'Active','2026-09-24 07:18:34'),(137,2,'A',10,1,'Active','2026-09-24 07:18:34'),(138,2,'B',1,1,'Active','2026-09-24 07:18:34'),(139,2,'B',2,1,'Active','2026-09-24 07:18:34'),(140,2,'B',3,1,'Active','2026-09-24 07:18:34'),(141,2,'B',4,1,'Active','2026-09-24 07:18:34'),(142,2,'B',5,1,'Active','2026-09-24 07:18:34'),(143,2,'B',6,1,'Active','2026-09-24 07:18:34'),(144,2,'B',7,1,'Active','2026-09-24 07:18:34'),(145,2,'B',8,1,'Active','2026-09-24 07:18:34'),(146,2,'B',9,1,'Active','2026-09-24 07:18:34'),(147,2,'B',10,1,'Active','2026-09-24 07:18:34'),(148,2,'C',1,1,'Active','2026-09-24 07:18:34'),(149,2,'C',2,1,'Active','2026-09-24 07:18:34'),(150,2,'C',3,1,'Active','2026-09-24 07:18:34'),(151,2,'C',4,1,'Active','2026-09-24 07:18:34'),(152,2,'C',5,1,'Active','2026-09-24 07:18:34'),(153,2,'C',6,1,'Active','2026-09-24 07:18:34'),(154,2,'C',7,1,'Active','2026-09-24 07:18:34'),(155,2,'C',8,1,'Active','2026-09-24 07:18:34'),(156,2,'C',9,1,'Active','2026-09-24 07:18:34'),(157,2,'C',10,1,'Active','2026-09-24 07:18:34'),(158,2,'D',1,1,'Active','2026-09-24 07:18:34'),(159,2,'D',2,1,'Active','2026-09-24 07:18:34'),(160,2,'D',3,1,'Active','2026-09-24 07:18:34'),(161,2,'D',4,1,'Active','2026-09-24 07:18:34'),(162,2,'D',5,1,'Active','2026-09-24 07:18:34'),(163,2,'D',6,1,'Active','2026-09-24 07:18:34'),(164,2,'D',7,1,'Active','2026-09-24 07:18:34'),(165,2,'D',8,1,'Active','2026-09-24 07:18:34'),(166,2,'D',9,1,'Active','2026-09-24 07:18:34'),(167,2,'D',10,1,'Active','2026-09-24 07:18:34'),(168,2,'E',1,1,'Active','2026-09-24 07:18:34'),(169,2,'E',2,1,'Active','2026-09-24 07:18:34'),(170,2,'E',3,1,'Active','2026-09-24 07:18:34'),(171,2,'E',4,1,'Active','2026-09-24 07:18:34'),(172,2,'E',5,1,'Active','2026-09-24 07:18:34'),(173,2,'E',6,1,'Active','2026-09-24 07:18:34'),(174,2,'E',7,1,'Active','2026-09-24 07:18:34'),(175,2,'E',8,1,'Active','2026-09-24 07:18:34'),(176,2,'E',9,1,'Active','2026-09-24 07:18:34'),(177,2,'E',10,1,'Active','2026-09-24 07:18:34'),(178,2,'F',1,1,'Active','2026-09-24 07:18:34'),(179,2,'F',2,1,'Active','2026-09-24 07:18:34'),(180,2,'F',3,1,'Active','2026-09-24 07:18:34'),(181,2,'F',4,1,'Active','2026-09-24 07:18:34'),(182,2,'F',5,1,'Active','2026-09-24 07:18:34'),(183,2,'F',6,1,'Active','2026-09-24 07:18:34'),(184,2,'F',7,1,'Active','2026-09-24 07:18:34'),(185,2,'F',8,1,'Active','2026-09-24 07:18:34'),(186,2,'F',9,1,'Active','2026-09-24 07:18:34'),(187,2,'F',10,1,'Active','2026-09-24 07:18:34'),(188,2,'G',1,1,'Active','2026-09-24 07:18:34'),(189,2,'G',2,1,'Active','2026-09-24 07:18:34'),(190,2,'G',3,2,'Active','2026-09-24 07:18:34'),(191,2,'G',4,2,'Active','2026-09-24 07:18:34'),(192,2,'G',5,2,'Active','2026-09-24 07:18:34'),(193,2,'G',6,2,'Active','2026-09-24 07:18:34'),(194,2,'G',7,2,'Active','2026-09-24 07:18:34'),(195,2,'G',8,2,'Active','2026-09-24 07:18:34'),(196,2,'G',9,1,'Active','2026-09-24 07:18:34'),(197,2,'G',10,1,'Active','2026-09-24 07:18:34'),(198,2,'H',1,1,'Active','2026-09-24 07:18:34'),(199,2,'H',2,1,'Active','2026-09-24 07:18:34'),(200,2,'H',3,2,'Active','2026-09-24 07:18:34'),(201,2,'H',4,2,'Active','2026-09-24 07:18:34'),(202,2,'H',5,2,'Active','2026-09-24 07:18:34'),(203,2,'H',6,2,'Active','2026-09-24 07:18:34'),(204,2,'H',7,2,'Active','2026-09-24 07:18:34'),(205,2,'H',8,2,'Active','2026-09-24 07:18:34'),(206,2,'H',9,1,'Active','2026-09-24 07:18:34'),(207,2,'H',10,1,'Active','2026-09-24 07:18:34'),(208,2,'I',1,1,'Active','2026-09-24 07:18:34'),(209,2,'I',2,1,'Active','2026-09-24 07:18:34'),(210,2,'I',3,1,'Active','2026-09-24 07:18:34'),(211,2,'I',4,1,'Active','2026-09-24 07:18:34'),(212,2,'I',5,1,'Active','2026-09-24 07:18:34'),(213,2,'I',6,1,'Active','2026-09-24 07:18:34'),(214,2,'I',7,1,'Active','2026-09-24 07:18:34'),(215,2,'I',8,1,'Active','2026-09-24 07:18:34'),(216,2,'I',9,1,'Active','2026-09-24 07:18:34'),(217,2,'I',10,1,'Active','2026-09-24 07:18:34'),(218,2,'J',1,1,'Active','2026-09-24 07:18:34'),(219,2,'J',2,1,'Active','2026-09-24 07:18:34'),(220,2,'J',3,1,'Active','2026-09-24 07:18:34'),(221,2,'J',4,1,'Active','2026-09-24 07:18:34'),(222,2,'J',5,1,'Active','2026-09-24 07:18:34'),(223,2,'J',6,1,'Active','2026-09-24 07:18:34'),(224,2,'J',7,1,'Active','2026-09-24 07:18:34'),(225,2,'J',8,1,'Active','2026-09-24 07:18:34'),(226,2,'J',9,1,'Active','2026-09-24 07:18:34'),(227,2,'J',10,1,'Active','2026-09-24 07:18:34'),(228,2,'K',1,1,'Active','2026-09-24 07:18:34'),(229,2,'K',2,1,'Active','2026-09-24 07:18:34'),(230,2,'K',3,1,'Active','2026-09-24 07:18:34'),(231,2,'K',4,1,'Active','2026-09-24 07:18:34'),(232,2,'K',5,1,'Active','2026-09-24 07:18:34'),(233,2,'K',6,1,'Active','2026-09-24 07:18:34'),(234,2,'K',7,1,'Active','2026-09-24 07:18:34'),(235,2,'K',8,1,'Active','2026-09-24 07:18:34'),(236,2,'K',9,1,'Active','2026-09-24 07:18:34'),(237,2,'K',10,1,'Active','2026-09-24 07:18:34'),(238,2,'L',1,1,'Active','2026-09-24 07:18:34'),(239,2,'L',2,1,'Active','2026-09-24 07:18:34'),(240,2,'L',3,1,'Active','2026-09-24 07:18:34'),(241,2,'L',4,1,'Active','2026-09-24 07:18:34'),(242,2,'L',5,1,'Active','2026-09-24 07:18:34'),(243,2,'L',6,1,'Active','2026-09-24 07:18:34'),(244,2,'L',7,1,'Active','2026-09-24 07:18:34'),(245,2,'L',8,1,'Active','2026-09-24 07:18:34'),(246,2,'L',9,1,'Active','2026-09-24 07:18:34'),(247,2,'L',10,1,'Active','2026-09-24 07:18:34'),(255,3,'A',1,1,'Active','2026-09-24 07:18:34'),(256,3,'A',2,1,'Active','2026-09-24 07:18:34'),(257,3,'A',3,1,'Active','2026-09-24 07:18:34'),(258,3,'A',4,1,'Active','2026-09-24 07:18:34'),(259,3,'A',5,1,'Active','2026-09-24 07:18:34'),(260,3,'A',6,1,'Active','2026-09-24 07:18:34'),(261,3,'A',7,1,'Active','2026-09-24 07:18:34'),(262,3,'A',8,1,'Active','2026-09-24 07:18:34'),(263,3,'A',9,1,'Active','2026-09-24 07:18:34'),(264,3,'A',10,1,'Active','2026-09-24 07:18:34'),(265,3,'B',1,1,'Active','2026-09-24 07:18:34'),(266,3,'B',2,1,'Active','2026-09-24 07:18:34'),(267,3,'B',3,1,'Active','2026-09-24 07:18:34'),(268,3,'B',4,1,'Active','2026-09-24 07:18:34'),(269,3,'B',5,1,'Active','2026-09-24 07:18:34'),(270,3,'B',6,1,'Active','2026-09-24 07:18:34'),(271,3,'B',7,1,'Active','2026-09-24 07:18:34'),(272,3,'B',8,1,'Active','2026-09-24 07:18:34'),(273,3,'B',9,1,'Active','2026-09-24 07:18:34'),(274,3,'B',10,1,'Active','2026-09-24 07:18:34'),(275,3,'C',1,1,'Active','2026-09-24 07:18:34'),(276,3,'C',2,1,'Active','2026-09-24 07:18:34'),(277,3,'C',3,1,'Active','2026-09-24 07:18:34'),(278,3,'C',4,1,'Active','2026-09-24 07:18:34'),(279,3,'C',5,1,'Active','2026-09-24 07:18:34'),(280,3,'C',6,1,'Active','2026-09-24 07:18:34'),(281,3,'C',7,1,'Active','2026-09-24 07:18:34'),(282,3,'C',8,1,'Active','2026-09-24 07:18:34'),(283,3,'C',9,1,'Active','2026-09-24 07:18:34'),(284,3,'C',10,1,'Active','2026-09-24 07:18:34'),(285,3,'D',1,1,'Active','2026-09-24 07:18:34'),(286,3,'D',2,1,'Active','2026-09-24 07:18:34'),(287,3,'D',3,1,'Active','2026-09-24 07:18:34'),(288,3,'D',4,1,'Active','2026-09-24 07:18:34'),(289,3,'D',5,1,'Active','2026-09-24 07:18:34'),(290,3,'D',6,1,'Active','2026-09-24 07:18:34'),(291,3,'D',7,1,'Active','2026-09-24 07:18:34'),(292,3,'D',8,1,'Active','2026-09-24 07:18:34'),(293,3,'D',9,1,'Active','2026-09-24 07:18:34'),(294,3,'D',10,1,'Active','2026-09-24 07:18:34'),(295,3,'E',1,1,'Active','2026-09-24 07:18:34'),(296,3,'E',2,1,'Active','2026-09-24 07:18:34'),(297,3,'E',3,1,'Active','2026-09-24 07:18:34'),(298,3,'E',4,1,'Active','2026-09-24 07:18:34'),(299,3,'E',5,1,'Active','2026-09-24 07:18:34'),(300,3,'E',6,1,'Active','2026-09-24 07:18:34'),(301,3,'E',7,1,'Active','2026-09-24 07:18:34'),(302,3,'E',8,1,'Active','2026-09-24 07:18:34'),(303,3,'E',9,1,'Active','2026-09-24 07:18:34'),(304,3,'E',10,1,'Active','2026-09-24 07:18:34'),(305,3,'F',1,1,'Active','2026-09-24 07:18:34'),(306,3,'F',2,1,'Active','2026-09-24 07:18:34'),(307,3,'F',3,1,'Active','2026-09-24 07:18:34'),(308,3,'F',4,1,'Active','2026-09-24 07:18:34'),(309,3,'F',5,1,'Active','2026-09-24 07:18:34'),(310,3,'F',6,1,'Active','2026-09-24 07:18:34'),(311,3,'F',7,1,'Active','2026-09-24 07:18:34'),(312,3,'F',8,1,'Active','2026-09-24 07:18:34'),(313,3,'F',9,1,'Active','2026-09-24 07:18:34'),(314,3,'F',10,1,'Active','2026-09-24 07:18:34'),(315,3,'G',1,1,'Active','2026-09-24 07:18:34'),(316,3,'G',2,1,'Active','2026-09-24 07:18:34'),(317,3,'G',3,1,'Active','2026-09-24 07:18:34'),(318,3,'G',4,1,'Active','2026-09-24 07:18:34'),(319,3,'G',5,1,'Active','2026-09-24 07:18:34'),(320,3,'G',6,1,'Active','2026-09-24 07:18:34'),(321,3,'G',7,1,'Active','2026-09-24 07:18:34'),(322,3,'G',8,1,'Active','2026-09-24 07:18:34'),(323,3,'G',9,1,'Active','2026-09-24 07:18:34'),(324,3,'G',10,1,'Active','2026-09-24 07:18:34'),(325,3,'H',1,1,'Active','2026-09-24 07:18:34'),(326,3,'H',2,1,'Active','2026-09-24 07:18:34'),(327,3,'H',3,2,'Active','2026-09-24 07:18:34'),(328,3,'H',4,2,'Active','2026-09-24 07:18:34'),(329,3,'H',5,2,'Active','2026-09-24 07:18:34'),(330,3,'H',6,2,'Active','2026-09-24 07:18:34'),(331,3,'H',7,2,'Active','2026-09-24 07:18:34'),(332,3,'H',8,2,'Active','2026-09-24 07:18:34'),(333,3,'H',9,1,'Active','2026-09-24 07:18:34'),(334,3,'H',10,1,'Active','2026-09-24 07:18:34'),(335,3,'I',1,1,'Active','2026-09-24 07:18:34'),(336,3,'I',2,1,'Active','2026-09-24 07:18:34'),(337,3,'I',3,2,'Active','2026-09-24 07:18:34'),(338,3,'I',4,2,'Active','2026-09-24 07:18:34'),(339,3,'I',5,2,'Active','2026-09-24 07:18:34'),(340,3,'I',6,2,'Active','2026-09-24 07:18:34'),(341,3,'I',7,2,'Active','2026-09-24 07:18:34'),(342,3,'I',8,2,'Active','2026-09-24 07:18:34'),(343,3,'I',9,1,'Active','2026-09-24 07:18:34'),(344,3,'I',10,1,'Active','2026-09-24 07:18:34'),(345,3,'J',1,1,'Active','2026-09-24 07:18:34'),(346,3,'J',2,1,'Active','2026-09-24 07:18:34'),(347,3,'J',3,2,'Active','2026-09-24 07:18:34'),(348,3,'J',4,2,'Active','2026-09-24 07:18:34'),(349,3,'J',5,2,'Active','2026-09-24 07:18:34'),(350,3,'J',6,2,'Active','2026-09-24 07:18:34'),(351,3,'J',7,2,'Active','2026-09-24 07:18:34'),(352,3,'J',8,2,'Active','2026-09-24 07:18:34'),(353,3,'J',9,1,'Active','2026-09-24 07:18:34'),(354,3,'J',10,1,'Active','2026-09-24 07:18:34'),(355,3,'K',1,1,'Active','2026-09-24 07:18:34'),(356,3,'K',2,1,'Active','2026-09-24 07:18:34'),(357,3,'K',3,2,'Active','2026-09-24 07:18:34'),(358,3,'K',4,2,'Active','2026-09-24 07:18:34'),(359,3,'K',5,2,'Active','2026-09-24 07:18:34'),(360,3,'K',6,2,'Active','2026-09-24 07:18:34'),(361,3,'K',7,2,'Active','2026-09-24 07:18:34'),(362,3,'K',8,2,'Active','2026-09-24 07:18:34'),(363,3,'K',9,1,'Active','2026-09-24 07:18:34'),(364,3,'K',10,1,'Active','2026-09-24 07:18:34'),(365,3,'L',1,1,'Active','2026-09-24 07:18:34'),(366,3,'L',2,1,'Active','2026-09-24 07:18:34'),(367,3,'L',3,1,'Active','2026-09-24 07:18:34'),(368,3,'L',4,1,'Active','2026-09-24 07:18:34'),(369,3,'L',5,1,'Active','2026-09-24 07:18:34'),(370,3,'L',6,1,'Active','2026-09-24 07:18:34'),(371,3,'L',7,1,'Active','2026-09-24 07:18:34'),(372,3,'L',8,1,'Active','2026-09-24 07:18:34'),(373,3,'L',9,1,'Active','2026-09-24 07:18:34'),(374,3,'L',10,1,'Active','2026-09-24 07:18:34'),(375,3,'M',1,1,'Active','2026-09-24 07:18:34'),(376,3,'M',2,1,'Active','2026-09-24 07:18:34'),(377,3,'M',3,1,'Active','2026-09-24 07:18:34'),(378,3,'M',4,1,'Active','2026-09-24 07:18:34'),(379,3,'M',5,1,'Active','2026-09-24 07:18:34'),(380,3,'M',6,1,'Active','2026-09-24 07:18:34'),(381,3,'M',7,1,'Active','2026-09-24 07:18:34'),(382,3,'M',8,1,'Active','2026-09-24 07:18:34'),(383,3,'M',9,1,'Active','2026-09-24 07:18:34'),(384,3,'M',10,1,'Active','2026-09-24 07:18:34'),(385,3,'N',1,1,'Active','2026-09-24 07:18:34'),(386,3,'N',2,1,'Active','2026-09-24 07:18:34'),(387,3,'N',3,1,'Active','2026-09-24 07:18:34'),(388,3,'N',4,1,'Active','2026-09-24 07:18:34'),(389,3,'N',5,1,'Active','2026-09-24 07:18:34'),(390,3,'N',6,1,'Active','2026-09-24 07:18:34'),(391,3,'N',7,1,'Active','2026-09-24 07:18:34'),(392,3,'N',8,1,'Active','2026-09-24 07:18:34'),(393,3,'N',9,1,'Active','2026-09-24 07:18:34'),(394,3,'N',10,1,'Active','2026-09-24 07:18:34'),(395,3,'O',1,1,'Active','2026-09-24 07:18:34'),(396,3,'O',2,1,'Active','2026-09-24 07:18:34'),(397,3,'O',3,1,'Active','2026-09-24 07:18:34'),(398,3,'O',4,1,'Active','2026-09-24 07:18:34'),(399,3,'O',5,1,'Active','2026-09-24 07:18:34'),(400,3,'O',6,1,'Active','2026-09-24 07:18:34'),(401,3,'O',7,1,'Active','2026-09-24 07:18:34'),(402,3,'O',8,1,'Active','2026-09-24 07:18:34'),(403,3,'O',9,1,'Active','2026-09-24 07:18:34'),(404,3,'O',10,1,'Active','2026-09-24 07:18:34'),(510,4,'A',1,1,'Active','2026-09-24 07:18:34'),(511,4,'A',2,1,'Active','2026-09-24 07:18:34'),(512,4,'A',3,1,'Active','2026-09-24 07:18:34'),(513,4,'A',4,1,'Active','2026-09-24 07:18:34'),(514,4,'A',5,1,'Active','2026-09-24 07:18:34'),(515,4,'A',6,1,'Active','2026-09-24 07:18:34'),(516,4,'A',7,1,'Active','2026-09-24 07:18:34'),(517,4,'A',8,1,'Active','2026-09-24 07:18:34'),(518,4,'A',9,1,'Active','2026-09-24 07:18:34'),(519,4,'A',10,1,'Active','2026-09-24 07:18:34'),(520,4,'B',1,1,'Active','2026-09-24 07:18:34'),(521,4,'B',2,1,'Active','2026-09-24 07:18:34'),(522,4,'B',3,1,'Active','2026-09-24 07:18:34'),(523,4,'B',4,1,'Active','2026-09-24 07:18:34'),(524,4,'B',5,1,'Active','2026-09-24 07:18:34'),(525,4,'B',6,1,'Active','2026-09-24 07:18:34'),(526,4,'B',7,1,'Active','2026-09-24 07:18:34'),(527,4,'B',8,1,'Active','2026-09-24 07:18:34'),(528,4,'B',9,1,'Active','2026-09-24 07:18:34'),(529,4,'B',10,1,'Active','2026-09-24 07:18:34'),(530,4,'C',1,1,'Active','2026-09-24 07:18:34'),(531,4,'C',2,1,'Active','2026-09-24 07:18:34'),(532,4,'C',3,1,'Active','2026-09-24 07:18:34'),(533,4,'C',4,1,'Active','2026-09-24 07:18:34'),(534,4,'C',5,1,'Active','2026-09-24 07:18:34'),(535,4,'C',6,1,'Active','2026-09-24 07:18:34'),(536,4,'C',7,1,'Active','2026-09-24 07:18:34'),(537,4,'C',8,1,'Active','2026-09-24 07:18:34'),(538,4,'C',9,1,'Active','2026-09-24 07:18:34'),(539,4,'C',10,1,'Active','2026-09-24 07:18:34'),(540,4,'D',1,1,'Active','2026-09-24 07:18:34'),(541,4,'D',2,1,'Active','2026-09-24 07:18:34'),(542,4,'D',3,1,'Active','2026-09-24 07:18:34'),(543,4,'D',4,1,'Active','2026-09-24 07:18:34'),(544,4,'D',5,1,'Active','2026-09-24 07:18:34'),(545,4,'D',6,1,'Active','2026-09-24 07:18:34'),(546,4,'D',7,1,'Active','2026-09-24 07:18:34'),(547,4,'D',8,1,'Active','2026-09-24 07:18:34'),(548,4,'D',9,1,'Active','2026-09-24 07:18:34'),(549,4,'D',10,1,'Active','2026-09-24 07:18:34'),(550,4,'E',1,1,'Active','2026-09-24 07:18:34'),(551,4,'E',2,1,'Active','2026-09-24 07:18:34'),(552,4,'E',3,1,'Active','2026-09-24 07:18:34'),(553,4,'E',4,2,'Active','2026-09-24 07:18:34'),(554,4,'E',5,2,'Active','2026-09-24 07:18:34'),(555,4,'E',6,2,'Active','2026-09-24 07:18:34'),(556,4,'E',7,2,'Active','2026-09-24 07:18:34'),(557,4,'E',8,1,'Active','2026-09-24 07:18:34'),(558,4,'E',9,1,'Active','2026-09-24 07:18:34'),(559,4,'E',10,1,'Active','2026-09-24 07:18:34'),(560,4,'F',1,1,'Active','2026-09-24 07:18:34'),(561,4,'F',2,1,'Active','2026-09-24 07:18:34'),(562,4,'F',3,1,'Active','2026-09-24 07:18:34'),(563,4,'F',4,2,'Active','2026-09-24 07:18:34'),(564,4,'F',5,2,'Active','2026-09-24 07:18:34'),(565,4,'F',6,2,'Active','2026-09-24 07:18:34'),(566,4,'F',7,2,'Active','2026-09-24 07:18:34'),(567,4,'F',8,1,'Active','2026-09-24 07:18:34'),(568,4,'F',9,1,'Active','2026-09-24 07:18:34'),(569,4,'F',10,1,'Active','2026-09-24 07:18:34'),(570,4,'G',1,1,'Active','2026-09-24 07:18:34'),(571,4,'G',2,1,'Active','2026-09-24 07:18:34'),(572,4,'G',3,1,'Active','2026-09-24 07:18:34'),(573,4,'G',4,2,'Active','2026-09-24 07:18:34'),(574,4,'G',5,2,'Active','2026-09-24 07:18:34'),(575,4,'G',6,2,'Active','2026-09-24 07:18:34'),(576,4,'G',7,2,'Active','2026-09-24 07:18:34'),(577,4,'G',8,1,'Active','2026-09-24 07:18:34'),(578,4,'G',9,1,'Active','2026-09-24 07:18:34'),(579,4,'G',10,1,'Active','2026-09-24 07:18:34'),(580,4,'H',1,1,'Active','2026-09-24 07:18:34'),(581,4,'H',2,1,'Active','2026-09-24 07:18:34'),(582,4,'H',3,1,'Active','2026-09-24 07:18:34'),(583,4,'H',4,1,'Active','2026-09-24 07:18:34'),(584,4,'H',5,1,'Active','2026-09-24 07:18:34'),(585,4,'H',6,1,'Active','2026-09-24 07:18:34'),(586,4,'H',7,1,'Active','2026-09-24 07:18:34'),(587,4,'H',8,1,'Active','2026-09-24 07:18:34'),(588,4,'H',9,1,'Active','2026-09-24 07:18:34'),(589,4,'H',10,1,'Active','2026-09-24 07:18:34'),(590,4,'I',1,1,'Active','2026-09-24 07:18:34'),(591,4,'I',2,1,'Active','2026-09-24 07:18:34'),(592,4,'I',3,1,'Active','2026-09-24 07:18:34'),(593,4,'I',4,1,'Active','2026-09-24 07:18:34'),(594,4,'I',5,1,'Active','2026-09-24 07:18:34'),(595,4,'I',6,1,'Active','2026-09-24 07:18:34'),(596,4,'I',7,1,'Active','2026-09-24 07:18:34'),(597,4,'I',8,1,'Active','2026-09-24 07:18:34'),(598,4,'I',9,1,'Active','2026-09-24 07:18:34'),(599,4,'I',10,1,'Active','2026-09-24 07:18:34'),(600,4,'J',1,1,'Active','2026-09-24 07:18:34'),(601,4,'J',2,1,'Active','2026-09-24 07:18:34'),(602,4,'J',3,1,'Active','2026-09-24 07:18:34'),(603,4,'J',4,1,'Active','2026-09-24 07:18:34'),(604,4,'J',5,1,'Active','2026-09-24 07:18:34'),(605,4,'J',6,1,'Active','2026-09-24 07:18:34'),(606,4,'J',7,1,'Active','2026-09-24 07:18:34'),(607,4,'J',8,1,'Active','2026-09-24 07:18:34'),(608,4,'J',9,1,'Active','2026-09-24 07:18:34'),(609,4,'J',10,1,'Active','2026-09-24 07:18:34'),(637,5,'A',1,1,'Active','2026-09-24 07:18:34'),(638,5,'A',2,1,'Active','2026-09-24 07:18:34'),(639,5,'A',3,1,'Active','2026-09-24 07:18:34'),(640,5,'A',4,1,'Active','2026-09-24 07:18:34'),(641,5,'A',5,1,'Active','2026-09-24 07:18:34'),(642,5,'A',6,1,'Active','2026-09-24 07:18:34'),(643,5,'A',7,1,'Active','2026-09-24 07:18:34'),(644,5,'A',8,1,'Active','2026-09-24 07:18:34'),(645,5,'A',9,1,'Active','2026-09-24 07:18:34'),(646,5,'A',10,1,'Active','2026-09-24 07:18:34'),(647,5,'B',1,1,'Active','2026-09-24 07:18:34'),(648,5,'B',2,1,'Active','2026-09-24 07:18:34'),(649,5,'B',3,1,'Active','2026-09-24 07:18:34'),(650,5,'B',4,1,'Active','2026-09-24 07:18:34'),(651,5,'B',5,1,'Active','2026-09-24 07:18:34'),(652,5,'B',6,1,'Active','2026-09-24 07:18:34'),(653,5,'B',7,1,'Active','2026-09-24 07:18:34'),(654,5,'B',8,1,'Active','2026-09-24 07:18:34'),(655,5,'B',9,1,'Active','2026-09-24 07:18:34'),(656,5,'B',10,1,'Active','2026-09-24 07:18:34'),(657,5,'C',1,1,'Active','2026-09-24 07:18:34'),(658,5,'C',2,1,'Active','2026-09-24 07:18:34'),(659,5,'C',3,1,'Active','2026-09-24 07:18:34'),(660,5,'C',4,1,'Active','2026-09-24 07:18:34'),(661,5,'C',5,1,'Active','2026-09-24 07:18:34'),(662,5,'C',6,1,'Active','2026-09-24 07:18:34'),(663,5,'C',7,1,'Active','2026-09-24 07:18:34'),(664,5,'C',8,1,'Active','2026-09-24 07:18:34'),(665,5,'C',9,1,'Active','2026-09-24 07:18:34'),(666,5,'C',10,1,'Active','2026-09-24 07:18:34'),(667,5,'D',1,1,'Active','2026-09-24 07:18:34'),(668,5,'D',2,1,'Active','2026-09-24 07:18:34'),(669,5,'D',3,1,'Active','2026-09-24 07:18:34'),(670,5,'D',4,1,'Active','2026-09-24 07:18:34'),(671,5,'D',5,1,'Active','2026-09-24 07:18:34'),(672,5,'D',6,1,'Active','2026-09-24 07:18:34'),(673,5,'D',7,1,'Active','2026-09-24 07:18:34'),(674,5,'D',8,1,'Active','2026-09-24 07:18:34'),(675,5,'D',9,1,'Active','2026-09-24 07:18:34'),(676,5,'D',10,1,'Active','2026-09-24 07:18:34'),(677,5,'E',1,1,'Active','2026-09-24 07:18:34'),(678,5,'E',2,1,'Active','2026-09-24 07:18:34'),(679,5,'E',3,2,'Active','2026-09-24 07:18:34'),(680,5,'E',4,2,'Active','2026-09-24 07:18:34'),(681,5,'E',5,2,'Active','2026-09-24 07:18:34'),(682,5,'E',6,2,'Active','2026-09-24 07:18:34'),(683,5,'E',7,2,'Active','2026-09-24 07:18:34'),(684,5,'E',8,2,'Active','2026-09-24 07:18:34'),(685,5,'E',9,1,'Active','2026-09-24 07:18:34'),(686,5,'E',10,1,'Active','2026-09-24 07:18:34'),(687,5,'F',1,1,'Active','2026-09-24 07:18:34'),(688,5,'F',2,1,'Active','2026-09-24 07:18:34'),(689,5,'F',3,2,'Active','2026-09-24 07:18:34'),(690,5,'F',4,2,'Active','2026-09-24 07:18:34'),(691,5,'F',5,2,'Active','2026-09-24 07:18:34'),(692,5,'F',6,2,'Active','2026-09-24 07:18:34'),(693,5,'F',7,2,'Active','2026-09-24 07:18:34'),(694,5,'F',8,2,'Active','2026-09-24 07:18:34'),(695,5,'F',9,1,'Active','2026-09-24 07:18:34'),(696,5,'F',10,1,'Active','2026-09-24 07:18:34'),(697,5,'G',1,1,'Active','2026-09-24 07:18:34'),(698,5,'G',2,1,'Active','2026-09-24 07:18:34'),(699,5,'G',3,1,'Active','2026-09-24 07:18:34'),(700,5,'G',4,1,'Active','2026-09-24 07:18:34'),(701,5,'G',5,1,'Active','2026-09-24 07:18:34'),(702,5,'G',6,1,'Active','2026-09-24 07:18:34'),(703,5,'G',7,1,'Active','2026-09-24 07:18:34'),(704,5,'G',8,1,'Active','2026-09-24 07:18:34'),(705,5,'G',9,1,'Active','2026-09-24 07:18:34'),(706,5,'G',10,1,'Active','2026-09-24 07:18:34'),(707,5,'H',1,1,'Active','2026-09-24 07:18:34'),(708,5,'H',2,1,'Active','2026-09-24 07:18:34'),(709,5,'H',3,1,'Active','2026-09-24 07:18:34'),(710,5,'H',4,1,'Active','2026-09-24 07:18:34'),(711,5,'H',5,1,'Active','2026-09-24 07:18:34'),(712,5,'H',6,1,'Active','2026-09-24 07:18:34'),(713,5,'H',7,1,'Active','2026-09-24 07:18:34'),(714,5,'H',8,1,'Active','2026-09-24 07:18:34'),(715,5,'H',9,1,'Active','2026-09-24 07:18:34'),(716,5,'H',10,1,'Active','2026-09-24 07:18:34'),(764,6,'A',1,1,'Active','2026-09-24 07:18:34'),(765,6,'A',2,1,'Active','2026-09-24 07:18:34'),(766,6,'A',3,1,'Active','2026-09-24 07:18:34'),(767,6,'A',4,1,'Active','2026-09-24 07:18:34'),(768,6,'A',5,1,'Active','2026-09-24 07:18:34'),(769,6,'A',6,1,'Active','2026-09-24 07:18:34'),(770,6,'A',7,1,'Active','2026-09-24 07:18:34'),(771,6,'A',8,1,'Active','2026-09-24 07:18:34'),(772,6,'A',9,1,'Active','2026-09-24 07:18:34'),(773,6,'A',10,1,'Active','2026-09-24 07:18:34'),(774,6,'B',1,1,'Active','2026-09-24 07:18:34'),(775,6,'B',2,1,'Active','2026-09-24 07:18:34'),(776,6,'B',3,1,'Active','2026-09-24 07:18:34'),(777,6,'B',4,1,'Active','2026-09-24 07:18:34'),(778,6,'B',5,1,'Active','2026-09-24 07:18:34'),(779,6,'B',6,1,'Active','2026-09-24 07:18:34'),(780,6,'B',7,1,'Active','2026-09-24 07:18:34'),(781,6,'B',8,1,'Active','2026-09-24 07:18:34'),(782,6,'B',9,1,'Active','2026-09-24 07:18:34'),(783,6,'B',10,1,'Active','2026-09-24 07:18:34'),(784,6,'C',1,1,'Active','2026-09-24 07:18:34'),(785,6,'C',2,1,'Active','2026-09-24 07:18:34'),(786,6,'C',3,1,'Active','2026-09-24 07:18:34'),(787,6,'C',4,1,'Active','2026-09-24 07:18:34'),(788,6,'C',5,1,'Active','2026-09-24 07:18:34'),(789,6,'C',6,1,'Active','2026-09-24 07:18:34'),(790,6,'C',7,1,'Active','2026-09-24 07:18:34'),(791,6,'C',8,1,'Active','2026-09-24 07:18:34'),(792,6,'C',9,1,'Active','2026-09-24 07:18:34'),(793,6,'C',10,1,'Active','2026-09-24 07:18:34'),(794,6,'D',1,1,'Active','2026-09-24 07:18:34'),(795,6,'D',2,1,'Active','2026-09-24 07:18:34'),(796,6,'D',3,1,'Active','2026-09-24 07:18:34'),(797,6,'D',4,1,'Active','2026-09-24 07:18:34'),(798,6,'D',5,1,'Active','2026-09-24 07:18:34'),(799,6,'D',6,1,'Active','2026-09-24 07:18:34'),(800,6,'D',7,1,'Active','2026-09-24 07:18:34'),(801,6,'D',8,1,'Active','2026-09-24 07:18:34'),(802,6,'D',9,1,'Active','2026-09-24 07:18:34'),(803,6,'D',10,1,'Active','2026-09-24 07:18:34'),(804,6,'E',1,1,'Active','2026-09-24 07:18:34'),(805,6,'E',2,1,'Active','2026-09-24 07:18:34'),(806,6,'E',3,1,'Active','2026-09-24 07:18:34'),(807,6,'E',4,1,'Active','2026-09-24 07:18:34'),(808,6,'E',5,1,'Active','2026-09-24 07:18:34'),(809,6,'E',6,1,'Active','2026-09-24 07:18:34'),(810,6,'E',7,1,'Active','2026-09-24 07:18:34'),(811,6,'E',8,1,'Active','2026-09-24 07:18:34'),(812,6,'E',9,1,'Active','2026-09-24 07:18:34'),(813,6,'E',10,1,'Active','2026-09-24 07:18:34'),(814,6,'F',1,1,'Active','2026-09-24 07:18:34'),(815,6,'F',2,1,'Active','2026-09-24 07:18:34'),(816,6,'F',3,1,'Active','2026-09-24 07:18:34'),(817,6,'F',4,2,'Active','2026-09-24 07:18:34'),(818,6,'F',5,2,'Active','2026-09-24 07:18:34'),(819,6,'F',6,2,'Active','2026-09-24 07:18:34'),(820,6,'F',7,2,'Active','2026-09-24 07:18:34'),(821,6,'F',8,1,'Active','2026-09-24 07:18:34'),(822,6,'F',9,1,'Active','2026-09-24 07:18:34'),(823,6,'F',10,1,'Active','2026-09-24 07:18:34'),(824,6,'G',1,1,'Active','2026-09-24 07:18:34'),(825,6,'G',2,1,'Active','2026-09-24 07:18:34'),(826,6,'G',3,1,'Active','2026-09-24 07:18:34'),(827,6,'G',4,2,'Active','2026-09-24 07:18:34'),(828,6,'G',5,2,'Active','2026-09-24 07:18:34'),(829,6,'G',6,2,'Active','2026-09-24 07:18:34'),(830,6,'G',7,2,'Active','2026-09-24 07:18:34'),(831,6,'G',8,1,'Active','2026-09-24 07:18:34'),(832,6,'G',9,1,'Active','2026-09-24 07:18:34'),(833,6,'G',10,1,'Active','2026-09-24 07:18:34'),(834,6,'H',1,1,'Active','2026-09-24 07:18:34'),(835,6,'H',2,1,'Active','2026-09-24 07:18:34'),(836,6,'H',3,1,'Active','2026-09-24 07:18:34'),(837,6,'H',4,2,'Active','2026-09-24 07:18:34'),(838,6,'H',5,2,'Active','2026-09-24 07:18:34'),(839,6,'H',6,2,'Active','2026-09-24 07:18:34'),(840,6,'H',7,2,'Active','2026-09-24 07:18:34'),(841,6,'H',8,1,'Active','2026-09-24 07:18:34'),(842,6,'H',9,1,'Active','2026-09-24 07:18:34'),(843,6,'H',10,1,'Active','2026-09-24 07:18:34'),(844,6,'I',1,1,'Active','2026-09-24 07:18:34'),(845,6,'I',2,1,'Active','2026-09-24 07:18:34'),(846,6,'I',3,1,'Active','2026-09-24 07:18:34'),(847,6,'I',4,1,'Active','2026-09-24 07:18:34'),(848,6,'I',5,3,'Active','2026-09-24 07:18:34'),(849,6,'I',6,3,'Active','2026-09-24 07:18:34'),(850,6,'I',7,1,'Active','2026-09-24 07:18:34'),(851,6,'I',8,1,'Active','2026-09-24 07:18:34'),(852,6,'I',9,1,'Active','2026-09-24 07:18:34'),(853,6,'I',10,1,'Active','2026-09-24 07:18:34'),(854,6,'J',1,1,'Active','2026-09-24 07:18:34'),(855,6,'J',2,1,'Active','2026-09-24 07:18:34'),(856,6,'J',3,1,'Active','2026-09-24 07:18:34'),(857,6,'J',4,1,'Active','2026-09-24 07:18:34'),(858,6,'J',5,1,'Active','2026-09-24 07:18:34'),(859,6,'J',6,1,'Active','2026-09-24 07:18:34'),(860,6,'J',7,1,'Active','2026-09-24 07:18:34'),(861,6,'J',8,1,'Active','2026-09-24 07:18:34'),(862,6,'J',9,1,'Active','2026-09-24 07:18:34'),(863,6,'J',10,1,'Active','2026-09-24 07:18:34'),(864,6,'K',1,1,'Active','2026-09-24 07:18:34'),(865,6,'K',2,1,'Active','2026-09-24 07:18:34'),(866,6,'K',3,1,'Active','2026-09-24 07:18:34'),(867,6,'K',4,1,'Active','2026-09-24 07:18:34'),(868,6,'K',5,1,'Active','2026-09-24 07:18:34'),(869,6,'K',6,1,'Active','2026-09-24 07:18:34'),(870,6,'K',7,1,'Active','2026-09-24 07:18:34'),(871,6,'K',8,1,'Active','2026-09-24 07:18:34'),(872,6,'K',9,1,'Active','2026-09-24 07:18:34'),(873,6,'K',10,1,'Active','2026-09-24 07:18:34'),(874,6,'L',1,1,'Active','2026-09-24 07:18:34'),(875,6,'L',2,1,'Active','2026-09-24 07:18:34'),(876,6,'L',3,1,'Active','2026-09-24 07:18:34'),(877,6,'L',4,1,'Active','2026-09-24 07:18:34'),(878,6,'L',5,1,'Active','2026-09-24 07:18:34'),(879,6,'L',6,1,'Active','2026-09-24 07:18:34'),(880,6,'L',7,1,'Active','2026-09-24 07:18:34'),(881,6,'L',8,1,'Active','2026-09-24 07:18:34'),(882,6,'L',9,1,'Active','2026-09-24 07:18:34'),(883,6,'L',10,1,'Active','2026-09-24 07:18:34');
/*!40000 ALTER TABLE `seats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `showtimes`
--

DROP TABLE IF EXISTS `showtimes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `showtimes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `movie_id` int(11) NOT NULL,
  `cinema_hall_id` int(11) NOT NULL,
  `start_time` datetime NOT NULL,
  `end_time` datetime NOT NULL COMMENT 'Thời gian kết thúc (start_time + duration + cleanup)',
  `base_price` decimal(10,2) NOT NULL DEFAULT 90000.00 COMMENT 'Giá vé cơ sở',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_movie_time` (`movie_id`,`start_time`),
  KEY `idx_hall_time` (`cinema_hall_id`,`start_time`),
  KEY `idx_showtimes_datetime` (`start_time`,`end_time`),
  CONSTRAINT `showtimes_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `showtimes_ibfk_2` FOREIGN KEY (`cinema_hall_id`) REFERENCES `cinema_halls` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=83 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `showtimes`
--

LOCK TABLES `showtimes` WRITE;
/*!40000 ALTER TABLE `showtimes` DISABLE KEYS */;
INSERT INTO `showtimes` VALUES (1,1,1,'2026-02-23 10:00:00','2026-02-23 12:15:00',90000.00,'2026-09-24 07:18:34'),(2,1,1,'2026-02-23 14:30:00','2026-02-23 16:45:00',90000.00,'2026-09-24 07:18:34'),(3,1,1,'2026-02-23 19:00:00','2026-02-23 21:15:00',90000.00,'2026-09-24 07:18:34'),(4,1,1,'2026-02-23 21:30:00','2026-02-23 23:45:00',90000.00,'2026-09-24 07:18:34'),(5,3,1,'2026-02-23 09:00:00','2026-02-23 10:35:00',90000.00,'2026-09-24 07:18:34'),(6,3,1,'2026-02-23 13:00:00','2026-02-23 14:35:00',90000.00,'2026-09-24 07:18:34'),(7,3,1,'2026-02-23 17:00:00','2026-02-23 18:35:00',90000.00,'2026-09-24 07:18:34'),(8,1,1,'2026-02-24 10:30:00','2026-02-24 12:45:00',90000.00,'2026-09-24 07:18:34'),(9,1,1,'2026-02-24 15:00:00','2026-02-24 17:15:00',90000.00,'2026-09-24 07:18:34'),(10,1,1,'2026-02-24 20:00:00','2026-02-24 22:15:00',90000.00,'2026-09-24 07:18:34'),(11,2,1,'2026-02-24 09:00:00','2026-02-24 10:50:00',90000.00,'2026-09-24 07:18:34'),(12,2,1,'2026-02-24 13:00:00','2026-02-24 14:50:00',90000.00,'2026-09-24 07:18:34'),(13,2,1,'2026-02-24 18:00:00','2026-02-24 19:50:00',90000.00,'2026-09-24 07:18:34'),(14,4,2,'2026-02-23 10:00:00','2026-02-23 12:46:00',90000.00,'2026-09-24 07:18:34'),(15,4,2,'2026-02-23 14:00:00','2026-02-23 16:46:00',90000.00,'2026-09-24 07:18:34'),(16,4,2,'2026-02-23 18:00:00','2026-02-23 20:46:00',90000.00,'2026-09-24 07:18:34'),(17,4,2,'2026-02-23 21:00:00','2026-02-23 23:46:00',90000.00,'2026-09-24 07:18:34'),(18,3,2,'2026-02-24 09:30:00','2026-02-24 11:05:00',90000.00,'2026-09-24 07:18:34'),(19,3,2,'2026-02-24 13:30:00','2026-02-24 15:05:00',90000.00,'2026-09-24 07:18:34'),(20,3,2,'2026-02-24 17:30:00','2026-02-24 19:05:00',90000.00,'2026-09-24 07:18:34'),(21,3,2,'2026-02-24 20:30:00','2026-02-24 22:05:00',90000.00,'2026-09-24 07:18:34'),(22,4,3,'2026-02-23 11:00:00','2026-02-23 13:46:00',90000.00,'2026-09-24 07:18:34'),(23,4,3,'2026-02-23 15:00:00','2026-02-23 17:46:00',90000.00,'2026-09-24 07:18:34'),(24,4,3,'2026-02-23 19:00:00','2026-02-23 21:46:00',90000.00,'2026-09-24 07:18:34'),(25,4,3,'2026-02-24 12:00:00','2026-02-24 14:46:00',90000.00,'2026-09-24 07:18:34'),(26,4,3,'2026-02-24 16:00:00','2026-02-24 18:46:00',90000.00,'2026-09-24 07:18:34'),(27,4,3,'2026-02-24 20:00:00','2026-02-24 22:46:00',90000.00,'2026-09-24 07:18:34'),(28,1,4,'2026-02-23 10:30:00','2026-02-23 12:45:00',90000.00,'2026-09-24 07:18:34'),(29,1,4,'2026-02-23 15:00:00','2026-02-23 17:15:00',90000.00,'2026-09-24 07:18:34'),(30,1,4,'2026-02-23 19:30:00','2026-02-23 21:45:00',90000.00,'2026-09-24 07:18:34'),(31,2,4,'2026-02-23 09:00:00','2026-02-23 10:50:00',90000.00,'2026-09-24 07:18:34'),(32,2,4,'2026-02-23 13:00:00','2026-02-23 14:50:00',90000.00,'2026-09-24 07:18:34'),(33,2,4,'2026-02-23 17:30:00','2026-02-23 19:20:00',90000.00,'2026-09-24 07:18:34'),(34,3,4,'2026-02-24 09:00:00','2026-02-24 10:35:00',90000.00,'2026-09-24 07:18:34'),(35,3,4,'2026-02-24 11:00:00','2026-02-24 12:35:00',90000.00,'2026-09-24 07:18:34'),(36,3,4,'2026-02-24 14:00:00','2026-02-24 15:35:00',90000.00,'2026-09-24 07:18:34'),(37,3,4,'2026-02-24 16:00:00','2026-02-24 17:35:00',90000.00,'2026-09-24 07:18:34'),(38,4,5,'2026-02-23 11:00:00','2026-02-23 13:46:00',90000.00,'2026-09-24 07:18:34'),(39,4,5,'2026-02-23 15:00:00','2026-02-23 17:46:00',90000.00,'2026-09-24 07:18:34'),(40,4,5,'2026-02-23 19:00:00','2026-02-23 21:46:00',90000.00,'2026-09-24 07:18:34'),(41,3,5,'2026-02-24 10:00:00','2026-02-24 11:35:00',90000.00,'2026-09-24 07:18:34'),(42,3,5,'2026-02-24 13:00:00','2026-02-24 14:35:00',90000.00,'2026-09-24 07:18:34'),(43,3,5,'2026-02-24 15:30:00','2026-02-24 17:05:00',90000.00,'2026-09-24 07:18:34'),(44,3,5,'2026-02-24 18:00:00','2026-02-24 19:35:00',90000.00,'2026-09-24 07:18:34'),(45,1,6,'2026-02-23 10:00:00','2026-02-23 12:15:00',90000.00,'2026-09-24 07:18:34'),(46,1,6,'2026-02-23 14:00:00','2026-02-23 16:15:00',90000.00,'2026-09-24 07:18:34'),(47,1,6,'2026-02-23 18:00:00','2026-02-23 20:15:00',90000.00,'2026-09-24 07:18:34'),(48,1,6,'2026-02-23 21:00:00','2026-02-23 23:15:00',90000.00,'2026-09-24 07:18:34'),(49,2,6,'2026-02-24 09:30:00','2026-02-24 11:20:00',90000.00,'2026-09-24 07:18:34'),(50,2,6,'2026-02-24 13:30:00','2026-02-24 15:20:00',90000.00,'2026-09-24 07:18:34'),(51,2,6,'2026-02-24 17:30:00','2026-02-24 19:20:00',90000.00,'2026-09-24 07:18:34'),(52,2,6,'2026-02-24 20:30:00','2026-02-24 22:20:00',90000.00,'2026-09-24 07:18:34'),(53,4,6,'2026-02-25 11:00:00','2026-02-25 13:46:00',90000.00,'2026-09-24 07:18:34'),(54,4,6,'2026-02-25 15:00:00','2026-02-25 17:46:00',90000.00,'2026-09-24 07:18:34'),(55,4,6,'2026-02-25 19:00:00','2026-02-25 21:46:00',90000.00,'2026-09-24 07:18:34'),(56,3,6,'2026-02-25 09:00:00','2026-02-25 10:35:00',90000.00,'2026-09-24 07:18:34'),(57,3,6,'2026-02-25 13:00:00','2026-02-25 14:35:00',90000.00,'2026-09-24 07:18:34'),(58,3,6,'2026-02-25 17:00:00','2026-02-25 18:35:00',90000.00,'2026-09-24 07:18:34'),(59,1,1,'2026-02-26 09:00:00','2026-02-26 11:15:00',90000.00,'2026-09-24 07:18:34'),(60,1,1,'2026-02-26 12:00:00','2026-02-26 14:15:00',90000.00,'2026-09-24 07:18:34'),(61,1,1,'2026-02-26 15:00:00','2026-02-26 17:15:00',90000.00,'2026-09-24 07:18:34'),(62,1,1,'2026-02-26 18:00:00','2026-02-26 20:15:00',90000.00,'2026-09-24 07:18:34'),(63,1,1,'2026-02-26 21:00:00','2026-02-26 23:15:00',90000.00,'2026-09-24 07:18:34'),(64,3,2,'2026-02-26 09:00:00','2026-02-26 10:35:00',90000.00,'2026-09-24 07:18:34'),(65,3,2,'2026-02-26 11:00:00','2026-02-26 12:35:00',90000.00,'2026-09-24 07:18:34'),(66,3,2,'2026-02-26 13:00:00','2026-02-26 14:35:00',90000.00,'2026-09-24 07:18:34'),(67,3,2,'2026-02-26 15:00:00','2026-02-26 16:35:00',90000.00,'2026-09-24 07:18:34'),(68,3,2,'2026-02-26 17:00:00','2026-02-26 18:35:00',90000.00,'2026-09-24 07:18:34'),(69,3,2,'2026-02-26 19:00:00','2026-02-26 20:35:00',90000.00,'2026-09-24 07:18:34'),(70,4,3,'2026-02-26 10:00:00','2026-02-26 12:46:00',90000.00,'2026-09-24 07:18:34'),(71,4,3,'2026-02-26 14:00:00','2026-02-26 16:46:00',90000.00,'2026-09-24 07:18:34'),(72,4,3,'2026-02-26 18:00:00','2026-02-26 20:46:00',90000.00,'2026-09-24 07:18:34'),(73,4,3,'2026-02-26 22:00:00','2026-02-27 00:46:00',90000.00,'2026-09-24 07:18:34'),(74,2,1,'2026-02-27 09:00:00','2026-02-27 10:50:00',90000.00,'2026-09-24 07:18:34'),(75,2,1,'2026-02-27 11:30:00','2026-02-27 13:20:00',90000.00,'2026-09-24 07:18:34'),(76,2,1,'2026-02-27 14:00:00','2026-02-27 15:50:00',90000.00,'2026-09-24 07:18:34'),(77,2,1,'2026-02-27 16:30:00','2026-02-27 18:20:00',90000.00,'2026-09-24 07:18:34'),(78,2,1,'2026-02-27 19:00:00','2026-02-27 20:50:00',90000.00,'2026-09-24 07:18:34'),(79,4,2,'2026-02-27 10:00:00','2026-02-27 12:46:00',90000.00,'2026-09-24 07:18:34'),(80,4,2,'2026-02-27 13:30:00','2026-02-27 16:16:00',90000.00,'2026-09-24 07:18:34'),(81,4,2,'2026-02-27 17:00:00','2026-02-27 19:46:00',90000.00,'2026-09-24 07:18:34'),(82,4,2,'2026-02-27 20:30:00','2026-02-27 23:16:00',90000.00,'2026-09-24 07:18:34');
/*!40000 ALTER TABLE `showtimes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_configs`
--

DROP TABLE IF EXISTS `system_configs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `system_configs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `config_key` varchar(100) NOT NULL COMMENT 'e.g., min_vietnamese_movie_rate',
  `config_value` text NOT NULL COMMENT 'e.g., 15',
  `description` text DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `config_key` (`config_key`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_configs`
--

LOCK TABLES `system_configs` WRITE;
/*!40000 ALTER TABLE `system_configs` DISABLE KEYS */;
INSERT INTO `system_configs` VALUES (1,'min_vietnamese_quota','15','Tỷ lệ phim Việt tối thiểu (%)','2026-09-24 07:18:34'),(2,'seat_hold_duration','300','Thời gian giữ ghế (giây) - 5 phút','2026-09-24 07:18:34'),(3,'cleanup_duration','15','Thời gian dọn phòng giữa 2 suất chiếu (phút)','2026-09-24 07:18:34'),(4,'curfew_u13','22:00:00','Giờ giới nghiêm cho dưới 13 tuổi','2026-09-24 07:18:34'),(5,'curfew_u16','23:00:00','Giờ giới nghiêm cho dưới 16 tuổi','2026-09-24 07:18:34'),(6,'loyalty_points_rate','10000','Số tiền (VNĐ) = 1 điểm tích lũy','2026-09-24 07:18:34'),(7,'base_ticket_price','90000','Giá vé cơ bản (VNĐ)','2026-09-24 07:18:34');
/*!40000 ALTER TABLE `system_configs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ticket_scan_history`
--

DROP TABLE IF EXISTS `ticket_scan_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `ticket_scan_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `booking_id` int(11) NOT NULL,
  `ticket_code_input` varchar(50) NOT NULL,
  `scanned_by_user_id` int(11) DEFAULT NULL COMMENT 'User staff duyệt vào cổng',
  `scan_result` enum('APPROVED') NOT NULL DEFAULT 'APPROVED',
  `note` varchar(255) DEFAULT NULL,
  `scanned_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_booking_scan_time` (`booking_id`,`scanned_at`),
  KEY `idx_scanned_by` (`scanned_by_user_id`),
  KEY `idx_ticket_code_input` (`ticket_code_input`),
  CONSTRAINT `ticket_scan_history_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ticket_scan_history_ibfk_2` FOREIGN KEY (`scanned_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ticket_scan_history`
--

LOCK TABLES `ticket_scan_history` WRITE;
/*!40000 ALTER TABLE `ticket_scan_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `ticket_scan_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tickets`
--

DROP TABLE IF EXISTS `tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tickets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `booking_id` int(11) NOT NULL,
  `seat_id` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `ticket_code` varchar(50) NOT NULL COMMENT 'QR Code unique',
  `status` enum('HOLDING','SOLD','USED','REFUNDED') DEFAULT 'HOLDING' COMMENT 'HOLDING = đang giữ chỗ',
  `hold_expires_at` datetime DEFAULT NULL COMMENT 'Thời gian hết hạn giữ ghế (10 phút)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ticket_code` (`ticket_code`),
  KEY `idx_booking` (`booking_id`),
  KEY `idx_seat_status` (`seat_id`,`status`),
  KEY `idx_ticket_code` (`ticket_code`),
  KEY `idx_hold_expires` (`hold_expires_at`,`status`),
  CONSTRAINT `tickets_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tickets_ibfk_2` FOREIGN KEY (`seat_id`) REFERENCES `seats` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tickets`
--

LOCK TABLES `tickets` WRITE;
/*!40000 ALTER TABLE `tickets` DISABLE KEYS */;
INSERT INTO `tickets` VALUES (1,1,55,90000.00,'GXY-000001-001','SOLD',NULL,'2026-09-24 07:18:34','2026-09-24 07:18:34'),(2,1,56,90000.00,'GXY-000001-002','SOLD',NULL,'2026-09-24 07:18:34','2026-09-24 07:18:34');
/*!40000 ALTER TABLE `tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `transactions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `booking_id` int(11) NOT NULL,
  `payment_method` varchar(50) NOT NULL COMMENT 'Momo/Card/Cash',
  `amount` decimal(10,2) NOT NULL,
  `transaction_code` varchar(100) DEFAULT NULL,
  `status` enum('Pending','Success','Failed') DEFAULT 'Pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `transaction_code` (`transaction_code`),
  KEY `idx_booking` (`booking_id`),
  KEY `idx_status` (`status`),
  KEY `idx_transaction_code` (`transaction_code`),
  CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (1,1,'Momo',255000.00,'MOMO-20260924-1','Success','2026-09-24 07:18:34','2026-09-24 07:18:34');
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_profiles`
--

DROP TABLE IF EXISTS `user_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_profiles` (
  `user_id` int(11) NOT NULL,
  `full_name` varchar(255) NOT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `dob` date DEFAULT NULL COMMENT 'Ngày sinh để kiểm tra tuổi & tự động voucher sinh nhật',
  `avatar` varchar(500) DEFAULT NULL,
  `membership_id` int(11) DEFAULT 1 COMMENT 'Default: Bronze',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`user_id`),
  KEY `idx_dob` (`dob`),
  KEY `idx_membership` (`membership_id`),
  CONSTRAINT `user_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_profiles_ibfk_2` FOREIGN KEY (`membership_id`) REFERENCES `memberships` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_profiles`
--

LOCK TABLES `user_profiles` WRITE;
/*!40000 ALTER TABLE `user_profiles` DISABLE KEYS */;
INSERT INTO `user_profiles` VALUES (1,'Admin Galaxy','0901234567','1990-01-01',NULL,4,'2026-09-24 07:18:33'),(2,'Quản Lý Rạp','0902345678','1985-05-15',NULL,3,'2026-09-24 07:18:33'),(3,'Nhân Viên Quầy','0903456789','1995-08-20',NULL,1,'2026-09-24 07:18:33'),(4,'Nguyễn Văn A','0904567890','2000-03-10',NULL,1,'2026-09-24 07:18:33'),(5,'Trần Thị B','0905678901','1998-07-25',NULL,2,'2026-09-24 07:18:33'),(6,'Lê Văn C','0906789012','1988-12-05',NULL,4,'2026-09-24 07:18:33');
/*!40000 ALTER TABLE `user_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_vouchers`
--

DROP TABLE IF EXISTS `user_vouchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_vouchers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `promotion_id` int(11) NOT NULL,
  `code` varchar(50) DEFAULT NULL COMMENT 'Mã cụ thể cho user (nếu cần)',
  `status` enum('ACTIVE','USED','EXPIRED') DEFAULT 'ACTIVE',
  `assigned_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `used_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_status` (`user_id`,`status`),
  KEY `idx_promotion` (`promotion_id`),
  CONSTRAINT `user_vouchers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_vouchers_ibfk_2` FOREIGN KEY (`promotion_id`) REFERENCES `promotions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_vouchers`
--

LOCK TABLES `user_vouchers` WRITE;
/*!40000 ALTER TABLE `user_vouchers` DISABLE KEYS */;
INSERT INTO `user_vouchers` VALUES (1,4,1,NULL,'ACTIVE','2026-09-24 07:18:34',NULL),(2,5,3,NULL,'ACTIVE','2026-09-24 07:18:34',NULL),(3,6,4,NULL,'ACTIVE','2026-09-24 07:18:34',NULL);
/*!40000 ALTER TABLE `user_vouchers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role_id` int(11) NOT NULL DEFAULT 2 COMMENT 'Default: Member',
  `status` enum('Active','Banned') DEFAULT 'Active',
  `current_points` int(11) NOT NULL DEFAULT 0 COMMENT 'Tổng điểm loyalty hiện tại',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `role_id` (`role_id`),
  KEY `idx_email` (`email`),
  KEY `idx_status` (`status`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin@galaxy.vn','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',5,'Active',0,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(2,'manager@galaxy.vn','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',4,'Active',0,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(3,'staff@galaxy.vn','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',3,'Active',0,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(4,'nguyenvana@gmail.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,'Active',1518,'2026-09-24 07:18:33','2026-09-24 07:18:34'),(5,'tranthib@gmail.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,'Active',3500,'2026-09-24 07:18:33','2026-09-24 07:18:33'),(6,'levanc@gmail.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,'Active',12000,'2026-09-24 07:18:33','2026-09-24 07:18:33');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary table structure for view `vw_role_permission_count`
--

DROP TABLE IF EXISTS `vw_role_permission_count`;
/*!50001 DROP VIEW IF EXISTS `vw_role_permission_count`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `vw_role_permission_count` AS SELECT
 1 AS `role_id`,
  1 AS `role_name`,
  1 AS `permission_count` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_role_permissions`
--

DROP TABLE IF EXISTS `vw_role_permissions`;
/*!50001 DROP VIEW IF EXISTS `vw_role_permissions`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `vw_role_permissions` AS SELECT
 1 AS `role_id`,
  1 AS `role_name`,
  1 AS `permission_id`,
  1 AS `permission_name`,
  1 AS `permission_display_name`,
  1 AS `permission_module` */;
SET character_set_client = @saved_cs_client;

--
-- Dumping routines for database 'galaxy_cinema'
--

--
-- Final view structure for view `vw_role_permission_count`
--

/*!50001 DROP VIEW IF EXISTS `vw_role_permission_count`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_role_permission_count` AS select `r`.`id` AS `role_id`,`r`.`name` AS `role_name`,count(`rp`.`permission_id`) AS `permission_count` from (`roles` `r` left join `role_permissions` `rp` on(`r`.`id` = `rp`.`role_id`)) group by `r`.`id`,`r`.`name` order by `r`.`id` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_role_permissions`
--

/*!50001 DROP VIEW IF EXISTS `vw_role_permissions`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_role_permissions` AS select `r`.`id` AS `role_id`,`r`.`name` AS `role_name`,`p`.`id` AS `permission_id`,`p`.`name` AS `permission_name`,`p`.`display_name` AS `permission_display_name`,`p`.`module` AS `permission_module` from ((`roles` `r` left join `role_permissions` `rp` on(`r`.`id` = `rp`.`role_id`)) left join `permissions` `p` on(`rp`.`permission_id` = `p`.`id`)) order by `r`.`id`,`p`.`module`,`p`.`name` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-09-24 14:28:24
