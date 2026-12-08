-- MySQL dump 10.13  Distrib 8.0.45, for Linux (x86_64)
--
-- Host: localhost    Database: galaxy_cinema
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `galaxy_cinema`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `galaxy_cinema` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `galaxy_cinema`;

--
-- Table structure for table `booking_concessions`
--

DROP TABLE IF EXISTS `booking_concessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_concessions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `concession_id` int NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `price` decimal(10,2) NOT NULL COMMENT 'GiÃ¡ táº¡i thá»i Ä‘iá»ƒm Ä‘áº·t',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `concession_id` (`concession_id`),
  KEY `idx_booking` (`booking_id`),
  CONSTRAINT `booking_concessions_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `booking_concessions_ibfk_2` FOREIGN KEY (`concession_id`) REFERENCES `concessions` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_concessions`
--

LOCK TABLES `booking_concessions` WRITE;
/*!40000 ALTER TABLE `booking_concessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `booking_concessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL COMMENT 'FK -> users náº¿u user Ä‘Ã£ Ä‘Äƒng nháº­p, NULL náº¿u khÃ¡ch vÃ£ng lai',
  `guest_customer_id` int DEFAULT NULL COMMENT 'FK -> pos_customers náº¿u khÃ¡ch vÃ£ng lai, NULL náº¿u user Ä‘Ã£ Ä‘Äƒng nháº­p',
  `showtime_id` int NOT NULL,
  `booking_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'MÃ£ Ä‘áº·t vÃ© duy nháº¥t (GXY-YYYY-XXXXX)',
  `user_voucher_id` int DEFAULT NULL COMMENT 'FK -> user_vouchers náº¿u dÃ¹ng voucher',
  `total_price` decimal(10,2) NOT NULL,
  `discount_amount` decimal(10,2) DEFAULT '0.00',
  `final_price` decimal(10,2) NOT NULL,
  `status` enum('Pending','Paid','Cancelled','Expired') COLLATE utf8mb4_unicode_ci DEFAULT 'Pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_code` (`booking_code`),
  KEY `user_voucher_id` (`user_voucher_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_guest_customer` (`guest_customer_id`),
  KEY `idx_showtime` (`showtime_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created` (`created_at`),
  KEY `idx_booking_code` (`booking_code`),
  KEY `idx_bookings_user_date` (`user_id`,`created_at` DESC),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`guest_customer_id`) REFERENCES `pos_customers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bookings_ibfk_3` FOREIGN KEY (`showtime_id`) REFERENCES `showtimes` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `bookings_ibfk_4` FOREIGN KEY (`user_voucher_id`) REFERENCES `user_vouchers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cinema_concession_inventory`
--

DROP TABLE IF EXISTS `cinema_concession_inventory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cinema_concession_inventory` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cinema_id` int NOT NULL,
  `concession_id` int NOT NULL,
  `quantity` int NOT NULL DEFAULT '0',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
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
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cinema_halls` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cinema_id` int NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Room 1/IMAX/4DX',
  `total_seats` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cinema` (`cinema_id`),
  CONSTRAINT `cinema_halls_ibfk_1` FOREIGN KEY (`cinema_id`) REFERENCES `cinemas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinema_halls`
--

LOCK TABLES `cinema_halls` WRITE;
/*!40000 ALTER TABLE `cinema_halls` DISABLE KEYS */;
/*!40000 ALTER TABLE `cinema_halls` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cinema_staff`
--

DROP TABLE IF EXISTS `cinema_staff`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cinema_staff` (
  `cinema_id` int NOT NULL,
  `user_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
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
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cinemas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `street` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Äá»‹a chá»‰ chi tiáº¿t',
  `district` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Quáº­n/Huyá»‡n',
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'ThÃ nh phá»‘/Tá»‰nh',
  `lat` decimal(10,8) DEFAULT NULL COMMENT 'VÄ© Ä‘á»™',
  `lng` decimal(11,8) DEFAULT NULL COMMENT 'Kinh Ä‘á»™',
  `hotline` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Sá»‘ hotline cá»§a ráº¡p',
  `status` enum('active','maintenance','closed') COLLATE utf8mb4_unicode_ci DEFAULT 'active' COMMENT 'Tráº¡ng thÃ¡i hoáº¡t Ä‘á»™ng',
  `manager_id` int DEFAULT NULL COMMENT 'FK -> users (role Manager)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_manager` (`manager_id`),
  CONSTRAINT `cinemas_ibfk_1` FOREIGN KEY (`manager_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinemas`
--

LOCK TABLES `cinemas` WRITE;
/*!40000 ALTER TABLE `cinemas` DISABLE KEYS */;
/*!40000 ALTER TABLE `cinemas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `concessions`
--

DROP TABLE IF EXISTS `concessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `concessions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Popcorn/Drink/Combo',
  `is_available` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `concessions`
--

LOCK TABLES `concessions` WRITE;
/*!40000 ALTER TABLE `concessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `concessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `genres`
--

DROP TABLE IF EXISTS `genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `genres` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `genres`
--

LOCK TABLES `genres` WRITE;
/*!40000 ALTER TABLE `genres` DISABLE KEYS */;
/*!40000 ALTER TABLE `genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `home_posters`
--

DROP TABLE IF EXISTS `home_posters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `home_posters` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'TÃªn chiáº¿n dá»‹ch/banner (tÃ¹y chá»n)',
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'ÄÆ°á»ng dáº«n áº£nh Ä‘Ã£ upload lÃªn Cloudinary',
  `target_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Link Ä‘iá»u hÆ°á»›ng khi user click',
  `display_order` int DEFAULT '0' COMMENT 'Thá»© tá»± Æ°u tiÃªn hiá»ƒn thá»‹ (sá»‘ lá»›n hiá»ƒn thá»‹ trÆ°á»›c hoáº·c sau tÃ¹y chuáº©n)',
  `is_active` tinyint(1) DEFAULT '1' COMMENT 'Má»Ÿ/táº¯t banner',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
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
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loyalty_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `points_change` int NOT NULL COMMENT '+ (Earn) hoáº·c - (Redeem)',
  `type` enum('PURCHASE','REDEEM','EVENT','ADMIN_ADJUST') COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `related_booking_id` int DEFAULT NULL COMMENT 'Náº¿u liÃªn quan Ä‘áº¿n booking',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_type` (`user_id`,`type`),
  KEY `idx_created` (`created_at`),
  CONSTRAINT `loyalty_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loyalty_history`
--

LOCK TABLES `loyalty_history` WRITE;
/*!40000 ALTER TABLE `loyalty_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `loyalty_history` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = latin1 */ ;
/*!50003 SET character_set_results = latin1 */ ;
/*!50003 SET collation_connection  = latin1_swedish_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `after_loyalty_insert` AFTER INSERT ON `loyalty_history` FOR EACH ROW BEGIN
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
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `memberships` (
  `id` int NOT NULL AUTO_INCREMENT,
  `rank_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Bronze/Silver/Gold/Platinum',
  `min_points_required` int NOT NULL DEFAULT '0',
  `discount_rate` decimal(5,2) NOT NULL DEFAULT '0.00' COMMENT 'Tá»· lá»‡ giáº£m giÃ¡ (%)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rank_name` (`rank_name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `memberships`
--

LOCK TABLES `memberships` WRITE;
/*!40000 ALTER TABLE `memberships` DISABLE KEYS */;
INSERT INTO `memberships` VALUES (1,'Bronze',0,0.00,'2026-09-19 01:16:56'),(2,'Silver',1000,3.00,'2026-09-19 01:16:56'),(3,'Gold',3000,5.00,'2026-09-19 01:16:56'),(4,'Platinum',7000,8.00,'2026-09-19 01:16:56');
/*!40000 ALTER TABLE `memberships` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movie_genres`
--

DROP TABLE IF EXISTS `movie_genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movie_genres` (
  `movie_id` int NOT NULL,
  `genre_id` int NOT NULL,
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
/*!40000 ALTER TABLE `movie_genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movies`
--

DROP TABLE IF EXISTS `movies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `duration_minutes` int NOT NULL,
  `age_rating` enum('P','K','T13','T16','T18','C') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'PhÃ¢n loáº¡i Ä‘á»™ tuá»•i VN',
  `origin` enum('Vietnam','International') COLLATE utf8mb4_unicode_ci NOT NULL,
  `poster_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trailer_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `director` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Movie director(s)',
  `cast` text COLLATE utf8mb4_unicode_ci COMMENT 'Movie cast (comma-separated names)',
  `release_date` date DEFAULT NULL,
  `status` enum('Coming Soon','Now Showing','Ended') COLLATE utf8mb4_unicode_ci DEFAULT 'Coming Soon',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_origin` (`origin`),
  KEY `idx_release_date` (`release_date`),
  KEY `idx_movies_showing` (`status`,`release_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movies`
--

LOCK TABLES `movies` WRITE;
/*!40000 ALTER TABLE `movies` DISABLE KEYS */;
/*!40000 ALTER TABLE `movies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification_reads`
--

DROP TABLE IF EXISTS `notification_reads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification_reads` (
  `id` int NOT NULL AUTO_INCREMENT,
  `notification_id` int NOT NULL,
  `user_id` int NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '1',
  `read_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_notification_user` (`notification_id`,`user_id`),
  KEY `idx_user_read` (`user_id`,`is_read`),
  KEY `idx_notification` (`notification_id`),
  CONSTRAINT `notification_reads_ibfk_1` FOREIGN KEY (`notification_id`) REFERENCES `notifications` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notification_reads_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification_reads`
--

LOCK TABLES `notification_reads` WRITE;
/*!40000 ALTER TABLE `notification_reads` DISABLE KEYS */;
/*!40000 ALTER TABLE `notification_reads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'BOOKING/PROMOTION/SYSTEM',
  `target_audience` enum('ALL','GUEST','USER','STAFF','ADMIN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ALL' COMMENT 'NhÃ³m nháº­n thÃ´ng bÃ¡o',
  `target_user_id` int DEFAULT NULL COMMENT 'Chá»‰ Ä‘á»‹nh user nháº­n riÃªng (náº¿u cÃ³)',
  `status` enum('SCHEDULED','SENT','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SENT' COMMENT 'Tráº¡ng thÃ¡i gá»­i thÃ´ng bÃ¡o',
  `scheduled_at` datetime DEFAULT NULL COMMENT 'Thá»i Ä‘iá»ƒm háº¹n gá»­i',
  `sent_at` datetime DEFAULT NULL COMMENT 'Thá»i Ä‘iá»ƒm Ä‘Ã£ phÃ¡t hÃ nh',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_by` int DEFAULT NULL COMMENT 'Admin/Manager táº¡o thÃ´ng bÃ¡o',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_target` (`target_audience`),
  KEY `idx_target_user` (`target_user_id`),
  KEY `idx_type_target` (`type`,`target_audience`),
  KEY `idx_status_schedule` (`status`,`scheduled_at`),
  KEY `idx_created` (`created_at`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`target_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'TÃªn permission (vd: movies.create, users.delete)',
  `display_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'TÃªn hiá»ƒn thá»‹',
  `description` text COLLATE utf8mb4_unicode_ci COMMENT 'MÃ´ táº£ chi tiáº¿t',
  `module` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Module/nhÃ³m (movies, users, bookings, etc)',
  `is_active` tinyint NOT NULL DEFAULT '1' COMMENT 'Tráº¡ng thÃ¡i: 1=Hoáº¡t Ä‘á»™ng, 0=ÄÃ£ khÃ³a',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `idx_name` (`name`),
  KEY `idx_module` (`module`)
) ENGINE=InnoDB AUTO_INCREMENT=66 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES (1,'movies.view','Xem danh sÃ¡ch phim','Xem danh sÃ¡ch vÃ  chi tiáº¿t phim','movies',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(2,'movies.create','Táº¡o phim','ThÃªm phim má»›i vÃ o há»‡ thá»‘ng','movies',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(3,'movies.update','Cáº­p nháº­t phim','Chá»‰nh sá»­a thÃ´ng tin phim','movies',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(4,'movies.delete','XÃ³a phim','XÃ³a phim khá»i há»‡ thá»‘ng','movies',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(5,'movies.upload_poster','Upload poster','Upload/thay Ä‘á»•i poster phim','movies',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(6,'movies.import','Import phim hÃ ng loáº¡t','Import nhiá»u phim cÃ¹ng lÃºc','movies',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(7,'users.view_all','Xem táº¥t cáº£ users','Xem danh sÃ¡ch táº¥t cáº£ ngÆ°á»i dÃ¹ng','users',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(8,'users.create','Táº¡o user','Táº¡o tÃ i khoáº£n ngÆ°á»i dÃ¹ng má»›i','users',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(9,'users.update_all','Cáº­p nháº­t táº¥t cáº£ users','Chá»‰nh sá»­a thÃ´ng tin báº¥t ká»³ user nÃ o','users',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(10,'users.delete','XÃ³a user','XÃ³a tÃ i khoáº£n ngÆ°á»i dÃ¹ng','users',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(11,'users.change_role','Thay Ä‘á»•i role','Thay Ä‘á»•i vai trÃ² cá»§a user','users',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(12,'users.view_own','Xem profile cÃ¡ nhÃ¢n','Xem vÃ  chá»‰nh sá»­a profile cá»§a chÃ­nh mÃ¬nh','users',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(13,'cinemas.view','Xem danh sÃ¡ch ráº¡p','Xem thÃ´ng tin cÃ¡c ráº¡p chiáº¿u','cinemas',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(14,'cinemas.create','Táº¡o ráº¡p','ThÃªm ráº¡p chiáº¿u má»›i','cinemas',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(15,'cinemas.update','Cáº­p nháº­t ráº¡p','Chá»‰nh sá»­a thÃ´ng tin ráº¡p','cinemas',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(16,'cinemas.delete','XÃ³a ráº¡p','XÃ³a ráº¡p khá»i há»‡ thá»‘ng','cinemas',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(17,'halls.view','Xem phÃ²ng chiáº¿u','Xem thÃ´ng tin phÃ²ng chiáº¿u','halls',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(18,'halls.create','Táº¡o phÃ²ng chiáº¿u','ThÃªm phÃ²ng chiáº¿u má»›i','halls',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(19,'halls.update','Cáº­p nháº­t phÃ²ng chiáº¿u','Chá»‰nh sá»­a thÃ´ng tin phÃ²ng','halls',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(20,'halls.delete','XÃ³a phÃ²ng chiáº¿u','XÃ³a phÃ²ng chiáº¿u','halls',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(21,'halls.manage_layout','Quáº£n lÃ½ layout gháº¿','Thiáº¿t láº­p sÆ¡ Ä‘á»“ gháº¿ ngá»“i','halls',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(22,'showtimes.view','Xem suáº¥t chiáº¿u','Xem lá»‹ch chiáº¿u phim','showtimes',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(23,'showtimes.create','Táº¡o suáº¥t chiáº¿u','ThÃªm suáº¥t chiáº¿u má»›i','showtimes',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(24,'showtimes.update','Cáº­p nháº­t suáº¥t chiáº¿u','Chá»‰nh sá»­a lá»‹ch chiáº¿u','showtimes',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(25,'showtimes.delete','XÃ³a suáº¥t chiáº¿u','XÃ³a suáº¥t chiáº¿u','showtimes',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(26,'showtimes.auto_generate','Tá»± Ä‘á»™ng táº¡o suáº¥t chiáº¿u','Táº¡o lá»‹ch chiáº¿u tá»± Ä‘á»™ng','showtimes',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(27,'bookings.view_own','Xem booking cÃ¡ nhÃ¢n','Xem cÃ¡c booking cá»§a chÃ­nh mÃ¬nh','bookings',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(28,'bookings.view_all','Xem táº¥t cáº£ bookings','Xem táº¥t cáº£ bookings trong há»‡ thá»‘ng','bookings',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(29,'bookings.create','Táº¡o booking','Äáº·t vÃ© má»›i','bookings',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(30,'bookings.update','Cáº­p nháº­t booking','Chá»‰nh sá»­a booking','bookings',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(31,'bookings.cancel','Há»§y booking','Há»§y Ä‘áº·t vÃ©','bookings',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(32,'bookings.refund','HoÃ n tiá»n','HoÃ n tiá»n cho booking','bookings',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(33,'bookings.pos','BÃ¡n vÃ© POS','BÃ¡n vÃ© táº¡i quáº§y','bookings',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(34,'tickets.view_own','Xem vÃ© cÃ¡ nhÃ¢n','Xem vÃ© cá»§a chÃ­nh mÃ¬nh','tickets',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(35,'tickets.view_all','Xem táº¥t cáº£ vÃ©','Xem táº¥t cáº£ vÃ© trong há»‡ thá»‘ng','tickets',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(36,'tickets.scan','Scan vÃ©','Scan QR code vÃ© táº¡i cá»•ng','tickets',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(37,'tickets.approve_entry','Duyá»‡t vÃ o cá»•ng','Cho phÃ©p khÃ¡ch vÃ o ráº¡p','tickets',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(38,'transactions.view_own','Xem giao dá»‹ch cÃ¡ nhÃ¢n','Xem lá»‹ch sá»­ giao dá»‹ch cá»§a mÃ¬nh','transactions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(39,'transactions.view_all','Xem táº¥t cáº£ giao dá»‹ch','Xem táº¥t cáº£ giao dá»‹ch','transactions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(40,'transactions.process','Xá»­ lÃ½ thanh toÃ¡n','Xá»­ lÃ½ cÃ¡c giao dá»‹ch thanh toÃ¡n','transactions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(41,'reports.dashboard','Xem dashboard','Xem báº£ng Ä‘iá»u khiá»ƒn thá»‘ng kÃª','reports',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(42,'reports.revenue','BÃ¡o cÃ¡o doanh thu','Xem bÃ¡o cÃ¡o doanh thu','reports',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(43,'reports.occupancy','BÃ¡o cÃ¡o cÃ´ng suáº¥t','Xem bÃ¡o cÃ¡o tá»· lá»‡ láº¥p Ä‘áº§y','reports',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(44,'reports.export','Export bÃ¡o cÃ¡o','Xuáº¥t bÃ¡o cÃ¡o ra file','reports',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(45,'promotions.view','Xem khuyáº¿n mÃ£i','Xem danh sÃ¡ch khuyáº¿n mÃ£i','promotions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(46,'promotions.create','Táº¡o khuyáº¿n mÃ£i','Táº¡o chÆ°Æ¡ng trÃ¬nh khuyáº¿n mÃ£i','promotions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(47,'promotions.update','Cáº­p nháº­t khuyáº¿n mÃ£i','Chá»‰nh sá»­a khuyáº¿n mÃ£i','promotions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(48,'promotions.delete','XÃ³a khuyáº¿n mÃ£i','XÃ³a khuyáº¿n mÃ£i','promotions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(49,'concessions.view','Xem Ä‘á»“ Äƒn/nÆ°á»›c','Xem menu Ä‘á»“ Äƒn nÆ°á»›c','concessions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(50,'concessions.create','Táº¡o mÃ³n má»›i','ThÃªm mÃ³n Äƒn/nÆ°á»›c má»›i','concessions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(51,'concessions.update','Cáº­p nháº­t mÃ³n','Chá»‰nh sá»­a thÃ´ng tin mÃ³n','concessions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(52,'concessions.delete','XÃ³a mÃ³n','XÃ³a mÃ³n khá»i menu','concessions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(53,'concessions.import','Import hÃ ng loáº¡t','Import nhiá»u mÃ³n cÃ¹ng lÃºc','concessions',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(54,'reviews.view','Xem Ä‘Ã¡nh giÃ¡','Xem Ä‘Ã¡nh giÃ¡ phim','reviews',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(55,'reviews.view_all','Xem táº¥t cáº£ Ä‘Ã¡nh giÃ¡','Xem táº¥t cáº£ Ä‘Ã¡nh giÃ¡ (Admin)','reviews',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(56,'reviews.create','Viáº¿t Ä‘Ã¡nh giÃ¡','Viáº¿t Ä‘Ã¡nh giÃ¡ phim','reviews',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(57,'reviews.update_own','Sá»­a Ä‘Ã¡nh giÃ¡ cá»§a mÃ¬nh','Chá»‰nh sá»­a Ä‘Ã¡nh giÃ¡ Ä‘Ã£ viáº¿t','reviews',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(58,'reviews.delete_any','XÃ³a báº¥t ká»³ Ä‘Ã¡nh giÃ¡','XÃ³a Ä‘Ã¡nh giÃ¡ cá»§a ngÆ°á»i khÃ¡c','reviews',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(59,'reviews.delete_own','XÃ³a Ä‘Ã¡nh giÃ¡ cá»§a mÃ¬nh','XÃ³a Ä‘Ã¡nh giÃ¡ do chÃ­nh mÃ¬nh viáº¿t','reviews',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(60,'reviews.approve','Duyá»‡t Ä‘Ã¡nh giÃ¡','Duyá»‡t Ä‘Ã¡nh giÃ¡ phim','reviews',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(61,'reviews.reject','Tá»« chá»‘i Ä‘Ã¡nh giÃ¡','Tá»« chá»‘i Ä‘Ã¡nh giÃ¡ phim','reviews',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(62,'reviews.report','Report Ä‘Ã¡nh giÃ¡','BÃ¡o cÃ¡o Ä‘Ã¡nh giÃ¡ vi pháº¡m','reviews',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(63,'system.settings','Quáº£n lÃ½ cáº¥u hÃ¬nh','Thay Ä‘á»•i cáº¥u hÃ¬nh há»‡ thá»‘ng','system',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(64,'system.permissions','Quáº£n lÃ½ quyá»n háº¡n','Quáº£n lÃ½ permissions vÃ  gÃ¡n cho roles','system',1,'2026-09-19 01:16:56','2026-09-19 01:16:56'),(65,'system.roles','Quáº£n lÃ½ roles','Táº¡o/sá»­a/xÃ³a roles','system',1,'2026-09-19 01:16:56','2026-09-19 01:16:56');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pos_customers`
--

DROP TABLE IF EXISTS `pos_customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pos_customers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Sá»‘ Ä‘iá»‡n thoáº¡i khÃ¡ch',
  `name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'TÃªn khÃ¡ch (tuá»³ chá»n)',
  `guest_customer_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'MÃ£ khÃ¡ch vÃ£ng lai (GUEST-...)',
  `total_bookings` int DEFAULT '0' COMMENT 'Sá»‘ láº§n mua vÃ©',
  `first_visit_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_by_staff_id` int DEFAULT NULL COMMENT 'Staff táº¡o báº£n ghi nÃ y',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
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
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pricing_rules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `condition_type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Weekend/Before10AM/Holiday',
  `adjustment_amount` decimal(10,2) NOT NULL COMMENT 'Sá»‘ tiá»n tÄƒng/giáº£m',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pricing_rules`
--

LOCK TABLES `pricing_rules` WRITE;
/*!40000 ALTER TABLE `pricing_rules` DISABLE KEYS */;
/*!40000 ALTER TABLE `pricing_rules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `promotions`
--

DROP TABLE IF EXISTS `promotions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `promotions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'MÃ£ public',
  `description` text COLLATE utf8mb4_unicode_ci,
  `discount_amount` decimal(10,2) NOT NULL COMMENT 'Sá»‘ tiá»n giáº£m cá»‘ Ä‘á»‹nh hoáº·c %',
  `discount_type` enum('FIXED','PERCENT') COLLATE utf8mb4_unicode_ci DEFAULT 'FIXED',
  `min_order_value` decimal(10,2) DEFAULT '0.00' COMMENT 'GiÃ¡ trá»‹ Ä‘Æ¡n hÃ ng tá»‘i thiá»ƒu',
  `max_discount` decimal(10,2) DEFAULT NULL COMMENT 'Sá»‘ tiá»n giáº£m tá»‘i Ä‘a (chá»‰ Ã¡p dá»¥ng cho loáº¡i PERCENT)',
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `is_auto_apply` tinyint(1) DEFAULT '0' COMMENT 'True cho sinh nháº­t/sá»± kiá»‡n há»‡ thá»‘ng',
  `usage_limit` int DEFAULT NULL COMMENT 'Giá»›i háº¡n sá»‘ láº§n dÃ¹ng (NULL = unlimited)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `idx_code` (`code`),
  KEY `idx_dates` (`start_date`,`end_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `promotions`
--

LOCK TABLES `promotions` WRITE;
/*!40000 ALTER TABLE `promotions` DISABLE KEYS */;
/*!40000 ALTER TABLE `promotions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `movie_id` int NOT NULL,
  `rating` int NOT NULL,
  `comment` text COLLATE utf8mb4_unicode_ci,
  `status` enum('Pending','Approved','Rejected') COLLATE utf8mb4_unicode_ci DEFAULT 'Pending' COMMENT 'Review moderation status',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_movie` (`user_id`,`movie_id`),
  KEY `idx_movie_rating` (`movie_id`,`rating`),
  KEY `idx_status` (`status`),
  CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_chk_1` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_id` int NOT NULL,
  `permission_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_role_permission` (`role_id`,`permission_id`),
  KEY `idx_role` (`role_id`),
  KEY `idx_permission` (`permission_id`),
  CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=182 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permissions`
--

LOCK TABLES `role_permissions` WRITE;
/*!40000 ALTER TABLE `role_permissions` DISABLE KEYS */;
INSERT INTO `role_permissions` VALUES (1,1,13,'2026-09-19 01:16:56'),(2,1,49,'2026-09-19 01:16:56'),(3,1,1,'2026-09-19 01:16:56'),(4,1,45,'2026-09-19 01:16:56'),(5,1,54,'2026-09-19 01:16:56'),(6,1,22,'2026-09-19 01:16:56'),(8,2,31,'2026-09-19 01:16:56'),(9,2,29,'2026-09-19 01:16:56'),(10,2,27,'2026-09-19 01:16:56'),(11,2,13,'2026-09-19 01:16:56'),(12,2,49,'2026-09-19 01:16:56'),(13,2,1,'2026-09-19 01:16:56'),(14,2,45,'2026-09-19 01:16:56'),(15,2,56,'2026-09-19 01:16:56'),(16,2,59,'2026-09-19 01:16:56'),(17,2,57,'2026-09-19 01:16:56'),(18,2,54,'2026-09-19 01:16:56'),(19,2,22,'2026-09-19 01:16:56'),(20,2,40,'2026-09-19 01:16:56'),(21,2,38,'2026-09-19 01:16:56'),(22,2,12,'2026-09-19 01:16:56'),(23,3,31,'2026-09-19 01:16:56'),(24,3,29,'2026-09-19 01:16:56'),(25,3,33,'2026-09-19 01:16:56'),(26,3,28,'2026-09-19 01:16:56'),(27,3,27,'2026-09-19 01:16:56'),(28,3,13,'2026-09-19 01:16:56'),(29,3,49,'2026-09-19 01:16:56'),(30,3,1,'2026-09-19 01:16:56'),(31,3,45,'2026-09-19 01:16:56'),(32,3,54,'2026-09-19 01:16:56'),(33,3,22,'2026-09-19 01:16:56'),(34,3,37,'2026-09-19 01:16:56'),(35,3,36,'2026-09-19 01:16:56'),(36,3,34,'2026-09-19 01:16:56'),(37,3,40,'2026-09-19 01:16:56'),(38,3,38,'2026-09-19 01:16:56'),(39,3,12,'2026-09-19 01:16:56'),(54,4,31,'2026-09-19 01:16:56'),(55,4,29,'2026-09-19 01:16:56'),(56,4,33,'2026-09-19 01:16:56'),(57,4,28,'2026-09-19 01:16:56'),(58,4,27,'2026-09-19 01:16:56'),(59,4,13,'2026-09-19 01:16:56'),(60,4,50,'2026-09-19 01:16:56'),(61,4,52,'2026-09-19 01:16:56'),(62,4,51,'2026-09-19 01:16:56'),(63,4,49,'2026-09-19 01:16:56'),(64,4,17,'2026-09-19 01:16:56'),(65,4,2,'2026-09-19 01:16:56'),(66,4,3,'2026-09-19 01:16:56'),(67,4,1,'2026-09-19 01:16:56'),(68,4,46,'2026-09-19 01:16:56'),(69,4,47,'2026-09-19 01:16:56'),(70,4,45,'2026-09-19 01:16:56'),(71,4,41,'2026-09-19 01:16:56'),(72,4,44,'2026-09-19 01:16:56'),(73,4,43,'2026-09-19 01:16:56'),(74,4,42,'2026-09-19 01:16:56'),(75,4,60,'2026-09-19 01:16:56'),(76,4,58,'2026-09-19 01:16:56'),(77,4,61,'2026-09-19 01:16:56'),(78,4,54,'2026-09-19 01:16:56'),(79,4,55,'2026-09-19 01:16:56'),(80,4,26,'2026-09-19 01:16:56'),(81,4,23,'2026-09-19 01:16:56'),(82,4,25,'2026-09-19 01:16:56'),(83,4,24,'2026-09-19 01:16:56'),(84,4,22,'2026-09-19 01:16:56'),(85,4,37,'2026-09-19 01:16:56'),(86,4,36,'2026-09-19 01:16:56'),(87,4,34,'2026-09-19 01:16:56'),(88,4,40,'2026-09-19 01:16:56'),(89,4,39,'2026-09-19 01:16:56'),(90,4,38,'2026-09-19 01:16:56'),(91,4,12,'2026-09-19 01:16:56'),(117,5,27,'2026-09-19 01:16:56'),(118,5,28,'2026-09-19 01:16:56'),(119,5,29,'2026-09-19 01:16:56'),(120,5,30,'2026-09-19 01:16:56'),(121,5,31,'2026-09-19 01:16:56'),(122,5,32,'2026-09-19 01:16:56'),(123,5,33,'2026-09-19 01:16:56'),(124,5,13,'2026-09-19 01:16:56'),(125,5,14,'2026-09-19 01:16:56'),(126,5,15,'2026-09-19 01:16:56'),(127,5,16,'2026-09-19 01:16:56'),(128,5,49,'2026-09-19 01:16:56'),(129,5,50,'2026-09-19 01:16:56'),(130,5,51,'2026-09-19 01:16:56'),(131,5,52,'2026-09-19 01:16:56'),(132,5,53,'2026-09-19 01:16:56'),(133,5,17,'2026-09-19 01:16:56'),(134,5,18,'2026-09-19 01:16:56'),(135,5,19,'2026-09-19 01:16:56'),(136,5,20,'2026-09-19 01:16:56'),(137,5,21,'2026-09-19 01:16:56'),(138,5,1,'2026-09-19 01:16:56'),(139,5,2,'2026-09-19 01:16:56'),(140,5,3,'2026-09-19 01:16:56'),(141,5,4,'2026-09-19 01:16:56'),(142,5,5,'2026-09-19 01:16:56'),(143,5,6,'2026-09-19 01:16:56'),(144,5,45,'2026-09-19 01:16:56'),(145,5,46,'2026-09-19 01:16:56'),(146,5,47,'2026-09-19 01:16:56'),(147,5,48,'2026-09-19 01:16:56'),(148,5,41,'2026-09-19 01:16:56'),(149,5,42,'2026-09-19 01:16:56'),(150,5,43,'2026-09-19 01:16:56'),(151,5,44,'2026-09-19 01:16:56'),(152,5,54,'2026-09-19 01:16:56'),(153,5,55,'2026-09-19 01:16:56'),(154,5,56,'2026-09-19 01:16:56'),(155,5,57,'2026-09-19 01:16:56'),(156,5,58,'2026-09-19 01:16:56'),(157,5,59,'2026-09-19 01:16:56'),(158,5,60,'2026-09-19 01:16:56'),(159,5,61,'2026-09-19 01:16:56'),(160,5,62,'2026-09-19 01:16:56'),(161,5,22,'2026-09-19 01:16:56'),(162,5,23,'2026-09-19 01:16:56'),(163,5,24,'2026-09-19 01:16:56'),(164,5,25,'2026-09-19 01:16:56'),(165,5,26,'2026-09-19 01:16:56'),(166,5,63,'2026-09-19 01:16:56'),(167,5,64,'2026-09-19 01:16:56'),(168,5,65,'2026-09-19 01:16:56'),(169,5,34,'2026-09-19 01:16:56'),(170,5,35,'2026-09-19 01:16:56'),(171,5,36,'2026-09-19 01:16:56'),(172,5,37,'2026-09-19 01:16:56'),(173,5,38,'2026-09-19 01:16:56'),(174,5,39,'2026-09-19 01:16:56'),(175,5,40,'2026-09-19 01:16:56'),(176,5,7,'2026-09-19 01:16:56'),(177,5,8,'2026-09-19 01:16:56'),(178,5,9,'2026-09-19 01:16:56'),(179,5,10,'2026-09-19 01:16:56'),(180,5,11,'2026-09-19 01:16:56'),(181,5,12,'2026-09-19 01:16:56');
/*!40000 ALTER TABLE `role_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Guest/Member/Staff/Manager/Admin',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Guest','2026-09-19 01:16:56'),(2,'Member','2026-09-19 01:16:56'),(3,'Staff','2026-09-19 01:16:56'),(4,'Manager','2026-09-19 01:16:56'),(5,'Admin','2026-09-19 01:16:56');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seat_holds`
--

DROP TABLE IF EXISTS `seat_holds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seat_holds` (
  `id` int NOT NULL AUTO_INCREMENT,
  `showtime_id` int NOT NULL,
  `seat_id` int NOT NULL,
  `user_id` int NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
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
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seat_types` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Standard/VIP/Sweetbox',
  `price_multiplier` decimal(3,2) NOT NULL DEFAULT '1.00' COMMENT 'Há»‡ sá»‘ nhÃ¢n giÃ¡',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seat_types`
--

LOCK TABLES `seat_types` WRITE;
/*!40000 ALTER TABLE `seat_types` DISABLE KEYS */;
/*!40000 ALTER TABLE `seat_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seats`
--

DROP TABLE IF EXISTS `seats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cinema_hall_id` int NOT NULL,
  `row_code` varchar(5) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'A/B/C/D',
  `number` int NOT NULL COMMENT 'Sá»‘ gháº¿ trong hÃ ng',
  `seat_type_id` int NOT NULL,
  `status` enum('Active','Broken','Inactive') COLLATE utf8mb4_unicode_ci DEFAULT 'Active' COMMENT 'Active: Hoáº¡t Ä‘á»™ng, Broken: Há»ng, Inactive: Khu vá»±c khÃ´ng ngá»“i',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_seat` (`cinema_hall_id`,`row_code`,`number`),
  KEY `seat_type_id` (`seat_type_id`),
  KEY `idx_hall_status` (`cinema_hall_id`,`status`),
  CONSTRAINT `seats_ibfk_1` FOREIGN KEY (`cinema_hall_id`) REFERENCES `cinema_halls` (`id`) ON DELETE CASCADE,
  CONSTRAINT `seats_ibfk_2` FOREIGN KEY (`seat_type_id`) REFERENCES `seat_types` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seats`
--

LOCK TABLES `seats` WRITE;
/*!40000 ALTER TABLE `seats` DISABLE KEYS */;
/*!40000 ALTER TABLE `seats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `showtimes`
--

DROP TABLE IF EXISTS `showtimes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `showtimes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `movie_id` int NOT NULL,
  `cinema_hall_id` int NOT NULL,
  `start_time` datetime NOT NULL,
  `end_time` datetime NOT NULL COMMENT 'Thá»i gian káº¿t thÃºc (start_time + duration + cleanup)',
  `base_price` decimal(10,2) NOT NULL DEFAULT '90000.00' COMMENT 'GiÃ¡ vÃ© cÆ¡ sá»Ÿ',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_movie_time` (`movie_id`,`start_time`),
  KEY `idx_hall_time` (`cinema_hall_id`,`start_time`),
  KEY `idx_showtimes_datetime` (`start_time`,`end_time`),
  CONSTRAINT `showtimes_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `showtimes_ibfk_2` FOREIGN KEY (`cinema_hall_id`) REFERENCES `cinema_halls` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `showtimes`
--

LOCK TABLES `showtimes` WRITE;
/*!40000 ALTER TABLE `showtimes` DISABLE KEYS */;
/*!40000 ALTER TABLE `showtimes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_configs`
--

DROP TABLE IF EXISTS `system_configs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_configs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `config_key` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'e.g., min_vietnamese_movie_rate',
  `config_value` text COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'e.g., 15',
  `description` text COLLATE utf8mb4_unicode_ci,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `config_key` (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_configs`
--

LOCK TABLES `system_configs` WRITE;
/*!40000 ALTER TABLE `system_configs` DISABLE KEYS */;
/*!40000 ALTER TABLE `system_configs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ticket_scan_history`
--

DROP TABLE IF EXISTS `ticket_scan_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ticket_scan_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `ticket_code_input` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `scanned_by_user_id` int DEFAULT NULL COMMENT 'User staff duyá»‡t vÃ o cá»•ng',
  `scan_result` enum('APPROVED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'APPROVED',
  `note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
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
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tickets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `seat_id` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `ticket_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'QR Code unique',
  `status` enum('HOLDING','SOLD','USED','REFUNDED') COLLATE utf8mb4_unicode_ci DEFAULT 'HOLDING' COMMENT 'HOLDING = Ä‘ang giá»¯ chá»—',
  `hold_expires_at` datetime DEFAULT NULL COMMENT 'Thá»i gian háº¿t háº¡n giá»¯ gháº¿ (10 phÃºt)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ticket_code` (`ticket_code`),
  KEY `idx_booking` (`booking_id`),
  KEY `idx_seat_status` (`seat_id`,`status`),
  KEY `idx_ticket_code` (`ticket_code`),
  KEY `idx_hold_expires` (`hold_expires_at`,`status`),
  CONSTRAINT `tickets_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tickets_ibfk_2` FOREIGN KEY (`seat_id`) REFERENCES `seats` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tickets`
--

LOCK TABLES `tickets` WRITE;
/*!40000 ALTER TABLE `tickets` DISABLE KEYS */;
/*!40000 ALTER TABLE `tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `payment_method` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Momo/Card/Cash',
  `amount` decimal(10,2) NOT NULL,
  `transaction_code` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('Pending','Success','Failed') COLLATE utf8mb4_unicode_ci DEFAULT 'Pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `transaction_code` (`transaction_code`),
  KEY `idx_booking` (`booking_id`),
  KEY `idx_status` (`status`),
  KEY `idx_transaction_code` (`transaction_code`),
  CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_profiles`
--

DROP TABLE IF EXISTS `user_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_profiles` (
  `user_id` int NOT NULL,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(15) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dob` date DEFAULT NULL COMMENT 'NgÃ y sinh Ä‘á»ƒ kiá»ƒm tra tuá»•i & tá»± Ä‘á»™ng voucher sinh nháº­t',
  `avatar` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `membership_id` int DEFAULT '1' COMMENT 'Default: Bronze',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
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
/*!40000 ALTER TABLE `user_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_vouchers`
--

DROP TABLE IF EXISTS `user_vouchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_vouchers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `promotion_id` int NOT NULL,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'MÃ£ cá»¥ thá»ƒ cho user (náº¿u cáº§n)',
  `status` enum('ACTIVE','USED','EXPIRED') COLLATE utf8mb4_unicode_ci DEFAULT 'ACTIVE',
  `assigned_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `used_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_status` (`user_id`,`status`),
  KEY `idx_promotion` (`promotion_id`),
  CONSTRAINT `user_vouchers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_vouchers_ibfk_2` FOREIGN KEY (`promotion_id`) REFERENCES `promotions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_vouchers`
--

LOCK TABLES `user_vouchers` WRITE;
/*!40000 ALTER TABLE `user_vouchers` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_vouchers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role_id` int NOT NULL DEFAULT '2' COMMENT 'Default: Member',
  `status` enum('Active','Banned') COLLATE utf8mb4_unicode_ci DEFAULT 'Active',
  `current_points` int NOT NULL DEFAULT '0' COMMENT 'Tá»•ng Ä‘iá»ƒm loyalty hiá»‡n táº¡i',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `role_id` (`role_id`),
  KEY `idx_email` (`email`),
  KEY `idx_status` (`status`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_role_permission_count`
--

DROP TABLE IF EXISTS `vw_role_permission_count`;
/*!50001 DROP VIEW IF EXISTS `vw_role_permission_count`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_role_permission_count` AS SELECT 
 1 AS `role_id`,
 1 AS `role_name`,
 1 AS `permission_count`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_role_permissions`
--

DROP TABLE IF EXISTS `vw_role_permissions`;
/*!50001 DROP VIEW IF EXISTS `vw_role_permissions`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_role_permissions` AS SELECT 
 1 AS `role_id`,
 1 AS `role_name`,
 1 AS `permission_id`,
 1 AS `permission_name`,
 1 AS `permission_display_name`,
 1 AS `permission_module`*/;
SET character_set_client = @saved_cs_client;

--
-- Current Database: `galaxy_cinema`
--

USE `galaxy_cinema`;

--
-- Final view structure for view `vw_role_permission_count`
--

/*!50001 DROP VIEW IF EXISTS `vw_role_permission_count`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = latin1 */;
/*!50001 SET character_set_results     = latin1 */;
/*!50001 SET collation_connection      = latin1_swedish_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_role_permission_count` AS select `r`.`id` AS `role_id`,`r`.`name` AS `role_name`,count(`rp`.`permission_id`) AS `permission_count` from (`roles` `r` left join `role_permissions` `rp` on((`r`.`id` = `rp`.`role_id`))) group by `r`.`id`,`r`.`name` order by `r`.`id` */;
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
/*!50001 SET character_set_client      = latin1 */;
/*!50001 SET character_set_results     = latin1 */;
/*!50001 SET collation_connection      = latin1_swedish_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_role_permissions` AS select `r`.`id` AS `role_id`,`r`.`name` AS `role_name`,`p`.`id` AS `permission_id`,`p`.`name` AS `permission_name`,`p`.`display_name` AS `permission_display_name`,`p`.`module` AS `permission_module` from ((`roles` `r` left join `role_permissions` `rp` on((`r`.`id` = `rp`.`role_id`))) left join `permissions` `p` on((`rp`.`permission_id` = `p`.`id`))) order by `r`.`id`,`p`.`module`,`p`.`name` */;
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

-- Dump completed on 2026-09-19  8:40:46
