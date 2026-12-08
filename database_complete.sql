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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_concessions`
--

LOCK TABLES `booking_concessions` WRITE;
/*!40000 ALTER TABLE `booking_concessions` DISABLE KEYS */;
INSERT INTO `booking_concessions` VALUES (1,1,5,1,75000.00,'2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,4,NULL,1,'GXY-2026-A1B2C',NULL,180000.00,0.00,180000.00,'Paid','2026-09-26 01:03:05','2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinema_concession_inventory`
--

LOCK TABLES `cinema_concession_inventory` WRITE;
/*!40000 ALTER TABLE `cinema_concession_inventory` DISABLE KEYS */;
INSERT INTO `cinema_concession_inventory` VALUES (1,3,8,100,'2026-09-26 08:21:27'),(2,3,7,100,'2026-09-26 08:21:27'),(3,3,6,100,'2026-09-26 08:21:27'),(4,3,5,100,'2026-09-26 08:21:27'),(5,3,4,100,'2026-09-26 08:21:27'),(6,3,3,100,'2026-09-26 08:21:27'),(7,3,2,100,'2026-09-26 08:21:27'),(8,3,1,100,'2026-09-26 08:21:27'),(9,1,8,100,'2026-09-26 08:21:27'),(10,1,7,100,'2026-09-26 08:21:27'),(11,1,6,100,'2026-09-26 08:21:27'),(12,1,5,100,'2026-09-26 08:21:27'),(13,1,4,100,'2026-09-26 08:21:27'),(14,1,3,100,'2026-09-26 08:21:27'),(15,1,2,100,'2026-09-26 08:21:27'),(16,1,1,100,'2026-09-26 08:21:27'),(17,2,8,100,'2026-09-26 08:21:27'),(18,2,7,100,'2026-09-26 08:21:27'),(19,2,6,100,'2026-09-26 08:21:27'),(20,2,5,100,'2026-09-26 08:21:27'),(21,2,4,100,'2026-09-26 08:21:27'),(22,2,3,100,'2026-09-26 08:21:27'),(23,2,2,100,'2026-09-26 08:21:27'),(24,2,1,100,'2026-09-26 08:21:27');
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinema_halls`
--

LOCK TABLES `cinema_halls` WRITE;
/*!40000 ALTER TABLE `cinema_halls` DISABLE KEYS */;
INSERT INTO `cinema_halls` VALUES (1,1,'Phòng 1',120,'2026-09-26 01:03:05'),(2,1,'Phòng 2',120,'2026-09-26 01:03:05'),(3,1,'IMAX',150,'2026-09-26 01:03:05'),(4,2,'Phòng 1',100,'2026-09-26 01:03:05'),(5,2,'4DX',80,'2026-09-26 01:03:05'),(6,3,'Phòng 1',120,'2026-09-26 01:03:05');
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
INSERT INTO `cinema_staff` VALUES (1,3,'2026-09-26 08:21:27'),(1,7,'2026-09-26 08:21:27'),(2,8,'2026-09-26 08:21:27'),(3,9,'2026-09-26 08:21:27');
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinemas`
--

LOCK TABLES `cinemas` WRITE;
/*!40000 ALTER TABLE `cinemas` DISABLE KEYS */;
INSERT INTO `cinemas` VALUES (1,'Galaxy Nguyễn Du','116 Nguyễn Du, Q.1, TP.HCM',NULL,NULL,NULL,NULL,NULL,NULL,'active',2,'2026-09-26 01:03:05','2026-09-26 01:03:05'),(2,'Galaxy Tân Bình','246 Nguyễn Hồng Đào, Q.Tân Bình, TP.HCM',NULL,NULL,NULL,NULL,NULL,NULL,'active',2,'2026-09-26 01:03:05','2026-09-26 01:03:05'),(3,'Galaxy Kinh Dương Vương','718bis Kinh Dương Vương, Q.6, TP.HCM',NULL,NULL,NULL,NULL,NULL,NULL,'active',NULL,'2026-09-26 01:03:05','2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `concessions`
--

LOCK TABLES `concessions` WRITE;
/*!40000 ALTER TABLE `concessions` DISABLE KEYS */;
INSERT INTO `concessions` VALUES (1,'Bắp Rang Bơ (M)',55000.00,'https://example.com/popcorn-m.jpg','Popcorn',1,'2026-09-26 01:03:05'),(2,'Bắp Rang Bơ (L)',70000.00,'https://example.com/popcorn-l.jpg','Popcorn',1,'2026-09-26 01:03:05'),(3,'Coca Cola (M)',30000.00,'https://example.com/coke-m.jpg','Drink',1,'2026-09-26 01:03:05'),(4,'Coca Cola (L)',40000.00,'https://example.com/coke-l.jpg','Drink',1,'2026-09-26 01:03:05'),(5,'Combo 1 (Bắp M + Nước M)',75000.00,'https://example.com/combo1.jpg','Combo',1,'2026-09-26 01:03:05'),(6,'Combo 2 (Bắp L + 2 Nước M)',120000.00,'https://example.com/combo2.jpg','Combo',1,'2026-09-26 01:03:05'),(7,'Nachos',45000.00,'https://example.com/nachos.jpg','Snack',1,'2026-09-26 01:03:05'),(8,'Hot Dog',40000.00,'https://example.com/hotdog.jpg','Snack',1,'2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `genres`
--

LOCK TABLES `genres` WRITE;
/*!40000 ALTER TABLE `genres` DISABLE KEYS */;
INSERT INTO `genres` VALUES (1,'Hành Động','2026-09-26 01:03:05'),(2,'Hài','2026-09-26 01:03:05'),(3,'Tình Cảm','2026-09-26 01:03:05'),(4,'Kinh Dị','2026-09-26 01:03:05'),(5,'Hoạt Hình','2026-09-26 01:03:05'),(6,'Khoa Học Viễn Tưởng','2026-09-26 01:03:05'),(7,'Tâm Lý','2026-09-26 01:03:05'),(8,'Tài Liệu','2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loyalty_history`
--

LOCK TABLES `loyalty_history` WRITE;
/*!40000 ALTER TABLE `loyalty_history` DISABLE KEYS */;
INSERT INTO `loyalty_history` VALUES (1,4,18,'PURCHASE','Tích điểm từ booking #1 - MAI',1,'2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `memberships`
--

LOCK TABLES `memberships` WRITE;
/*!40000 ALTER TABLE `memberships` DISABLE KEYS */;
INSERT INTO `memberships` VALUES (1,'Bronze',0,0.00,'2026-09-26 01:03:04'),(2,'Silver',1000,3.00,'2026-09-26 01:03:04'),(3,'Gold',3000,5.00,'2026-09-26 01:03:04'),(4,'Platinum',7000,8.00,'2026-09-26 01:03:04');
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
INSERT INTO `movie_genres` VALUES (3,1),(4,1),(5,1),(6,1),(3,2),(1,3),(2,3),(3,5),(4,6),(5,6),(1,7),(2,7),(6,7);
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movies`
--

LOCK TABLES `movies` WRITE;
/*!40000 ALTER TABLE `movies` DISABLE KEYS */;
INSERT INTO `movies` VALUES (1,'MAI',135,'T16','Vietnam','uploads/posters/MAI.jpg','https://youtube.com/watch?v=xyz','Câu chuyện về cuộc đời của Mai',NULL,NULL,'2026-02-10','Now Showing','2026-09-26 01:03:05','2026-09-26 01:03:05'),(2,'Đào, Phở và Piano',110,'K','Vietnam','uploads/posters/dao-pho-va-piano.jpg','https://youtube.com/watch?v=abc','Bối cảnh Hà Nội 1954',NULL,NULL,'2026-02-25','Now Showing','2026-09-26 01:03:05','2026-09-26 01:03:05'),(3,'Kung Fu Panda 4',95,'P','International','uploads/posters/kung-fu-panda-4.jpg','https://youtube.com/watch?v=def','Po trở lại với nhiệm vụ mới',NULL,NULL,'2026-03-08','Now Showing','2026-09-26 01:03:05','2026-09-26 01:03:05'),(4,'Dune: Part Two',166,'T13','International','uploads/posters/dune-part-two.jpg','https://youtube.com/watch?v=ghi','Hành trình báo thù của Paul Atreides',NULL,NULL,'2026-03-01','Now Showing','2026-09-26 01:03:05','2026-09-26 01:03:05'),(5,'Godzilla x Kong',115,'T13','International','uploads/posters/Godzilla_vs_Kong_VN_poster.jpg','https://youtube.com/watch?v=jkl','Hai titan đại chiến',NULL,NULL,'2026-03-29','Coming Soon','2026-09-26 01:03:05','2026-09-26 01:03:05'),(6,'Lật Mặt 7',140,'T16','Vietnam','uploads/posters/LatMat7.jpg','https://youtube.com/watch?v=mno','Phần tiếp theo của Lật Mặt',NULL,NULL,'2026-04-26','Coming Soon','2026-09-26 01:03:05','2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification_reads`
--

LOCK TABLES `notification_reads` WRITE;
/*!40000 ALTER TABLE `notification_reads` DISABLE KEYS */;
INSERT INTO `notification_reads` VALUES (1,1,4,1,'2026-09-26 01:03:05','2026-09-26 01:03:05'),(2,2,4,1,'2026-09-26 01:03:05','2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,'Đặt vé thành công','Bạn đã đặt vé xem phim MAI thành công. Mã vé: GXY-000001-001','BOOKING','USER',NULL,'SENT',NULL,'2026-09-26 08:03:05',1,5,'2026-09-26 01:03:05'),(2,'Ưu đãi mới','Giảm 20% cho tất cả suất chiếu cuối tuần. Mã: WEEKEND20','PROMOTION','ALL',NULL,'SENT',NULL,'2026-09-26 08:03:05',1,5,'2026-09-26 01:03:05'),(3,'Thông báo nhân sự','Nhân viên vui lòng kiểm tra lịch ca làm mới trong tuần này.','SYSTEM','STAFF',NULL,'SENT',NULL,'2026-09-26 08:03:05',1,5,'2026-09-26 01:03:05'),(4,'Bảng điều hành','Báo cáo doanh thu tháng đã sẵn sàng trong mục quản trị.','SYSTEM','ADMIN',NULL,'SENT',NULL,'2026-09-26 08:03:05',1,5,'2026-09-26 01:03:05'),(5,'Khách vãng lai','Đăng nhập ngay để nhận ưu đãi thành viên và tích điểm.','PROMOTION','GUEST',NULL,'SENT',NULL,'2026-09-26 08:03:05',1,5,'2026-09-26 01:03:05');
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
INSERT INTO `permissions` VALUES (1,'movies.view','Xem danh sÃ¡ch phim','Xem danh sÃ¡ch vÃ  chi tiáº¿t phim','movies',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(2,'movies.create','Táº¡o phim','ThÃªm phim má»›i vÃ o há»‡ thá»‘ng','movies',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(3,'movies.update','Cáº­p nháº­t phim','Chá»‰nh sá»­a thÃ´ng tin phim','movies',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(4,'movies.delete','XÃ³a phim','XÃ³a phim khá»i há»‡ thá»‘ng','movies',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(5,'movies.upload_poster','Upload poster','Upload/thay Ä‘á»•i poster phim','movies',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(6,'movies.import','Import phim hÃ ng loáº¡t','Import nhiá»u phim cÃ¹ng lÃºc','movies',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(7,'users.view_all','Xem táº¥t cáº£ users','Xem danh sÃ¡ch táº¥t cáº£ ngÆ°á»i dÃ¹ng','users',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(8,'users.create','Táº¡o user','Táº¡o tÃ i khoáº£n ngÆ°á»i dÃ¹ng má»›i','users',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(9,'users.update_all','Cáº­p nháº­t táº¥t cáº£ users','Chá»‰nh sá»­a thÃ´ng tin báº¥t ká»³ user nÃ o','users',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(10,'users.delete','XÃ³a user','XÃ³a tÃ i khoáº£n ngÆ°á»i dÃ¹ng','users',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(11,'users.change_role','Thay Ä‘á»•i role','Thay Ä‘á»•i vai trÃ² cá»§a user','users',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(12,'users.view_own','Xem profile cÃ¡ nhÃ¢n','Xem vÃ  chá»‰nh sá»­a profile cá»§a chÃ­nh mÃ¬nh','users',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(13,'cinemas.view','Xem danh sÃ¡ch ráº¡p','Xem thÃ´ng tin cÃ¡c ráº¡p chiáº¿u','cinemas',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(14,'cinemas.create','Táº¡o ráº¡p','ThÃªm ráº¡p chiáº¿u má»›i','cinemas',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(15,'cinemas.update','Cáº­p nháº­t ráº¡p','Chá»‰nh sá»­a thÃ´ng tin ráº¡p','cinemas',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(16,'cinemas.delete','XÃ³a ráº¡p','XÃ³a ráº¡p khá»i há»‡ thá»‘ng','cinemas',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(17,'halls.view','Xem phÃ²ng chiáº¿u','Xem thÃ´ng tin phÃ²ng chiáº¿u','halls',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(18,'halls.create','Táº¡o phÃ²ng chiáº¿u','ThÃªm phÃ²ng chiáº¿u má»›i','halls',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(19,'halls.update','Cáº­p nháº­t phÃ²ng chiáº¿u','Chá»‰nh sá»­a thÃ´ng tin phÃ²ng','halls',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(20,'halls.delete','XÃ³a phÃ²ng chiáº¿u','XÃ³a phÃ²ng chiáº¿u','halls',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(21,'halls.manage_layout','Quáº£n lÃ½ layout gháº¿','Thiáº¿t láº­p sÆ¡ Ä‘á»“ gháº¿ ngá»“i','halls',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(22,'showtimes.view','Xem suáº¥t chiáº¿u','Xem lá»‹ch chiáº¿u phim','showtimes',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(23,'showtimes.create','Táº¡o suáº¥t chiáº¿u','ThÃªm suáº¥t chiáº¿u má»›i','showtimes',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(24,'showtimes.update','Cáº­p nháº­t suáº¥t chiáº¿u','Chá»‰nh sá»­a lá»‹ch chiáº¿u','showtimes',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(25,'showtimes.delete','XÃ³a suáº¥t chiáº¿u','XÃ³a suáº¥t chiáº¿u','showtimes',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(26,'showtimes.auto_generate','Tá»± Ä‘á»™ng táº¡o suáº¥t chiáº¿u','Táº¡o lá»‹ch chiáº¿u tá»± Ä‘á»™ng','showtimes',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(27,'bookings.view_own','Xem booking cÃ¡ nhÃ¢n','Xem cÃ¡c booking cá»§a chÃ­nh mÃ¬nh','bookings',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(28,'bookings.view_all','Xem táº¥t cáº£ bookings','Xem táº¥t cáº£ bookings trong há»‡ thá»‘ng','bookings',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(29,'bookings.create','Táº¡o booking','Äáº·t vÃ© má»›i','bookings',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(30,'bookings.update','Cáº­p nháº­t booking','Chá»‰nh sá»­a booking','bookings',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(31,'bookings.cancel','Há»§y booking','Há»§y Ä‘áº·t vÃ©','bookings',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(32,'bookings.refund','HoÃ n tiá»n','HoÃ n tiá»n cho booking','bookings',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(33,'bookings.pos','BÃ¡n vÃ© POS','BÃ¡n vÃ© táº¡i quáº§y','bookings',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(34,'tickets.view_own','Xem vÃ© cÃ¡ nhÃ¢n','Xem vÃ© cá»§a chÃ­nh mÃ¬nh','tickets',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(35,'tickets.view_all','Xem táº¥t cáº£ vÃ©','Xem táº¥t cáº£ vÃ© trong há»‡ thá»‘ng','tickets',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(36,'tickets.scan','Scan vÃ©','Scan QR code vÃ© táº¡i cá»•ng','tickets',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(37,'tickets.approve_entry','Duyá»‡t vÃ o cá»•ng','Cho phÃ©p khÃ¡ch vÃ o ráº¡p','tickets',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(38,'transactions.view_own','Xem giao dá»‹ch cÃ¡ nhÃ¢n','Xem lá»‹ch sá»­ giao dá»‹ch cá»§a mÃ¬nh','transactions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(39,'transactions.view_all','Xem táº¥t cáº£ giao dá»‹ch','Xem táº¥t cáº£ giao dá»‹ch','transactions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(40,'transactions.process','Xá»­ lÃ½ thanh toÃ¡n','Xá»­ lÃ½ cÃ¡c giao dá»‹ch thanh toÃ¡n','transactions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(41,'reports.dashboard','Xem dashboard','Xem báº£ng Ä‘iá»u khiá»ƒn thá»‘ng kÃª','reports',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(42,'reports.revenue','BÃ¡o cÃ¡o doanh thu','Xem bÃ¡o cÃ¡o doanh thu','reports',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(43,'reports.occupancy','BÃ¡o cÃ¡o cÃ´ng suáº¥t','Xem bÃ¡o cÃ¡o tá»· lá»‡ láº¥p Ä‘áº§y','reports',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(44,'reports.export','Export bÃ¡o cÃ¡o','Xuáº¥t bÃ¡o cÃ¡o ra file','reports',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(45,'promotions.view','Xem khuyáº¿n mÃ£i','Xem danh sÃ¡ch khuyáº¿n mÃ£i','promotions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(46,'promotions.create','Táº¡o khuyáº¿n mÃ£i','Táº¡o chÆ°Æ¡ng trÃ¬nh khuyáº¿n mÃ£i','promotions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(47,'promotions.update','Cáº­p nháº­t khuyáº¿n mÃ£i','Chá»‰nh sá»­a khuyáº¿n mÃ£i','promotions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(48,'promotions.delete','XÃ³a khuyáº¿n mÃ£i','XÃ³a khuyáº¿n mÃ£i','promotions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(49,'concessions.view','Xem Ä‘á»“ Äƒn/nÆ°á»›c','Xem menu Ä‘á»“ Äƒn nÆ°á»›c','concessions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(50,'concessions.create','Táº¡o mÃ³n má»›i','ThÃªm mÃ³n Äƒn/nÆ°á»›c má»›i','concessions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(51,'concessions.update','Cáº­p nháº­t mÃ³n','Chá»‰nh sá»­a thÃ´ng tin mÃ³n','concessions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(52,'concessions.delete','XÃ³a mÃ³n','XÃ³a mÃ³n khá»i menu','concessions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(53,'concessions.import','Import hÃ ng loáº¡t','Import nhiá»u mÃ³n cÃ¹ng lÃºc','concessions',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(54,'reviews.view','Xem Ä‘Ã¡nh giÃ¡','Xem Ä‘Ã¡nh giÃ¡ phim','reviews',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(55,'reviews.view_all','Xem táº¥t cáº£ Ä‘Ã¡nh giÃ¡','Xem táº¥t cáº£ Ä‘Ã¡nh giÃ¡ (Admin)','reviews',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(56,'reviews.create','Viáº¿t Ä‘Ã¡nh giÃ¡','Viáº¿t Ä‘Ã¡nh giÃ¡ phim','reviews',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(57,'reviews.update_own','Sá»­a Ä‘Ã¡nh giÃ¡ cá»§a mÃ¬nh','Chá»‰nh sá»­a Ä‘Ã¡nh giÃ¡ Ä‘Ã£ viáº¿t','reviews',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(58,'reviews.delete_any','XÃ³a báº¥t ká»³ Ä‘Ã¡nh giÃ¡','XÃ³a Ä‘Ã¡nh giÃ¡ cá»§a ngÆ°á»i khÃ¡c','reviews',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(59,'reviews.delete_own','XÃ³a Ä‘Ã¡nh giÃ¡ cá»§a mÃ¬nh','XÃ³a Ä‘Ã¡nh giÃ¡ do chÃ­nh mÃ¬nh viáº¿t','reviews',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(60,'reviews.approve','Duyá»‡t Ä‘Ã¡nh giÃ¡','Duyá»‡t Ä‘Ã¡nh giÃ¡ phim','reviews',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(61,'reviews.reject','Tá»« chá»‘i Ä‘Ã¡nh giÃ¡','Tá»« chá»‘i Ä‘Ã¡nh giÃ¡ phim','reviews',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(62,'reviews.report','Report Ä‘Ã¡nh giÃ¡','BÃ¡o cÃ¡o Ä‘Ã¡nh giÃ¡ vi pháº¡m','reviews',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(63,'system.settings','Quáº£n lÃ½ cáº¥u hÃ¬nh','Thay Ä‘á»•i cáº¥u hÃ¬nh há»‡ thá»‘ng','system',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(64,'system.permissions','Quáº£n lÃ½ quyá»n háº¡n','Quáº£n lÃ½ permissions vÃ  gÃ¡n cho roles','system',1,'2026-09-26 01:03:04','2026-09-26 01:03:04'),(65,'system.roles','Quáº£n lÃ½ roles','Táº¡o/sá»­a/xÃ³a roles','system',1,'2026-09-26 01:03:04','2026-09-26 01:03:04');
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pricing_rules`
--

LOCK TABLES `pricing_rules` WRITE;
/*!40000 ALTER TABLE `pricing_rules` DISABLE KEYS */;
INSERT INTO `pricing_rules` VALUES (1,'Weekend',20000.00,1,'2026-09-26 01:03:05'),(2,'Before10AM',-15000.00,1,'2026-09-26 01:03:05'),(3,'Holiday',30000.00,1,'2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `promotions`
--

LOCK TABLES `promotions` WRITE;
/*!40000 ALTER TABLE `promotions` DISABLE KEYS */;
INSERT INTO `promotions` VALUES (1,'WELCOME2026','Giảm 50K cho khách hàng mới',50000.00,'FIXED',200000.00,NULL,'2026-01-01','2026-12-31',0,NULL,'2026-09-26 01:03:05'),(2,'BIRTHDAY','Voucher sinh nhật - Giảm 20%',20.00,'PERCENT',100000.00,NULL,'2026-01-01','2026-12-31',1,1,'2026-09-26 01:03:05'),(3,'WEEKEND20','Giảm 20% cuối tuần',20.00,'PERCENT',150000.00,NULL,'2026-01-01','2026-12-31',0,NULL,'2026-09-26 01:03:05'),(4,'MEMBER100','Ưu đãi thành viên - Giảm 100K',100000.00,'FIXED',300000.00,NULL,'2026-01-01','2026-12-31',0,NULL,'2026-09-26 01:03:05'),(5,'REWARD_20K','Voucher giảm 20.000đ (đổi điểm)',20000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-26 01:03:05'),(6,'REWARD_50K','Voucher giảm 50.000đ (đổi điểm)',50000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-26 01:03:05'),(7,'REWARD_FREE','Voucher vé miễn phí (đổi điểm)',90000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-26 01:03:05'),(8,'WELCOME_NEW','Chào mừng thành viên mới - Giảm 30K',30000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-26 01:03:05'),(9,'TIER_SILVER','Chúc mừng lên hạng Bạc - Giảm 30K',30000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-26 01:03:05'),(10,'TIER_GOLD','Chúc mừng lên hạng Vàng - Giảm 50K',50000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-26 01:03:05'),(11,'TIER_PLATINUM','Chúc mừng lên hạng Kim Cương - Giảm 100K',100000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,4,1,5,'Phim hay, diễn xuất xuất sắc!','Approved','2026-09-26 01:03:05','2026-09-26 01:03:05'),(2,5,1,4,'Cảm động, đáng xem','Approved','2026-09-26 01:03:05','2026-09-26 01:03:05'),(3,6,3,5,'Con cái rất thích, hoạt hình đẹp','Approved','2026-09-26 01:03:05','2026-09-26 01:03:05'),(4,4,4,5,'Dune 2 siêu phẩm, hình ảnh choáng ngợp!','Approved','2026-09-26 01:03:05','2026-09-26 01:03:05');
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
INSERT INTO `role_permissions` VALUES (1,1,13,'2026-09-26 01:03:04'),(2,1,49,'2026-09-26 01:03:04'),(3,1,1,'2026-09-26 01:03:04'),(4,1,45,'2026-09-26 01:03:04'),(5,1,54,'2026-09-26 01:03:04'),(6,1,22,'2026-09-26 01:03:04'),(8,2,31,'2026-09-26 01:03:04'),(9,2,29,'2026-09-26 01:03:04'),(10,2,27,'2026-09-26 01:03:04'),(11,2,13,'2026-09-26 01:03:04'),(12,2,49,'2026-09-26 01:03:04'),(13,2,1,'2026-09-26 01:03:04'),(14,2,45,'2026-09-26 01:03:04'),(15,2,56,'2026-09-26 01:03:04'),(16,2,59,'2026-09-26 01:03:04'),(17,2,57,'2026-09-26 01:03:04'),(18,2,54,'2026-09-26 01:03:04'),(19,2,22,'2026-09-26 01:03:04'),(20,2,40,'2026-09-26 01:03:04'),(21,2,38,'2026-09-26 01:03:04'),(22,2,12,'2026-09-26 01:03:04'),(23,3,31,'2026-09-26 01:03:04'),(24,3,29,'2026-09-26 01:03:04'),(25,3,33,'2026-09-26 01:03:04'),(26,3,28,'2026-09-26 01:03:04'),(27,3,27,'2026-09-26 01:03:04'),(28,3,13,'2026-09-26 01:03:04'),(29,3,49,'2026-09-26 01:03:04'),(30,3,1,'2026-09-26 01:03:04'),(31,3,45,'2026-09-26 01:03:04'),(32,3,54,'2026-09-26 01:03:04'),(33,3,22,'2026-09-26 01:03:04'),(34,3,37,'2026-09-26 01:03:04'),(35,3,36,'2026-09-26 01:03:04'),(36,3,34,'2026-09-26 01:03:04'),(37,3,40,'2026-09-26 01:03:04'),(38,3,38,'2026-09-26 01:03:04'),(39,3,12,'2026-09-26 01:03:04'),(54,4,31,'2026-09-26 01:03:04'),(55,4,29,'2026-09-26 01:03:04'),(56,4,33,'2026-09-26 01:03:04'),(57,4,28,'2026-09-26 01:03:04'),(58,4,27,'2026-09-26 01:03:04'),(59,4,13,'2026-09-26 01:03:04'),(60,4,50,'2026-09-26 01:03:04'),(61,4,52,'2026-09-26 01:03:04'),(62,4,51,'2026-09-26 01:03:04'),(63,4,49,'2026-09-26 01:03:04'),(64,4,17,'2026-09-26 01:03:04'),(65,4,2,'2026-09-26 01:03:04'),(66,4,3,'2026-09-26 01:03:04'),(67,4,1,'2026-09-26 01:03:04'),(68,4,46,'2026-09-26 01:03:04'),(69,4,47,'2026-09-26 01:03:04'),(70,4,45,'2026-09-26 01:03:04'),(71,4,41,'2026-09-26 01:03:04'),(72,4,44,'2026-09-26 01:03:04'),(73,4,43,'2026-09-26 01:03:04'),(74,4,42,'2026-09-26 01:03:04'),(75,4,60,'2026-09-26 01:03:04'),(76,4,58,'2026-09-26 01:03:04'),(77,4,61,'2026-09-26 01:03:04'),(78,4,54,'2026-09-26 01:03:04'),(79,4,55,'2026-09-26 01:03:04'),(80,4,26,'2026-09-26 01:03:04'),(81,4,23,'2026-09-26 01:03:04'),(82,4,25,'2026-09-26 01:03:04'),(83,4,24,'2026-09-26 01:03:04'),(84,4,22,'2026-09-26 01:03:04'),(85,4,37,'2026-09-26 01:03:04'),(86,4,36,'2026-09-26 01:03:04'),(87,4,34,'2026-09-26 01:03:04'),(88,4,40,'2026-09-26 01:03:04'),(89,4,39,'2026-09-26 01:03:04'),(90,4,38,'2026-09-26 01:03:04'),(91,4,12,'2026-09-26 01:03:04'),(117,5,27,'2026-09-26 01:03:05'),(118,5,28,'2026-09-26 01:03:05'),(119,5,29,'2026-09-26 01:03:05'),(120,5,30,'2026-09-26 01:03:05'),(121,5,31,'2026-09-26 01:03:05'),(122,5,32,'2026-09-26 01:03:05'),(123,5,33,'2026-09-26 01:03:05'),(124,5,13,'2026-09-26 01:03:05'),(125,5,14,'2026-09-26 01:03:05'),(126,5,15,'2026-09-26 01:03:05'),(127,5,16,'2026-09-26 01:03:05'),(128,5,49,'2026-09-26 01:03:05'),(129,5,50,'2026-09-26 01:03:05'),(130,5,51,'2026-09-26 01:03:05'),(131,5,52,'2026-09-26 01:03:05'),(132,5,53,'2026-09-26 01:03:05'),(133,5,17,'2026-09-26 01:03:05'),(134,5,18,'2026-09-26 01:03:05'),(135,5,19,'2026-09-26 01:03:05'),(136,5,20,'2026-09-26 01:03:05'),(137,5,21,'2026-09-26 01:03:05'),(138,5,1,'2026-09-26 01:03:05'),(139,5,2,'2026-09-26 01:03:05'),(140,5,3,'2026-09-26 01:03:05'),(141,5,4,'2026-09-26 01:03:05'),(142,5,5,'2026-09-26 01:03:05'),(143,5,6,'2026-09-26 01:03:05'),(144,5,45,'2026-09-26 01:03:05'),(145,5,46,'2026-09-26 01:03:05'),(146,5,47,'2026-09-26 01:03:05'),(147,5,48,'2026-09-26 01:03:05'),(148,5,41,'2026-09-26 01:03:05'),(149,5,42,'2026-09-26 01:03:05'),(150,5,43,'2026-09-26 01:03:05'),(151,5,44,'2026-09-26 01:03:05'),(152,5,54,'2026-09-26 01:03:05'),(153,5,55,'2026-09-26 01:03:05'),(154,5,56,'2026-09-26 01:03:05'),(155,5,57,'2026-09-26 01:03:05'),(156,5,58,'2026-09-26 01:03:05'),(157,5,59,'2026-09-26 01:03:05'),(158,5,60,'2026-09-26 01:03:05'),(159,5,61,'2026-09-26 01:03:05'),(160,5,62,'2026-09-26 01:03:05'),(161,5,22,'2026-09-26 01:03:05'),(162,5,23,'2026-09-26 01:03:05'),(163,5,24,'2026-09-26 01:03:05'),(164,5,25,'2026-09-26 01:03:05'),(165,5,26,'2026-09-26 01:03:05'),(166,5,63,'2026-09-26 01:03:05'),(167,5,64,'2026-09-26 01:03:05'),(168,5,65,'2026-09-26 01:03:05'),(169,5,34,'2026-09-26 01:03:05'),(170,5,35,'2026-09-26 01:03:05'),(171,5,36,'2026-09-26 01:03:05'),(172,5,37,'2026-09-26 01:03:05'),(173,5,38,'2026-09-26 01:03:05'),(174,5,39,'2026-09-26 01:03:05'),(175,5,40,'2026-09-26 01:03:05'),(176,5,7,'2026-09-26 01:03:05'),(177,5,8,'2026-09-26 01:03:05'),(178,5,9,'2026-09-26 01:03:05'),(179,5,10,'2026-09-26 01:03:05'),(180,5,11,'2026-09-26 01:03:05'),(181,5,12,'2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Guest','2026-09-26 01:03:04'),(2,'Member','2026-09-26 01:03:04'),(3,'Staff','2026-09-26 01:03:04'),(4,'Manager','2026-09-26 01:03:04'),(5,'Admin','2026-09-26 01:03:04');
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seat_types`
--

LOCK TABLES `seat_types` WRITE;
/*!40000 ALTER TABLE `seat_types` DISABLE KEYS */;
INSERT INTO `seat_types` VALUES (1,'Standard',1.00,'2026-09-26 01:03:05'),(2,'VIP',1.50,'2026-09-26 01:03:05'),(3,'Sweetbox',2.00,'2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=884 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seats`
--

LOCK TABLES `seats` WRITE;
/*!40000 ALTER TABLE `seats` DISABLE KEYS */;
INSERT INTO `seats` VALUES (1,1,'A',1,1,'Active','2026-09-26 01:03:05'),(2,1,'A',2,1,'Active','2026-09-26 01:03:05'),(3,1,'A',3,1,'Active','2026-09-26 01:03:05'),(4,1,'A',4,1,'Active','2026-09-26 01:03:05'),(5,1,'A',5,1,'Active','2026-09-26 01:03:05'),(6,1,'A',6,1,'Active','2026-09-26 01:03:05'),(7,1,'A',7,1,'Active','2026-09-26 01:03:05'),(8,1,'A',8,1,'Active','2026-09-26 01:03:05'),(9,1,'A',9,1,'Active','2026-09-26 01:03:05'),(10,1,'A',10,1,'Active','2026-09-26 01:03:05'),(11,1,'B',1,1,'Active','2026-09-26 01:03:05'),(12,1,'B',2,1,'Active','2026-09-26 01:03:05'),(13,1,'B',3,1,'Active','2026-09-26 01:03:05'),(14,1,'B',4,1,'Active','2026-09-26 01:03:05'),(15,1,'B',5,1,'Active','2026-09-26 01:03:05'),(16,1,'B',6,1,'Active','2026-09-26 01:03:05'),(17,1,'B',7,1,'Active','2026-09-26 01:03:05'),(18,1,'B',8,1,'Active','2026-09-26 01:03:05'),(19,1,'B',9,1,'Active','2026-09-26 01:03:05'),(20,1,'B',10,1,'Active','2026-09-26 01:03:05'),(21,1,'C',1,1,'Active','2026-09-26 01:03:05'),(22,1,'C',2,1,'Active','2026-09-26 01:03:05'),(23,1,'C',3,1,'Active','2026-09-26 01:03:05'),(24,1,'C',4,1,'Active','2026-09-26 01:03:05'),(25,1,'C',5,1,'Active','2026-09-26 01:03:05'),(26,1,'C',6,1,'Active','2026-09-26 01:03:05'),(27,1,'C',7,1,'Active','2026-09-26 01:03:05'),(28,1,'C',8,1,'Active','2026-09-26 01:03:05'),(29,1,'C',9,1,'Active','2026-09-26 01:03:05'),(30,1,'C',10,1,'Active','2026-09-26 01:03:05'),(31,1,'D',1,1,'Active','2026-09-26 01:03:05'),(32,1,'D',2,1,'Active','2026-09-26 01:03:05'),(33,1,'D',3,1,'Active','2026-09-26 01:03:05'),(34,1,'D',4,1,'Active','2026-09-26 01:03:05'),(35,1,'D',5,1,'Active','2026-09-26 01:03:05'),(36,1,'D',6,1,'Active','2026-09-26 01:03:05'),(37,1,'D',7,1,'Active','2026-09-26 01:03:05'),(38,1,'D',8,1,'Active','2026-09-26 01:03:05'),(39,1,'D',9,1,'Active','2026-09-26 01:03:05'),(40,1,'D',10,1,'Active','2026-09-26 01:03:05'),(41,1,'E',1,1,'Active','2026-09-26 01:03:05'),(42,1,'E',2,1,'Active','2026-09-26 01:03:05'),(43,1,'E',3,1,'Active','2026-09-26 01:03:05'),(44,1,'E',4,1,'Active','2026-09-26 01:03:05'),(45,1,'E',5,1,'Active','2026-09-26 01:03:05'),(46,1,'E',6,1,'Active','2026-09-26 01:03:05'),(47,1,'E',7,1,'Active','2026-09-26 01:03:05'),(48,1,'E',8,1,'Active','2026-09-26 01:03:05'),(49,1,'E',9,1,'Active','2026-09-26 01:03:05'),(50,1,'E',10,1,'Active','2026-09-26 01:03:05'),(51,1,'F',1,1,'Active','2026-09-26 01:03:05'),(52,1,'F',2,1,'Active','2026-09-26 01:03:05'),(53,1,'F',3,1,'Active','2026-09-26 01:03:05'),(54,1,'F',4,2,'Active','2026-09-26 01:03:05'),(55,1,'F',5,2,'Active','2026-09-26 01:03:05'),(56,1,'F',6,2,'Active','2026-09-26 01:03:05'),(57,1,'F',7,2,'Active','2026-09-26 01:03:05'),(58,1,'F',8,1,'Active','2026-09-26 01:03:05'),(59,1,'F',9,1,'Active','2026-09-26 01:03:05'),(60,1,'F',10,1,'Active','2026-09-26 01:03:05'),(61,1,'G',1,1,'Active','2026-09-26 01:03:05'),(62,1,'G',2,1,'Active','2026-09-26 01:03:05'),(63,1,'G',3,1,'Active','2026-09-26 01:03:05'),(64,1,'G',4,2,'Active','2026-09-26 01:03:05'),(65,1,'G',5,2,'Active','2026-09-26 01:03:05'),(66,1,'G',6,2,'Active','2026-09-26 01:03:05'),(67,1,'G',7,2,'Active','2026-09-26 01:03:05'),(68,1,'G',8,1,'Active','2026-09-26 01:03:05'),(69,1,'G',9,1,'Active','2026-09-26 01:03:05'),(70,1,'G',10,1,'Active','2026-09-26 01:03:05'),(71,1,'H',1,1,'Active','2026-09-26 01:03:05'),(72,1,'H',2,1,'Active','2026-09-26 01:03:05'),(73,1,'H',3,1,'Active','2026-09-26 01:03:05'),(74,1,'H',4,1,'Active','2026-09-26 01:03:05'),(75,1,'H',5,3,'Active','2026-09-26 01:03:05'),(76,1,'H',6,3,'Active','2026-09-26 01:03:05'),(77,1,'H',7,1,'Active','2026-09-26 01:03:05'),(78,1,'H',8,1,'Active','2026-09-26 01:03:05'),(79,1,'H',9,1,'Active','2026-09-26 01:03:05'),(80,1,'H',10,1,'Active','2026-09-26 01:03:05'),(81,1,'I',1,1,'Active','2026-09-26 01:03:05'),(82,1,'I',2,1,'Active','2026-09-26 01:03:05'),(83,1,'I',3,1,'Active','2026-09-26 01:03:05'),(84,1,'I',4,1,'Active','2026-09-26 01:03:05'),(85,1,'I',5,1,'Active','2026-09-26 01:03:05'),(86,1,'I',6,1,'Active','2026-09-26 01:03:05'),(87,1,'I',7,1,'Active','2026-09-26 01:03:05'),(88,1,'I',8,1,'Active','2026-09-26 01:03:05'),(89,1,'I',9,1,'Active','2026-09-26 01:03:05'),(90,1,'I',10,1,'Active','2026-09-26 01:03:05'),(91,1,'J',1,1,'Active','2026-09-26 01:03:05'),(92,1,'J',2,1,'Active','2026-09-26 01:03:05'),(93,1,'J',3,1,'Active','2026-09-26 01:03:05'),(94,1,'J',4,1,'Active','2026-09-26 01:03:05'),(95,1,'J',5,1,'Active','2026-09-26 01:03:05'),(96,1,'J',6,1,'Active','2026-09-26 01:03:05'),(97,1,'J',7,1,'Active','2026-09-26 01:03:05'),(98,1,'J',8,1,'Active','2026-09-26 01:03:05'),(99,1,'J',9,1,'Active','2026-09-26 01:03:05'),(100,1,'J',10,1,'Active','2026-09-26 01:03:05'),(101,1,'K',1,1,'Active','2026-09-26 01:03:05'),(102,1,'K',2,1,'Active','2026-09-26 01:03:05'),(103,1,'K',3,1,'Active','2026-09-26 01:03:05'),(104,1,'K',4,1,'Active','2026-09-26 01:03:05'),(105,1,'K',5,1,'Active','2026-09-26 01:03:05'),(106,1,'K',6,1,'Active','2026-09-26 01:03:05'),(107,1,'K',7,1,'Active','2026-09-26 01:03:05'),(108,1,'K',8,1,'Active','2026-09-26 01:03:05'),(109,1,'K',9,1,'Active','2026-09-26 01:03:05'),(110,1,'K',10,1,'Active','2026-09-26 01:03:05'),(111,1,'L',1,1,'Active','2026-09-26 01:03:05'),(112,1,'L',2,1,'Active','2026-09-26 01:03:05'),(113,1,'L',3,1,'Active','2026-09-26 01:03:05'),(114,1,'L',4,1,'Active','2026-09-26 01:03:05'),(115,1,'L',5,1,'Active','2026-09-26 01:03:05'),(116,1,'L',6,1,'Active','2026-09-26 01:03:05'),(117,1,'L',7,1,'Active','2026-09-26 01:03:05'),(118,1,'L',8,1,'Active','2026-09-26 01:03:05'),(119,1,'L',9,1,'Active','2026-09-26 01:03:05'),(120,1,'L',10,1,'Active','2026-09-26 01:03:05'),(128,2,'A',1,1,'Active','2026-09-26 01:03:05'),(129,2,'A',2,1,'Active','2026-09-26 01:03:05'),(130,2,'A',3,1,'Active','2026-09-26 01:03:05'),(131,2,'A',4,1,'Active','2026-09-26 01:03:05'),(132,2,'A',5,1,'Active','2026-09-26 01:03:05'),(133,2,'A',6,1,'Active','2026-09-26 01:03:05'),(134,2,'A',7,1,'Active','2026-09-26 01:03:05'),(135,2,'A',8,1,'Active','2026-09-26 01:03:05'),(136,2,'A',9,1,'Active','2026-09-26 01:03:05'),(137,2,'A',10,1,'Active','2026-09-26 01:03:05'),(138,2,'B',1,1,'Active','2026-09-26 01:03:05'),(139,2,'B',2,1,'Active','2026-09-26 01:03:05'),(140,2,'B',3,1,'Active','2026-09-26 01:03:05'),(141,2,'B',4,1,'Active','2026-09-26 01:03:05'),(142,2,'B',5,1,'Active','2026-09-26 01:03:05'),(143,2,'B',6,1,'Active','2026-09-26 01:03:05'),(144,2,'B',7,1,'Active','2026-09-26 01:03:05'),(145,2,'B',8,1,'Active','2026-09-26 01:03:05'),(146,2,'B',9,1,'Active','2026-09-26 01:03:05'),(147,2,'B',10,1,'Active','2026-09-26 01:03:05'),(148,2,'C',1,1,'Active','2026-09-26 01:03:05'),(149,2,'C',2,1,'Active','2026-09-26 01:03:05'),(150,2,'C',3,1,'Active','2026-09-26 01:03:05'),(151,2,'C',4,1,'Active','2026-09-26 01:03:05'),(152,2,'C',5,1,'Active','2026-09-26 01:03:05'),(153,2,'C',6,1,'Active','2026-09-26 01:03:05'),(154,2,'C',7,1,'Active','2026-09-26 01:03:05'),(155,2,'C',8,1,'Active','2026-09-26 01:03:05'),(156,2,'C',9,1,'Active','2026-09-26 01:03:05'),(157,2,'C',10,1,'Active','2026-09-26 01:03:05'),(158,2,'D',1,1,'Active','2026-09-26 01:03:05'),(159,2,'D',2,1,'Active','2026-09-26 01:03:05'),(160,2,'D',3,1,'Active','2026-09-26 01:03:05'),(161,2,'D',4,1,'Active','2026-09-26 01:03:05'),(162,2,'D',5,1,'Active','2026-09-26 01:03:05'),(163,2,'D',6,1,'Active','2026-09-26 01:03:05'),(164,2,'D',7,1,'Active','2026-09-26 01:03:05'),(165,2,'D',8,1,'Active','2026-09-26 01:03:05'),(166,2,'D',9,1,'Active','2026-09-26 01:03:05'),(167,2,'D',10,1,'Active','2026-09-26 01:03:05'),(168,2,'E',1,1,'Active','2026-09-26 01:03:05'),(169,2,'E',2,1,'Active','2026-09-26 01:03:05'),(170,2,'E',3,1,'Active','2026-09-26 01:03:05'),(171,2,'E',4,1,'Active','2026-09-26 01:03:05'),(172,2,'E',5,1,'Active','2026-09-26 01:03:05'),(173,2,'E',6,1,'Active','2026-09-26 01:03:05'),(174,2,'E',7,1,'Active','2026-09-26 01:03:05'),(175,2,'E',8,1,'Active','2026-09-26 01:03:05'),(176,2,'E',9,1,'Active','2026-09-26 01:03:05'),(177,2,'E',10,1,'Active','2026-09-26 01:03:05'),(178,2,'F',1,1,'Active','2026-09-26 01:03:05'),(179,2,'F',2,1,'Active','2026-09-26 01:03:05'),(180,2,'F',3,1,'Active','2026-09-26 01:03:05'),(181,2,'F',4,1,'Active','2026-09-26 01:03:05'),(182,2,'F',5,1,'Active','2026-09-26 01:03:05'),(183,2,'F',6,1,'Active','2026-09-26 01:03:05'),(184,2,'F',7,1,'Active','2026-09-26 01:03:05'),(185,2,'F',8,1,'Active','2026-09-26 01:03:05'),(186,2,'F',9,1,'Active','2026-09-26 01:03:05'),(187,2,'F',10,1,'Active','2026-09-26 01:03:05'),(188,2,'G',1,1,'Active','2026-09-26 01:03:05'),(189,2,'G',2,1,'Active','2026-09-26 01:03:05'),(190,2,'G',3,2,'Active','2026-09-26 01:03:05'),(191,2,'G',4,2,'Active','2026-09-26 01:03:05'),(192,2,'G',5,2,'Active','2026-09-26 01:03:05'),(193,2,'G',6,2,'Active','2026-09-26 01:03:05'),(194,2,'G',7,2,'Active','2026-09-26 01:03:05'),(195,2,'G',8,2,'Active','2026-09-26 01:03:05'),(196,2,'G',9,1,'Active','2026-09-26 01:03:05'),(197,2,'G',10,1,'Active','2026-09-26 01:03:05'),(198,2,'H',1,1,'Active','2026-09-26 01:03:05'),(199,2,'H',2,1,'Active','2026-09-26 01:03:05'),(200,2,'H',3,2,'Active','2026-09-26 01:03:05'),(201,2,'H',4,2,'Active','2026-09-26 01:03:05'),(202,2,'H',5,2,'Active','2026-09-26 01:03:05'),(203,2,'H',6,2,'Active','2026-09-26 01:03:05'),(204,2,'H',7,2,'Active','2026-09-26 01:03:05'),(205,2,'H',8,2,'Active','2026-09-26 01:03:05'),(206,2,'H',9,1,'Active','2026-09-26 01:03:05'),(207,2,'H',10,1,'Active','2026-09-26 01:03:05'),(208,2,'I',1,1,'Active','2026-09-26 01:03:05'),(209,2,'I',2,1,'Active','2026-09-26 01:03:05'),(210,2,'I',3,1,'Active','2026-09-26 01:03:05'),(211,2,'I',4,1,'Active','2026-09-26 01:03:05'),(212,2,'I',5,1,'Active','2026-09-26 01:03:05'),(213,2,'I',6,1,'Active','2026-09-26 01:03:05'),(214,2,'I',7,1,'Active','2026-09-26 01:03:05'),(215,2,'I',8,1,'Active','2026-09-26 01:03:05'),(216,2,'I',9,1,'Active','2026-09-26 01:03:05'),(217,2,'I',10,1,'Active','2026-09-26 01:03:05'),(218,2,'J',1,1,'Active','2026-09-26 01:03:05'),(219,2,'J',2,1,'Active','2026-09-26 01:03:05'),(220,2,'J',3,1,'Active','2026-09-26 01:03:05'),(221,2,'J',4,1,'Active','2026-09-26 01:03:05'),(222,2,'J',5,1,'Active','2026-09-26 01:03:05'),(223,2,'J',6,1,'Active','2026-09-26 01:03:05'),(224,2,'J',7,1,'Active','2026-09-26 01:03:05'),(225,2,'J',8,1,'Active','2026-09-26 01:03:05'),(226,2,'J',9,1,'Active','2026-09-26 01:03:05'),(227,2,'J',10,1,'Active','2026-09-26 01:03:05'),(228,2,'K',1,1,'Active','2026-09-26 01:03:05'),(229,2,'K',2,1,'Active','2026-09-26 01:03:05'),(230,2,'K',3,1,'Active','2026-09-26 01:03:05'),(231,2,'K',4,1,'Active','2026-09-26 01:03:05'),(232,2,'K',5,1,'Active','2026-09-26 01:03:05'),(233,2,'K',6,1,'Active','2026-09-26 01:03:05'),(234,2,'K',7,1,'Active','2026-09-26 01:03:05'),(235,2,'K',8,1,'Active','2026-09-26 01:03:05'),(236,2,'K',9,1,'Active','2026-09-26 01:03:05'),(237,2,'K',10,1,'Active','2026-09-26 01:03:05'),(238,2,'L',1,1,'Active','2026-09-26 01:03:05'),(239,2,'L',2,1,'Active','2026-09-26 01:03:05'),(240,2,'L',3,1,'Active','2026-09-26 01:03:05'),(241,2,'L',4,1,'Active','2026-09-26 01:03:05'),(242,2,'L',5,1,'Active','2026-09-26 01:03:05'),(243,2,'L',6,1,'Active','2026-09-26 01:03:05'),(244,2,'L',7,1,'Active','2026-09-26 01:03:05'),(245,2,'L',8,1,'Active','2026-09-26 01:03:05'),(246,2,'L',9,1,'Active','2026-09-26 01:03:05'),(247,2,'L',10,1,'Active','2026-09-26 01:03:05'),(255,3,'A',1,1,'Active','2026-09-26 01:03:05'),(256,3,'A',2,1,'Active','2026-09-26 01:03:05'),(257,3,'A',3,1,'Active','2026-09-26 01:03:05'),(258,3,'A',4,1,'Active','2026-09-26 01:03:05'),(259,3,'A',5,1,'Active','2026-09-26 01:03:05'),(260,3,'A',6,1,'Active','2026-09-26 01:03:05'),(261,3,'A',7,1,'Active','2026-09-26 01:03:05'),(262,3,'A',8,1,'Active','2026-09-26 01:03:05'),(263,3,'A',9,1,'Active','2026-09-26 01:03:05'),(264,3,'A',10,1,'Active','2026-09-26 01:03:05'),(265,3,'B',1,1,'Active','2026-09-26 01:03:05'),(266,3,'B',2,1,'Active','2026-09-26 01:03:05'),(267,3,'B',3,1,'Active','2026-09-26 01:03:05'),(268,3,'B',4,1,'Active','2026-09-26 01:03:05'),(269,3,'B',5,1,'Active','2026-09-26 01:03:05'),(270,3,'B',6,1,'Active','2026-09-26 01:03:05'),(271,3,'B',7,1,'Active','2026-09-26 01:03:05'),(272,3,'B',8,1,'Active','2026-09-26 01:03:05'),(273,3,'B',9,1,'Active','2026-09-26 01:03:05'),(274,3,'B',10,1,'Active','2026-09-26 01:03:05'),(275,3,'C',1,1,'Active','2026-09-26 01:03:05'),(276,3,'C',2,1,'Active','2026-09-26 01:03:05'),(277,3,'C',3,1,'Active','2026-09-26 01:03:05'),(278,3,'C',4,1,'Active','2026-09-26 01:03:05'),(279,3,'C',5,1,'Active','2026-09-26 01:03:05'),(280,3,'C',6,1,'Active','2026-09-26 01:03:05'),(281,3,'C',7,1,'Active','2026-09-26 01:03:05'),(282,3,'C',8,1,'Active','2026-09-26 01:03:05'),(283,3,'C',9,1,'Active','2026-09-26 01:03:05'),(284,3,'C',10,1,'Active','2026-09-26 01:03:05'),(285,3,'D',1,1,'Active','2026-09-26 01:03:05'),(286,3,'D',2,1,'Active','2026-09-26 01:03:05'),(287,3,'D',3,1,'Active','2026-09-26 01:03:05'),(288,3,'D',4,1,'Active','2026-09-26 01:03:05'),(289,3,'D',5,1,'Active','2026-09-26 01:03:05'),(290,3,'D',6,1,'Active','2026-09-26 01:03:05'),(291,3,'D',7,1,'Active','2026-09-26 01:03:05'),(292,3,'D',8,1,'Active','2026-09-26 01:03:05'),(293,3,'D',9,1,'Active','2026-09-26 01:03:05'),(294,3,'D',10,1,'Active','2026-09-26 01:03:05'),(295,3,'E',1,1,'Active','2026-09-26 01:03:05'),(296,3,'E',2,1,'Active','2026-09-26 01:03:05'),(297,3,'E',3,1,'Active','2026-09-26 01:03:05'),(298,3,'E',4,1,'Active','2026-09-26 01:03:05'),(299,3,'E',5,1,'Active','2026-09-26 01:03:05'),(300,3,'E',6,1,'Active','2026-09-26 01:03:05'),(301,3,'E',7,1,'Active','2026-09-26 01:03:05'),(302,3,'E',8,1,'Active','2026-09-26 01:03:05'),(303,3,'E',9,1,'Active','2026-09-26 01:03:05'),(304,3,'E',10,1,'Active','2026-09-26 01:03:05'),(305,3,'F',1,1,'Active','2026-09-26 01:03:05'),(306,3,'F',2,1,'Active','2026-09-26 01:03:05'),(307,3,'F',3,1,'Active','2026-09-26 01:03:05'),(308,3,'F',4,1,'Active','2026-09-26 01:03:05'),(309,3,'F',5,1,'Active','2026-09-26 01:03:05'),(310,3,'F',6,1,'Active','2026-09-26 01:03:05'),(311,3,'F',7,1,'Active','2026-09-26 01:03:05'),(312,3,'F',8,1,'Active','2026-09-26 01:03:05'),(313,3,'F',9,1,'Active','2026-09-26 01:03:05'),(314,3,'F',10,1,'Active','2026-09-26 01:03:05'),(315,3,'G',1,1,'Active','2026-09-26 01:03:05'),(316,3,'G',2,1,'Active','2026-09-26 01:03:05'),(317,3,'G',3,1,'Active','2026-09-26 01:03:05'),(318,3,'G',4,1,'Active','2026-09-26 01:03:05'),(319,3,'G',5,1,'Active','2026-09-26 01:03:05'),(320,3,'G',6,1,'Active','2026-09-26 01:03:05'),(321,3,'G',7,1,'Active','2026-09-26 01:03:05'),(322,3,'G',8,1,'Active','2026-09-26 01:03:05'),(323,3,'G',9,1,'Active','2026-09-26 01:03:05'),(324,3,'G',10,1,'Active','2026-09-26 01:03:05'),(325,3,'H',1,1,'Active','2026-09-26 01:03:05'),(326,3,'H',2,1,'Active','2026-09-26 01:03:05'),(327,3,'H',3,2,'Active','2026-09-26 01:03:05'),(328,3,'H',4,2,'Active','2026-09-26 01:03:05'),(329,3,'H',5,2,'Active','2026-09-26 01:03:05'),(330,3,'H',6,2,'Active','2026-09-26 01:03:05'),(331,3,'H',7,2,'Active','2026-09-26 01:03:05'),(332,3,'H',8,2,'Active','2026-09-26 01:03:05'),(333,3,'H',9,1,'Active','2026-09-26 01:03:05'),(334,3,'H',10,1,'Active','2026-09-26 01:03:05'),(335,3,'I',1,1,'Active','2026-09-26 01:03:05'),(336,3,'I',2,1,'Active','2026-09-26 01:03:05'),(337,3,'I',3,2,'Active','2026-09-26 01:03:05'),(338,3,'I',4,2,'Active','2026-09-26 01:03:05'),(339,3,'I',5,2,'Active','2026-09-26 01:03:05'),(340,3,'I',6,2,'Active','2026-09-26 01:03:05'),(341,3,'I',7,2,'Active','2026-09-26 01:03:05'),(342,3,'I',8,2,'Active','2026-09-26 01:03:05'),(343,3,'I',9,1,'Active','2026-09-26 01:03:05'),(344,3,'I',10,1,'Active','2026-09-26 01:03:05'),(345,3,'J',1,1,'Active','2026-09-26 01:03:05'),(346,3,'J',2,1,'Active','2026-09-26 01:03:05'),(347,3,'J',3,2,'Active','2026-09-26 01:03:05'),(348,3,'J',4,2,'Active','2026-09-26 01:03:05'),(349,3,'J',5,2,'Active','2026-09-26 01:03:05'),(350,3,'J',6,2,'Active','2026-09-26 01:03:05'),(351,3,'J',7,2,'Active','2026-09-26 01:03:05'),(352,3,'J',8,2,'Active','2026-09-26 01:03:05'),(353,3,'J',9,1,'Active','2026-09-26 01:03:05'),(354,3,'J',10,1,'Active','2026-09-26 01:03:05'),(355,3,'K',1,1,'Active','2026-09-26 01:03:05'),(356,3,'K',2,1,'Active','2026-09-26 01:03:05'),(357,3,'K',3,2,'Active','2026-09-26 01:03:05'),(358,3,'K',4,2,'Active','2026-09-26 01:03:05'),(359,3,'K',5,2,'Active','2026-09-26 01:03:05'),(360,3,'K',6,2,'Active','2026-09-26 01:03:05'),(361,3,'K',7,2,'Active','2026-09-26 01:03:05'),(362,3,'K',8,2,'Active','2026-09-26 01:03:05'),(363,3,'K',9,1,'Active','2026-09-26 01:03:05'),(364,3,'K',10,1,'Active','2026-09-26 01:03:05'),(365,3,'L',1,1,'Active','2026-09-26 01:03:05'),(366,3,'L',2,1,'Active','2026-09-26 01:03:05'),(367,3,'L',3,1,'Active','2026-09-26 01:03:05'),(368,3,'L',4,1,'Active','2026-09-26 01:03:05'),(369,3,'L',5,1,'Active','2026-09-26 01:03:05'),(370,3,'L',6,1,'Active','2026-09-26 01:03:05'),(371,3,'L',7,1,'Active','2026-09-26 01:03:05'),(372,3,'L',8,1,'Active','2026-09-26 01:03:05'),(373,3,'L',9,1,'Active','2026-09-26 01:03:05'),(374,3,'L',10,1,'Active','2026-09-26 01:03:05'),(375,3,'M',1,1,'Active','2026-09-26 01:03:05'),(376,3,'M',2,1,'Active','2026-09-26 01:03:05'),(377,3,'M',3,1,'Active','2026-09-26 01:03:05'),(378,3,'M',4,1,'Active','2026-09-26 01:03:05'),(379,3,'M',5,1,'Active','2026-09-26 01:03:05'),(380,3,'M',6,1,'Active','2026-09-26 01:03:05'),(381,3,'M',7,1,'Active','2026-09-26 01:03:05'),(382,3,'M',8,1,'Active','2026-09-26 01:03:05'),(383,3,'M',9,1,'Active','2026-09-26 01:03:05'),(384,3,'M',10,1,'Active','2026-09-26 01:03:05'),(385,3,'N',1,1,'Active','2026-09-26 01:03:05'),(386,3,'N',2,1,'Active','2026-09-26 01:03:05'),(387,3,'N',3,1,'Active','2026-09-26 01:03:05'),(388,3,'N',4,1,'Active','2026-09-26 01:03:05'),(389,3,'N',5,1,'Active','2026-09-26 01:03:05'),(390,3,'N',6,1,'Active','2026-09-26 01:03:05'),(391,3,'N',7,1,'Active','2026-09-26 01:03:05'),(392,3,'N',8,1,'Active','2026-09-26 01:03:05'),(393,3,'N',9,1,'Active','2026-09-26 01:03:05'),(394,3,'N',10,1,'Active','2026-09-26 01:03:05'),(395,3,'O',1,1,'Active','2026-09-26 01:03:05'),(396,3,'O',2,1,'Active','2026-09-26 01:03:05'),(397,3,'O',3,1,'Active','2026-09-26 01:03:05'),(398,3,'O',4,1,'Active','2026-09-26 01:03:05'),(399,3,'O',5,1,'Active','2026-09-26 01:03:05'),(400,3,'O',6,1,'Active','2026-09-26 01:03:05'),(401,3,'O',7,1,'Active','2026-09-26 01:03:05'),(402,3,'O',8,1,'Active','2026-09-26 01:03:05'),(403,3,'O',9,1,'Active','2026-09-26 01:03:05'),(404,3,'O',10,1,'Active','2026-09-26 01:03:05'),(510,4,'A',1,1,'Active','2026-09-26 01:03:05'),(511,4,'A',2,1,'Active','2026-09-26 01:03:05'),(512,4,'A',3,1,'Active','2026-09-26 01:03:05'),(513,4,'A',4,1,'Active','2026-09-26 01:03:05'),(514,4,'A',5,1,'Active','2026-09-26 01:03:05'),(515,4,'A',6,1,'Active','2026-09-26 01:03:05'),(516,4,'A',7,1,'Active','2026-09-26 01:03:05'),(517,4,'A',8,1,'Active','2026-09-26 01:03:05'),(518,4,'A',9,1,'Active','2026-09-26 01:03:05'),(519,4,'A',10,1,'Active','2026-09-26 01:03:05'),(520,4,'B',1,1,'Active','2026-09-26 01:03:05'),(521,4,'B',2,1,'Active','2026-09-26 01:03:05'),(522,4,'B',3,1,'Active','2026-09-26 01:03:05'),(523,4,'B',4,1,'Active','2026-09-26 01:03:05'),(524,4,'B',5,1,'Active','2026-09-26 01:03:05'),(525,4,'B',6,1,'Active','2026-09-26 01:03:05'),(526,4,'B',7,1,'Active','2026-09-26 01:03:05'),(527,4,'B',8,1,'Active','2026-09-26 01:03:05'),(528,4,'B',9,1,'Active','2026-09-26 01:03:05'),(529,4,'B',10,1,'Active','2026-09-26 01:03:05'),(530,4,'C',1,1,'Active','2026-09-26 01:03:05'),(531,4,'C',2,1,'Active','2026-09-26 01:03:05'),(532,4,'C',3,1,'Active','2026-09-26 01:03:05'),(533,4,'C',4,1,'Active','2026-09-26 01:03:05'),(534,4,'C',5,1,'Active','2026-09-26 01:03:05'),(535,4,'C',6,1,'Active','2026-09-26 01:03:05'),(536,4,'C',7,1,'Active','2026-09-26 01:03:05'),(537,4,'C',8,1,'Active','2026-09-26 01:03:05'),(538,4,'C',9,1,'Active','2026-09-26 01:03:05'),(539,4,'C',10,1,'Active','2026-09-26 01:03:05'),(540,4,'D',1,1,'Active','2026-09-26 01:03:05'),(541,4,'D',2,1,'Active','2026-09-26 01:03:05'),(542,4,'D',3,1,'Active','2026-09-26 01:03:05'),(543,4,'D',4,1,'Active','2026-09-26 01:03:05'),(544,4,'D',5,1,'Active','2026-09-26 01:03:05'),(545,4,'D',6,1,'Active','2026-09-26 01:03:05'),(546,4,'D',7,1,'Active','2026-09-26 01:03:05'),(547,4,'D',8,1,'Active','2026-09-26 01:03:05'),(548,4,'D',9,1,'Active','2026-09-26 01:03:05'),(549,4,'D',10,1,'Active','2026-09-26 01:03:05'),(550,4,'E',1,1,'Active','2026-09-26 01:03:05'),(551,4,'E',2,1,'Active','2026-09-26 01:03:05'),(552,4,'E',3,1,'Active','2026-09-26 01:03:05'),(553,4,'E',4,2,'Active','2026-09-26 01:03:05'),(554,4,'E',5,2,'Active','2026-09-26 01:03:05'),(555,4,'E',6,2,'Active','2026-09-26 01:03:05'),(556,4,'E',7,2,'Active','2026-09-26 01:03:05'),(557,4,'E',8,1,'Active','2026-09-26 01:03:05'),(558,4,'E',9,1,'Active','2026-09-26 01:03:05'),(559,4,'E',10,1,'Active','2026-09-26 01:03:05'),(560,4,'F',1,1,'Active','2026-09-26 01:03:05'),(561,4,'F',2,1,'Active','2026-09-26 01:03:05'),(562,4,'F',3,1,'Active','2026-09-26 01:03:05'),(563,4,'F',4,2,'Active','2026-09-26 01:03:05'),(564,4,'F',5,2,'Active','2026-09-26 01:03:05'),(565,4,'F',6,2,'Active','2026-09-26 01:03:05'),(566,4,'F',7,2,'Active','2026-09-26 01:03:05'),(567,4,'F',8,1,'Active','2026-09-26 01:03:05'),(568,4,'F',9,1,'Active','2026-09-26 01:03:05'),(569,4,'F',10,1,'Active','2026-09-26 01:03:05'),(570,4,'G',1,1,'Active','2026-09-26 01:03:05'),(571,4,'G',2,1,'Active','2026-09-26 01:03:05'),(572,4,'G',3,1,'Active','2026-09-26 01:03:05'),(573,4,'G',4,2,'Active','2026-09-26 01:03:05'),(574,4,'G',5,2,'Active','2026-09-26 01:03:05'),(575,4,'G',6,2,'Active','2026-09-26 01:03:05'),(576,4,'G',7,2,'Active','2026-09-26 01:03:05'),(577,4,'G',8,1,'Active','2026-09-26 01:03:05'),(578,4,'G',9,1,'Active','2026-09-26 01:03:05'),(579,4,'G',10,1,'Active','2026-09-26 01:03:05'),(580,4,'H',1,1,'Active','2026-09-26 01:03:05'),(581,4,'H',2,1,'Active','2026-09-26 01:03:05'),(582,4,'H',3,1,'Active','2026-09-26 01:03:05'),(583,4,'H',4,1,'Active','2026-09-26 01:03:05'),(584,4,'H',5,1,'Active','2026-09-26 01:03:05'),(585,4,'H',6,1,'Active','2026-09-26 01:03:05'),(586,4,'H',7,1,'Active','2026-09-26 01:03:05'),(587,4,'H',8,1,'Active','2026-09-26 01:03:05'),(588,4,'H',9,1,'Active','2026-09-26 01:03:05'),(589,4,'H',10,1,'Active','2026-09-26 01:03:05'),(590,4,'I',1,1,'Active','2026-09-26 01:03:05'),(591,4,'I',2,1,'Active','2026-09-26 01:03:05'),(592,4,'I',3,1,'Active','2026-09-26 01:03:05'),(593,4,'I',4,1,'Active','2026-09-26 01:03:05'),(594,4,'I',5,1,'Active','2026-09-26 01:03:05'),(595,4,'I',6,1,'Active','2026-09-26 01:03:05'),(596,4,'I',7,1,'Active','2026-09-26 01:03:05'),(597,4,'I',8,1,'Active','2026-09-26 01:03:05'),(598,4,'I',9,1,'Active','2026-09-26 01:03:05'),(599,4,'I',10,1,'Active','2026-09-26 01:03:05'),(600,4,'J',1,1,'Active','2026-09-26 01:03:05'),(601,4,'J',2,1,'Active','2026-09-26 01:03:05'),(602,4,'J',3,1,'Active','2026-09-26 01:03:05'),(603,4,'J',4,1,'Active','2026-09-26 01:03:05'),(604,4,'J',5,1,'Active','2026-09-26 01:03:05'),(605,4,'J',6,1,'Active','2026-09-26 01:03:05'),(606,4,'J',7,1,'Active','2026-09-26 01:03:05'),(607,4,'J',8,1,'Active','2026-09-26 01:03:05'),(608,4,'J',9,1,'Active','2026-09-26 01:03:05'),(609,4,'J',10,1,'Active','2026-09-26 01:03:05'),(637,5,'A',1,1,'Active','2026-09-26 01:03:05'),(638,5,'A',2,1,'Active','2026-09-26 01:03:05'),(639,5,'A',3,1,'Active','2026-09-26 01:03:05'),(640,5,'A',4,1,'Active','2026-09-26 01:03:05'),(641,5,'A',5,1,'Active','2026-09-26 01:03:05'),(642,5,'A',6,1,'Active','2026-09-26 01:03:05'),(643,5,'A',7,1,'Active','2026-09-26 01:03:05'),(644,5,'A',8,1,'Active','2026-09-26 01:03:05'),(645,5,'A',9,1,'Active','2026-09-26 01:03:05'),(646,5,'A',10,1,'Active','2026-09-26 01:03:05'),(647,5,'B',1,1,'Active','2026-09-26 01:03:05'),(648,5,'B',2,1,'Active','2026-09-26 01:03:05'),(649,5,'B',3,1,'Active','2026-09-26 01:03:05'),(650,5,'B',4,1,'Active','2026-09-26 01:03:05'),(651,5,'B',5,1,'Active','2026-09-26 01:03:05'),(652,5,'B',6,1,'Active','2026-09-26 01:03:05'),(653,5,'B',7,1,'Active','2026-09-26 01:03:05'),(654,5,'B',8,1,'Active','2026-09-26 01:03:05'),(655,5,'B',9,1,'Active','2026-09-26 01:03:05'),(656,5,'B',10,1,'Active','2026-09-26 01:03:05'),(657,5,'C',1,1,'Active','2026-09-26 01:03:05'),(658,5,'C',2,1,'Active','2026-09-26 01:03:05'),(659,5,'C',3,1,'Active','2026-09-26 01:03:05'),(660,5,'C',4,1,'Active','2026-09-26 01:03:05'),(661,5,'C',5,1,'Active','2026-09-26 01:03:05'),(662,5,'C',6,1,'Active','2026-09-26 01:03:05'),(663,5,'C',7,1,'Active','2026-09-26 01:03:05'),(664,5,'C',8,1,'Active','2026-09-26 01:03:05'),(665,5,'C',9,1,'Active','2026-09-26 01:03:05'),(666,5,'C',10,1,'Active','2026-09-26 01:03:05'),(667,5,'D',1,1,'Active','2026-09-26 01:03:05'),(668,5,'D',2,1,'Active','2026-09-26 01:03:05'),(669,5,'D',3,1,'Active','2026-09-26 01:03:05'),(670,5,'D',4,1,'Active','2026-09-26 01:03:05'),(671,5,'D',5,1,'Active','2026-09-26 01:03:05'),(672,5,'D',6,1,'Active','2026-09-26 01:03:05'),(673,5,'D',7,1,'Active','2026-09-26 01:03:05'),(674,5,'D',8,1,'Active','2026-09-26 01:03:05'),(675,5,'D',9,1,'Active','2026-09-26 01:03:05'),(676,5,'D',10,1,'Active','2026-09-26 01:03:05'),(677,5,'E',1,1,'Active','2026-09-26 01:03:05'),(678,5,'E',2,1,'Active','2026-09-26 01:03:05'),(679,5,'E',3,2,'Active','2026-09-26 01:03:05'),(680,5,'E',4,2,'Active','2026-09-26 01:03:05'),(681,5,'E',5,2,'Active','2026-09-26 01:03:05'),(682,5,'E',6,2,'Active','2026-09-26 01:03:05'),(683,5,'E',7,2,'Active','2026-09-26 01:03:05'),(684,5,'E',8,2,'Active','2026-09-26 01:03:05'),(685,5,'E',9,1,'Active','2026-09-26 01:03:05'),(686,5,'E',10,1,'Active','2026-09-26 01:03:05'),(687,5,'F',1,1,'Active','2026-09-26 01:03:05'),(688,5,'F',2,1,'Active','2026-09-26 01:03:05'),(689,5,'F',3,2,'Active','2026-09-26 01:03:05'),(690,5,'F',4,2,'Active','2026-09-26 01:03:05'),(691,5,'F',5,2,'Active','2026-09-26 01:03:05'),(692,5,'F',6,2,'Active','2026-09-26 01:03:05'),(693,5,'F',7,2,'Active','2026-09-26 01:03:05'),(694,5,'F',8,2,'Active','2026-09-26 01:03:05'),(695,5,'F',9,1,'Active','2026-09-26 01:03:05'),(696,5,'F',10,1,'Active','2026-09-26 01:03:05'),(697,5,'G',1,1,'Active','2026-09-26 01:03:05'),(698,5,'G',2,1,'Active','2026-09-26 01:03:05'),(699,5,'G',3,1,'Active','2026-09-26 01:03:05'),(700,5,'G',4,1,'Active','2026-09-26 01:03:05'),(701,5,'G',5,1,'Active','2026-09-26 01:03:05'),(702,5,'G',6,1,'Active','2026-09-26 01:03:05'),(703,5,'G',7,1,'Active','2026-09-26 01:03:05'),(704,5,'G',8,1,'Active','2026-09-26 01:03:05'),(705,5,'G',9,1,'Active','2026-09-26 01:03:05'),(706,5,'G',10,1,'Active','2026-09-26 01:03:05'),(707,5,'H',1,1,'Active','2026-09-26 01:03:05'),(708,5,'H',2,1,'Active','2026-09-26 01:03:05'),(709,5,'H',3,1,'Active','2026-09-26 01:03:05'),(710,5,'H',4,1,'Active','2026-09-26 01:03:05'),(711,5,'H',5,1,'Active','2026-09-26 01:03:05'),(712,5,'H',6,1,'Active','2026-09-26 01:03:05'),(713,5,'H',7,1,'Active','2026-09-26 01:03:05'),(714,5,'H',8,1,'Active','2026-09-26 01:03:05'),(715,5,'H',9,1,'Active','2026-09-26 01:03:05'),(716,5,'H',10,1,'Active','2026-09-26 01:03:05'),(764,6,'A',1,1,'Active','2026-09-26 01:03:05'),(765,6,'A',2,1,'Active','2026-09-26 01:03:05'),(766,6,'A',3,1,'Active','2026-09-26 01:03:05'),(767,6,'A',4,1,'Active','2026-09-26 01:03:05'),(768,6,'A',5,1,'Active','2026-09-26 01:03:05'),(769,6,'A',6,1,'Active','2026-09-26 01:03:05'),(770,6,'A',7,1,'Active','2026-09-26 01:03:05'),(771,6,'A',8,1,'Active','2026-09-26 01:03:05'),(772,6,'A',9,1,'Active','2026-09-26 01:03:05'),(773,6,'A',10,1,'Active','2026-09-26 01:03:05'),(774,6,'B',1,1,'Active','2026-09-26 01:03:05'),(775,6,'B',2,1,'Active','2026-09-26 01:03:05'),(776,6,'B',3,1,'Active','2026-09-26 01:03:05'),(777,6,'B',4,1,'Active','2026-09-26 01:03:05'),(778,6,'B',5,1,'Active','2026-09-26 01:03:05'),(779,6,'B',6,1,'Active','2026-09-26 01:03:05'),(780,6,'B',7,1,'Active','2026-09-26 01:03:05'),(781,6,'B',8,1,'Active','2026-09-26 01:03:05'),(782,6,'B',9,1,'Active','2026-09-26 01:03:05'),(783,6,'B',10,1,'Active','2026-09-26 01:03:05'),(784,6,'C',1,1,'Active','2026-09-26 01:03:05'),(785,6,'C',2,1,'Active','2026-09-26 01:03:05'),(786,6,'C',3,1,'Active','2026-09-26 01:03:05'),(787,6,'C',4,1,'Active','2026-09-26 01:03:05'),(788,6,'C',5,1,'Active','2026-09-26 01:03:05'),(789,6,'C',6,1,'Active','2026-09-26 01:03:05'),(790,6,'C',7,1,'Active','2026-09-26 01:03:05'),(791,6,'C',8,1,'Active','2026-09-26 01:03:05'),(792,6,'C',9,1,'Active','2026-09-26 01:03:05'),(793,6,'C',10,1,'Active','2026-09-26 01:03:05'),(794,6,'D',1,1,'Active','2026-09-26 01:03:05'),(795,6,'D',2,1,'Active','2026-09-26 01:03:05'),(796,6,'D',3,1,'Active','2026-09-26 01:03:05'),(797,6,'D',4,1,'Active','2026-09-26 01:03:05'),(798,6,'D',5,1,'Active','2026-09-26 01:03:05'),(799,6,'D',6,1,'Active','2026-09-26 01:03:05'),(800,6,'D',7,1,'Active','2026-09-26 01:03:05'),(801,6,'D',8,1,'Active','2026-09-26 01:03:05'),(802,6,'D',9,1,'Active','2026-09-26 01:03:05'),(803,6,'D',10,1,'Active','2026-09-26 01:03:05'),(804,6,'E',1,1,'Active','2026-09-26 01:03:05'),(805,6,'E',2,1,'Active','2026-09-26 01:03:05'),(806,6,'E',3,1,'Active','2026-09-26 01:03:05'),(807,6,'E',4,1,'Active','2026-09-26 01:03:05'),(808,6,'E',5,1,'Active','2026-09-26 01:03:05'),(809,6,'E',6,1,'Active','2026-09-26 01:03:05'),(810,6,'E',7,1,'Active','2026-09-26 01:03:05'),(811,6,'E',8,1,'Active','2026-09-26 01:03:05'),(812,6,'E',9,1,'Active','2026-09-26 01:03:05'),(813,6,'E',10,1,'Active','2026-09-26 01:03:05'),(814,6,'F',1,1,'Active','2026-09-26 01:03:05'),(815,6,'F',2,1,'Active','2026-09-26 01:03:05'),(816,6,'F',3,1,'Active','2026-09-26 01:03:05'),(817,6,'F',4,2,'Active','2026-09-26 01:03:05'),(818,6,'F',5,2,'Active','2026-09-26 01:03:05'),(819,6,'F',6,2,'Active','2026-09-26 01:03:05'),(820,6,'F',7,2,'Active','2026-09-26 01:03:05'),(821,6,'F',8,1,'Active','2026-09-26 01:03:05'),(822,6,'F',9,1,'Active','2026-09-26 01:03:05'),(823,6,'F',10,1,'Active','2026-09-26 01:03:05'),(824,6,'G',1,1,'Active','2026-09-26 01:03:05'),(825,6,'G',2,1,'Active','2026-09-26 01:03:05'),(826,6,'G',3,1,'Active','2026-09-26 01:03:05'),(827,6,'G',4,2,'Active','2026-09-26 01:03:05'),(828,6,'G',5,2,'Active','2026-09-26 01:03:05'),(829,6,'G',6,2,'Active','2026-09-26 01:03:05'),(830,6,'G',7,2,'Active','2026-09-26 01:03:05'),(831,6,'G',8,1,'Active','2026-09-26 01:03:05'),(832,6,'G',9,1,'Active','2026-09-26 01:03:05'),(833,6,'G',10,1,'Active','2026-09-26 01:03:05'),(834,6,'H',1,1,'Active','2026-09-26 01:03:05'),(835,6,'H',2,1,'Active','2026-09-26 01:03:05'),(836,6,'H',3,1,'Active','2026-09-26 01:03:05'),(837,6,'H',4,2,'Active','2026-09-26 01:03:05'),(838,6,'H',5,2,'Active','2026-09-26 01:03:05'),(839,6,'H',6,2,'Active','2026-09-26 01:03:05'),(840,6,'H',7,2,'Active','2026-09-26 01:03:05'),(841,6,'H',8,1,'Active','2026-09-26 01:03:05'),(842,6,'H',9,1,'Active','2026-09-26 01:03:05'),(843,6,'H',10,1,'Active','2026-09-26 01:03:05'),(844,6,'I',1,1,'Active','2026-09-26 01:03:05'),(845,6,'I',2,1,'Active','2026-09-26 01:03:05'),(846,6,'I',3,1,'Active','2026-09-26 01:03:05'),(847,6,'I',4,1,'Active','2026-09-26 01:03:05'),(848,6,'I',5,3,'Active','2026-09-26 01:03:05'),(849,6,'I',6,3,'Active','2026-09-26 01:03:05'),(850,6,'I',7,1,'Active','2026-09-26 01:03:05'),(851,6,'I',8,1,'Active','2026-09-26 01:03:05'),(852,6,'I',9,1,'Active','2026-09-26 01:03:05'),(853,6,'I',10,1,'Active','2026-09-26 01:03:05'),(854,6,'J',1,1,'Active','2026-09-26 01:03:05'),(855,6,'J',2,1,'Active','2026-09-26 01:03:05'),(856,6,'J',3,1,'Active','2026-09-26 01:03:05'),(857,6,'J',4,1,'Active','2026-09-26 01:03:05'),(858,6,'J',5,1,'Active','2026-09-26 01:03:05'),(859,6,'J',6,1,'Active','2026-09-26 01:03:05'),(860,6,'J',7,1,'Active','2026-09-26 01:03:05'),(861,6,'J',8,1,'Active','2026-09-26 01:03:05'),(862,6,'J',9,1,'Active','2026-09-26 01:03:05'),(863,6,'J',10,1,'Active','2026-09-26 01:03:05'),(864,6,'K',1,1,'Active','2026-09-26 01:03:05'),(865,6,'K',2,1,'Active','2026-09-26 01:03:05'),(866,6,'K',3,1,'Active','2026-09-26 01:03:05'),(867,6,'K',4,1,'Active','2026-09-26 01:03:05'),(868,6,'K',5,1,'Active','2026-09-26 01:03:05'),(869,6,'K',6,1,'Active','2026-09-26 01:03:05'),(870,6,'K',7,1,'Active','2026-09-26 01:03:05'),(871,6,'K',8,1,'Active','2026-09-26 01:03:05'),(872,6,'K',9,1,'Active','2026-09-26 01:03:05'),(873,6,'K',10,1,'Active','2026-09-26 01:03:05'),(874,6,'L',1,1,'Active','2026-09-26 01:03:05'),(875,6,'L',2,1,'Active','2026-09-26 01:03:05'),(876,6,'L',3,1,'Active','2026-09-26 01:03:05'),(877,6,'L',4,1,'Active','2026-09-26 01:03:05'),(878,6,'L',5,1,'Active','2026-09-26 01:03:05'),(879,6,'L',6,1,'Active','2026-09-26 01:03:05'),(880,6,'L',7,1,'Active','2026-09-26 01:03:05'),(881,6,'L',8,1,'Active','2026-09-26 01:03:05'),(882,6,'L',9,1,'Active','2026-09-26 01:03:05'),(883,6,'L',10,1,'Active','2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=83 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `showtimes`
--

LOCK TABLES `showtimes` WRITE;
/*!40000 ALTER TABLE `showtimes` DISABLE KEYS */;
INSERT INTO `showtimes` VALUES (1,1,1,'2026-09-26 10:00:00','2026-09-26 12:15:00',90000.00,'2026-09-26 01:03:05'),(2,1,1,'2026-09-26 14:30:00','2026-09-26 16:45:00',90000.00,'2026-09-26 01:03:05'),(3,1,1,'2026-09-26 19:00:00','2026-09-26 21:15:00',90000.00,'2026-09-26 01:03:05'),(4,1,1,'2026-09-26 21:30:00','2026-09-26 23:45:00',90000.00,'2026-09-26 01:03:05'),(5,3,1,'2026-09-26 09:00:00','2026-09-26 10:35:00',90000.00,'2026-09-26 01:03:05'),(6,3,1,'2026-09-26 13:00:00','2026-09-26 14:35:00',90000.00,'2026-09-26 01:03:05'),(7,3,1,'2026-09-26 17:00:00','2026-09-26 18:35:00',90000.00,'2026-09-26 01:03:05'),(8,1,1,'2026-09-27 10:30:00','2026-09-27 12:45:00',90000.00,'2026-09-26 01:03:05'),(9,1,1,'2026-09-27 15:00:00','2026-09-27 17:15:00',90000.00,'2026-09-26 01:03:05'),(10,1,1,'2026-09-27 20:00:00','2026-09-27 22:15:00',90000.00,'2026-09-26 01:03:05'),(11,2,1,'2026-09-27 09:00:00','2026-09-27 10:50:00',90000.00,'2026-09-26 01:03:05'),(12,2,1,'2026-09-27 13:00:00','2026-09-27 14:50:00',90000.00,'2026-09-26 01:03:05'),(13,2,1,'2026-09-27 18:00:00','2026-09-27 19:50:00',90000.00,'2026-09-26 01:03:05'),(14,4,2,'2026-09-26 10:00:00','2026-09-26 12:46:00',90000.00,'2026-09-26 01:03:05'),(15,4,2,'2026-09-26 14:00:00','2026-09-26 16:46:00',90000.00,'2026-09-26 01:03:05'),(16,4,2,'2026-09-26 18:00:00','2026-09-26 20:46:00',90000.00,'2026-09-26 01:03:05'),(17,4,2,'2026-09-26 21:00:00','2026-09-26 23:46:00',90000.00,'2026-09-26 01:03:05'),(18,3,2,'2026-09-27 09:30:00','2026-09-27 11:05:00',90000.00,'2026-09-26 01:03:05'),(19,3,2,'2026-09-27 13:30:00','2026-09-27 15:05:00',90000.00,'2026-09-26 01:03:05'),(20,3,2,'2026-09-27 17:30:00','2026-09-27 19:05:00',90000.00,'2026-09-26 01:03:05'),(21,3,2,'2026-09-27 20:30:00','2026-09-27 22:05:00',90000.00,'2026-09-26 01:03:05'),(22,4,3,'2026-09-26 11:00:00','2026-09-26 13:46:00',90000.00,'2026-09-26 01:03:05'),(23,4,3,'2026-09-26 15:00:00','2026-09-26 17:46:00',90000.00,'2026-09-26 01:03:05'),(24,4,3,'2026-09-26 19:00:00','2026-09-26 21:46:00',90000.00,'2026-09-26 01:03:05'),(25,4,3,'2026-09-27 12:00:00','2026-09-27 14:46:00',90000.00,'2026-09-26 01:03:05'),(26,4,3,'2026-09-27 16:00:00','2026-09-27 18:46:00',90000.00,'2026-09-26 01:03:05'),(27,4,3,'2026-09-27 20:00:00','2026-09-27 22:46:00',90000.00,'2026-09-26 01:03:05'),(28,1,4,'2026-09-26 10:30:00','2026-09-26 12:45:00',90000.00,'2026-09-26 01:03:05'),(29,1,4,'2026-09-26 15:00:00','2026-09-26 17:15:00',90000.00,'2026-09-26 01:03:05'),(30,1,4,'2026-09-26 19:30:00','2026-09-26 21:45:00',90000.00,'2026-09-26 01:03:05'),(31,2,4,'2026-09-26 09:00:00','2026-09-26 10:50:00',90000.00,'2026-09-26 01:03:05'),(32,2,4,'2026-09-26 13:00:00','2026-09-26 14:50:00',90000.00,'2026-09-26 01:03:05'),(33,2,4,'2026-09-26 17:30:00','2026-09-26 19:20:00',90000.00,'2026-09-26 01:03:05'),(34,3,4,'2026-09-27 09:00:00','2026-09-27 10:35:00',90000.00,'2026-09-26 01:03:05'),(35,3,4,'2026-09-27 11:00:00','2026-09-27 12:35:00',90000.00,'2026-09-26 01:03:05'),(36,3,4,'2026-09-27 14:00:00','2026-09-27 15:35:00',90000.00,'2026-09-26 01:03:05'),(37,3,4,'2026-09-27 16:00:00','2026-09-27 17:35:00',90000.00,'2026-09-26 01:03:05'),(38,4,5,'2026-09-26 11:00:00','2026-09-26 13:46:00',90000.00,'2026-09-26 01:03:05'),(39,4,5,'2026-09-26 15:00:00','2026-09-26 17:46:00',90000.00,'2026-09-26 01:03:05'),(40,4,5,'2026-09-26 19:00:00','2026-09-26 21:46:00',90000.00,'2026-09-26 01:03:05'),(41,3,5,'2026-09-27 10:00:00','2026-09-27 11:35:00',90000.00,'2026-09-26 01:03:05'),(42,3,5,'2026-09-27 13:00:00','2026-09-27 14:35:00',90000.00,'2026-09-26 01:03:05'),(43,3,5,'2026-09-27 15:30:00','2026-09-27 17:05:00',90000.00,'2026-09-26 01:03:05'),(44,3,5,'2026-09-27 18:00:00','2026-09-27 19:35:00',90000.00,'2026-09-26 01:03:05'),(45,1,6,'2026-09-26 10:00:00','2026-09-26 12:15:00',90000.00,'2026-09-26 01:03:05'),(46,1,6,'2026-09-26 14:00:00','2026-09-26 16:15:00',90000.00,'2026-09-26 01:03:05'),(47,1,6,'2026-09-26 18:00:00','2026-09-26 20:15:00',90000.00,'2026-09-26 01:03:05'),(48,1,6,'2026-09-26 21:00:00','2026-09-26 23:15:00',90000.00,'2026-09-26 01:03:05'),(49,2,6,'2026-09-27 09:30:00','2026-09-27 11:20:00',90000.00,'2026-09-26 01:03:05'),(50,2,6,'2026-09-27 13:30:00','2026-09-27 15:20:00',90000.00,'2026-09-26 01:03:05'),(51,2,6,'2026-09-27 17:30:00','2026-09-27 19:20:00',90000.00,'2026-09-26 01:03:05'),(52,2,6,'2026-09-27 20:30:00','2026-09-27 22:20:00',90000.00,'2026-09-26 01:03:05'),(53,4,6,'2026-09-28 11:00:00','2026-09-28 13:46:00',90000.00,'2026-09-26 01:03:05'),(54,4,6,'2026-09-28 15:00:00','2026-09-28 17:46:00',90000.00,'2026-09-26 01:03:05'),(55,4,6,'2026-09-28 19:00:00','2026-09-28 21:46:00',90000.00,'2026-09-26 01:03:05'),(56,3,6,'2026-09-28 09:00:00','2026-09-28 10:35:00',90000.00,'2026-09-26 01:03:05'),(57,3,6,'2026-09-28 13:00:00','2026-09-28 14:35:00',90000.00,'2026-09-26 01:03:05'),(58,3,6,'2026-09-28 17:00:00','2026-09-28 18:35:00',90000.00,'2026-09-26 01:03:05'),(59,1,1,'2026-09-29 09:00:00','2026-09-29 11:15:00',90000.00,'2026-09-26 01:03:05'),(60,1,1,'2026-09-29 12:00:00','2026-09-29 14:15:00',90000.00,'2026-09-26 01:03:05'),(61,1,1,'2026-09-29 15:00:00','2026-09-29 17:15:00',90000.00,'2026-09-26 01:03:05'),(62,1,1,'2026-09-29 18:00:00','2026-09-29 20:15:00',90000.00,'2026-09-26 01:03:05'),(63,1,1,'2026-09-29 21:00:00','2026-09-29 23:15:00',90000.00,'2026-09-26 01:03:05'),(64,3,2,'2026-09-29 09:00:00','2026-09-29 10:35:00',90000.00,'2026-09-26 01:03:05'),(65,3,2,'2026-09-29 11:00:00','2026-09-29 12:35:00',90000.00,'2026-09-26 01:03:05'),(66,3,2,'2026-09-29 13:00:00','2026-09-29 14:35:00',90000.00,'2026-09-26 01:03:05'),(67,3,2,'2026-09-29 15:00:00','2026-09-29 16:35:00',90000.00,'2026-09-26 01:03:05'),(68,3,2,'2026-09-29 17:00:00','2026-09-29 18:35:00',90000.00,'2026-09-26 01:03:05'),(69,3,2,'2026-09-29 19:00:00','2026-09-29 20:35:00',90000.00,'2026-09-26 01:03:05'),(70,4,3,'2026-09-29 10:00:00','2026-09-29 12:46:00',90000.00,'2026-09-26 01:03:05'),(71,4,3,'2026-09-29 14:00:00','2026-09-29 16:46:00',90000.00,'2026-09-26 01:03:05'),(72,4,3,'2026-09-29 18:00:00','2026-09-29 20:46:00',90000.00,'2026-09-26 01:03:05'),(73,4,3,'2026-09-29 22:00:00','2026-09-30 00:46:00',90000.00,'2026-09-26 01:03:05'),(74,2,1,'2026-09-30 09:00:00','2026-09-30 10:50:00',90000.00,'2026-09-26 01:03:05'),(75,2,1,'2026-09-30 11:30:00','2026-09-30 13:20:00',90000.00,'2026-09-26 01:03:05'),(76,2,1,'2026-09-30 14:00:00','2026-09-30 15:50:00',90000.00,'2026-09-26 01:03:05'),(77,2,1,'2026-09-30 16:30:00','2026-09-30 18:20:00',90000.00,'2026-09-26 01:03:05'),(78,2,1,'2026-09-30 19:00:00','2026-09-30 20:50:00',90000.00,'2026-09-26 01:03:05'),(79,4,2,'2026-09-30 10:00:00','2026-09-30 12:46:00',90000.00,'2026-09-26 01:03:05'),(80,4,2,'2026-09-30 13:30:00','2026-09-30 16:16:00',90000.00,'2026-09-26 01:03:05'),(81,4,2,'2026-09-30 17:00:00','2026-09-30 19:46:00',90000.00,'2026-09-26 01:03:05'),(82,4,2,'2026-09-30 20:30:00','2026-09-30 23:16:00',90000.00,'2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_configs`
--

LOCK TABLES `system_configs` WRITE;
/*!40000 ALTER TABLE `system_configs` DISABLE KEYS */;
INSERT INTO `system_configs` VALUES (1,'min_vietnamese_quota','15','Tỷ lệ phim Việt tối thiểu (%)','2026-09-26 01:03:05'),(2,'seat_hold_duration','300','Thời gian giữ ghế (giây) - 5 phút','2026-09-26 01:03:05'),(3,'cleanup_duration','15','Thời gian dọn phòng giữa 2 suất chiếu (phút)','2026-09-26 01:03:05'),(4,'curfew_u13','22:00:00','Giờ giới nghiêm cho dưới 13 tuổi','2026-09-26 01:03:05'),(5,'curfew_u16','23:00:00','Giờ giới nghiêm cho dưới 16 tuổi','2026-09-26 01:03:05'),(6,'loyalty_points_rate','10000','Số tiền (VNĐ) = 1 điểm tích lũy','2026-09-26 01:03:05'),(7,'base_ticket_price','90000','Giá vé cơ bản (VNĐ)','2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tickets`
--

LOCK TABLES `tickets` WRITE;
/*!40000 ALTER TABLE `tickets` DISABLE KEYS */;
INSERT INTO `tickets` VALUES (1,1,55,90000.00,'GXY-000001-001','SOLD',NULL,'2026-09-26 01:03:05','2026-09-26 01:03:05'),(2,1,56,90000.00,'GXY-000001-002','SOLD',NULL,'2026-09-26 01:03:05','2026-09-26 01:03:05');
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (1,1,'Momo',255000.00,'MOMO-20260926-1','Success','2026-09-26 01:03:05','2026-09-26 01:03:05');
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
INSERT INTO `user_profiles` VALUES (1,'Admin Galaxy','0901234567','1990-01-01',NULL,4,'2026-09-26 01:03:05'),(2,'Quản Lý Rạp','0902345678','1985-05-15',NULL,3,'2026-09-26 01:03:05'),(3,'Nhân Viên Quầy','0903456789','1995-08-20',NULL,1,'2026-09-26 01:03:05'),(4,'Nguyễn Văn A','0904567890','2000-03-10',NULL,1,'2026-09-26 01:03:05'),(5,'Trần Thị B','0905678901','1998-07-25',NULL,2,'2026-09-26 01:03:05'),(6,'Lê Văn C','0906789012','1988-12-05',NULL,4,'2026-09-26 01:03:05'),(7,'Nguyá»…n Thá»‹ NhÃ¢n ViÃªn A','0901234001','1996-01-15',NULL,1,'2026-09-26 01:21:27'),(8,'Tráº§n VÄƒn NhÃ¢n ViÃªn B','0901234002','1997-06-20',NULL,1,'2026-09-26 01:21:27'),(9,'LÃª Thá»‹ NhÃ¢n ViÃªn C','0901234003','1998-11-10',NULL,1,'2026-09-26 01:21:27');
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_vouchers`
--

LOCK TABLES `user_vouchers` WRITE;
/*!40000 ALTER TABLE `user_vouchers` DISABLE KEYS */;
INSERT INTO `user_vouchers` VALUES (1,4,1,NULL,'ACTIVE','2026-09-26 01:03:05',NULL),(2,5,3,NULL,'ACTIVE','2026-09-26 01:03:05',NULL),(3,6,4,NULL,'ACTIVE','2026-09-26 01:03:05',NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin@galaxy.vn','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',5,'Active',0,'2026-09-26 01:03:05','2026-09-26 01:03:05'),(2,'manager@galaxy.vn','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',4,'Active',0,'2026-09-26 01:03:05','2026-09-26 01:03:05'),(3,'staff@galaxy.vn','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',3,'Active',0,'2026-09-26 01:03:05','2026-09-26 01:03:05'),(4,'nguyenvana@gmail.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,'Active',1518,'2026-09-26 01:03:05','2026-09-26 01:03:05'),(5,'tranthib@gmail.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,'Active',3500,'2026-09-26 01:03:05','2026-09-26 01:03:05'),(6,'levanc@gmail.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,'Active',12000,'2026-09-26 01:03:05','2026-09-26 01:03:05'),(7,'staff_demo1@galaxy.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',3,'Active',0,'2026-09-26 01:21:27','2026-09-26 01:21:27'),(8,'staff_demo2@galaxy.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',3,'Active',0,'2026-09-26 01:21:27','2026-09-26 01:21:27'),(9,'staff_demo3@galaxy.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',3,'Active',0,'2026-09-26 01:21:27','2026-09-26 01:21:27');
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

-- Dump completed on 2026-09-26  8:21:58
