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
  `price` decimal(10,2) NOT NULL COMMENT 'GiĂƒÂ¡ tĂ¡ÂºÂ¡i thĂ¡Â»Âi Ă„â€˜iĂ¡Â»Æ’m Ă„â€˜Ă¡ÂºÂ·t',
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
INSERT INTO `booking_concessions` VALUES (1,1,5,1,75000.00,'2026-09-19 01:41:25');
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
  `user_id` int DEFAULT NULL COMMENT 'FK -> users nĂ¡ÂºÂ¿u user Ă„â€˜ĂƒÂ£ Ă„â€˜Ă„Æ’ng nhĂ¡ÂºÂ­p, NULL nĂ¡ÂºÂ¿u khĂƒÂ¡ch vĂƒÂ£ng lai',
  `guest_customer_id` int DEFAULT NULL COMMENT 'FK -> pos_customers nĂ¡ÂºÂ¿u khĂƒÂ¡ch vĂƒÂ£ng lai, NULL nĂ¡ÂºÂ¿u user Ă„â€˜ĂƒÂ£ Ă„â€˜Ă„Æ’ng nhĂ¡ÂºÂ­p',
  `showtime_id` int NOT NULL,
  `booking_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'MĂƒÂ£ Ă„â€˜Ă¡ÂºÂ·t vĂƒÂ© duy nhĂ¡ÂºÂ¥t (GXY-YYYY-XXXXX)',
  `user_voucher_id` int DEFAULT NULL COMMENT 'FK -> user_vouchers nĂ¡ÂºÂ¿u dĂƒÂ¹ng voucher',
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
INSERT INTO `bookings` VALUES (1,4,NULL,1,'GXY-2026-A1B2C',NULL,180000.00,0.00,180000.00,'Paid','2026-09-19 01:41:25','2026-09-19 01:41:25');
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinema_halls`
--

LOCK TABLES `cinema_halls` WRITE;
/*!40000 ALTER TABLE `cinema_halls` DISABLE KEYS */;
INSERT INTO `cinema_halls` VALUES (1,1,'PhĂ²ng 1',120,'2026-09-19 01:41:25'),(2,1,'PhĂ²ng 2',120,'2026-09-19 01:41:25'),(3,1,'IMAX',150,'2026-09-19 01:41:25'),(4,2,'PhĂ²ng 1',100,'2026-09-19 01:41:25'),(5,2,'4DX',80,'2026-09-19 01:41:25'),(6,3,'PhĂ²ng 1',120,'2026-09-19 01:41:25');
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
  `street` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Ă„ÂĂ¡Â»â€¹a chĂ¡Â»â€° chi tiĂ¡ÂºÂ¿t',
  `district` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'QuĂ¡ÂºÂ­n/HuyĂ¡Â»â€¡n',
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'ThĂƒÂ nh phĂ¡Â»â€˜/TĂ¡Â»â€°nh',
  `lat` decimal(10,8) DEFAULT NULL COMMENT 'VĂ„Â© Ă„â€˜Ă¡Â»â„¢',
  `lng` decimal(11,8) DEFAULT NULL COMMENT 'Kinh Ă„â€˜Ă¡Â»â„¢',
  `hotline` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'SĂ¡Â»â€˜ hotline cĂ¡Â»Â§a rĂ¡ÂºÂ¡p',
  `status` enum('active','maintenance','closed') COLLATE utf8mb4_unicode_ci DEFAULT 'active' COMMENT 'TrĂ¡ÂºÂ¡ng thĂƒÂ¡i hoĂ¡ÂºÂ¡t Ă„â€˜Ă¡Â»â„¢ng',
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
INSERT INTO `cinemas` VALUES (1,'Galaxy Nguyá»…n Du','116 Nguyá»…n Du, Q.1, TP.HCM',NULL,NULL,NULL,NULL,NULL,NULL,'active',2,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(2,'Galaxy TĂ¢n BĂ¬nh','246 Nguyá»…n Há»“ng ÄĂ o, Q.TĂ¢n BĂ¬nh, TP.HCM',NULL,NULL,NULL,NULL,NULL,NULL,'active',2,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(3,'Galaxy Kinh DÆ°Æ¡ng VÆ°Æ¡ng','718bis Kinh DÆ°Æ¡ng VÆ°Æ¡ng, Q.6, TP.HCM',NULL,NULL,NULL,NULL,NULL,NULL,'active',NULL,'2026-09-19 01:41:25','2026-09-19 01:41:25');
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
INSERT INTO `concessions` VALUES (1,'Báº¯p Rang BÆ¡ (M)',55000.00,'https://example.com/popcorn-m.jpg','Popcorn',1,'2026-09-19 01:41:25'),(2,'Báº¯p Rang BÆ¡ (L)',70000.00,'https://example.com/popcorn-l.jpg','Popcorn',1,'2026-09-19 01:41:25'),(3,'Coca Cola (M)',30000.00,'https://example.com/coke-m.jpg','Drink',1,'2026-09-19 01:41:25'),(4,'Coca Cola (L)',40000.00,'https://example.com/coke-l.jpg','Drink',1,'2026-09-19 01:41:25'),(5,'Combo 1 (Báº¯p M + NÆ°á»›c M)',75000.00,'https://example.com/combo1.jpg','Combo',1,'2026-09-19 01:41:25'),(6,'Combo 2 (Báº¯p L + 2 NÆ°á»›c M)',120000.00,'https://example.com/combo2.jpg','Combo',1,'2026-09-19 01:41:25'),(7,'Nachos',45000.00,'https://example.com/nachos.jpg','Snack',1,'2026-09-19 01:41:25'),(8,'Hot Dog',40000.00,'https://example.com/hotdog.jpg','Snack',1,'2026-09-19 01:41:25');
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
INSERT INTO `genres` VALUES (1,'HĂ nh Äá»™ng','2026-09-19 01:41:25'),(2,'HĂ i','2026-09-19 01:41:25'),(3,'TĂ¬nh Cáº£m','2026-09-19 01:41:25'),(4,'Kinh Dá»‹','2026-09-19 01:41:25'),(5,'Hoáº¡t HĂ¬nh','2026-09-19 01:41:25'),(6,'Khoa Há»c Viá»…n TÆ°á»Ÿng','2026-09-19 01:41:25'),(7,'TĂ¢m LĂ½','2026-09-19 01:41:25'),(8,'TĂ i Liá»‡u','2026-09-19 01:41:25');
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
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'TĂƒÂªn chiĂ¡ÂºÂ¿n dĂ¡Â»â€¹ch/banner (tĂƒÂ¹y chĂ¡Â»Ân)',
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Ă„ÂĂ†Â°Ă¡Â»Âng dĂ¡ÂºÂ«n Ă¡ÂºÂ£nh Ă„â€˜ĂƒÂ£ upload lĂƒÂªn Cloudinary',
  `target_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Link Ă„â€˜iĂ¡Â»Âu hĂ†Â°Ă¡Â»â€ºng khi user click',
  `display_order` int DEFAULT '0' COMMENT 'ThĂ¡Â»Â© tĂ¡Â»Â± Ă†Â°u tiĂƒÂªn hiĂ¡Â»Æ’n thĂ¡Â»â€¹ (sĂ¡Â»â€˜ lĂ¡Â»â€ºn hiĂ¡Â»Æ’n thĂ¡Â»â€¹ trĂ†Â°Ă¡Â»â€ºc hoĂ¡ÂºÂ·c sau tĂƒÂ¹y chuĂ¡ÂºÂ©n)',
  `is_active` tinyint(1) DEFAULT '1' COMMENT 'MĂ¡Â»Å¸/tĂ¡ÂºÂ¯t banner',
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
  `points_change` int NOT NULL COMMENT '+ (Earn) hoĂ¡ÂºÂ·c - (Redeem)',
  `type` enum('PURCHASE','REDEEM','EVENT','ADMIN_ADJUST') COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `related_booking_id` int DEFAULT NULL COMMENT 'NĂ¡ÂºÂ¿u liĂƒÂªn quan Ă„â€˜Ă¡ÂºÂ¿n booking',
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
INSERT INTO `loyalty_history` VALUES (1,4,18,'PURCHASE','TĂ­ch Ä‘iá»ƒm tá»« booking #1 - MAI',1,'2026-09-19 01:41:25');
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
  `discount_rate` decimal(5,2) NOT NULL DEFAULT '0.00' COMMENT 'TĂ¡Â»Â· lĂ¡Â»â€¡ giĂ¡ÂºÂ£m giĂƒÂ¡ (%)',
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
INSERT INTO `memberships` VALUES (1,'Bronze',0,0.00,'2026-09-19 01:41:25'),(2,'Silver',1000,3.00,'2026-09-19 01:41:25'),(3,'Gold',3000,5.00,'2026-09-19 01:41:25'),(4,'Platinum',7000,8.00,'2026-09-19 01:41:25');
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
  `age_rating` enum('P','K','T13','T16','T18','C') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'PhĂƒÂ¢n loĂ¡ÂºÂ¡i Ă„â€˜Ă¡Â»â„¢ tuĂ¡Â»â€¢i VN',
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
INSERT INTO `movies` VALUES (1,'MAI',135,'T16','Vietnam','uploads/posters/MAI.jpg','https://youtube.com/watch?v=xyz','CĂ¢u chuyá»‡n vá» cuá»™c Ä‘á»i cá»§a Mai',NULL,NULL,'2026-02-10','Now Showing','2026-09-19 01:41:25','2026-09-19 01:41:25'),(2,'ÄĂ o, Phá»Ÿ vĂ  Piano',110,'K','Vietnam','uploads/posters/dao-pho-va-piano.jpg','https://youtube.com/watch?v=abc','Bá»‘i cáº£nh HĂ  Ná»™i 1954',NULL,NULL,'2026-02-25','Now Showing','2026-09-19 01:41:25','2026-09-19 01:41:25'),(3,'Kung Fu Panda 4',95,'P','International','uploads/posters/kung-fu-panda-4.jpg','https://youtube.com/watch?v=def','Po trá»Ÿ láº¡i vá»›i nhiá»‡m vá»¥ má»›i',NULL,NULL,'2026-03-08','Now Showing','2026-09-19 01:41:25','2026-09-19 01:41:25'),(4,'Dune: Part Two',166,'T13','International','uploads/posters/dune-part-two.jpg','https://youtube.com/watch?v=ghi','HĂ nh trĂ¬nh bĂ¡o thĂ¹ cá»§a Paul Atreides',NULL,NULL,'2026-03-01','Now Showing','2026-09-19 01:41:25','2026-09-19 01:41:25'),(5,'Godzilla x Kong',115,'T13','International','uploads/posters/Godzilla_vs_Kong_VN_poster.jpg','https://youtube.com/watch?v=jkl','Hai titan Ä‘áº¡i chiáº¿n',NULL,NULL,'2026-03-29','Coming Soon','2026-09-19 01:41:25','2026-09-19 01:41:25'),(6,'Láº­t Máº·t 7',140,'T16','Vietnam','uploads/posters/LatMat7.jpg','https://youtube.com/watch?v=mno','Pháº§n tiáº¿p theo cá»§a Láº­t Máº·t',NULL,NULL,'2026-04-26','Coming Soon','2026-09-19 01:41:25','2026-09-19 01:41:25');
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
INSERT INTO `notification_reads` VALUES (1,1,4,1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(2,2,4,1,'2026-09-19 01:41:25','2026-09-19 01:41:25');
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
  `target_audience` enum('ALL','GUEST','USER','STAFF','ADMIN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ALL' COMMENT 'NhĂƒÂ³m nhĂ¡ÂºÂ­n thĂƒÂ´ng bĂƒÂ¡o',
  `target_user_id` int DEFAULT NULL COMMENT 'ChĂ¡Â»â€° Ă„â€˜Ă¡Â»â€¹nh user nhĂ¡ÂºÂ­n riĂƒÂªng (nĂ¡ÂºÂ¿u cĂƒÂ³)',
  `status` enum('SCHEDULED','SENT','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SENT' COMMENT 'TrĂ¡ÂºÂ¡ng thĂƒÂ¡i gĂ¡Â»Â­i thĂƒÂ´ng bĂƒÂ¡o',
  `scheduled_at` datetime DEFAULT NULL COMMENT 'ThĂ¡Â»Âi Ă„â€˜iĂ¡Â»Æ’m hĂ¡ÂºÂ¹n gĂ¡Â»Â­i',
  `sent_at` datetime DEFAULT NULL COMMENT 'ThĂ¡Â»Âi Ă„â€˜iĂ¡Â»Æ’m Ă„â€˜ĂƒÂ£ phĂƒÂ¡t hĂƒÂ nh',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_by` int DEFAULT NULL COMMENT 'Admin/Manager tĂ¡ÂºÂ¡o thĂƒÂ´ng bĂƒÂ¡o',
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
INSERT INTO `notifications` VALUES (1,'Äáº·t vĂ© thĂ nh cĂ´ng','Báº¡n Ä‘Ă£ Ä‘áº·t vĂ© xem phim MAI thĂ nh cĂ´ng. MĂ£ vĂ©: GXY-000001-001','BOOKING','USER',NULL,'SENT',NULL,'2026-09-19 08:41:25',1,5,'2026-09-19 01:41:25'),(2,'Æ¯u Ä‘Ă£i má»›i','Giáº£m 20% cho táº¥t cáº£ suáº¥t chiáº¿u cuá»‘i tuáº§n. MĂ£: WEEKEND20','PROMOTION','ALL',NULL,'SENT',NULL,'2026-09-19 08:41:25',1,5,'2026-09-19 01:41:25'),(3,'ThĂ´ng bĂ¡o nhĂ¢n sá»±','NhĂ¢n viĂªn vui lĂ²ng kiá»ƒm tra lá»‹ch ca lĂ m má»›i trong tuáº§n nĂ y.','SYSTEM','STAFF',NULL,'SENT',NULL,'2026-09-19 08:41:25',1,5,'2026-09-19 01:41:25'),(4,'Báº£ng Ä‘iá»u hĂ nh','BĂ¡o cĂ¡o doanh thu thĂ¡ng Ä‘Ă£ sáºµn sĂ ng trong má»¥c quáº£n trá»‹.','SYSTEM','ADMIN',NULL,'SENT',NULL,'2026-09-19 08:41:25',1,5,'2026-09-19 01:41:25'),(5,'KhĂ¡ch vĂ£ng lai','ÄÄƒng nháº­p ngay Ä‘á»ƒ nháº­n Æ°u Ä‘Ă£i thĂ nh viĂªn vĂ  tĂ­ch Ä‘iá»ƒm.','PROMOTION','GUEST',NULL,'SENT',NULL,'2026-09-19 08:41:25',1,5,'2026-09-19 01:41:25');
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
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'TĂƒÂªn permission (vd: movies.create, users.delete)',
  `display_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'TĂƒÂªn hiĂ¡Â»Æ’n thĂ¡Â»â€¹',
  `description` text COLLATE utf8mb4_unicode_ci COMMENT 'MĂƒÂ´ tĂ¡ÂºÂ£ chi tiĂ¡ÂºÂ¿t',
  `module` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Module/nhĂƒÂ³m (movies, users, bookings, etc)',
  `is_active` tinyint NOT NULL DEFAULT '1' COMMENT 'TrĂ¡ÂºÂ¡ng thĂƒÂ¡i: 1=HoĂ¡ÂºÂ¡t Ă„â€˜Ă¡Â»â„¢ng, 0=Ă„ÂĂƒÂ£ khĂƒÂ³a',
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
INSERT INTO `permissions` VALUES (1,'movies.view','Xem danh sĂƒÂ¡ch phim','Xem danh sĂƒÂ¡ch vĂƒÂ  chi tiĂ¡ÂºÂ¿t phim','movies',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(2,'movies.create','TĂ¡ÂºÂ¡o phim','ThĂƒÂªm phim mĂ¡Â»â€ºi vĂƒÂ o hĂ¡Â»â€¡ thĂ¡Â»â€˜ng','movies',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(3,'movies.update','CĂ¡ÂºÂ­p nhĂ¡ÂºÂ­t phim','ChĂ¡Â»â€°nh sĂ¡Â»Â­a thĂƒÂ´ng tin phim','movies',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(4,'movies.delete','XĂƒÂ³a phim','XĂƒÂ³a phim khĂ¡Â»Âi hĂ¡Â»â€¡ thĂ¡Â»â€˜ng','movies',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(5,'movies.upload_poster','Upload poster','Upload/thay Ă„â€˜Ă¡Â»â€¢i poster phim','movies',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(6,'movies.import','Import phim hĂƒÂ ng loĂ¡ÂºÂ¡t','Import nhiĂ¡Â»Âu phim cĂƒÂ¹ng lĂƒÂºc','movies',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(7,'users.view_all','Xem tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ users','Xem danh sĂƒÂ¡ch tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ ngĂ†Â°Ă¡Â»Âi dĂƒÂ¹ng','users',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(8,'users.create','TĂ¡ÂºÂ¡o user','TĂ¡ÂºÂ¡o tĂƒÂ i khoĂ¡ÂºÂ£n ngĂ†Â°Ă¡Â»Âi dĂƒÂ¹ng mĂ¡Â»â€ºi','users',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(9,'users.update_all','CĂ¡ÂºÂ­p nhĂ¡ÂºÂ­t tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ users','ChĂ¡Â»â€°nh sĂ¡Â»Â­a thĂƒÂ´ng tin bĂ¡ÂºÂ¥t kĂ¡Â»Â³ user nĂƒÂ o','users',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(10,'users.delete','XĂƒÂ³a user','XĂƒÂ³a tĂƒÂ i khoĂ¡ÂºÂ£n ngĂ†Â°Ă¡Â»Âi dĂƒÂ¹ng','users',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(11,'users.change_role','Thay Ă„â€˜Ă¡Â»â€¢i role','Thay Ă„â€˜Ă¡Â»â€¢i vai trĂƒÂ² cĂ¡Â»Â§a user','users',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(12,'users.view_own','Xem profile cĂƒÂ¡ nhĂƒÂ¢n','Xem vĂƒÂ  chĂ¡Â»â€°nh sĂ¡Â»Â­a profile cĂ¡Â»Â§a chĂƒÂ­nh mĂƒÂ¬nh','users',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(13,'cinemas.view','Xem danh sĂƒÂ¡ch rĂ¡ÂºÂ¡p','Xem thĂƒÂ´ng tin cĂƒÂ¡c rĂ¡ÂºÂ¡p chiĂ¡ÂºÂ¿u','cinemas',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(14,'cinemas.create','TĂ¡ÂºÂ¡o rĂ¡ÂºÂ¡p','ThĂƒÂªm rĂ¡ÂºÂ¡p chiĂ¡ÂºÂ¿u mĂ¡Â»â€ºi','cinemas',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(15,'cinemas.update','CĂ¡ÂºÂ­p nhĂ¡ÂºÂ­t rĂ¡ÂºÂ¡p','ChĂ¡Â»â€°nh sĂ¡Â»Â­a thĂƒÂ´ng tin rĂ¡ÂºÂ¡p','cinemas',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(16,'cinemas.delete','XĂƒÂ³a rĂ¡ÂºÂ¡p','XĂƒÂ³a rĂ¡ÂºÂ¡p khĂ¡Â»Âi hĂ¡Â»â€¡ thĂ¡Â»â€˜ng','cinemas',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(17,'halls.view','Xem phĂƒÂ²ng chiĂ¡ÂºÂ¿u','Xem thĂƒÂ´ng tin phĂƒÂ²ng chiĂ¡ÂºÂ¿u','halls',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(18,'halls.create','TĂ¡ÂºÂ¡o phĂƒÂ²ng chiĂ¡ÂºÂ¿u','ThĂƒÂªm phĂƒÂ²ng chiĂ¡ÂºÂ¿u mĂ¡Â»â€ºi','halls',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(19,'halls.update','CĂ¡ÂºÂ­p nhĂ¡ÂºÂ­t phĂƒÂ²ng chiĂ¡ÂºÂ¿u','ChĂ¡Â»â€°nh sĂ¡Â»Â­a thĂƒÂ´ng tin phĂƒÂ²ng','halls',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(20,'halls.delete','XĂƒÂ³a phĂƒÂ²ng chiĂ¡ÂºÂ¿u','XĂƒÂ³a phĂƒÂ²ng chiĂ¡ÂºÂ¿u','halls',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(21,'halls.manage_layout','QuĂ¡ÂºÂ£n lĂƒÂ½ layout ghĂ¡ÂºÂ¿','ThiĂ¡ÂºÂ¿t lĂ¡ÂºÂ­p sĂ†Â¡ Ă„â€˜Ă¡Â»â€œ ghĂ¡ÂºÂ¿ ngĂ¡Â»â€œi','halls',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(22,'showtimes.view','Xem suĂ¡ÂºÂ¥t chiĂ¡ÂºÂ¿u','Xem lĂ¡Â»â€¹ch chiĂ¡ÂºÂ¿u phim','showtimes',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(23,'showtimes.create','TĂ¡ÂºÂ¡o suĂ¡ÂºÂ¥t chiĂ¡ÂºÂ¿u','ThĂƒÂªm suĂ¡ÂºÂ¥t chiĂ¡ÂºÂ¿u mĂ¡Â»â€ºi','showtimes',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(24,'showtimes.update','CĂ¡ÂºÂ­p nhĂ¡ÂºÂ­t suĂ¡ÂºÂ¥t chiĂ¡ÂºÂ¿u','ChĂ¡Â»â€°nh sĂ¡Â»Â­a lĂ¡Â»â€¹ch chiĂ¡ÂºÂ¿u','showtimes',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(25,'showtimes.delete','XĂƒÂ³a suĂ¡ÂºÂ¥t chiĂ¡ÂºÂ¿u','XĂƒÂ³a suĂ¡ÂºÂ¥t chiĂ¡ÂºÂ¿u','showtimes',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(26,'showtimes.auto_generate','TĂ¡Â»Â± Ă„â€˜Ă¡Â»â„¢ng tĂ¡ÂºÂ¡o suĂ¡ÂºÂ¥t chiĂ¡ÂºÂ¿u','TĂ¡ÂºÂ¡o lĂ¡Â»â€¹ch chiĂ¡ÂºÂ¿u tĂ¡Â»Â± Ă„â€˜Ă¡Â»â„¢ng','showtimes',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(27,'bookings.view_own','Xem booking cĂƒÂ¡ nhĂƒÂ¢n','Xem cĂƒÂ¡c booking cĂ¡Â»Â§a chĂƒÂ­nh mĂƒÂ¬nh','bookings',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(28,'bookings.view_all','Xem tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ bookings','Xem tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ bookings trong hĂ¡Â»â€¡ thĂ¡Â»â€˜ng','bookings',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(29,'bookings.create','TĂ¡ÂºÂ¡o booking','Ă„ÂĂ¡ÂºÂ·t vĂƒÂ© mĂ¡Â»â€ºi','bookings',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(30,'bookings.update','CĂ¡ÂºÂ­p nhĂ¡ÂºÂ­t booking','ChĂ¡Â»â€°nh sĂ¡Â»Â­a booking','bookings',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(31,'bookings.cancel','HĂ¡Â»Â§y booking','HĂ¡Â»Â§y Ă„â€˜Ă¡ÂºÂ·t vĂƒÂ©','bookings',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(32,'bookings.refund','HoĂƒÂ n tiĂ¡Â»Ân','HoĂƒÂ n tiĂ¡Â»Ân cho booking','bookings',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(33,'bookings.pos','BĂƒÂ¡n vĂƒÂ© POS','BĂƒÂ¡n vĂƒÂ© tĂ¡ÂºÂ¡i quĂ¡ÂºÂ§y','bookings',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(34,'tickets.view_own','Xem vĂƒÂ© cĂƒÂ¡ nhĂƒÂ¢n','Xem vĂƒÂ© cĂ¡Â»Â§a chĂƒÂ­nh mĂƒÂ¬nh','tickets',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(35,'tickets.view_all','Xem tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ vĂƒÂ©','Xem tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ vĂƒÂ© trong hĂ¡Â»â€¡ thĂ¡Â»â€˜ng','tickets',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(36,'tickets.scan','Scan vĂƒÂ©','Scan QR code vĂƒÂ© tĂ¡ÂºÂ¡i cĂ¡Â»â€¢ng','tickets',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(37,'tickets.approve_entry','DuyĂ¡Â»â€¡t vĂƒÂ o cĂ¡Â»â€¢ng','Cho phĂƒÂ©p khĂƒÂ¡ch vĂƒÂ o rĂ¡ÂºÂ¡p','tickets',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(38,'transactions.view_own','Xem giao dĂ¡Â»â€¹ch cĂƒÂ¡ nhĂƒÂ¢n','Xem lĂ¡Â»â€¹ch sĂ¡Â»Â­ giao dĂ¡Â»â€¹ch cĂ¡Â»Â§a mĂƒÂ¬nh','transactions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(39,'transactions.view_all','Xem tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ giao dĂ¡Â»â€¹ch','Xem tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ giao dĂ¡Â»â€¹ch','transactions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(40,'transactions.process','XĂ¡Â»Â­ lĂƒÂ½ thanh toĂƒÂ¡n','XĂ¡Â»Â­ lĂƒÂ½ cĂƒÂ¡c giao dĂ¡Â»â€¹ch thanh toĂƒÂ¡n','transactions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(41,'reports.dashboard','Xem dashboard','Xem bĂ¡ÂºÂ£ng Ă„â€˜iĂ¡Â»Âu khiĂ¡Â»Æ’n thĂ¡Â»â€˜ng kĂƒÂª','reports',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(42,'reports.revenue','BĂƒÂ¡o cĂƒÂ¡o doanh thu','Xem bĂƒÂ¡o cĂƒÂ¡o doanh thu','reports',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(43,'reports.occupancy','BĂƒÂ¡o cĂƒÂ¡o cĂƒÂ´ng suĂ¡ÂºÂ¥t','Xem bĂƒÂ¡o cĂƒÂ¡o tĂ¡Â»Â· lĂ¡Â»â€¡ lĂ¡ÂºÂ¥p Ă„â€˜Ă¡ÂºÂ§y','reports',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(44,'reports.export','Export bĂƒÂ¡o cĂƒÂ¡o','XuĂ¡ÂºÂ¥t bĂƒÂ¡o cĂƒÂ¡o ra file','reports',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(45,'promotions.view','Xem khuyĂ¡ÂºÂ¿n mĂƒÂ£i','Xem danh sĂƒÂ¡ch khuyĂ¡ÂºÂ¿n mĂƒÂ£i','promotions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(46,'promotions.create','TĂ¡ÂºÂ¡o khuyĂ¡ÂºÂ¿n mĂƒÂ£i','TĂ¡ÂºÂ¡o chĂ†Â°Ă†Â¡ng trĂƒÂ¬nh khuyĂ¡ÂºÂ¿n mĂƒÂ£i','promotions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(47,'promotions.update','CĂ¡ÂºÂ­p nhĂ¡ÂºÂ­t khuyĂ¡ÂºÂ¿n mĂƒÂ£i','ChĂ¡Â»â€°nh sĂ¡Â»Â­a khuyĂ¡ÂºÂ¿n mĂƒÂ£i','promotions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(48,'promotions.delete','XĂƒÂ³a khuyĂ¡ÂºÂ¿n mĂƒÂ£i','XĂƒÂ³a khuyĂ¡ÂºÂ¿n mĂƒÂ£i','promotions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(49,'concessions.view','Xem Ă„â€˜Ă¡Â»â€œ Ă„Æ’n/nĂ†Â°Ă¡Â»â€ºc','Xem menu Ă„â€˜Ă¡Â»â€œ Ă„Æ’n nĂ†Â°Ă¡Â»â€ºc','concessions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(50,'concessions.create','TĂ¡ÂºÂ¡o mĂƒÂ³n mĂ¡Â»â€ºi','ThĂƒÂªm mĂƒÂ³n Ă„Æ’n/nĂ†Â°Ă¡Â»â€ºc mĂ¡Â»â€ºi','concessions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(51,'concessions.update','CĂ¡ÂºÂ­p nhĂ¡ÂºÂ­t mĂƒÂ³n','ChĂ¡Â»â€°nh sĂ¡Â»Â­a thĂƒÂ´ng tin mĂƒÂ³n','concessions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(52,'concessions.delete','XĂƒÂ³a mĂƒÂ³n','XĂƒÂ³a mĂƒÂ³n khĂ¡Â»Âi menu','concessions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(53,'concessions.import','Import hĂƒÂ ng loĂ¡ÂºÂ¡t','Import nhiĂ¡Â»Âu mĂƒÂ³n cĂƒÂ¹ng lĂƒÂºc','concessions',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(54,'reviews.view','Xem Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡','Xem Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ phim','reviews',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(55,'reviews.view_all','Xem tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡','Xem tĂ¡ÂºÂ¥t cĂ¡ÂºÂ£ Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ (Admin)','reviews',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(56,'reviews.create','ViĂ¡ÂºÂ¿t Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡','ViĂ¡ÂºÂ¿t Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ phim','reviews',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(57,'reviews.update_own','SĂ¡Â»Â­a Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ cĂ¡Â»Â§a mĂƒÂ¬nh','ChĂ¡Â»â€°nh sĂ¡Â»Â­a Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ Ă„â€˜ĂƒÂ£ viĂ¡ÂºÂ¿t','reviews',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(58,'reviews.delete_any','XĂƒÂ³a bĂ¡ÂºÂ¥t kĂ¡Â»Â³ Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡','XĂƒÂ³a Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ cĂ¡Â»Â§a ngĂ†Â°Ă¡Â»Âi khĂƒÂ¡c','reviews',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(59,'reviews.delete_own','XĂƒÂ³a Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ cĂ¡Â»Â§a mĂƒÂ¬nh','XĂƒÂ³a Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ do chĂƒÂ­nh mĂƒÂ¬nh viĂ¡ÂºÂ¿t','reviews',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(60,'reviews.approve','DuyĂ¡Â»â€¡t Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡','DuyĂ¡Â»â€¡t Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ phim','reviews',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(61,'reviews.reject','TĂ¡Â»Â« chĂ¡Â»â€˜i Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡','TĂ¡Â»Â« chĂ¡Â»â€˜i Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ phim','reviews',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(62,'reviews.report','Report Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡','BĂƒÂ¡o cĂƒÂ¡o Ă„â€˜ĂƒÂ¡nh giĂƒÂ¡ vi phĂ¡ÂºÂ¡m','reviews',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(63,'system.settings','QuĂ¡ÂºÂ£n lĂƒÂ½ cĂ¡ÂºÂ¥u hĂƒÂ¬nh','Thay Ă„â€˜Ă¡Â»â€¢i cĂ¡ÂºÂ¥u hĂƒÂ¬nh hĂ¡Â»â€¡ thĂ¡Â»â€˜ng','system',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(64,'system.permissions','QuĂ¡ÂºÂ£n lĂƒÂ½ quyĂ¡Â»Ân hĂ¡ÂºÂ¡n','QuĂ¡ÂºÂ£n lĂƒÂ½ permissions vĂƒÂ  gĂƒÂ¡n cho roles','system',1,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(65,'system.roles','QuĂ¡ÂºÂ£n lĂƒÂ½ roles','TĂ¡ÂºÂ¡o/sĂ¡Â»Â­a/xĂƒÂ³a roles','system',1,'2026-09-19 01:41:25','2026-09-19 01:41:25');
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
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'SĂ¡Â»â€˜ Ă„â€˜iĂ¡Â»â€¡n thoĂ¡ÂºÂ¡i khĂƒÂ¡ch',
  `name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'TĂƒÂªn khĂƒÂ¡ch (tuĂ¡Â»Â³ chĂ¡Â»Ân)',
  `guest_customer_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'MĂƒÂ£ khĂƒÂ¡ch vĂƒÂ£ng lai (GUEST-...)',
  `total_bookings` int DEFAULT '0' COMMENT 'SĂ¡Â»â€˜ lĂ¡ÂºÂ§n mua vĂƒÂ©',
  `first_visit_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_by_staff_id` int DEFAULT NULL COMMENT 'Staff tĂ¡ÂºÂ¡o bĂ¡ÂºÂ£n ghi nĂƒÂ y',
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
  `adjustment_amount` decimal(10,2) NOT NULL COMMENT 'SĂ¡Â»â€˜ tiĂ¡Â»Ân tĂ„Æ’ng/giĂ¡ÂºÂ£m',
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
INSERT INTO `pricing_rules` VALUES (1,'Weekend',20000.00,1,'2026-09-19 01:41:25'),(2,'Before10AM',-15000.00,1,'2026-09-19 01:41:25'),(3,'Holiday',30000.00,1,'2026-09-19 01:41:25');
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
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'MĂƒÂ£ public',
  `description` text COLLATE utf8mb4_unicode_ci,
  `discount_amount` decimal(10,2) NOT NULL COMMENT 'SĂ¡Â»â€˜ tiĂ¡Â»Ân giĂ¡ÂºÂ£m cĂ¡Â»â€˜ Ă„â€˜Ă¡Â»â€¹nh hoĂ¡ÂºÂ·c %',
  `discount_type` enum('FIXED','PERCENT') COLLATE utf8mb4_unicode_ci DEFAULT 'FIXED',
  `min_order_value` decimal(10,2) DEFAULT '0.00' COMMENT 'GiĂƒÂ¡ trĂ¡Â»â€¹ Ă„â€˜Ă†Â¡n hĂƒÂ ng tĂ¡Â»â€˜i thiĂ¡Â»Æ’u',
  `max_discount` decimal(10,2) DEFAULT NULL COMMENT 'SĂ¡Â»â€˜ tiĂ¡Â»Ân giĂ¡ÂºÂ£m tĂ¡Â»â€˜i Ă„â€˜a (chĂ¡Â»â€° ĂƒÂ¡p dĂ¡Â»Â¥ng cho loĂ¡ÂºÂ¡i PERCENT)',
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `is_auto_apply` tinyint(1) DEFAULT '0' COMMENT 'True cho sinh nhĂ¡ÂºÂ­t/sĂ¡Â»Â± kiĂ¡Â»â€¡n hĂ¡Â»â€¡ thĂ¡Â»â€˜ng',
  `usage_limit` int DEFAULT NULL COMMENT 'GiĂ¡Â»â€ºi hĂ¡ÂºÂ¡n sĂ¡Â»â€˜ lĂ¡ÂºÂ§n dĂƒÂ¹ng (NULL = unlimited)',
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
INSERT INTO `promotions` VALUES (1,'WELCOME2026','Giáº£m 50K cho khĂ¡ch hĂ ng má»›i',50000.00,'FIXED',200000.00,NULL,'2026-01-01','2026-12-31',0,NULL,'2026-09-19 01:41:25'),(2,'BIRTHDAY','Voucher sinh nháº­t - Giáº£m 20%',20.00,'PERCENT',100000.00,NULL,'2026-01-01','2026-12-31',1,1,'2026-09-19 01:41:25'),(3,'WEEKEND20','Giáº£m 20% cuá»‘i tuáº§n',20.00,'PERCENT',150000.00,NULL,'2026-01-01','2026-12-31',0,NULL,'2026-09-19 01:41:25'),(4,'MEMBER100','Æ¯u Ä‘Ă£i thĂ nh viĂªn - Giáº£m 100K',100000.00,'FIXED',300000.00,NULL,'2026-01-01','2026-12-31',0,NULL,'2026-09-19 01:41:25'),(5,'REWARD_20K','Voucher giáº£m 20.000Ä‘ (Ä‘á»•i Ä‘iá»ƒm)',20000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-19 01:41:25'),(6,'REWARD_50K','Voucher giáº£m 50.000Ä‘ (Ä‘á»•i Ä‘iá»ƒm)',50000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-19 01:41:25'),(7,'REWARD_FREE','Voucher vĂ© miá»…n phĂ­ (Ä‘á»•i Ä‘iá»ƒm)',90000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-19 01:41:25'),(8,'WELCOME_NEW','ChĂ o má»«ng thĂ nh viĂªn má»›i - Giáº£m 30K',30000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-19 01:41:25'),(9,'TIER_SILVER','ChĂºc má»«ng lĂªn háº¡ng Báº¡c - Giáº£m 30K',30000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-19 01:41:25'),(10,'TIER_GOLD','ChĂºc má»«ng lĂªn háº¡ng VĂ ng - Giáº£m 50K',50000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-19 01:41:25'),(11,'TIER_PLATINUM','ChĂºc má»«ng lĂªn háº¡ng Kim CÆ°Æ¡ng - Giáº£m 100K',100000.00,'FIXED',0.00,NULL,'2020-01-01','2030-12-31',1,NULL,'2026-09-19 01:41:25');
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
INSERT INTO `reviews` VALUES (1,4,1,5,'Phim hay, diá»…n xuáº¥t xuáº¥t sáº¯c!','Approved','2026-09-19 01:41:25','2026-09-19 01:41:25'),(2,5,1,4,'Cáº£m Ä‘á»™ng, Ä‘Ă¡ng xem','Approved','2026-09-19 01:41:25','2026-09-19 01:41:25'),(3,6,3,5,'Con cĂ¡i ráº¥t thĂ­ch, hoáº¡t hĂ¬nh Ä‘áº¹p','Approved','2026-09-19 01:41:25','2026-09-19 01:41:25'),(4,4,4,5,'Dune 2 siĂªu pháº©m, hĂ¬nh áº£nh choĂ¡ng ngá»£p!','Approved','2026-09-19 01:41:25','2026-09-19 01:41:25');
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
INSERT INTO `role_permissions` VALUES (1,1,13,'2026-09-19 01:41:25'),(2,1,49,'2026-09-19 01:41:25'),(3,1,1,'2026-09-19 01:41:25'),(4,1,45,'2026-09-19 01:41:25'),(5,1,54,'2026-09-19 01:41:25'),(6,1,22,'2026-09-19 01:41:25'),(8,2,31,'2026-09-19 01:41:25'),(9,2,29,'2026-09-19 01:41:25'),(10,2,27,'2026-09-19 01:41:25'),(11,2,13,'2026-09-19 01:41:25'),(12,2,49,'2026-09-19 01:41:25'),(13,2,1,'2026-09-19 01:41:25'),(14,2,45,'2026-09-19 01:41:25'),(15,2,56,'2026-09-19 01:41:25'),(16,2,59,'2026-09-19 01:41:25'),(17,2,57,'2026-09-19 01:41:25'),(18,2,54,'2026-09-19 01:41:25'),(19,2,22,'2026-09-19 01:41:25'),(20,2,40,'2026-09-19 01:41:25'),(21,2,38,'2026-09-19 01:41:25'),(22,2,12,'2026-09-19 01:41:25'),(23,3,31,'2026-09-19 01:41:25'),(24,3,29,'2026-09-19 01:41:25'),(25,3,33,'2026-09-19 01:41:25'),(26,3,28,'2026-09-19 01:41:25'),(27,3,27,'2026-09-19 01:41:25'),(28,3,13,'2026-09-19 01:41:25'),(29,3,49,'2026-09-19 01:41:25'),(30,3,1,'2026-09-19 01:41:25'),(31,3,45,'2026-09-19 01:41:25'),(32,3,54,'2026-09-19 01:41:25'),(33,3,22,'2026-09-19 01:41:25'),(34,3,37,'2026-09-19 01:41:25'),(35,3,36,'2026-09-19 01:41:25'),(36,3,34,'2026-09-19 01:41:25'),(37,3,40,'2026-09-19 01:41:25'),(38,3,38,'2026-09-19 01:41:25'),(39,3,12,'2026-09-19 01:41:25'),(54,4,31,'2026-09-19 01:41:25'),(55,4,29,'2026-09-19 01:41:25'),(56,4,33,'2026-09-19 01:41:25'),(57,4,28,'2026-09-19 01:41:25'),(58,4,27,'2026-09-19 01:41:25'),(59,4,13,'2026-09-19 01:41:25'),(60,4,50,'2026-09-19 01:41:25'),(61,4,52,'2026-09-19 01:41:25'),(62,4,51,'2026-09-19 01:41:25'),(63,4,49,'2026-09-19 01:41:25'),(64,4,17,'2026-09-19 01:41:25'),(65,4,2,'2026-09-19 01:41:25'),(66,4,3,'2026-09-19 01:41:25'),(67,4,1,'2026-09-19 01:41:25'),(68,4,46,'2026-09-19 01:41:25'),(69,4,47,'2026-09-19 01:41:25'),(70,4,45,'2026-09-19 01:41:25'),(71,4,41,'2026-09-19 01:41:25'),(72,4,44,'2026-09-19 01:41:25'),(73,4,43,'2026-09-19 01:41:25'),(74,4,42,'2026-09-19 01:41:25'),(75,4,60,'2026-09-19 01:41:25'),(76,4,58,'2026-09-19 01:41:25'),(77,4,61,'2026-09-19 01:41:25'),(78,4,54,'2026-09-19 01:41:25'),(79,4,55,'2026-09-19 01:41:25'),(80,4,26,'2026-09-19 01:41:25'),(81,4,23,'2026-09-19 01:41:25'),(82,4,25,'2026-09-19 01:41:25'),(83,4,24,'2026-09-19 01:41:25'),(84,4,22,'2026-09-19 01:41:25'),(85,4,37,'2026-09-19 01:41:25'),(86,4,36,'2026-09-19 01:41:25'),(87,4,34,'2026-09-19 01:41:25'),(88,4,40,'2026-09-19 01:41:25'),(89,4,39,'2026-09-19 01:41:25'),(90,4,38,'2026-09-19 01:41:25'),(91,4,12,'2026-09-19 01:41:25'),(117,5,27,'2026-09-19 01:41:25'),(118,5,28,'2026-09-19 01:41:25'),(119,5,29,'2026-09-19 01:41:25'),(120,5,30,'2026-09-19 01:41:25'),(121,5,31,'2026-09-19 01:41:25'),(122,5,32,'2026-09-19 01:41:25'),(123,5,33,'2026-09-19 01:41:25'),(124,5,13,'2026-09-19 01:41:25'),(125,5,14,'2026-09-19 01:41:25'),(126,5,15,'2026-09-19 01:41:25'),(127,5,16,'2026-09-19 01:41:25'),(128,5,49,'2026-09-19 01:41:25'),(129,5,50,'2026-09-19 01:41:25'),(130,5,51,'2026-09-19 01:41:25'),(131,5,52,'2026-09-19 01:41:25'),(132,5,53,'2026-09-19 01:41:25'),(133,5,17,'2026-09-19 01:41:25'),(134,5,18,'2026-09-19 01:41:25'),(135,5,19,'2026-09-19 01:41:25'),(136,5,20,'2026-09-19 01:41:25'),(137,5,21,'2026-09-19 01:41:25'),(138,5,1,'2026-09-19 01:41:25'),(139,5,2,'2026-09-19 01:41:25'),(140,5,3,'2026-09-19 01:41:25'),(141,5,4,'2026-09-19 01:41:25'),(142,5,5,'2026-09-19 01:41:25'),(143,5,6,'2026-09-19 01:41:25'),(144,5,45,'2026-09-19 01:41:25'),(145,5,46,'2026-09-19 01:41:25'),(146,5,47,'2026-09-19 01:41:25'),(147,5,48,'2026-09-19 01:41:25'),(148,5,41,'2026-09-19 01:41:25'),(149,5,42,'2026-09-19 01:41:25'),(150,5,43,'2026-09-19 01:41:25'),(151,5,44,'2026-09-19 01:41:25'),(152,5,54,'2026-09-19 01:41:25'),(153,5,55,'2026-09-19 01:41:25'),(154,5,56,'2026-09-19 01:41:25'),(155,5,57,'2026-09-19 01:41:25'),(156,5,58,'2026-09-19 01:41:25'),(157,5,59,'2026-09-19 01:41:25'),(158,5,60,'2026-09-19 01:41:25'),(159,5,61,'2026-09-19 01:41:25'),(160,5,62,'2026-09-19 01:41:25'),(161,5,22,'2026-09-19 01:41:25'),(162,5,23,'2026-09-19 01:41:25'),(163,5,24,'2026-09-19 01:41:25'),(164,5,25,'2026-09-19 01:41:25'),(165,5,26,'2026-09-19 01:41:25'),(166,5,63,'2026-09-19 01:41:25'),(167,5,64,'2026-09-19 01:41:25'),(168,5,65,'2026-09-19 01:41:25'),(169,5,34,'2026-09-19 01:41:25'),(170,5,35,'2026-09-19 01:41:25'),(171,5,36,'2026-09-19 01:41:25'),(172,5,37,'2026-09-19 01:41:25'),(173,5,38,'2026-09-19 01:41:25'),(174,5,39,'2026-09-19 01:41:25'),(175,5,40,'2026-09-19 01:41:25'),(176,5,7,'2026-09-19 01:41:25'),(177,5,8,'2026-09-19 01:41:25'),(178,5,9,'2026-09-19 01:41:25'),(179,5,10,'2026-09-19 01:41:25'),(180,5,11,'2026-09-19 01:41:25'),(181,5,12,'2026-09-19 01:41:25');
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
INSERT INTO `roles` VALUES (1,'Guest','2026-09-19 01:41:25'),(2,'Member','2026-09-19 01:41:25'),(3,'Staff','2026-09-19 01:41:25'),(4,'Manager','2026-09-19 01:41:25'),(5,'Admin','2026-09-19 01:41:25');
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
  `price_multiplier` decimal(3,2) NOT NULL DEFAULT '1.00' COMMENT 'HĂ¡Â»â€¡ sĂ¡Â»â€˜ nhĂƒÂ¢n giĂƒÂ¡',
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
INSERT INTO `seat_types` VALUES (1,'Standard',1.00,'2026-09-19 01:41:25'),(2,'VIP',1.50,'2026-09-19 01:41:25'),(3,'Sweetbox',2.00,'2026-09-19 01:41:25');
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
  `number` int NOT NULL COMMENT 'SĂ¡Â»â€˜ ghĂ¡ÂºÂ¿ trong hĂƒÂ ng',
  `seat_type_id` int NOT NULL,
  `status` enum('Active','Broken','Inactive') COLLATE utf8mb4_unicode_ci DEFAULT 'Active' COMMENT 'Active: HoĂ¡ÂºÂ¡t Ă„â€˜Ă¡Â»â„¢ng, Broken: HĂ¡Â»Âng, Inactive: Khu vĂ¡Â»Â±c khĂƒÂ´ng ngĂ¡Â»â€œi',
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
INSERT INTO `seats` VALUES (1,1,'A',1,1,'Active','2026-09-19 01:41:25'),(2,1,'A',2,1,'Active','2026-09-19 01:41:25'),(3,1,'A',3,1,'Active','2026-09-19 01:41:25'),(4,1,'A',4,1,'Active','2026-09-19 01:41:25'),(5,1,'A',5,1,'Active','2026-09-19 01:41:25'),(6,1,'A',6,1,'Active','2026-09-19 01:41:25'),(7,1,'A',7,1,'Active','2026-09-19 01:41:25'),(8,1,'A',8,1,'Active','2026-09-19 01:41:25'),(9,1,'A',9,1,'Active','2026-09-19 01:41:25'),(10,1,'A',10,1,'Active','2026-09-19 01:41:25'),(11,1,'B',1,1,'Active','2026-09-19 01:41:25'),(12,1,'B',2,1,'Active','2026-09-19 01:41:25'),(13,1,'B',3,1,'Active','2026-09-19 01:41:25'),(14,1,'B',4,1,'Active','2026-09-19 01:41:25'),(15,1,'B',5,1,'Active','2026-09-19 01:41:25'),(16,1,'B',6,1,'Active','2026-09-19 01:41:25'),(17,1,'B',7,1,'Active','2026-09-19 01:41:25'),(18,1,'B',8,1,'Active','2026-09-19 01:41:25'),(19,1,'B',9,1,'Active','2026-09-19 01:41:25'),(20,1,'B',10,1,'Active','2026-09-19 01:41:25'),(21,1,'C',1,1,'Active','2026-09-19 01:41:25'),(22,1,'C',2,1,'Active','2026-09-19 01:41:25'),(23,1,'C',3,1,'Active','2026-09-19 01:41:25'),(24,1,'C',4,1,'Active','2026-09-19 01:41:25'),(25,1,'C',5,1,'Active','2026-09-19 01:41:25'),(26,1,'C',6,1,'Active','2026-09-19 01:41:25'),(27,1,'C',7,1,'Active','2026-09-19 01:41:25'),(28,1,'C',8,1,'Active','2026-09-19 01:41:25'),(29,1,'C',9,1,'Active','2026-09-19 01:41:25'),(30,1,'C',10,1,'Active','2026-09-19 01:41:25'),(31,1,'D',1,1,'Active','2026-09-19 01:41:25'),(32,1,'D',2,1,'Active','2026-09-19 01:41:25'),(33,1,'D',3,1,'Active','2026-09-19 01:41:25'),(34,1,'D',4,1,'Active','2026-09-19 01:41:25'),(35,1,'D',5,1,'Active','2026-09-19 01:41:25'),(36,1,'D',6,1,'Active','2026-09-19 01:41:25'),(37,1,'D',7,1,'Active','2026-09-19 01:41:25'),(38,1,'D',8,1,'Active','2026-09-19 01:41:25'),(39,1,'D',9,1,'Active','2026-09-19 01:41:25'),(40,1,'D',10,1,'Active','2026-09-19 01:41:25'),(41,1,'E',1,1,'Active','2026-09-19 01:41:25'),(42,1,'E',2,1,'Active','2026-09-19 01:41:25'),(43,1,'E',3,1,'Active','2026-09-19 01:41:25'),(44,1,'E',4,1,'Active','2026-09-19 01:41:25'),(45,1,'E',5,1,'Active','2026-09-19 01:41:25'),(46,1,'E',6,1,'Active','2026-09-19 01:41:25'),(47,1,'E',7,1,'Active','2026-09-19 01:41:25'),(48,1,'E',8,1,'Active','2026-09-19 01:41:25'),(49,1,'E',9,1,'Active','2026-09-19 01:41:25'),(50,1,'E',10,1,'Active','2026-09-19 01:41:25'),(51,1,'F',1,1,'Active','2026-09-19 01:41:25'),(52,1,'F',2,1,'Active','2026-09-19 01:41:25'),(53,1,'F',3,1,'Active','2026-09-19 01:41:25'),(54,1,'F',4,2,'Active','2026-09-19 01:41:25'),(55,1,'F',5,2,'Active','2026-09-19 01:41:25'),(56,1,'F',6,2,'Active','2026-09-19 01:41:25'),(57,1,'F',7,2,'Active','2026-09-19 01:41:25'),(58,1,'F',8,1,'Active','2026-09-19 01:41:25'),(59,1,'F',9,1,'Active','2026-09-19 01:41:25'),(60,1,'F',10,1,'Active','2026-09-19 01:41:25'),(61,1,'G',1,1,'Active','2026-09-19 01:41:25'),(62,1,'G',2,1,'Active','2026-09-19 01:41:25'),(63,1,'G',3,1,'Active','2026-09-19 01:41:25'),(64,1,'G',4,2,'Active','2026-09-19 01:41:25'),(65,1,'G',5,2,'Active','2026-09-19 01:41:25'),(66,1,'G',6,2,'Active','2026-09-19 01:41:25'),(67,1,'G',7,2,'Active','2026-09-19 01:41:25'),(68,1,'G',8,1,'Active','2026-09-19 01:41:25'),(69,1,'G',9,1,'Active','2026-09-19 01:41:25'),(70,1,'G',10,1,'Active','2026-09-19 01:41:25'),(71,1,'H',1,1,'Active','2026-09-19 01:41:25'),(72,1,'H',2,1,'Active','2026-09-19 01:41:25'),(73,1,'H',3,1,'Active','2026-09-19 01:41:25'),(74,1,'H',4,1,'Active','2026-09-19 01:41:25'),(75,1,'H',5,3,'Active','2026-09-19 01:41:25'),(76,1,'H',6,3,'Active','2026-09-19 01:41:25'),(77,1,'H',7,1,'Active','2026-09-19 01:41:25'),(78,1,'H',8,1,'Active','2026-09-19 01:41:25'),(79,1,'H',9,1,'Active','2026-09-19 01:41:25'),(80,1,'H',10,1,'Active','2026-09-19 01:41:25'),(81,1,'I',1,1,'Active','2026-09-19 01:41:25'),(82,1,'I',2,1,'Active','2026-09-19 01:41:25'),(83,1,'I',3,1,'Active','2026-09-19 01:41:25'),(84,1,'I',4,1,'Active','2026-09-19 01:41:25'),(85,1,'I',5,1,'Active','2026-09-19 01:41:25'),(86,1,'I',6,1,'Active','2026-09-19 01:41:25'),(87,1,'I',7,1,'Active','2026-09-19 01:41:25'),(88,1,'I',8,1,'Active','2026-09-19 01:41:25'),(89,1,'I',9,1,'Active','2026-09-19 01:41:25'),(90,1,'I',10,1,'Active','2026-09-19 01:41:25'),(91,1,'J',1,1,'Active','2026-09-19 01:41:25'),(92,1,'J',2,1,'Active','2026-09-19 01:41:25'),(93,1,'J',3,1,'Active','2026-09-19 01:41:25'),(94,1,'J',4,1,'Active','2026-09-19 01:41:25'),(95,1,'J',5,1,'Active','2026-09-19 01:41:25'),(96,1,'J',6,1,'Active','2026-09-19 01:41:25'),(97,1,'J',7,1,'Active','2026-09-19 01:41:25'),(98,1,'J',8,1,'Active','2026-09-19 01:41:25'),(99,1,'J',9,1,'Active','2026-09-19 01:41:25'),(100,1,'J',10,1,'Active','2026-09-19 01:41:25'),(101,1,'K',1,1,'Active','2026-09-19 01:41:25'),(102,1,'K',2,1,'Active','2026-09-19 01:41:25'),(103,1,'K',3,1,'Active','2026-09-19 01:41:25'),(104,1,'K',4,1,'Active','2026-09-19 01:41:25'),(105,1,'K',5,1,'Active','2026-09-19 01:41:25'),(106,1,'K',6,1,'Active','2026-09-19 01:41:25'),(107,1,'K',7,1,'Active','2026-09-19 01:41:25'),(108,1,'K',8,1,'Active','2026-09-19 01:41:25'),(109,1,'K',9,1,'Active','2026-09-19 01:41:25'),(110,1,'K',10,1,'Active','2026-09-19 01:41:25'),(111,1,'L',1,1,'Active','2026-09-19 01:41:25'),(112,1,'L',2,1,'Active','2026-09-19 01:41:25'),(113,1,'L',3,1,'Active','2026-09-19 01:41:25'),(114,1,'L',4,1,'Active','2026-09-19 01:41:25'),(115,1,'L',5,1,'Active','2026-09-19 01:41:25'),(116,1,'L',6,1,'Active','2026-09-19 01:41:25'),(117,1,'L',7,1,'Active','2026-09-19 01:41:25'),(118,1,'L',8,1,'Active','2026-09-19 01:41:25'),(119,1,'L',9,1,'Active','2026-09-19 01:41:25'),(120,1,'L',10,1,'Active','2026-09-19 01:41:25'),(128,2,'A',1,1,'Active','2026-09-19 01:41:25'),(129,2,'A',2,1,'Active','2026-09-19 01:41:25'),(130,2,'A',3,1,'Active','2026-09-19 01:41:25'),(131,2,'A',4,1,'Active','2026-09-19 01:41:25'),(132,2,'A',5,1,'Active','2026-09-19 01:41:25'),(133,2,'A',6,1,'Active','2026-09-19 01:41:25'),(134,2,'A',7,1,'Active','2026-09-19 01:41:25'),(135,2,'A',8,1,'Active','2026-09-19 01:41:25'),(136,2,'A',9,1,'Active','2026-09-19 01:41:25'),(137,2,'A',10,1,'Active','2026-09-19 01:41:25'),(138,2,'B',1,1,'Active','2026-09-19 01:41:25'),(139,2,'B',2,1,'Active','2026-09-19 01:41:25'),(140,2,'B',3,1,'Active','2026-09-19 01:41:25'),(141,2,'B',4,1,'Active','2026-09-19 01:41:25'),(142,2,'B',5,1,'Active','2026-09-19 01:41:25'),(143,2,'B',6,1,'Active','2026-09-19 01:41:25'),(144,2,'B',7,1,'Active','2026-09-19 01:41:25'),(145,2,'B',8,1,'Active','2026-09-19 01:41:25'),(146,2,'B',9,1,'Active','2026-09-19 01:41:25'),(147,2,'B',10,1,'Active','2026-09-19 01:41:25'),(148,2,'C',1,1,'Active','2026-09-19 01:41:25'),(149,2,'C',2,1,'Active','2026-09-19 01:41:25'),(150,2,'C',3,1,'Active','2026-09-19 01:41:25'),(151,2,'C',4,1,'Active','2026-09-19 01:41:25'),(152,2,'C',5,1,'Active','2026-09-19 01:41:25'),(153,2,'C',6,1,'Active','2026-09-19 01:41:25'),(154,2,'C',7,1,'Active','2026-09-19 01:41:25'),(155,2,'C',8,1,'Active','2026-09-19 01:41:25'),(156,2,'C',9,1,'Active','2026-09-19 01:41:25'),(157,2,'C',10,1,'Active','2026-09-19 01:41:25'),(158,2,'D',1,1,'Active','2026-09-19 01:41:25'),(159,2,'D',2,1,'Active','2026-09-19 01:41:25'),(160,2,'D',3,1,'Active','2026-09-19 01:41:25'),(161,2,'D',4,1,'Active','2026-09-19 01:41:25'),(162,2,'D',5,1,'Active','2026-09-19 01:41:25'),(163,2,'D',6,1,'Active','2026-09-19 01:41:25'),(164,2,'D',7,1,'Active','2026-09-19 01:41:25'),(165,2,'D',8,1,'Active','2026-09-19 01:41:25'),(166,2,'D',9,1,'Active','2026-09-19 01:41:25'),(167,2,'D',10,1,'Active','2026-09-19 01:41:25'),(168,2,'E',1,1,'Active','2026-09-19 01:41:25'),(169,2,'E',2,1,'Active','2026-09-19 01:41:25'),(170,2,'E',3,1,'Active','2026-09-19 01:41:25'),(171,2,'E',4,1,'Active','2026-09-19 01:41:25'),(172,2,'E',5,1,'Active','2026-09-19 01:41:25'),(173,2,'E',6,1,'Active','2026-09-19 01:41:25'),(174,2,'E',7,1,'Active','2026-09-19 01:41:25'),(175,2,'E',8,1,'Active','2026-09-19 01:41:25'),(176,2,'E',9,1,'Active','2026-09-19 01:41:25'),(177,2,'E',10,1,'Active','2026-09-19 01:41:25'),(178,2,'F',1,1,'Active','2026-09-19 01:41:25'),(179,2,'F',2,1,'Active','2026-09-19 01:41:25'),(180,2,'F',3,1,'Active','2026-09-19 01:41:25'),(181,2,'F',4,1,'Active','2026-09-19 01:41:25'),(182,2,'F',5,1,'Active','2026-09-19 01:41:25'),(183,2,'F',6,1,'Active','2026-09-19 01:41:25'),(184,2,'F',7,1,'Active','2026-09-19 01:41:25'),(185,2,'F',8,1,'Active','2026-09-19 01:41:25'),(186,2,'F',9,1,'Active','2026-09-19 01:41:25'),(187,2,'F',10,1,'Active','2026-09-19 01:41:25'),(188,2,'G',1,1,'Active','2026-09-19 01:41:25'),(189,2,'G',2,1,'Active','2026-09-19 01:41:25'),(190,2,'G',3,2,'Active','2026-09-19 01:41:25'),(191,2,'G',4,2,'Active','2026-09-19 01:41:25'),(192,2,'G',5,2,'Active','2026-09-19 01:41:25'),(193,2,'G',6,2,'Active','2026-09-19 01:41:25'),(194,2,'G',7,2,'Active','2026-09-19 01:41:25'),(195,2,'G',8,2,'Active','2026-09-19 01:41:25'),(196,2,'G',9,1,'Active','2026-09-19 01:41:25'),(197,2,'G',10,1,'Active','2026-09-19 01:41:25'),(198,2,'H',1,1,'Active','2026-09-19 01:41:25'),(199,2,'H',2,1,'Active','2026-09-19 01:41:25'),(200,2,'H',3,2,'Active','2026-09-19 01:41:25'),(201,2,'H',4,2,'Active','2026-09-19 01:41:25'),(202,2,'H',5,2,'Active','2026-09-19 01:41:25'),(203,2,'H',6,2,'Active','2026-09-19 01:41:25'),(204,2,'H',7,2,'Active','2026-09-19 01:41:25'),(205,2,'H',8,2,'Active','2026-09-19 01:41:25'),(206,2,'H',9,1,'Active','2026-09-19 01:41:25'),(207,2,'H',10,1,'Active','2026-09-19 01:41:25'),(208,2,'I',1,1,'Active','2026-09-19 01:41:25'),(209,2,'I',2,1,'Active','2026-09-19 01:41:25'),(210,2,'I',3,1,'Active','2026-09-19 01:41:25'),(211,2,'I',4,1,'Active','2026-09-19 01:41:25'),(212,2,'I',5,1,'Active','2026-09-19 01:41:25'),(213,2,'I',6,1,'Active','2026-09-19 01:41:25'),(214,2,'I',7,1,'Active','2026-09-19 01:41:25'),(215,2,'I',8,1,'Active','2026-09-19 01:41:25'),(216,2,'I',9,1,'Active','2026-09-19 01:41:25'),(217,2,'I',10,1,'Active','2026-09-19 01:41:25'),(218,2,'J',1,1,'Active','2026-09-19 01:41:25'),(219,2,'J',2,1,'Active','2026-09-19 01:41:25'),(220,2,'J',3,1,'Active','2026-09-19 01:41:25'),(221,2,'J',4,1,'Active','2026-09-19 01:41:25'),(222,2,'J',5,1,'Active','2026-09-19 01:41:25'),(223,2,'J',6,1,'Active','2026-09-19 01:41:25'),(224,2,'J',7,1,'Active','2026-09-19 01:41:25'),(225,2,'J',8,1,'Active','2026-09-19 01:41:25'),(226,2,'J',9,1,'Active','2026-09-19 01:41:25'),(227,2,'J',10,1,'Active','2026-09-19 01:41:25'),(228,2,'K',1,1,'Active','2026-09-19 01:41:25'),(229,2,'K',2,1,'Active','2026-09-19 01:41:25'),(230,2,'K',3,1,'Active','2026-09-19 01:41:25'),(231,2,'K',4,1,'Active','2026-09-19 01:41:25'),(232,2,'K',5,1,'Active','2026-09-19 01:41:25'),(233,2,'K',6,1,'Active','2026-09-19 01:41:25'),(234,2,'K',7,1,'Active','2026-09-19 01:41:25'),(235,2,'K',8,1,'Active','2026-09-19 01:41:25'),(236,2,'K',9,1,'Active','2026-09-19 01:41:25'),(237,2,'K',10,1,'Active','2026-09-19 01:41:25'),(238,2,'L',1,1,'Active','2026-09-19 01:41:25'),(239,2,'L',2,1,'Active','2026-09-19 01:41:25'),(240,2,'L',3,1,'Active','2026-09-19 01:41:25'),(241,2,'L',4,1,'Active','2026-09-19 01:41:25'),(242,2,'L',5,1,'Active','2026-09-19 01:41:25'),(243,2,'L',6,1,'Active','2026-09-19 01:41:25'),(244,2,'L',7,1,'Active','2026-09-19 01:41:25'),(245,2,'L',8,1,'Active','2026-09-19 01:41:25'),(246,2,'L',9,1,'Active','2026-09-19 01:41:25'),(247,2,'L',10,1,'Active','2026-09-19 01:41:25'),(255,3,'A',1,1,'Active','2026-09-19 01:41:25'),(256,3,'A',2,1,'Active','2026-09-19 01:41:25'),(257,3,'A',3,1,'Active','2026-09-19 01:41:25'),(258,3,'A',4,1,'Active','2026-09-19 01:41:25'),(259,3,'A',5,1,'Active','2026-09-19 01:41:25'),(260,3,'A',6,1,'Active','2026-09-19 01:41:25'),(261,3,'A',7,1,'Active','2026-09-19 01:41:25'),(262,3,'A',8,1,'Active','2026-09-19 01:41:25'),(263,3,'A',9,1,'Active','2026-09-19 01:41:25'),(264,3,'A',10,1,'Active','2026-09-19 01:41:25'),(265,3,'B',1,1,'Active','2026-09-19 01:41:25'),(266,3,'B',2,1,'Active','2026-09-19 01:41:25'),(267,3,'B',3,1,'Active','2026-09-19 01:41:25'),(268,3,'B',4,1,'Active','2026-09-19 01:41:25'),(269,3,'B',5,1,'Active','2026-09-19 01:41:25'),(270,3,'B',6,1,'Active','2026-09-19 01:41:25'),(271,3,'B',7,1,'Active','2026-09-19 01:41:25'),(272,3,'B',8,1,'Active','2026-09-19 01:41:25'),(273,3,'B',9,1,'Active','2026-09-19 01:41:25'),(274,3,'B',10,1,'Active','2026-09-19 01:41:25'),(275,3,'C',1,1,'Active','2026-09-19 01:41:25'),(276,3,'C',2,1,'Active','2026-09-19 01:41:25'),(277,3,'C',3,1,'Active','2026-09-19 01:41:25'),(278,3,'C',4,1,'Active','2026-09-19 01:41:25'),(279,3,'C',5,1,'Active','2026-09-19 01:41:25'),(280,3,'C',6,1,'Active','2026-09-19 01:41:25'),(281,3,'C',7,1,'Active','2026-09-19 01:41:25'),(282,3,'C',8,1,'Active','2026-09-19 01:41:25'),(283,3,'C',9,1,'Active','2026-09-19 01:41:25'),(284,3,'C',10,1,'Active','2026-09-19 01:41:25'),(285,3,'D',1,1,'Active','2026-09-19 01:41:25'),(286,3,'D',2,1,'Active','2026-09-19 01:41:25'),(287,3,'D',3,1,'Active','2026-09-19 01:41:25'),(288,3,'D',4,1,'Active','2026-09-19 01:41:25'),(289,3,'D',5,1,'Active','2026-09-19 01:41:25'),(290,3,'D',6,1,'Active','2026-09-19 01:41:25'),(291,3,'D',7,1,'Active','2026-09-19 01:41:25'),(292,3,'D',8,1,'Active','2026-09-19 01:41:25'),(293,3,'D',9,1,'Active','2026-09-19 01:41:25'),(294,3,'D',10,1,'Active','2026-09-19 01:41:25'),(295,3,'E',1,1,'Active','2026-09-19 01:41:25'),(296,3,'E',2,1,'Active','2026-09-19 01:41:25'),(297,3,'E',3,1,'Active','2026-09-19 01:41:25'),(298,3,'E',4,1,'Active','2026-09-19 01:41:25'),(299,3,'E',5,1,'Active','2026-09-19 01:41:25'),(300,3,'E',6,1,'Active','2026-09-19 01:41:25'),(301,3,'E',7,1,'Active','2026-09-19 01:41:25'),(302,3,'E',8,1,'Active','2026-09-19 01:41:25'),(303,3,'E',9,1,'Active','2026-09-19 01:41:25'),(304,3,'E',10,1,'Active','2026-09-19 01:41:25'),(305,3,'F',1,1,'Active','2026-09-19 01:41:25'),(306,3,'F',2,1,'Active','2026-09-19 01:41:25'),(307,3,'F',3,1,'Active','2026-09-19 01:41:25'),(308,3,'F',4,1,'Active','2026-09-19 01:41:25'),(309,3,'F',5,1,'Active','2026-09-19 01:41:25'),(310,3,'F',6,1,'Active','2026-09-19 01:41:25'),(311,3,'F',7,1,'Active','2026-09-19 01:41:25'),(312,3,'F',8,1,'Active','2026-09-19 01:41:25'),(313,3,'F',9,1,'Active','2026-09-19 01:41:25'),(314,3,'F',10,1,'Active','2026-09-19 01:41:25'),(315,3,'G',1,1,'Active','2026-09-19 01:41:25'),(316,3,'G',2,1,'Active','2026-09-19 01:41:25'),(317,3,'G',3,1,'Active','2026-09-19 01:41:25'),(318,3,'G',4,1,'Active','2026-09-19 01:41:25'),(319,3,'G',5,1,'Active','2026-09-19 01:41:25'),(320,3,'G',6,1,'Active','2026-09-19 01:41:25'),(321,3,'G',7,1,'Active','2026-09-19 01:41:25'),(322,3,'G',8,1,'Active','2026-09-19 01:41:25'),(323,3,'G',9,1,'Active','2026-09-19 01:41:25'),(324,3,'G',10,1,'Active','2026-09-19 01:41:25'),(325,3,'H',1,1,'Active','2026-09-19 01:41:25'),(326,3,'H',2,1,'Active','2026-09-19 01:41:25'),(327,3,'H',3,2,'Active','2026-09-19 01:41:25'),(328,3,'H',4,2,'Active','2026-09-19 01:41:25'),(329,3,'H',5,2,'Active','2026-09-19 01:41:25'),(330,3,'H',6,2,'Active','2026-09-19 01:41:25'),(331,3,'H',7,2,'Active','2026-09-19 01:41:25'),(332,3,'H',8,2,'Active','2026-09-19 01:41:25'),(333,3,'H',9,1,'Active','2026-09-19 01:41:25'),(334,3,'H',10,1,'Active','2026-09-19 01:41:25'),(335,3,'I',1,1,'Active','2026-09-19 01:41:25'),(336,3,'I',2,1,'Active','2026-09-19 01:41:25'),(337,3,'I',3,2,'Active','2026-09-19 01:41:25'),(338,3,'I',4,2,'Active','2026-09-19 01:41:25'),(339,3,'I',5,2,'Active','2026-09-19 01:41:25'),(340,3,'I',6,2,'Active','2026-09-19 01:41:25'),(341,3,'I',7,2,'Active','2026-09-19 01:41:25'),(342,3,'I',8,2,'Active','2026-09-19 01:41:25'),(343,3,'I',9,1,'Active','2026-09-19 01:41:25'),(344,3,'I',10,1,'Active','2026-09-19 01:41:25'),(345,3,'J',1,1,'Active','2026-09-19 01:41:25'),(346,3,'J',2,1,'Active','2026-09-19 01:41:25'),(347,3,'J',3,2,'Active','2026-09-19 01:41:25'),(348,3,'J',4,2,'Active','2026-09-19 01:41:25'),(349,3,'J',5,2,'Active','2026-09-19 01:41:25'),(350,3,'J',6,2,'Active','2026-09-19 01:41:25'),(351,3,'J',7,2,'Active','2026-09-19 01:41:25'),(352,3,'J',8,2,'Active','2026-09-19 01:41:25'),(353,3,'J',9,1,'Active','2026-09-19 01:41:25'),(354,3,'J',10,1,'Active','2026-09-19 01:41:25'),(355,3,'K',1,1,'Active','2026-09-19 01:41:25'),(356,3,'K',2,1,'Active','2026-09-19 01:41:25'),(357,3,'K',3,2,'Active','2026-09-19 01:41:25'),(358,3,'K',4,2,'Active','2026-09-19 01:41:25'),(359,3,'K',5,2,'Active','2026-09-19 01:41:25'),(360,3,'K',6,2,'Active','2026-09-19 01:41:25'),(361,3,'K',7,2,'Active','2026-09-19 01:41:25'),(362,3,'K',8,2,'Active','2026-09-19 01:41:25'),(363,3,'K',9,1,'Active','2026-09-19 01:41:25'),(364,3,'K',10,1,'Active','2026-09-19 01:41:25'),(365,3,'L',1,1,'Active','2026-09-19 01:41:25'),(366,3,'L',2,1,'Active','2026-09-19 01:41:25'),(367,3,'L',3,1,'Active','2026-09-19 01:41:25'),(368,3,'L',4,1,'Active','2026-09-19 01:41:25'),(369,3,'L',5,1,'Active','2026-09-19 01:41:25'),(370,3,'L',6,1,'Active','2026-09-19 01:41:25'),(371,3,'L',7,1,'Active','2026-09-19 01:41:25'),(372,3,'L',8,1,'Active','2026-09-19 01:41:25'),(373,3,'L',9,1,'Active','2026-09-19 01:41:25'),(374,3,'L',10,1,'Active','2026-09-19 01:41:25'),(375,3,'M',1,1,'Active','2026-09-19 01:41:25'),(376,3,'M',2,1,'Active','2026-09-19 01:41:25'),(377,3,'M',3,1,'Active','2026-09-19 01:41:25'),(378,3,'M',4,1,'Active','2026-09-19 01:41:25'),(379,3,'M',5,1,'Active','2026-09-19 01:41:25'),(380,3,'M',6,1,'Active','2026-09-19 01:41:25'),(381,3,'M',7,1,'Active','2026-09-19 01:41:25'),(382,3,'M',8,1,'Active','2026-09-19 01:41:25'),(383,3,'M',9,1,'Active','2026-09-19 01:41:25'),(384,3,'M',10,1,'Active','2026-09-19 01:41:25'),(385,3,'N',1,1,'Active','2026-09-19 01:41:25'),(386,3,'N',2,1,'Active','2026-09-19 01:41:25'),(387,3,'N',3,1,'Active','2026-09-19 01:41:25'),(388,3,'N',4,1,'Active','2026-09-19 01:41:25'),(389,3,'N',5,1,'Active','2026-09-19 01:41:25'),(390,3,'N',6,1,'Active','2026-09-19 01:41:25'),(391,3,'N',7,1,'Active','2026-09-19 01:41:25'),(392,3,'N',8,1,'Active','2026-09-19 01:41:25'),(393,3,'N',9,1,'Active','2026-09-19 01:41:25'),(394,3,'N',10,1,'Active','2026-09-19 01:41:25'),(395,3,'O',1,1,'Active','2026-09-19 01:41:25'),(396,3,'O',2,1,'Active','2026-09-19 01:41:25'),(397,3,'O',3,1,'Active','2026-09-19 01:41:25'),(398,3,'O',4,1,'Active','2026-09-19 01:41:25'),(399,3,'O',5,1,'Active','2026-09-19 01:41:25'),(400,3,'O',6,1,'Active','2026-09-19 01:41:25'),(401,3,'O',7,1,'Active','2026-09-19 01:41:25'),(402,3,'O',8,1,'Active','2026-09-19 01:41:25'),(403,3,'O',9,1,'Active','2026-09-19 01:41:25'),(404,3,'O',10,1,'Active','2026-09-19 01:41:25'),(510,4,'A',1,1,'Active','2026-09-19 01:41:25'),(511,4,'A',2,1,'Active','2026-09-19 01:41:25'),(512,4,'A',3,1,'Active','2026-09-19 01:41:25'),(513,4,'A',4,1,'Active','2026-09-19 01:41:25'),(514,4,'A',5,1,'Active','2026-09-19 01:41:25'),(515,4,'A',6,1,'Active','2026-09-19 01:41:25'),(516,4,'A',7,1,'Active','2026-09-19 01:41:25'),(517,4,'A',8,1,'Active','2026-09-19 01:41:25'),(518,4,'A',9,1,'Active','2026-09-19 01:41:25'),(519,4,'A',10,1,'Active','2026-09-19 01:41:25'),(520,4,'B',1,1,'Active','2026-09-19 01:41:25'),(521,4,'B',2,1,'Active','2026-09-19 01:41:25'),(522,4,'B',3,1,'Active','2026-09-19 01:41:25'),(523,4,'B',4,1,'Active','2026-09-19 01:41:25'),(524,4,'B',5,1,'Active','2026-09-19 01:41:25'),(525,4,'B',6,1,'Active','2026-09-19 01:41:25'),(526,4,'B',7,1,'Active','2026-09-19 01:41:25'),(527,4,'B',8,1,'Active','2026-09-19 01:41:25'),(528,4,'B',9,1,'Active','2026-09-19 01:41:25'),(529,4,'B',10,1,'Active','2026-09-19 01:41:25'),(530,4,'C',1,1,'Active','2026-09-19 01:41:25'),(531,4,'C',2,1,'Active','2026-09-19 01:41:25'),(532,4,'C',3,1,'Active','2026-09-19 01:41:25'),(533,4,'C',4,1,'Active','2026-09-19 01:41:25'),(534,4,'C',5,1,'Active','2026-09-19 01:41:25'),(535,4,'C',6,1,'Active','2026-09-19 01:41:25'),(536,4,'C',7,1,'Active','2026-09-19 01:41:25'),(537,4,'C',8,1,'Active','2026-09-19 01:41:25'),(538,4,'C',9,1,'Active','2026-09-19 01:41:25'),(539,4,'C',10,1,'Active','2026-09-19 01:41:25'),(540,4,'D',1,1,'Active','2026-09-19 01:41:25'),(541,4,'D',2,1,'Active','2026-09-19 01:41:25'),(542,4,'D',3,1,'Active','2026-09-19 01:41:25'),(543,4,'D',4,1,'Active','2026-09-19 01:41:25'),(544,4,'D',5,1,'Active','2026-09-19 01:41:25'),(545,4,'D',6,1,'Active','2026-09-19 01:41:25'),(546,4,'D',7,1,'Active','2026-09-19 01:41:25'),(547,4,'D',8,1,'Active','2026-09-19 01:41:25'),(548,4,'D',9,1,'Active','2026-09-19 01:41:25'),(549,4,'D',10,1,'Active','2026-09-19 01:41:25'),(550,4,'E',1,1,'Active','2026-09-19 01:41:25'),(551,4,'E',2,1,'Active','2026-09-19 01:41:25'),(552,4,'E',3,1,'Active','2026-09-19 01:41:25'),(553,4,'E',4,2,'Active','2026-09-19 01:41:25'),(554,4,'E',5,2,'Active','2026-09-19 01:41:25'),(555,4,'E',6,2,'Active','2026-09-19 01:41:25'),(556,4,'E',7,2,'Active','2026-09-19 01:41:25'),(557,4,'E',8,1,'Active','2026-09-19 01:41:25'),(558,4,'E',9,1,'Active','2026-09-19 01:41:25'),(559,4,'E',10,1,'Active','2026-09-19 01:41:25'),(560,4,'F',1,1,'Active','2026-09-19 01:41:25'),(561,4,'F',2,1,'Active','2026-09-19 01:41:25'),(562,4,'F',3,1,'Active','2026-09-19 01:41:25'),(563,4,'F',4,2,'Active','2026-09-19 01:41:25'),(564,4,'F',5,2,'Active','2026-09-19 01:41:25'),(565,4,'F',6,2,'Active','2026-09-19 01:41:25'),(566,4,'F',7,2,'Active','2026-09-19 01:41:25'),(567,4,'F',8,1,'Active','2026-09-19 01:41:25'),(568,4,'F',9,1,'Active','2026-09-19 01:41:25'),(569,4,'F',10,1,'Active','2026-09-19 01:41:25'),(570,4,'G',1,1,'Active','2026-09-19 01:41:25'),(571,4,'G',2,1,'Active','2026-09-19 01:41:25'),(572,4,'G',3,1,'Active','2026-09-19 01:41:25'),(573,4,'G',4,2,'Active','2026-09-19 01:41:25'),(574,4,'G',5,2,'Active','2026-09-19 01:41:25'),(575,4,'G',6,2,'Active','2026-09-19 01:41:25'),(576,4,'G',7,2,'Active','2026-09-19 01:41:25'),(577,4,'G',8,1,'Active','2026-09-19 01:41:25'),(578,4,'G',9,1,'Active','2026-09-19 01:41:25'),(579,4,'G',10,1,'Active','2026-09-19 01:41:25'),(580,4,'H',1,1,'Active','2026-09-19 01:41:25'),(581,4,'H',2,1,'Active','2026-09-19 01:41:25'),(582,4,'H',3,1,'Active','2026-09-19 01:41:25'),(583,4,'H',4,1,'Active','2026-09-19 01:41:25'),(584,4,'H',5,1,'Active','2026-09-19 01:41:25'),(585,4,'H',6,1,'Active','2026-09-19 01:41:25'),(586,4,'H',7,1,'Active','2026-09-19 01:41:25'),(587,4,'H',8,1,'Active','2026-09-19 01:41:25'),(588,4,'H',9,1,'Active','2026-09-19 01:41:25'),(589,4,'H',10,1,'Active','2026-09-19 01:41:25'),(590,4,'I',1,1,'Active','2026-09-19 01:41:25'),(591,4,'I',2,1,'Active','2026-09-19 01:41:25'),(592,4,'I',3,1,'Active','2026-09-19 01:41:25'),(593,4,'I',4,1,'Active','2026-09-19 01:41:25'),(594,4,'I',5,1,'Active','2026-09-19 01:41:25'),(595,4,'I',6,1,'Active','2026-09-19 01:41:25'),(596,4,'I',7,1,'Active','2026-09-19 01:41:25'),(597,4,'I',8,1,'Active','2026-09-19 01:41:25'),(598,4,'I',9,1,'Active','2026-09-19 01:41:25'),(599,4,'I',10,1,'Active','2026-09-19 01:41:25'),(600,4,'J',1,1,'Active','2026-09-19 01:41:25'),(601,4,'J',2,1,'Active','2026-09-19 01:41:25'),(602,4,'J',3,1,'Active','2026-09-19 01:41:25'),(603,4,'J',4,1,'Active','2026-09-19 01:41:25'),(604,4,'J',5,1,'Active','2026-09-19 01:41:25'),(605,4,'J',6,1,'Active','2026-09-19 01:41:25'),(606,4,'J',7,1,'Active','2026-09-19 01:41:25'),(607,4,'J',8,1,'Active','2026-09-19 01:41:25'),(608,4,'J',9,1,'Active','2026-09-19 01:41:25'),(609,4,'J',10,1,'Active','2026-09-19 01:41:25'),(637,5,'A',1,1,'Active','2026-09-19 01:41:25'),(638,5,'A',2,1,'Active','2026-09-19 01:41:25'),(639,5,'A',3,1,'Active','2026-09-19 01:41:25'),(640,5,'A',4,1,'Active','2026-09-19 01:41:25'),(641,5,'A',5,1,'Active','2026-09-19 01:41:25'),(642,5,'A',6,1,'Active','2026-09-19 01:41:25'),(643,5,'A',7,1,'Active','2026-09-19 01:41:25'),(644,5,'A',8,1,'Active','2026-09-19 01:41:25'),(645,5,'A',9,1,'Active','2026-09-19 01:41:25'),(646,5,'A',10,1,'Active','2026-09-19 01:41:25'),(647,5,'B',1,1,'Active','2026-09-19 01:41:25'),(648,5,'B',2,1,'Active','2026-09-19 01:41:25'),(649,5,'B',3,1,'Active','2026-09-19 01:41:25'),(650,5,'B',4,1,'Active','2026-09-19 01:41:25'),(651,5,'B',5,1,'Active','2026-09-19 01:41:25'),(652,5,'B',6,1,'Active','2026-09-19 01:41:25'),(653,5,'B',7,1,'Active','2026-09-19 01:41:25'),(654,5,'B',8,1,'Active','2026-09-19 01:41:25'),(655,5,'B',9,1,'Active','2026-09-19 01:41:25'),(656,5,'B',10,1,'Active','2026-09-19 01:41:25'),(657,5,'C',1,1,'Active','2026-09-19 01:41:25'),(658,5,'C',2,1,'Active','2026-09-19 01:41:25'),(659,5,'C',3,1,'Active','2026-09-19 01:41:25'),(660,5,'C',4,1,'Active','2026-09-19 01:41:25'),(661,5,'C',5,1,'Active','2026-09-19 01:41:25'),(662,5,'C',6,1,'Active','2026-09-19 01:41:25'),(663,5,'C',7,1,'Active','2026-09-19 01:41:25'),(664,5,'C',8,1,'Active','2026-09-19 01:41:25'),(665,5,'C',9,1,'Active','2026-09-19 01:41:25'),(666,5,'C',10,1,'Active','2026-09-19 01:41:25'),(667,5,'D',1,1,'Active','2026-09-19 01:41:25'),(668,5,'D',2,1,'Active','2026-09-19 01:41:25'),(669,5,'D',3,1,'Active','2026-09-19 01:41:25'),(670,5,'D',4,1,'Active','2026-09-19 01:41:25'),(671,5,'D',5,1,'Active','2026-09-19 01:41:25'),(672,5,'D',6,1,'Active','2026-09-19 01:41:25'),(673,5,'D',7,1,'Active','2026-09-19 01:41:25'),(674,5,'D',8,1,'Active','2026-09-19 01:41:25'),(675,5,'D',9,1,'Active','2026-09-19 01:41:25'),(676,5,'D',10,1,'Active','2026-09-19 01:41:25'),(677,5,'E',1,1,'Active','2026-09-19 01:41:25'),(678,5,'E',2,1,'Active','2026-09-19 01:41:25'),(679,5,'E',3,2,'Active','2026-09-19 01:41:25'),(680,5,'E',4,2,'Active','2026-09-19 01:41:25'),(681,5,'E',5,2,'Active','2026-09-19 01:41:25'),(682,5,'E',6,2,'Active','2026-09-19 01:41:25'),(683,5,'E',7,2,'Active','2026-09-19 01:41:25'),(684,5,'E',8,2,'Active','2026-09-19 01:41:25'),(685,5,'E',9,1,'Active','2026-09-19 01:41:25'),(686,5,'E',10,1,'Active','2026-09-19 01:41:25'),(687,5,'F',1,1,'Active','2026-09-19 01:41:25'),(688,5,'F',2,1,'Active','2026-09-19 01:41:25'),(689,5,'F',3,2,'Active','2026-09-19 01:41:25'),(690,5,'F',4,2,'Active','2026-09-19 01:41:25'),(691,5,'F',5,2,'Active','2026-09-19 01:41:25'),(692,5,'F',6,2,'Active','2026-09-19 01:41:25'),(693,5,'F',7,2,'Active','2026-09-19 01:41:25'),(694,5,'F',8,2,'Active','2026-09-19 01:41:25'),(695,5,'F',9,1,'Active','2026-09-19 01:41:25'),(696,5,'F',10,1,'Active','2026-09-19 01:41:25'),(697,5,'G',1,1,'Active','2026-09-19 01:41:25'),(698,5,'G',2,1,'Active','2026-09-19 01:41:25'),(699,5,'G',3,1,'Active','2026-09-19 01:41:25'),(700,5,'G',4,1,'Active','2026-09-19 01:41:25'),(701,5,'G',5,1,'Active','2026-09-19 01:41:25'),(702,5,'G',6,1,'Active','2026-09-19 01:41:25'),(703,5,'G',7,1,'Active','2026-09-19 01:41:25'),(704,5,'G',8,1,'Active','2026-09-19 01:41:25'),(705,5,'G',9,1,'Active','2026-09-19 01:41:25'),(706,5,'G',10,1,'Active','2026-09-19 01:41:25'),(707,5,'H',1,1,'Active','2026-09-19 01:41:25'),(708,5,'H',2,1,'Active','2026-09-19 01:41:25'),(709,5,'H',3,1,'Active','2026-09-19 01:41:25'),(710,5,'H',4,1,'Active','2026-09-19 01:41:25'),(711,5,'H',5,1,'Active','2026-09-19 01:41:25'),(712,5,'H',6,1,'Active','2026-09-19 01:41:25'),(713,5,'H',7,1,'Active','2026-09-19 01:41:25'),(714,5,'H',8,1,'Active','2026-09-19 01:41:25'),(715,5,'H',9,1,'Active','2026-09-19 01:41:25'),(716,5,'H',10,1,'Active','2026-09-19 01:41:25'),(764,6,'A',1,1,'Active','2026-09-19 01:41:25'),(765,6,'A',2,1,'Active','2026-09-19 01:41:25'),(766,6,'A',3,1,'Active','2026-09-19 01:41:25'),(767,6,'A',4,1,'Active','2026-09-19 01:41:25'),(768,6,'A',5,1,'Active','2026-09-19 01:41:25'),(769,6,'A',6,1,'Active','2026-09-19 01:41:25'),(770,6,'A',7,1,'Active','2026-09-19 01:41:25'),(771,6,'A',8,1,'Active','2026-09-19 01:41:25'),(772,6,'A',9,1,'Active','2026-09-19 01:41:25'),(773,6,'A',10,1,'Active','2026-09-19 01:41:25'),(774,6,'B',1,1,'Active','2026-09-19 01:41:25'),(775,6,'B',2,1,'Active','2026-09-19 01:41:25'),(776,6,'B',3,1,'Active','2026-09-19 01:41:25'),(777,6,'B',4,1,'Active','2026-09-19 01:41:25'),(778,6,'B',5,1,'Active','2026-09-19 01:41:25'),(779,6,'B',6,1,'Active','2026-09-19 01:41:25'),(780,6,'B',7,1,'Active','2026-09-19 01:41:25'),(781,6,'B',8,1,'Active','2026-09-19 01:41:25'),(782,6,'B',9,1,'Active','2026-09-19 01:41:25'),(783,6,'B',10,1,'Active','2026-09-19 01:41:25'),(784,6,'C',1,1,'Active','2026-09-19 01:41:25'),(785,6,'C',2,1,'Active','2026-09-19 01:41:25'),(786,6,'C',3,1,'Active','2026-09-19 01:41:25'),(787,6,'C',4,1,'Active','2026-09-19 01:41:25'),(788,6,'C',5,1,'Active','2026-09-19 01:41:25'),(789,6,'C',6,1,'Active','2026-09-19 01:41:25'),(790,6,'C',7,1,'Active','2026-09-19 01:41:25'),(791,6,'C',8,1,'Active','2026-09-19 01:41:25'),(792,6,'C',9,1,'Active','2026-09-19 01:41:25'),(793,6,'C',10,1,'Active','2026-09-19 01:41:25'),(794,6,'D',1,1,'Active','2026-09-19 01:41:25'),(795,6,'D',2,1,'Active','2026-09-19 01:41:25'),(796,6,'D',3,1,'Active','2026-09-19 01:41:25'),(797,6,'D',4,1,'Active','2026-09-19 01:41:25'),(798,6,'D',5,1,'Active','2026-09-19 01:41:25'),(799,6,'D',6,1,'Active','2026-09-19 01:41:25'),(800,6,'D',7,1,'Active','2026-09-19 01:41:25'),(801,6,'D',8,1,'Active','2026-09-19 01:41:25'),(802,6,'D',9,1,'Active','2026-09-19 01:41:25'),(803,6,'D',10,1,'Active','2026-09-19 01:41:25'),(804,6,'E',1,1,'Active','2026-09-19 01:41:25'),(805,6,'E',2,1,'Active','2026-09-19 01:41:25'),(806,6,'E',3,1,'Active','2026-09-19 01:41:25'),(807,6,'E',4,1,'Active','2026-09-19 01:41:25'),(808,6,'E',5,1,'Active','2026-09-19 01:41:25'),(809,6,'E',6,1,'Active','2026-09-19 01:41:25'),(810,6,'E',7,1,'Active','2026-09-19 01:41:25'),(811,6,'E',8,1,'Active','2026-09-19 01:41:25'),(812,6,'E',9,1,'Active','2026-09-19 01:41:25'),(813,6,'E',10,1,'Active','2026-09-19 01:41:25'),(814,6,'F',1,1,'Active','2026-09-19 01:41:25'),(815,6,'F',2,1,'Active','2026-09-19 01:41:25'),(816,6,'F',3,1,'Active','2026-09-19 01:41:25'),(817,6,'F',4,2,'Active','2026-09-19 01:41:25'),(818,6,'F',5,2,'Active','2026-09-19 01:41:25'),(819,6,'F',6,2,'Active','2026-09-19 01:41:25'),(820,6,'F',7,2,'Active','2026-09-19 01:41:25'),(821,6,'F',8,1,'Active','2026-09-19 01:41:25'),(822,6,'F',9,1,'Active','2026-09-19 01:41:25'),(823,6,'F',10,1,'Active','2026-09-19 01:41:25'),(824,6,'G',1,1,'Active','2026-09-19 01:41:25'),(825,6,'G',2,1,'Active','2026-09-19 01:41:25'),(826,6,'G',3,1,'Active','2026-09-19 01:41:25'),(827,6,'G',4,2,'Active','2026-09-19 01:41:25'),(828,6,'G',5,2,'Active','2026-09-19 01:41:25'),(829,6,'G',6,2,'Active','2026-09-19 01:41:25'),(830,6,'G',7,2,'Active','2026-09-19 01:41:25'),(831,6,'G',8,1,'Active','2026-09-19 01:41:25'),(832,6,'G',9,1,'Active','2026-09-19 01:41:25'),(833,6,'G',10,1,'Active','2026-09-19 01:41:25'),(834,6,'H',1,1,'Active','2026-09-19 01:41:25'),(835,6,'H',2,1,'Active','2026-09-19 01:41:25'),(836,6,'H',3,1,'Active','2026-09-19 01:41:25'),(837,6,'H',4,2,'Active','2026-09-19 01:41:25'),(838,6,'H',5,2,'Active','2026-09-19 01:41:25'),(839,6,'H',6,2,'Active','2026-09-19 01:41:25'),(840,6,'H',7,2,'Active','2026-09-19 01:41:25'),(841,6,'H',8,1,'Active','2026-09-19 01:41:25'),(842,6,'H',9,1,'Active','2026-09-19 01:41:25'),(843,6,'H',10,1,'Active','2026-09-19 01:41:25'),(844,6,'I',1,1,'Active','2026-09-19 01:41:25'),(845,6,'I',2,1,'Active','2026-09-19 01:41:25'),(846,6,'I',3,1,'Active','2026-09-19 01:41:25'),(847,6,'I',4,1,'Active','2026-09-19 01:41:25'),(848,6,'I',5,3,'Active','2026-09-19 01:41:25'),(849,6,'I',6,3,'Active','2026-09-19 01:41:25'),(850,6,'I',7,1,'Active','2026-09-19 01:41:25'),(851,6,'I',8,1,'Active','2026-09-19 01:41:25'),(852,6,'I',9,1,'Active','2026-09-19 01:41:25'),(853,6,'I',10,1,'Active','2026-09-19 01:41:25'),(854,6,'J',1,1,'Active','2026-09-19 01:41:25'),(855,6,'J',2,1,'Active','2026-09-19 01:41:25'),(856,6,'J',3,1,'Active','2026-09-19 01:41:25'),(857,6,'J',4,1,'Active','2026-09-19 01:41:25'),(858,6,'J',5,1,'Active','2026-09-19 01:41:25'),(859,6,'J',6,1,'Active','2026-09-19 01:41:25'),(860,6,'J',7,1,'Active','2026-09-19 01:41:25'),(861,6,'J',8,1,'Active','2026-09-19 01:41:25'),(862,6,'J',9,1,'Active','2026-09-19 01:41:25'),(863,6,'J',10,1,'Active','2026-09-19 01:41:25'),(864,6,'K',1,1,'Active','2026-09-19 01:41:25'),(865,6,'K',2,1,'Active','2026-09-19 01:41:25'),(866,6,'K',3,1,'Active','2026-09-19 01:41:25'),(867,6,'K',4,1,'Active','2026-09-19 01:41:25'),(868,6,'K',5,1,'Active','2026-09-19 01:41:25'),(869,6,'K',6,1,'Active','2026-09-19 01:41:25'),(870,6,'K',7,1,'Active','2026-09-19 01:41:25'),(871,6,'K',8,1,'Active','2026-09-19 01:41:25'),(872,6,'K',9,1,'Active','2026-09-19 01:41:25'),(873,6,'K',10,1,'Active','2026-09-19 01:41:25'),(874,6,'L',1,1,'Active','2026-09-19 01:41:25'),(875,6,'L',2,1,'Active','2026-09-19 01:41:25'),(876,6,'L',3,1,'Active','2026-09-19 01:41:25'),(877,6,'L',4,1,'Active','2026-09-19 01:41:25'),(878,6,'L',5,1,'Active','2026-09-19 01:41:25'),(879,6,'L',6,1,'Active','2026-09-19 01:41:25'),(880,6,'L',7,1,'Active','2026-09-19 01:41:25'),(881,6,'L',8,1,'Active','2026-09-19 01:41:25'),(882,6,'L',9,1,'Active','2026-09-19 01:41:25'),(883,6,'L',10,1,'Active','2026-09-19 01:41:25');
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
  `end_time` datetime NOT NULL COMMENT 'ThĂ¡Â»Âi gian kĂ¡ÂºÂ¿t thĂƒÂºc (start_time + duration + cleanup)',
  `base_price` decimal(10,2) NOT NULL DEFAULT '90000.00' COMMENT 'GiĂƒÂ¡ vĂƒÂ© cĂ†Â¡ sĂ¡Â»Å¸',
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
INSERT INTO `showtimes` VALUES (1,1,1,'2026-02-23 10:00:00','2026-02-23 12:15:00',90000.00,'2026-09-19 01:41:25'),(2,1,1,'2026-02-23 14:30:00','2026-02-23 16:45:00',90000.00,'2026-09-19 01:41:25'),(3,1,1,'2026-02-23 19:00:00','2026-02-23 21:15:00',90000.00,'2026-09-19 01:41:25'),(4,1,1,'2026-02-23 21:30:00','2026-02-23 23:45:00',90000.00,'2026-09-19 01:41:25'),(5,3,1,'2026-02-23 09:00:00','2026-02-23 10:35:00',90000.00,'2026-09-19 01:41:25'),(6,3,1,'2026-02-23 13:00:00','2026-02-23 14:35:00',90000.00,'2026-09-19 01:41:25'),(7,3,1,'2026-02-23 17:00:00','2026-02-23 18:35:00',90000.00,'2026-09-19 01:41:25'),(8,1,1,'2026-02-24 10:30:00','2026-02-24 12:45:00',90000.00,'2026-09-19 01:41:25'),(9,1,1,'2026-02-24 15:00:00','2026-02-24 17:15:00',90000.00,'2026-09-19 01:41:25'),(10,1,1,'2026-02-24 20:00:00','2026-02-24 22:15:00',90000.00,'2026-09-19 01:41:25'),(11,2,1,'2026-02-24 09:00:00','2026-02-24 10:50:00',90000.00,'2026-09-19 01:41:25'),(12,2,1,'2026-02-24 13:00:00','2026-02-24 14:50:00',90000.00,'2026-09-19 01:41:25'),(13,2,1,'2026-02-24 18:00:00','2026-02-24 19:50:00',90000.00,'2026-09-19 01:41:25'),(14,4,2,'2026-02-23 10:00:00','2026-02-23 12:46:00',90000.00,'2026-09-19 01:41:25'),(15,4,2,'2026-02-23 14:00:00','2026-02-23 16:46:00',90000.00,'2026-09-19 01:41:25'),(16,4,2,'2026-02-23 18:00:00','2026-02-23 20:46:00',90000.00,'2026-09-19 01:41:25'),(17,4,2,'2026-02-23 21:00:00','2026-02-23 23:46:00',90000.00,'2026-09-19 01:41:25'),(18,3,2,'2026-02-24 09:30:00','2026-02-24 11:05:00',90000.00,'2026-09-19 01:41:25'),(19,3,2,'2026-02-24 13:30:00','2026-02-24 15:05:00',90000.00,'2026-09-19 01:41:25'),(20,3,2,'2026-02-24 17:30:00','2026-02-24 19:05:00',90000.00,'2026-09-19 01:41:25'),(21,3,2,'2026-02-24 20:30:00','2026-02-24 22:05:00',90000.00,'2026-09-19 01:41:25'),(22,4,3,'2026-02-23 11:00:00','2026-02-23 13:46:00',90000.00,'2026-09-19 01:41:25'),(23,4,3,'2026-02-23 15:00:00','2026-02-23 17:46:00',90000.00,'2026-09-19 01:41:25'),(24,4,3,'2026-02-23 19:00:00','2026-02-23 21:46:00',90000.00,'2026-09-19 01:41:25'),(25,4,3,'2026-02-24 12:00:00','2026-02-24 14:46:00',90000.00,'2026-09-19 01:41:25'),(26,4,3,'2026-02-24 16:00:00','2026-02-24 18:46:00',90000.00,'2026-09-19 01:41:25'),(27,4,3,'2026-02-24 20:00:00','2026-02-24 22:46:00',90000.00,'2026-09-19 01:41:25'),(28,1,4,'2026-02-23 10:30:00','2026-02-23 12:45:00',90000.00,'2026-09-19 01:41:25'),(29,1,4,'2026-02-23 15:00:00','2026-02-23 17:15:00',90000.00,'2026-09-19 01:41:25'),(30,1,4,'2026-02-23 19:30:00','2026-02-23 21:45:00',90000.00,'2026-09-19 01:41:25'),(31,2,4,'2026-02-23 09:00:00','2026-02-23 10:50:00',90000.00,'2026-09-19 01:41:25'),(32,2,4,'2026-02-23 13:00:00','2026-02-23 14:50:00',90000.00,'2026-09-19 01:41:25'),(33,2,4,'2026-02-23 17:30:00','2026-02-23 19:20:00',90000.00,'2026-09-19 01:41:25'),(34,3,4,'2026-02-24 09:00:00','2026-02-24 10:35:00',90000.00,'2026-09-19 01:41:25'),(35,3,4,'2026-02-24 11:00:00','2026-02-24 12:35:00',90000.00,'2026-09-19 01:41:25'),(36,3,4,'2026-02-24 14:00:00','2026-02-24 15:35:00',90000.00,'2026-09-19 01:41:25'),(37,3,4,'2026-02-24 16:00:00','2026-02-24 17:35:00',90000.00,'2026-09-19 01:41:25'),(38,4,5,'2026-02-23 11:00:00','2026-02-23 13:46:00',90000.00,'2026-09-19 01:41:25'),(39,4,5,'2026-02-23 15:00:00','2026-02-23 17:46:00',90000.00,'2026-09-19 01:41:25'),(40,4,5,'2026-02-23 19:00:00','2026-02-23 21:46:00',90000.00,'2026-09-19 01:41:25'),(41,3,5,'2026-02-24 10:00:00','2026-02-24 11:35:00',90000.00,'2026-09-19 01:41:25'),(42,3,5,'2026-02-24 13:00:00','2026-02-24 14:35:00',90000.00,'2026-09-19 01:41:25'),(43,3,5,'2026-02-24 15:30:00','2026-02-24 17:05:00',90000.00,'2026-09-19 01:41:25'),(44,3,5,'2026-02-24 18:00:00','2026-02-24 19:35:00',90000.00,'2026-09-19 01:41:25'),(45,1,6,'2026-02-23 10:00:00','2026-02-23 12:15:00',90000.00,'2026-09-19 01:41:25'),(46,1,6,'2026-02-23 14:00:00','2026-02-23 16:15:00',90000.00,'2026-09-19 01:41:25'),(47,1,6,'2026-02-23 18:00:00','2026-02-23 20:15:00',90000.00,'2026-09-19 01:41:25'),(48,1,6,'2026-02-23 21:00:00','2026-02-23 23:15:00',90000.00,'2026-09-19 01:41:25'),(49,2,6,'2026-02-24 09:30:00','2026-02-24 11:20:00',90000.00,'2026-09-19 01:41:25'),(50,2,6,'2026-02-24 13:30:00','2026-02-24 15:20:00',90000.00,'2026-09-19 01:41:25'),(51,2,6,'2026-02-24 17:30:00','2026-02-24 19:20:00',90000.00,'2026-09-19 01:41:25'),(52,2,6,'2026-02-24 20:30:00','2026-02-24 22:20:00',90000.00,'2026-09-19 01:41:25'),(53,4,6,'2026-02-25 11:00:00','2026-02-25 13:46:00',90000.00,'2026-09-19 01:41:25'),(54,4,6,'2026-02-25 15:00:00','2026-02-25 17:46:00',90000.00,'2026-09-19 01:41:25'),(55,4,6,'2026-02-25 19:00:00','2026-02-25 21:46:00',90000.00,'2026-09-19 01:41:25'),(56,3,6,'2026-02-25 09:00:00','2026-02-25 10:35:00',90000.00,'2026-09-19 01:41:25'),(57,3,6,'2026-02-25 13:00:00','2026-02-25 14:35:00',90000.00,'2026-09-19 01:41:25'),(58,3,6,'2026-02-25 17:00:00','2026-02-25 18:35:00',90000.00,'2026-09-19 01:41:25'),(59,1,1,'2026-02-26 09:00:00','2026-02-26 11:15:00',90000.00,'2026-09-19 01:41:25'),(60,1,1,'2026-02-26 12:00:00','2026-02-26 14:15:00',90000.00,'2026-09-19 01:41:25'),(61,1,1,'2026-02-26 15:00:00','2026-02-26 17:15:00',90000.00,'2026-09-19 01:41:25'),(62,1,1,'2026-02-26 18:00:00','2026-02-26 20:15:00',90000.00,'2026-09-19 01:41:25'),(63,1,1,'2026-02-26 21:00:00','2026-02-26 23:15:00',90000.00,'2026-09-19 01:41:25'),(64,3,2,'2026-02-26 09:00:00','2026-02-26 10:35:00',90000.00,'2026-09-19 01:41:25'),(65,3,2,'2026-02-26 11:00:00','2026-02-26 12:35:00',90000.00,'2026-09-19 01:41:25'),(66,3,2,'2026-02-26 13:00:00','2026-02-26 14:35:00',90000.00,'2026-09-19 01:41:25'),(67,3,2,'2026-02-26 15:00:00','2026-02-26 16:35:00',90000.00,'2026-09-19 01:41:25'),(68,3,2,'2026-02-26 17:00:00','2026-02-26 18:35:00',90000.00,'2026-09-19 01:41:25'),(69,3,2,'2026-02-26 19:00:00','2026-02-26 20:35:00',90000.00,'2026-09-19 01:41:25'),(70,4,3,'2026-02-26 10:00:00','2026-02-26 12:46:00',90000.00,'2026-09-19 01:41:25'),(71,4,3,'2026-02-26 14:00:00','2026-02-26 16:46:00',90000.00,'2026-09-19 01:41:25'),(72,4,3,'2026-02-26 18:00:00','2026-02-26 20:46:00',90000.00,'2026-09-19 01:41:25'),(73,4,3,'2026-02-26 22:00:00','2026-02-27 00:46:00',90000.00,'2026-09-19 01:41:25'),(74,2,1,'2026-02-27 09:00:00','2026-02-27 10:50:00',90000.00,'2026-09-19 01:41:25'),(75,2,1,'2026-02-27 11:30:00','2026-02-27 13:20:00',90000.00,'2026-09-19 01:41:25'),(76,2,1,'2026-02-27 14:00:00','2026-02-27 15:50:00',90000.00,'2026-09-19 01:41:25'),(77,2,1,'2026-02-27 16:30:00','2026-02-27 18:20:00',90000.00,'2026-09-19 01:41:25'),(78,2,1,'2026-02-27 19:00:00','2026-02-27 20:50:00',90000.00,'2026-09-19 01:41:25'),(79,4,2,'2026-02-27 10:00:00','2026-02-27 12:46:00',90000.00,'2026-09-19 01:41:25'),(80,4,2,'2026-02-27 13:30:00','2026-02-27 16:16:00',90000.00,'2026-09-19 01:41:25'),(81,4,2,'2026-02-27 17:00:00','2026-02-27 19:46:00',90000.00,'2026-09-19 01:41:25'),(82,4,2,'2026-02-27 20:30:00','2026-02-27 23:16:00',90000.00,'2026-09-19 01:41:25');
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
INSERT INTO `system_configs` VALUES (1,'min_vietnamese_quota','15','Tá»· lá»‡ phim Viá»‡t tá»‘i thiá»ƒu (%)','2026-09-19 01:41:25'),(2,'seat_hold_duration','300','Thá»i gian giá»¯ gháº¿ (giĂ¢y) - 5 phĂºt','2026-09-19 01:41:25'),(3,'cleanup_duration','15','Thá»i gian dá»n phĂ²ng giá»¯a 2 suáº¥t chiáº¿u (phĂºt)','2026-09-19 01:41:25'),(4,'curfew_u13','22:00:00','Giá» giá»›i nghiĂªm cho dÆ°á»›i 13 tuá»•i','2026-09-19 01:41:25'),(5,'curfew_u16','23:00:00','Giá» giá»›i nghiĂªm cho dÆ°á»›i 16 tuá»•i','2026-09-19 01:41:25'),(6,'loyalty_points_rate','10000','Sá»‘ tiá»n (VNÄ) = 1 Ä‘iá»ƒm tĂ­ch lÅ©y','2026-09-19 01:41:25'),(7,'base_ticket_price','90000','GiĂ¡ vĂ© cÆ¡ báº£n (VNÄ)','2026-09-19 01:41:25');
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
  `scanned_by_user_id` int DEFAULT NULL COMMENT 'User staff duyĂ¡Â»â€¡t vĂƒÂ o cĂ¡Â»â€¢ng',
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
  `status` enum('HOLDING','SOLD','USED','REFUNDED') COLLATE utf8mb4_unicode_ci DEFAULT 'HOLDING' COMMENT 'HOLDING = Ă„â€˜ang giĂ¡Â»Â¯ chĂ¡Â»â€”',
  `hold_expires_at` datetime DEFAULT NULL COMMENT 'ThĂ¡Â»Âi gian hĂ¡ÂºÂ¿t hĂ¡ÂºÂ¡n giĂ¡Â»Â¯ ghĂ¡ÂºÂ¿ (10 phĂƒÂºt)',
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
INSERT INTO `tickets` VALUES (1,1,55,90000.00,'GXY-000001-001','SOLD',NULL,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(2,1,56,90000.00,'GXY-000001-002','SOLD',NULL,'2026-09-19 01:41:25','2026-09-19 01:41:25');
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
INSERT INTO `transactions` VALUES (1,1,'Momo',255000.00,'MOMO-20260919-1','Success','2026-09-19 01:41:25','2026-09-19 01:41:25');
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
  `dob` date DEFAULT NULL COMMENT 'NgĂƒÂ y sinh Ă„â€˜Ă¡Â»Æ’ kiĂ¡Â»Æ’m tra tuĂ¡Â»â€¢i & tĂ¡Â»Â± Ă„â€˜Ă¡Â»â„¢ng voucher sinh nhĂ¡ÂºÂ­t',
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
INSERT INTO `user_profiles` VALUES (1,'Admin Galaxy','0901234567','1990-01-01',NULL,4,'2026-09-19 01:41:25'),(2,'Quáº£n LĂ½ Ráº¡p','0902345678','1985-05-15',NULL,3,'2026-09-19 01:41:25'),(3,'NhĂ¢n ViĂªn Quáº§y','0903456789','1995-08-20',NULL,1,'2026-09-19 01:41:25'),(4,'Nguyá»…n VÄƒn A','0904567890','2000-03-10',NULL,1,'2026-09-19 01:41:25'),(5,'Tráº§n Thá»‹ B','0905678901','1998-07-25',NULL,2,'2026-09-19 01:41:25'),(6,'LĂª VÄƒn C','0906789012','1988-12-05',NULL,4,'2026-09-19 01:41:25');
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
  `code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'MĂƒÂ£ cĂ¡Â»Â¥ thĂ¡Â»Æ’ cho user (nĂ¡ÂºÂ¿u cĂ¡ÂºÂ§n)',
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
INSERT INTO `user_vouchers` VALUES (1,4,1,NULL,'ACTIVE','2026-09-19 01:41:25',NULL),(2,5,3,NULL,'ACTIVE','2026-09-19 01:41:25',NULL),(3,6,4,NULL,'ACTIVE','2026-09-19 01:41:25',NULL);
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
  `current_points` int NOT NULL DEFAULT '0' COMMENT 'TĂ¡Â»â€¢ng Ă„â€˜iĂ¡Â»Æ’m loyalty hiĂ¡Â»â€¡n tĂ¡ÂºÂ¡i',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `role_id` (`role_id`),
  KEY `idx_email` (`email`),
  KEY `idx_status` (`status`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin@galaxy.vn','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',5,'Active',0,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(2,'manager@galaxy.vn','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',4,'Active',0,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(3,'staff@galaxy.vn','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',3,'Active',0,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(4,'nguyenvana@gmail.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,'Active',1518,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(5,'tranthib@gmail.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,'Active',3500,'2026-09-19 01:41:25','2026-09-19 01:41:25'),(6,'levanc@gmail.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,'Active',12000,'2026-09-19 01:41:25','2026-09-19 01:41:25');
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

-- Dump completed on 2026-09-26  7:58:12
