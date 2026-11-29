-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: leavemanager_db
-- ------------------------------------------------------
-- Server version	8.0.46-0ubuntu0.24.04.5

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
-- Table structure for table `Employee`
--

DROP TABLE IF EXISTS `Employee`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Employee` (
  `id` int NOT NULL AUTO_INCREMENT,
  `auth0sub` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `emp_id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `department` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('ADMIN','EMPLOYEE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'EMPLOYEE',
  `joiningDate` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Employee_auth0sub_key` (`auth0sub`),
  UNIQUE KEY `Employee_emp_id_key` (`emp_id`),
  UNIQUE KEY `Employee_email_key` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Employee`
--

LOCK TABLES `Employee` WRITE;
/*!40000 ALTER TABLE `Employee` DISABLE KEYS */;
INSERT INTO `Employee` VALUES (1,'auth0|6b041fb6a50f5432dbe681c9','EMP001','Rahul Menon','rahul@leaveease.com','HR','EMPLOYEE','2022-01-10'),(2,'google-oauth2|100419176435079823345','EMP002','Ananya Nair','ananya@leaveease.com','Engineering','ADMIN','2023-06-15'),(3,'auth0|employee_demo_2','EMP003','Arjun Kumar','arjun@leaveease.com','Finance','EMPLOYEE','2024-02-01'),(4,'auth0|employee_demo_3','EMP004','Meera Thomas','meera@leaveease.com','Marketing','EMPLOYEE','2023-09-20'),(6,'auth0|example-user-id','EMP005','Krishna','krishna@leavemanager.com','NetOps','EMPLOYEE','2026-12-01'),(7,'google-oauth2|example-user-id','EMP006','John Doe','john@example.com','Engineering','EMPLOYEE','2026-12-01');
/*!40000 ALTER TABLE `Employee` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `LeaveBalance`
--

DROP TABLE IF EXISTS `LeaveBalance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `LeaveBalance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `emp_id` int NOT NULL,
  `leave_id` int NOT NULL,
  `days_total` int NOT NULL,
  `days_used` int NOT NULL DEFAULT '0',
  `year` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `LeaveBalance_emp_id_leave_id_year_key` (`emp_id`,`leave_id`,`year`),
  KEY `LeaveBalance_leave_id_fkey` (`leave_id`),
  CONSTRAINT `LeaveBalance_emp_id_fkey` FOREIGN KEY (`emp_id`) REFERENCES `Employee` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `LeaveBalance_leave_id_fkey` FOREIGN KEY (`leave_id`) REFERENCES `LeaveType` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `LeaveBalance`
--

LOCK TABLES `LeaveBalance` WRITE;
/*!40000 ALTER TABLE `LeaveBalance` DISABLE KEYS */;
INSERT INTO `LeaveBalance` VALUES (1,2,1,12,2,2026),(2,2,2,10,2,2026),(3,2,3,15,0,2026),(4,3,1,12,0,2026),(5,3,2,10,0,2026),(6,3,3,15,3,2026),(7,4,1,12,0,2026),(8,4,2,10,0,2026),(9,4,3,15,0,2026);
/*!40000 ALTER TABLE `LeaveBalance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `LeaveRequest`
--

DROP TABLE IF EXISTS `LeaveRequest`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `LeaveRequest` (
  `id` int NOT NULL AUTO_INCREMENT,
  `emp_id` int NOT NULL,
  `leave_id` int NOT NULL,
  `total_days` int NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `reason` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('PENDING','APPROVED','REJECTED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `manager_id` int DEFAULT NULL,
  `comments` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `actionDate` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `LeaveRequest_emp_id_fkey` (`emp_id`),
  KEY `LeaveRequest_leave_id_fkey` (`leave_id`),
  KEY `LeaveRequest_manager_id_fkey` (`manager_id`),
  CONSTRAINT `LeaveRequest_emp_id_fkey` FOREIGN KEY (`emp_id`) REFERENCES `Employee` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `LeaveRequest_leave_id_fkey` FOREIGN KEY (`leave_id`) REFERENCES `LeaveType` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `LeaveRequest_manager_id_fkey` FOREIGN KEY (`manager_id`) REFERENCES `Employee` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `LeaveRequest`
--

LOCK TABLES `LeaveRequest` WRITE;
/*!40000 ALTER TABLE `LeaveRequest` DISABLE KEYS */;
INSERT INTO `LeaveRequest` VALUES (1,2,1,2,'2026-11-23','2026-11-24','Personal work','REJECTED',2,'Leave rejected','2026-11-24'),(2,2,2,2,'2026-10-12','2026-10-13','Medical reasons','APPROVED',1,'Approved','2026-10-10'),(3,3,3,3,'2026-11-25','2026-11-27','Family vacation','REJECTED',1,'Insufficient staffing','2026-11-20'),(4,2,3,1,'2026-11-23','2026-11-23','casual leave','APPROVED',2,NULL,'2026-11-25'),(5,2,1,1,'2026-11-28','2026-11-30','I have earned this leave','REJECTED',2,NULL,'2026-11-25'),(6,1,2,1,'2026-11-29','2026-11-30','not feeling well','APPROVED',2,NULL,'2026-11-24'),(7,1,1,1,'2026-11-27','2026-11-27','casual','APPROVED',2,NULL,'2026-11-25'),(8,1,2,22,'2026-12-01','2026-12-30','sick','PENDING',NULL,NULL,NULL),(9,1,1,524,'2026-12-04','2028-12-06','Emergency','PENDING',NULL,NULL,NULL);
/*!40000 ALTER TABLE `LeaveRequest` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `LeaveType`
--

DROP TABLE IF EXISTS `LeaveType`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `LeaveType` (
  `id` int NOT NULL AUTO_INCREMENT,
  `leave_name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `default_days` int NOT NULL,
  `is_paid` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `LeaveType_leave_name_key` (`leave_name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `LeaveType`
--

LOCK TABLES `LeaveType` WRITE;
/*!40000 ALTER TABLE `LeaveType` DISABLE KEYS */;
INSERT INTO `LeaveType` VALUES (1,'Casual Leave','Leave for personal matters',12,1),(2,'Sick Leave','Leave for illness or medical reasons',10,1),(3,'Earned Leave','Annual earned vacation leave',15,1),(4,'Compensatory Off','Leave for working on holidays',5,1),(5,'Maternity Leave','Leave due to pregnancy',300,1);
/*!40000 ALTER TABLE `LeaveType` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

LOCK TABLES `_prisma_migrations` WRITE;
/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
INSERT INTO `_prisma_migrations` VALUES ('de0a0182-2e7c-42b6-9d53-334dda350b2d','f40432c8ff831198298a123fdfeec42de129253ea0ed501be8bd170f2f2234ef','2026-11-19 07:11:46.581','20261119071146_init',NULL,NULL,'2026-11-19 07:11:46.272',1);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'leavemanager_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-29 20:09:06
