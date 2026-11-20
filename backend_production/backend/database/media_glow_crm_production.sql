-- Select database automatically
USE `gotenrze_mediaglow`;

-- MySQL dump 10.13  Distrib 8.4.11, for Linux (x86_64)
--
-- Host: localhost    Database: media_glow_crm
-- ------------------------------------------------------
-- Server version	8.4.11-0ubuntu0.26.04.1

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
-- Table structure for table `about_pages`
--

DROP TABLE IF EXISTS `about_pages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `about_pages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `hero` json DEFAULT NULL,
  `story` json DEFAULT NULL,
  `vision` json DEFAULT NULL,
  `mission` json DEFAULT NULL,
  `values` json DEFAULT NULL,
  `team_text` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `about_pages`
--

LOCK TABLES `about_pages` WRITE;
/*!40000 ALTER TABLE `about_pages` DISABLE KEYS */;
/*!40000 ALTER TABLE `about_pages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `about_timelines`
--

DROP TABLE IF EXISTS `about_timelines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `about_timelines` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `year` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` json DEFAULT NULL,
  `description` json DEFAULT NULL,
  `order_index` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `about_timelines`
--

LOCK TABLES `about_timelines` WRITE;
/*!40000 ALTER TABLE `about_timelines` DISABLE KEYS */;
/*!40000 ALTER TABLE `about_timelines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `activity_log`
--

DROP TABLE IF EXISTS `activity_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_log` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `log_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subject_id` bigint unsigned DEFAULT NULL,
  `causer_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `causer_id` bigint unsigned DEFAULT NULL,
  `properties` json DEFAULT NULL,
  `batch_uuid` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `subject` (`subject_type`,`subject_id`),
  KEY `causer` (`causer_type`,`causer_id`),
  KEY `activity_log_log_name_index` (`log_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_log`
--

LOCK TABLES `activity_log` WRITE;
/*!40000 ALTER TABLE `activity_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `activity_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attachments`
--

DROP TABLE IF EXISTS `attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attachments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `attachable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `attachable_id` bigint unsigned NOT NULL,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` bigint unsigned NOT NULL,
  `category` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'document',
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `thumbnail` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `uploaded_by` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `attachments_attachable_type_attachable_id_index` (`attachable_type`,`attachable_id`),
  KEY `attachments_uploaded_by_foreign` (`uploaded_by`),
  CONSTRAINT `attachments_uploaded_by_foreign` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attachments`
--

LOCK TABLES `attachments` WRITE;
/*!40000 ALTER TABLE `attachments` DISABLE KEYS */;
/*!40000 ALTER TABLE `attachments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `blogs`
--

DROP TABLE IF EXISTS `blogs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `blogs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `media_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `media_type` enum('image','video') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `loves_count` int unsigned NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `img_alt` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `blogs`
--

LOCK TABLES `blogs` WRITE;
/*!40000 ALTER TABLE `blogs` DISABLE KEYS */;
/*!40000 ALTER TABLE `blogs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `categories_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `client_monthly_plans`
--

DROP TABLE IF EXISTS `client_monthly_plans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `client_monthly_plans` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `client_id` bigint unsigned NOT NULL,
  `month_year` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `brief_pdf_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `brief_pdf_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `plan_pdf_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `plan_pdf_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `client_monthly_plans_client_id_foreign` (`client_id`),
  KEY `client_monthly_plans_created_by_foreign` (`created_by`),
  CONSTRAINT `client_monthly_plans_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `client_monthly_plans_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `client_monthly_plans`
--

LOCK TABLES `client_monthly_plans` WRITE;
/*!40000 ALTER TABLE `client_monthly_plans` DISABLE KEYS */;
/*!40000 ALTER TABLE `client_monthly_plans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `client_payments`
--

DROP TABLE IF EXISTS `client_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `client_payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `deal_id` bigint unsigned DEFAULT NULL,
  `client_id` bigint unsigned DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `payment_date` date NOT NULL,
  `payment_method` enum('cash','cash_hand','instapay','bank_transfer') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'cash',
  `receipt_ref` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_by` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `client_payments_created_by_foreign` (`created_by`),
  KEY `client_payments_deal_id_foreign` (`deal_id`),
  KEY `client_payments_client_id_foreign` (`client_id`),
  CONSTRAINT `client_payments_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `client_payments_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `client_payments_deal_id_foreign` FOREIGN KEY (`deal_id`) REFERENCES `deals` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `client_payments`
--

LOCK TABLES `client_payments` WRITE;
/*!40000 ALTER TABLE `client_payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `client_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `client_plans`
--

DROP TABLE IF EXISTS `client_plans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `client_plans` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `client_id` bigint unsigned NOT NULL,
  `deal_id` bigint unsigned DEFAULT NULL,
  `plan_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'monthly_brief',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `uploaded_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `client_plans_client_id_foreign` (`client_id`),
  KEY `client_plans_uploaded_by_foreign` (`uploaded_by`),
  CONSTRAINT `client_plans_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `client_plans_uploaded_by_foreign` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `client_plans`
--

LOCK TABLES `client_plans` WRITE;
/*!40000 ALTER TABLE `client_plans` DISABLE KEYS */;
/*!40000 ALTER TABLE `client_plans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_infos`
--

DROP TABLE IF EXISTS `contact_infos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_infos` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `whatsapp_phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `whatsapp_description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `whatsapp_cta_label` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `official_email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `official_email_description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sales_phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sales_person` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `general_manager_phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `general_manager_description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `company_address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `google_map_location` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `business_hours_json` text COLLATE utf8mb4_unicode_ci,
  `emergency_support` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_infos`
--

LOCK TABLES `contact_infos` WRITE;
/*!40000 ALTER TABLE `contact_infos` DISABLE KEYS */;
/*!40000 ALTER TABLE `contact_infos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_messages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `company_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `service_needed` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `budget_range` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `project_details` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_messages`
--

LOCK TABLES `contact_messages` WRITE;
/*!40000 ALTER TABLE `contact_messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `contact_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contracts`
--

DROP TABLE IF EXISTS `contracts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contracts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `client_id` bigint unsigned DEFAULT NULL,
  `admin_id` bigint unsigned DEFAULT NULL,
  `title` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `signed_at` timestamp NULL DEFAULT NULL,
  `audit_log` json DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `internal_project_id` bigint unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `contracts_internal_project_id_foreign` (`internal_project_id`),
  KEY `contracts_admin_id_foreign` (`admin_id`),
  KEY `contracts_client_id_foreign` (`client_id`),
  CONSTRAINT `contracts_admin_id_foreign` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `contracts_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `contracts_internal_project_id_foreign` FOREIGN KEY (`internal_project_id`) REFERENCES `internal_projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contracts`
--

LOCK TABLES `contracts` WRITE;
/*!40000 ALTER TABLE `contracts` DISABLE KEYS */;
/*!40000 ALTER TABLE `contracts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `custody_accounts`
--

DROP TABLE IF EXISTS `custody_accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `custody_accounts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` bigint unsigned NOT NULL,
  `issued_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `returned_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `spent_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `status` enum('open','settled','overdue') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'open',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_by` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `custody_accounts_employee_id_foreign` (`employee_id`),
  KEY `custody_accounts_created_by_foreign` (`created_by`),
  CONSTRAINT `custody_accounts_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `custody_accounts_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `custody_accounts`
--

LOCK TABLES `custody_accounts` WRITE;
/*!40000 ALTER TABLE `custody_accounts` DISABLE KEYS */;
/*!40000 ALTER TABLE `custody_accounts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `deals`
--

DROP TABLE IF EXISTS `deals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `deals` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` longtext COLLATE utf8mb4_unicode_ci,
  `attachment_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reference_link` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `shooting_date` date DEFAULT NULL,
  `delivery_date` date DEFAULT NULL,
  `dates_not_specified` tinyint(1) NOT NULL DEFAULT '0',
  `client_id` bigint unsigned DEFAULT NULL,
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `discount_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'none',
  `discount_value` decimal(12,2) NOT NULL DEFAULT '0.00',
  `paid_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_by` bigint unsigned NOT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `sales_person_id` bigint unsigned DEFAULT NULL,
  `sales_commission_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'none',
  `sales_commission_value` decimal(10,2) NOT NULL DEFAULT '0.00',
  `agreed_scope` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  KEY `deals_client_id_foreign` (`client_id`),
  KEY `deals_created_by_foreign` (`created_by`),
  KEY `deals_department_id_foreign` (`department_id`),
  KEY `deals_sales_person_id_foreign` (`sales_person_id`),
  CONSTRAINT `deals_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `deals_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `deals_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `deals_sales_person_id_foreign` FOREIGN KEY (`sales_person_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `deals`
--

LOCK TABLES `deals` WRITE;
/*!40000 ALTER TABLE `deals` DISABLE KEYS */;
/*!40000 ALTER TABLE `deals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `manager_id` bigint unsigned DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `has_partner` tinyint(1) NOT NULL DEFAULT '0',
  `partner_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `partner_percentage` decimal(5,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `extras`
--

DROP TABLE IF EXISTS `extras`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `extras` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `value` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `extras`
--

LOCK TABLES `extras` WRITE;
/*!40000 ALTER TABLE `extras` DISABLE KEYS */;
/*!40000 ALTER TABLE `extras` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `faqs`
--

DROP TABLE IF EXISTS `faqs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `faqs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `question_en` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `question_ar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `answer_en` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `answer_ar` text COLLATE utf8mb4_unicode_ci,
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `faqs`
--

LOCK TABLES `faqs` WRITE;
/*!40000 ALTER TABLE `faqs` DISABLE KEYS */;
/*!40000 ALTER TABLE `faqs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `finance_categories`
--

DROP TABLE IF EXISTS `finance_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `finance_categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name_ar` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name_en` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type` enum('expense','income') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'expense',
  `is_system` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `finance_categories`
--

LOCK TABLES `finance_categories` WRITE;
/*!40000 ALTER TABLE `finance_categories` DISABLE KEYS */;
INSERT INTO `finance_categories` VALUES (1,'تحصيل من العميل','Client Collection','income',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(2,'مرتبات','Salaries','expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(3,'اعلانات',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(4,'مصروفات',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(5,'اعلانات تيك توك',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(6,'شحن كهرباء',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(7,'مصروفات نثرية',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(8,'شحن تيك توك',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(9,'ادارة الشركة',NULL,'income',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(10,'شحن فيس بوك',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(11,'تصوير',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(12,'التزامات',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(13,'مصروف تشغيل',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(14,'مصاريف تسويق',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(15,'شحن فيزا دولارية',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(16,'مطبعة',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(17,'نت',NULL,'income',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(18,'تيك توك عميل',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(19,'شحن رصيد اعلانات',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(20,'غير مصنف',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(21,'مطبوعات',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(22,'شريك',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(23,'كهرباء',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(24,'نضافة',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(25,'بلوجر',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(26,'جارنا',NULL,'income',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(27,'عمل خارجى',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(28,'شحن مياة',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(29,'شحن اعلانات فيس بوك',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(30,'مصور',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(31,'قسط',NULL,'expense',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(32,'وارد',NULL,'income',0,1,'2026-11-11 21:18:38','2026-11-11 21:18:38');
/*!40000 ALTER TABLE `finance_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fixed_assets`
--

DROP TABLE IF EXISTS `fixed_assets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fixed_assets` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` decimal(12,2) NOT NULL,
  `purchase_date` date DEFAULT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `is_partnered_asset` tinyint(1) NOT NULL DEFAULT '0',
  `status` enum('active','maintenance','written_off') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fixed_assets_department_id_foreign` (`department_id`),
  CONSTRAINT `fixed_assets_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fixed_assets`
--

LOCK TABLES `fixed_assets` WRITE;
/*!40000 ALTER TABLE `fixed_assets` DISABLE KEYS */;
/*!40000 ALTER TABLE `fixed_assets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `internal_projects`
--

DROP TABLE IF EXISTS `internal_projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `internal_projects` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `department_id` bigint unsigned NOT NULL,
  `status` enum('active','on_hold','completed','archived') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `start_date` date NOT NULL,
  `end_date` date DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `internal_projects_department_id_foreign` (`department_id`),
  CONSTRAINT `internal_projects_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `internal_projects`
--

LOCK TABLES `internal_projects` WRITE;
/*!40000 ALTER TABLE `internal_projects` DISABLE KEYS */;
/*!40000 ALTER TABLE `internal_projects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ledger_entries`
--

DROP TABLE IF EXISTS `ledger_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ledger_entries` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `date` date NOT NULL,
  `type` enum('income','expense','custody_issued','custody_returned') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'expense',
  `category_id` bigint unsigned DEFAULT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `deal_id` bigint unsigned DEFAULT NULL,
  `client_id` bigint unsigned DEFAULT NULL,
  `employee_id` bigint unsigned DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `payment_method` enum('cash','cash_hand','instapay','bank_transfer') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'cash',
  `description` text COLLATE utf8mb4_unicode_ci,
  `receipt_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_by` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ledger_entries_category_id_foreign` (`category_id`),
  KEY `ledger_entries_department_id_foreign` (`department_id`),
  KEY `ledger_entries_deal_id_foreign` (`deal_id`),
  KEY `ledger_entries_client_id_foreign` (`client_id`),
  KEY `ledger_entries_employee_id_foreign` (`employee_id`),
  KEY `ledger_entries_created_by_foreign` (`created_by`),
  CONSTRAINT `ledger_entries_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `finance_categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ledger_entries_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ledger_entries_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ledger_entries_deal_id_foreign` FOREIGN KEY (`deal_id`) REFERENCES `deals` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ledger_entries_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ledger_entries_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=771 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ledger_entries`
--

LOCK TABLES `ledger_entries` WRITE;
/*!40000 ALTER TABLE `ledger_entries` DISABLE KEYS */;
INSERT INTO `ledger_entries` VALUES (1,'2026-05-06','income',1,NULL,NULL,30,NULL,2000.00,'cash','ماى دريس - تحت حساب تصوير',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(2,'2026-05-06','expense',2,NULL,NULL,NULL,NULL,2000.00,'cash','داليا السيد - من مرتب شهر 4',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(3,'2026-05-07','expense',2,NULL,NULL,NULL,NULL,3770.00,'cash','الاء عزت - مرتب تقفيل حتي 1/5/2026',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(4,'2026-05-07','expense',2,NULL,NULL,NULL,NULL,1500.00,'cash','داليا السيد - مرتب شهر 4',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(5,'2026-05-07','expense',2,NULL,NULL,NULL,NULL,500.00,'cash','محمد هيثم - مرتب شهر 4',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(6,'2026-05-07','expense',2,NULL,NULL,NULL,NULL,1000.00,'cash','احمد فهد - مرتب تقفيل حتي 1/5/2026 باقى 900 ج',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(7,'2026-05-07','expense',2,NULL,NULL,NULL,NULL,2000.00,'cash','عبدالله حريرة - تقفيل حتى 7/5/2026 باقى 2850 ج',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(8,'2026-05-07','expense',2,NULL,NULL,NULL,NULL,500.00,'cash','لبنى محمد - تسليم عهده للبنى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(9,'2026-05-07','expense',2,NULL,NULL,NULL,NULL,500.00,'cash','محمد الشرقاوي - سلفة شهر 5',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(10,'2026-05-07','income',1,NULL,NULL,31,NULL,2280.00,'cash','سمير الفخراني - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(11,'2026-05-07','expense',3,NULL,NULL,NULL,NULL,2280.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(12,'2026-05-07','expense',4,NULL,NULL,NULL,NULL,100.00,'cash','مرافق - مايه',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(13,'2026-05-07','income',1,NULL,NULL,32,NULL,400.00,'cash','ضياء - توثيق',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(14,'2026-05-09','income',1,NULL,NULL,33,NULL,8500.00,'cash','د.محمد الحمراوي - شغل شهر 5',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(15,'2026-05-09','expense',3,NULL,NULL,NULL,NULL,5050.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(16,'2026-05-09','expense',2,NULL,NULL,NULL,NULL,900.00,'cash','احمد فهد - مرتب تقفيل حتي 1/5/2026',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(17,'2026-05-09','expense',2,NULL,NULL,NULL,NULL,1000.00,'cash','عبدالله حريرة - تقفيل حتى 7/5/2026  باقي 1850',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(18,'2026-05-09','expense',1,NULL,NULL,NULL,NULL,500.00,'cash','مطبعة احمد سلمان - كروت اركيديا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(19,'2026-05-09','income',1,NULL,NULL,34,NULL,3200.00,'cash','حسام سنجر - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(20,'2026-05-09','expense',5,NULL,NULL,NULL,NULL,1450.00,'cash','شحن تيك توك - شحن اعلانات تيك توك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(21,'2026-05-11','income',2,NULL,NULL,NULL,NULL,500.00,'cash','عهدة - تصفية حساب عهده',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(22,'2026-05-11','expense',6,NULL,NULL,NULL,NULL,200.00,'cash','مصروفات - كهربا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(23,'2026-05-11','expense',2,NULL,NULL,NULL,NULL,200.00,'cash','محمد الشرقاوى - الشرقاوي',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(24,'2026-05-11','expense',2,NULL,NULL,NULL,NULL,200.00,'cash','ندي - باقي حساب ندي تقفيلة شهر 4',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(25,'2026-05-11','income',1,NULL,NULL,30,NULL,800.00,'cash','ماي دريس - حساب ماي دريس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(26,'2026-05-11','expense',1,NULL,NULL,35,NULL,600.00,'cash','احمد بيه',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(27,'2026-05-11','income',1,NULL,NULL,36,NULL,7000.00,'cash','الفيروز - حساب الفيروز',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(28,'2026-05-11','expense',4,NULL,NULL,NULL,NULL,160.00,'cash','المكتب - معطر ومناديل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(29,'2026-05-12','expense',2,NULL,NULL,NULL,NULL,2000.00,'cash','لبنى محمد - من مرتب لبنى شهر 4',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(30,'2026-05-12','expense',2,NULL,NULL,NULL,NULL,4000.00,'cash','محمد الرشيدي - حساب محمد الرشيدي',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(31,'2026-05-12','expense',3,NULL,NULL,NULL,NULL,2020.00,'cash','شحن - شحن اعلانات فيسبوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(32,'2026-05-12','expense',2,NULL,NULL,NULL,NULL,300.00,'cash','احمد فهد - سلفة احمد فهد تحت حساب شغله',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(33,'2026-05-12','expense',2,NULL,NULL,NULL,NULL,200.00,'cash','محمد هيثم - سلفة محمد هيثم تحت حساب شهر 5',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(34,'2026-05-12','income',1,NULL,NULL,37,NULL,2500.00,'cash','د/اسماء مشرف - د/اسماء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(35,'2026-05-12','expense',1,NULL,NULL,38,NULL,750.00,'cash','ابو صلاح',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(36,'2026-05-13','expense',7,NULL,NULL,NULL,NULL,600.00,'cash','شحن خطوط - فاتورة خطوط',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(37,'2026-05-13','expense',7,NULL,NULL,NULL,NULL,150.00,'cash','شحن - شحن ارضي',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(38,'2026-05-14','expense',3,NULL,NULL,NULL,NULL,1550.00,'cash','شحن - شحن اعلانات فيسبوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(39,'2026-05-14','expense',4,NULL,NULL,NULL,NULL,50.00,'cash','المكتب - شاي',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(40,'2026-05-14','income',1,NULL,NULL,31,NULL,2000.00,'cash','سمير الفخراني - باقي حساب البلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(41,'2026-05-15','expense',8,NULL,NULL,NULL,NULL,610.00,'cash','شحن - شحن تيك توك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(42,'2026-05-15','expense',2,NULL,NULL,NULL,NULL,1350.00,'cash','عبدالله حريرة - باقي حساب عبدالله',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(43,'2026-05-15','expense',2,NULL,NULL,NULL,NULL,2000.00,'cash','لبنى محمد - باقي مرتب لبنى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(44,'2026-05-15','expense',2,NULL,NULL,NULL,NULL,200.00,'cash','احمد فهد - فهد سلفه من حساب شغله',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(45,'2026-05-15','income',1,NULL,NULL,39,NULL,2500.00,'cash','معامل الايمان - تحت حساب شغل جديد',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(46,'2026-05-15','income',1,NULL,NULL,40,NULL,2700.00,'cash','ماء البركه - حساب اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(47,'2026-05-15','expense',2,NULL,NULL,NULL,NULL,1500.00,'cash','محمد الرشيدي',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(48,'2026-05-16','expense',3,NULL,NULL,NULL,NULL,2040.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(49,'2026-05-16','expense',4,NULL,NULL,NULL,NULL,5000.00,'cash','مكتب - ايجار شهر 5',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(50,'2026-05-16','expense',3,NULL,NULL,NULL,NULL,1030.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(51,'2026-05-17','expense',2,NULL,NULL,NULL,NULL,4250.00,'cash','سلفه - سلفة محمد الشرقاوي',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(52,'2026-05-17','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(53,'2026-05-18','expense',4,NULL,NULL,NULL,NULL,50.00,'cash','مصروف - راجون',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(54,'2026-05-18','income',1,NULL,NULL,42,NULL,1500.00,'cash','احمد عماره - احمد عمارة باقي 800',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(55,'2026-05-19','expense',3,NULL,NULL,NULL,NULL,2040.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(56,'2026-05-19','expense',2,NULL,NULL,NULL,NULL,2075.00,'cash','مصروف - تقفيلة الاء حتي 19/5/2026',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(57,'2026-05-19','expense',2,NULL,NULL,NULL,NULL,1000.00,'cash','مصروف - حساب الهويه الاء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(58,'2026-05-21','income',1,NULL,NULL,31,NULL,2280.00,'cash','سمير الفخراني - حساب اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(59,'2026-05-21','income',1,NULL,NULL,43,NULL,700.00,'cash','حسام حموده - حساب اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(60,'2026-05-21','expense',3,NULL,NULL,NULL,NULL,2280.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(61,'2026-05-22','expense',4,NULL,NULL,NULL,NULL,500.00,'cash','شحن - شحن كهربا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(62,'2026-05-22','expense',3,NULL,NULL,NULL,NULL,670.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(63,'2026-05-22','expense',2,NULL,NULL,NULL,NULL,400.00,'cash','احمد فهد - سلفة احمد فهد تحت حساب شغله',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(64,'2026-05-23','expense',4,NULL,NULL,NULL,NULL,680.00,'cash','شحن - شحن واي فاي',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(65,'2026-05-23','expense',3,NULL,NULL,NULL,NULL,1010.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(66,'2026-05-24','expense',3,NULL,NULL,NULL,NULL,1040.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(67,'2026-05-24','income',1,NULL,NULL,44,NULL,2950.00,'cash','محمد عادل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(68,'2026-05-24','expense',2,NULL,NULL,NULL,NULL,200.00,'cash','محمد هيثم - سلفه محمد هيثم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(69,'2026-05-24','expense',4,NULL,NULL,NULL,NULL,300.00,'cash','مصروف - محمد امين البواب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(70,'2026-05-24','expense',2,NULL,NULL,NULL,NULL,1500.00,'cash','الاء عزت - الاء تحت حساب الهويه',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(71,'2026-05-24','expense',2,NULL,NULL,NULL,NULL,1500.00,'cash','احمد فهد - فهد سلفة وباقي تقفيله حتى 21/5/2026',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(72,'2026-05-24','expense',2,NULL,NULL,NULL,NULL,1500.00,'cash','داليا السيد - داليا سلفه',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(73,'2026-05-24','expense',2,NULL,NULL,NULL,NULL,1000.00,'cash','محمد هيثم - محمد هيثم سلفه',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(74,'2026-05-24','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','مصروف - نضافه',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(75,'2026-05-24','income',1,NULL,NULL,37,NULL,2500.00,'cash','د.اسماء مشرف',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(76,'2026-05-25','income',1,NULL,NULL,45,NULL,1800.00,'cash','د.محمد السيد',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(77,'2026-05-25','expense',4,NULL,NULL,NULL,NULL,2000.00,'cash','مصروف - تركيب كاميرات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(78,'2026-05-25','expense',4,NULL,NULL,NULL,NULL,2795.00,'cash','مصروف - مصروفات نثريه للشركه اثاء اللوكيشن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(79,'2026-05-25','expense',2,NULL,NULL,NULL,NULL,100.00,'cash','محمد هيثم - محمد هيثم سلفه',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(80,'2026-05-25','expense',3,NULL,NULL,NULL,NULL,500.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(81,'2026-05-14','income',1,NULL,NULL,30,NULL,5000.00,'cash','ماى دريس - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(82,'2026-05-14','income',1,NULL,NULL,46,NULL,6500.00,'cash','ksh - بلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(83,'2026-05-25','expense',2,NULL,NULL,NULL,NULL,1500.00,'cash','لبنى محمد - سلفة من مرتب شهر 5',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(84,'2026-05-25','income',1,NULL,NULL,47,NULL,500.00,'cash','د.وائل ابو نجم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(85,'2026-05-26','expense',3,NULL,NULL,NULL,NULL,4080.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(86,'2026-05-26','expense',4,NULL,NULL,NULL,NULL,1600.00,'cash','مصروف - محمد رضا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(87,'2026-05-26','income',1,NULL,NULL,39,NULL,1800.00,'cash','معامل الايمان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(88,'2026-05-26','expense',2,NULL,NULL,NULL,NULL,1800.00,'cash','محمد الرشيدي',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(89,'2026-05-26','income',1,NULL,NULL,47,NULL,1000.00,'cash','د.وائل ابو نجم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(90,'2026-05-26','expense',2,NULL,NULL,NULL,NULL,1200.00,'cash','محمد الرشيدي',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(91,'2026-05-29','expense',4,NULL,NULL,NULL,NULL,2020.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(92,'2026-05-30','expense',4,NULL,NULL,NULL,NULL,2020.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(93,'2026-05-31','expense',4,NULL,NULL,NULL,NULL,360.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(94,'2026-05-30','income',1,NULL,NULL,30,NULL,3250.00,'cash','ماي دريس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(95,'2026-05-31','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(96,'2026-05-31','expense',4,NULL,NULL,NULL,NULL,1010.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(97,'2026-05-31','income',1,NULL,NULL,48,NULL,1400.00,'cash','ايطاليانو',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(98,'2026-05-31','expense',4,NULL,NULL,NULL,NULL,1010.00,'cash','شحن - شحن تيك توك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(99,'2026-06-02','income',1,NULL,NULL,49,NULL,1960.00,'cash','د.رامي خيرالله',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(100,'2026-06-02','expense',4,NULL,NULL,NULL,NULL,1425.00,'cash','شحن - شحن اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(101,'2026-06-03','income',1,NULL,NULL,50,NULL,4000.00,'cash','علي حاتم - لومي كوزمتيكس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(102,'2026-06-03','expense',4,NULL,NULL,NULL,NULL,350.00,'cash','مصروف - شاي وسكر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(103,'2026-06-04','income',1,NULL,NULL,51,NULL,6125.00,'cash','ارامكو - ارامكو  وايميل ودومين سنتين',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(104,'2026-06-04','expense',1,NULL,NULL,51,NULL,4800.00,'cash','ارامكو - دومين وهوست',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(105,'2026-06-04','income',1,NULL,NULL,51,NULL,4300.00,'cash','ارامكو - ارامكو هوستينج',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(106,'2026-06-04','expense',4,NULL,NULL,NULL,NULL,3800.00,'cash','ارامكو - هوستينج سنتين',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(107,'2026-06-04','income',1,NULL,NULL,43,NULL,450.00,'cash','حسام حموده - حسام حموده صالون',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(108,'2026-05-25','income',1,NULL,NULL,52,NULL,1000.00,'cash','د احمد صالح - تحت حساب اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(109,'2026-05-25','income',1,NULL,NULL,42,NULL,600.00,'cash','د احمد عمارة - باقى من الحساب 200 ج',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(110,'2026-05-25','income',9,NULL,NULL,NULL,NULL,18380.00,'cash','ظبط رصيد خزنة - ظبط رصيد الخزنة وارد من الخارج',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(111,'2026-06-05','expense',4,NULL,NULL,NULL,NULL,575.00,'cash','شحن - شحن خطوط',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(112,'2026-06-06','income',1,NULL,NULL,50,NULL,2000.00,'cash','علي حاتم - لومي كوزمتيكس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(113,'2026-06-06','income',1,NULL,NULL,40,NULL,1950.00,'cash','ماء البركه',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(114,'2026-06-06','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','مصروف - نضافه',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(115,'2026-06-06','expense',4,NULL,NULL,NULL,NULL,80.00,'cash','مصروف - كابل لاب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(116,'2026-06-06','expense',4,NULL,NULL,NULL,NULL,1560.00,'cash','مصروف - شحن فيسبوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(117,'2026-06-08','expense',4,NULL,NULL,NULL,NULL,660.00,'cash','شحن - شحن فيسبوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(118,'2026-06-08','expense',4,NULL,NULL,NULL,NULL,200.00,'cash','مصروف - مرافق شهر 5',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(119,'2026-06-09','expense',2,NULL,NULL,NULL,NULL,1850.00,'cash','داليا السيد - مرتب داليا شهر 4',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(120,'2026-06-09','expense',2,NULL,NULL,NULL,NULL,150.00,'cash','داليا السيد - سلفه داليا شهر 6',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(121,'2026-06-09','expense',2,NULL,NULL,NULL,NULL,250.00,'cash','محمد هيثم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(122,'2026-06-09','income',1,NULL,NULL,50,NULL,3000.00,'cash','علي حاتم - لومي كوزمتيكس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(123,'2026-06-09','income',1,NULL,NULL,47,NULL,800.00,'cash','د.وائل ابو نجم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(124,'2026-06-09','expense',2,NULL,NULL,NULL,NULL,500.00,'cash','مصروفات - كهربا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(125,'2026-06-09','expense',2,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة - عبدالله تصوير',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(126,'2026-06-09','expense',4,NULL,NULL,NULL,NULL,450.00,'cash','شحن - شحن فيسبوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(127,'2026-06-10','income',1,NULL,NULL,36,NULL,11660.00,'cash','الفيروز - د.احمد صالح',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(128,'2026-06-10','expense',2,NULL,NULL,NULL,NULL,10000.00,'cash','محمد الشرقاوى - مرتب شهر 5',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(129,'2026-06-10','income',1,NULL,NULL,47,NULL,2780.00,'cash','د.وائل ابو نجم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(130,'2026-06-10','expense',4,NULL,NULL,NULL,NULL,610.00,'cash','شحن - شحن تيك توك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(131,'2026-06-10','expense',4,NULL,NULL,NULL,NULL,810.00,'cash','شحن - شحن فيسبوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(132,'2026-06-10','expense',4,NULL,NULL,NULL,NULL,1620.00,'cash','شحن - شحن فيسبوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(133,'2026-06-10','income',1,NULL,NULL,42,NULL,200.00,'cash','د.احمد عماره - د.احمد عمارة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(134,'2026-06-10','income',1,NULL,NULL,42,NULL,250.00,'cash','د.احمد عماره - د.احمد عمار نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(135,'2026-06-11','expense',2,NULL,NULL,NULL,NULL,100.00,'cash','محمد هيثم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(136,'2026-06-11','income',1,NULL,NULL,53,NULL,700.00,'cash','تبارك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(137,'2026-06-12','expense',2,NULL,NULL,NULL,NULL,150.00,'cash','محمد هيثم - تقفيلة حسابة كموظف مودريتور',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(138,'2026-06-11','expense',10,NULL,NULL,NULL,NULL,2020.00,'cash','شحن فيس بوك - رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(139,'2026-06-11','income',1,NULL,NULL,50,NULL,3000.00,'cash','على حاتم لومى كوزماتكس - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(140,'2026-06-12','expense',11,NULL,NULL,NULL,NULL,2650.00,'cash','عبدالله حريرة - ظبط حساب التصوير بفرق الكهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(141,'2026-06-12','expense',2,NULL,NULL,NULL,NULL,2900.00,'cash','محمد الشرقاوى - سلفة من شهر 6',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(142,'2026-06-10','income',1,NULL,NULL,NULL,NULL,1300.00,'cash','محمد شكرى - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(143,'2026-06-13','expense',2,NULL,NULL,NULL,NULL,2000.00,'cash','لبنى محمد - لبنى مرتب شهر 5',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(144,'2026-06-13','expense',2,NULL,NULL,NULL,NULL,2000.00,'cash','الاء عزت - الاء مرتب شهر 5',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(145,'2026-06-13','expense',2,NULL,NULL,NULL,NULL,800.00,'cash','ندي حجازي - ندي راتب شهر 5 كريسبي',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(146,'2026-06-13','expense',4,NULL,NULL,NULL,NULL,1520.00,'cash','شحن - شحن اعلانات فيسبوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(147,'2026-06-13','expense',4,NULL,NULL,NULL,NULL,1000.00,'cash','مصروفات - تكييف',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(148,'2026-06-13','income',1,NULL,NULL,54,NULL,5000.00,'cash','ملك المشوي - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(149,'2026-06-13','income',1,NULL,NULL,55,NULL,5000.00,'cash','القدس للمشويات - القدس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(150,'2026-06-13','income',1,NULL,NULL,51,NULL,3500.00,'cash','ارامكو',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(151,'2026-06-13','expense',2,NULL,NULL,NULL,NULL,3200.00,'cash','ارامكو - هوست ودومين',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(152,'2026-06-15','expense',2,NULL,NULL,NULL,NULL,350.00,'cash','لبنى محمد - لبني باقي رتب 5',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(153,'2026-06-15','expense',2,NULL,NULL,NULL,NULL,1715.00,'cash','الاء عزت - الاء باقي تقفيله وتقيلة الهويه حتي يوم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(154,'2026-06-15','expense',2,NULL,NULL,NULL,NULL,800.00,'cash','أحمد فهد - باقي تقفيلة احمد فهد حتي 15/6',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(155,'2026-06-15','income',1,NULL,NULL,51,NULL,15000.00,'cash','ارامكو - ارامكو ويب سايت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(156,'2026-06-15','expense',2,NULL,NULL,NULL,NULL,10000.00,'cash','محمد رضا - محمد رضا ويب سايت ارامكو',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(157,'2026-06-15','expense',4,NULL,NULL,NULL,NULL,1830.00,'cash','شحن - شحن اعلانات فيسبوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(158,'2026-06-15','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(159,'2026-06-15','income',1,NULL,NULL,56,NULL,560.00,'cash','اولاد سلامه - اولاد سلامه اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(160,'2026-06-15','income',1,NULL,NULL,45,NULL,2600.00,'cash','الطبري - تصوير ومونتاج الطبري',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(161,'2026-06-12','income',11,NULL,NULL,NULL,NULL,1200.00,'cash','اوردر ويدينج تبع عبدالله',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(162,'2026-06-12','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','مصروف مواصلات اوردر ويدينج',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(163,'2026-06-12','expense',11,NULL,NULL,NULL,NULL,1000.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(164,'2026-06-15','expense',11,NULL,NULL,NULL,NULL,400.00,'cash','موديل هاجر - موديل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(165,'2026-06-16','expense',4,NULL,NULL,NULL,NULL,680.00,'cash','تجديد نت - تجديد اشتراك نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(166,'2026-06-16','income',1,NULL,NULL,54,NULL,3500.00,'cash','ملك المشوي - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(167,'2026-06-16','income',1,NULL,NULL,55,NULL,3500.00,'cash','القدس للمشويات - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(168,'2026-06-16','expense',12,NULL,NULL,NULL,NULL,5000.00,'cash','ايجار مكتب - ايجار مكتب شهر 6',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(169,'2026-06-16','expense',12,NULL,NULL,NULL,NULL,1600.00,'cash','قسط تكييف - تبع اول قسط',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(170,'2026-06-16','income',1,NULL,NULL,40,NULL,5600.00,'cash','ماء البركة - حساب اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(171,'2026-06-16','expense',10,NULL,NULL,NULL,NULL,3030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(172,'2026-06-16','expense',11,NULL,NULL,NULL,NULL,880.00,'cash','سعر تذاكر جو باص - تذاكر جو باص',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(173,'2026-06-16','expense',11,NULL,NULL,NULL,NULL,500.00,'cash','عبدالله حريرة - سلفى يوم سفر مطروح',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(174,'2026-06-16','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','محمد هيثم - سلفة يوم سفر مطروح',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(175,'2026-06-17','expense',11,NULL,NULL,NULL,NULL,60.00,'cash','مواصلات - تكاتك للغرب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(176,'2026-06-17','expense',11,NULL,NULL,NULL,NULL,230.00,'cash','مواصلات - اجرة اسكندرية رايح',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(177,'2026-06-17','expense',11,NULL,NULL,NULL,NULL,850.00,'cash','مواصلات - مطروح رايح',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(178,'2026-06-17','expense',11,NULL,NULL,NULL,NULL,270.00,'cash','فطار - فطار اول يوم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(179,'2026-06-17','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','عبدالله حريرة - فى يده',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(180,'2026-06-17','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','محمد هيثم - فى يده',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(181,'2026-06-17','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','عبدالله حريرة - كاش سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(182,'2026-06-17','expense',11,NULL,NULL,NULL,NULL,50.00,'cash','تاكسى - مولصلات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(183,'2026-06-18','income',1,NULL,NULL,54,NULL,1500.00,'cash','ملك المشوي - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(184,'2026-06-18','income',1,NULL,NULL,55,NULL,1500.00,'cash','القدس للمشويات - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(185,'2026-06-18','income',1,NULL,NULL,55,NULL,2280.00,'cash','القدس للمشويات - اعلان متابعين',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(186,'2026-06-18','income',1,NULL,NULL,54,NULL,2280.00,'cash','ملك المشوي - اعلان متابعين',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(187,'2026-06-18','income',1,NULL,NULL,54,NULL,1140.00,'cash','ملك المشوي - اعلان تشويقى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(188,'2026-06-18','expense',2,NULL,NULL,NULL,NULL,500.00,'cash','محمد ونس - شغل تصميمات مطروح',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(189,'2026-06-18','expense',10,NULL,NULL,NULL,NULL,3030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(190,'2026-06-19','expense',11,NULL,NULL,NULL,NULL,50.00,'cash','مواصلات - ذهاب القدس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(191,'2026-06-19','expense',11,NULL,NULL,NULL,NULL,40.00,'cash','مواصلات - عودة القدس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(192,'2026-06-19','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله ومحمد هيثم - وهما رايحين يجيبو مسمار',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(193,'2026-06-19','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة - تانى يوم وقت مراح جاب سجاير',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(194,'2026-06-19','expense',11,NULL,NULL,NULL,NULL,240.00,'cash','فطار تانى يوم - فطار مدفوع كاش',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(195,'2026-06-19','expense',11,NULL,NULL,NULL,NULL,1000.00,'cash','عبدالله حريرة - سلفة للبيت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(196,'2026-06-19','expense',11,NULL,NULL,NULL,NULL,1650.00,'cash','يوم اليخت - اكل ونقل ويخت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(197,'2026-06-20','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','مواصلات وبيبسى - بيبسى وتاكسر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(198,'2026-06-20','expense',11,NULL,NULL,NULL,NULL,60.00,'cash','للتصوير - وشوش',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(199,'2026-06-20','expense',11,NULL,NULL,NULL,NULL,220.00,'cash','اكل - كشرى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(200,'2026-06-20','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','قهوة - قهوة كافية جمب السلطان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(201,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','عبدالله حريرة - من الشنطة الجلد سجاير',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(202,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,50.00,'cash','عبدالله حريرة - من الشنطة الجلد وفكرنى بيها',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(203,'2026-06-21','income',1,NULL,NULL,57,NULL,40000.00,'cash','مطاعم السلطان - تحت حساب الشغل كلة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(204,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,50.00,'cash','عبدالله حريرة - من الشنطة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(205,'2026-06-21','expense',2,NULL,NULL,NULL,NULL,1100.00,'cash','الاء عزت - تقفيلة التصفية',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(206,'2026-06-21','expense',10,NULL,NULL,NULL,NULL,2070.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(207,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','حبيب - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(208,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','حبيب - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(209,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','حبيب - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(210,'2026-06-21','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(211,'2026-06-21','expense',2,NULL,NULL,NULL,NULL,4675.00,'cash','محمد الشرقاوى - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(212,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,2000.00,'cash','عبدالله حريرة - سلف للبيت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(213,'2026-06-21','expense',2,NULL,NULL,NULL,NULL,1000.00,'cash','محمد الشرقاوى - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(214,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(215,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','عبدالله حريرة - سلفة كاش',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(216,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,350.00,'cash','اكل - اكل فراخ السلطان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(217,'2026-06-21','expense',11,NULL,NULL,NULL,NULL,50.00,'cash','مواصلات - تاكسى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(218,'2026-06-21','income',1,NULL,NULL,51,NULL,15000.00,'cash','ارامكو الموقع الجديد - باقى حساب موقع جديد',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(219,'2026-06-21','expense',2,NULL,NULL,NULL,NULL,14000.00,'cash','محمد رضا - باقى حساب الموقع الجديد',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(220,'2026-06-21','expense',2,NULL,NULL,NULL,NULL,1000.00,'cash','محمد رضا - تنزيل من القديم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(221,'2026-06-21','expense',4,NULL,NULL,NULL,NULL,310.00,'cash','شحن كهرباء - شحن كهرباء ليد فرحة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(222,'2026-06-22','expense',10,NULL,NULL,NULL,NULL,1040.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(223,'2026-06-22','expense',10,NULL,NULL,NULL,NULL,780.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(224,'2026-06-22','income',1,NULL,NULL,NULL,NULL,2600.00,'cash','شكرى فوتوغرافر - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(225,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,230.00,'cash','مواصلات - تاكسى الابيض',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(226,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,150.00,'cash','مواصلات - عودة ان درايف الابيض',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(227,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,500.00,'cash','اكل - فتة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(228,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,500.00,'cash','عبدالله حريرة - سلفة فى الابيض كاش',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(229,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','محمد هيثم - سلفة كاش',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(230,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,80.00,'cash','تاكسى - اول يوم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(231,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,80.00,'cash','تاكسى - تانى يوم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(232,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,80.00,'cash','تاكسى - رابع يوم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(233,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,40.00,'cash','تاكسى - رايح البوسيت اخر يوم من عمر افندى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(234,'2026-06-22','expense',10,NULL,NULL,NULL,NULL,4100.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(235,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,530.00,'cash','اكل - اكل وعيش فطار يوم نزول القدس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(236,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,25164.00,'cash','عبدالله حريرة - تنزيل من حساب عبدالله  وصلة من الدين',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(237,'2026-06-16','income',11,NULL,NULL,NULL,NULL,1000.00,'cash','ماء البركة - ريلز',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(238,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','ليد عبدالله تبع التصوير - مصروف بيبسى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(239,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','سجاير - محمد الشرقاوى وحبيب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(240,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','محمد هيثم - سلفة جمعية',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(241,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(242,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,465.00,'cash','اكل - اكل القدس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(243,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','مواصلات - تاكسى موقف',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(244,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','مواصلات - مانول باص',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(245,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,1060.00,'cash','مواصلات - 4 افراد باص من مطروح ل ايتاى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(246,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','شاى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(247,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,250.00,'cash','اكل - استراحة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(248,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة - سلفة فى يدة يوم الرجوع',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(249,'2026-06-22','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','محمد هيثم - سلفة فى يدة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(250,'2026-06-26','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','عبدالله حريرة - سلفة يوم سفر وليد',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(251,'2026-06-27','income',1,NULL,NULL,30,NULL,4200.00,'cash','ماى دريس - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(252,'2026-06-26','income',1,NULL,NULL,55,NULL,5000.00,'cash','القدس للمشويات - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(253,'2026-06-26','income',1,NULL,NULL,54,NULL,5000.00,'cash','ملك المشوي - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(254,'2026-06-26','income',1,NULL,NULL,41,NULL,640.00,'cash','اولاد مسعود - باقى حساب اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(255,'2026-06-26','income',11,NULL,NULL,NULL,NULL,5000.00,'cash','شركة النور - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(256,'2026-06-27','income',11,NULL,NULL,NULL,NULL,3500.00,'cash','شركة النور - باقى حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(257,'2026-06-26','expense',10,NULL,NULL,NULL,NULL,770.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(258,'2026-06-26','expense',10,NULL,NULL,NULL,NULL,2040.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(259,'2026-06-26','expense',2,NULL,NULL,NULL,NULL,400.00,'cash','محمد ونس - باقى حساب تصميمات مطروج باقى 100 ج',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(260,'2026-06-26','income',11,NULL,NULL,NULL,NULL,2000.00,'cash','وليد العباقرة - وليد اى ماث',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(261,'2026-06-26','expense',11,NULL,NULL,NULL,NULL,2000.00,'cash','عبدالله حريرة - عبدالله سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(262,'2026-06-27','expense',11,NULL,NULL,NULL,NULL,1000.00,'cash','محمد رمضان البص - كاميرا درون شغل النور',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(263,'2026-06-27','expense',2,NULL,NULL,NULL,NULL,1225.00,'cash','محمد الشرقاوى - سلفة ةتقفيل مرتب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(264,'2026-06-28','expense',4,NULL,NULL,NULL,NULL,300.00,'cash','شحن كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(265,'2026-06-29','expense',11,NULL,NULL,NULL,NULL,400.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(266,'2026-06-29','expense',11,NULL,NULL,NULL,NULL,500.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(267,'2026-06-29','expense',10,NULL,NULL,NULL,NULL,620.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(268,'2026-07-14','expense',7,NULL,NULL,NULL,NULL,500.00,'cash','نضافة - نضافة مرتين',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(269,'2026-06-29','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(270,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,2550.00,'cash','شحن فيس بوك - رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(271,'2026-07-14','income',1,NULL,NULL,40,NULL,3700.00,'cash','ماء البركة - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(272,'2026-07-14','expense',7,NULL,NULL,NULL,NULL,1215.00,'cash','اسانسير مره تقريبا كل سنه ومرافق - اسانسير ومرافق',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(273,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,2040.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(274,'2026-07-14','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(275,'2026-07-14','income',1,NULL,NULL,58,NULL,6000.00,'cash','كامل جزر - اشتراك تليجرام واعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(276,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,3050.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(277,'2026-07-14','income',1,NULL,NULL,59,NULL,1000.00,'cash','احمد سارى - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(278,'2026-07-14','income',1,NULL,NULL,41,NULL,1000.00,'cash','معرض اولاد مسعود - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(279,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,400.00,'cash','صيانة اجهزة كمبيوتر - صيانة اجهزة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(280,'2026-07-14','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(281,'2026-07-14','income',1,NULL,NULL,50,NULL,2000.00,'cash','على حاتم لومى كوزماتكس - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(282,'2026-07-03','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(283,'2026-07-04','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة - سلفة كاش',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(284,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,150.00,'cash','مصروفات مياة مرافق - مياة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(285,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,320.00,'cash','شحن كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(286,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,8000.00,'cash','فرق حساب تطوير جهاز - فرق جهاز كمبيوتر تطوير جهاز',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(287,'2026-07-04','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(288,'2026-07-14','expense',2,NULL,NULL,NULL,NULL,2320.00,'cash','داليا السيد - تصفية حساب موظف',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(289,'2026-07-14','expense',2,NULL,NULL,NULL,NULL,2000.00,'cash','لبنى محمد - تصفية حساب موظف',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(290,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,1040.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(291,'2026-07-14','expense',11,NULL,NULL,NULL,NULL,500.00,'cash','محمد هيثم - باقى مرتب تصوير',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(292,'2026-07-14','income',1,NULL,NULL,45,NULL,800.00,'cash','محمد السيد الطبرى - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(293,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,520.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(294,'2026-07-14','expense',2,NULL,NULL,NULL,NULL,1000.00,'cash','فرحة رشاد - حساب حضور 12 يوم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(295,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,350.00,'cash','مصروف خط موظف - حساب خط esim',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(296,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','مصروفات نضافة - نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(297,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,5070.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(298,'2026-07-14','income',1,NULL,NULL,60,NULL,4000.00,'cash','احمد يسرى اركيديا - حساب تصفية قديم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(299,'2026-07-14','income',1,NULL,NULL,60,NULL,8000.00,'cash','احمد يسرى اركيديا - تحت حساب شهر شغل باقى 2500',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(300,'2026-07-14','income',1,NULL,NULL,30,NULL,1500.00,'cash','ماى دريس - فرق حساب اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(301,'2026-07-14','expense',2,NULL,NULL,NULL,NULL,3000.00,'cash','محمد الشرقاوى - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(302,'2026-07-14','expense',2,NULL,NULL,NULL,NULL,2200.00,'cash','ندى حجازى - حساب شهر الا ادارة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(303,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,320.00,'cash','كهرباء - شحن كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(304,'2026-07-14','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(305,'2026-07-14','income',1,NULL,NULL,41,NULL,1000.00,'cash','معرض اولاد مسعود - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(306,'2026-07-14','income',1,NULL,NULL,40,NULL,1750.00,'cash','ماء البركة - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(307,'2026-07-14','income',1,NULL,NULL,59,NULL,200.00,'cash','احمد سارى - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(308,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,1560.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(309,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,50.00,'cash','مصروف - سكر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(310,'2026-07-14','income',1,NULL,NULL,61,NULL,2800.00,'cash','شركة النور - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(311,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,2030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(312,'2026-07-14','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','عبدالله حريرة - سلفة هيثم مواصلات اوردر الوزير',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(313,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,2040.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(314,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,685.00,'cash','تجديد نت - شحن نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(315,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,65.00,'cash','مصروفات - مناديل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(316,'2026-07-14','expense',13,NULL,NULL,NULL,NULL,1480.00,'cash','كامل جزر - تمن دفع اشتراك تليجرام',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(317,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,1040.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(318,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,2040.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(319,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,110.00,'cash','شحن كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(320,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,515.00,'cash','شحن كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(321,'2026-07-13','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(322,'2026-07-14','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(323,'2026-07-14','income',11,NULL,NULL,NULL,NULL,800.00,'cash','اوردر سكر تصوير - اوردر تجارى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(324,'2026-07-14','income',11,NULL,NULL,NULL,NULL,800.00,'cash','اوردر سكر تصوير - اوردر تجارى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(325,'2026-07-14','income',11,NULL,NULL,NULL,NULL,800.00,'cash','اوردر سكر تصوير - اوردر تجارى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(326,'2026-07-14','expense',11,NULL,NULL,NULL,NULL,800.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(327,'2026-07-14','expense',11,NULL,NULL,NULL,NULL,800.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(328,'2026-07-14','expense',11,NULL,NULL,NULL,NULL,800.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(329,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,1030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(330,'2026-07-14','income',1,NULL,NULL,59,NULL,2400.00,'cash','احمد سارى - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(331,'2026-07-14','income',1,NULL,NULL,52,NULL,8350.00,'cash','د احمد صالح - شهر مقدم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(332,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,5000.00,'cash','ايجار مكتب - شهر 7',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(333,'2026-07-14','expense',4,NULL,NULL,NULL,NULL,150.00,'cash','مصروفات - منظفات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(334,'2026-07-14','expense',10,NULL,NULL,NULL,NULL,1650.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(335,'2026-07-14','income',1,NULL,NULL,62,NULL,600.00,'cash','فتحى النكلاوى - حساب تصميمات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(336,'2026-07-14','income',1,NULL,NULL,56,NULL,700.00,'cash','اولاد سلامة - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(337,'2026-07-16','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(338,'2026-07-16','expense',10,NULL,NULL,NULL,NULL,2020.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(339,'2026-07-16','income',1,NULL,NULL,60,NULL,2500.00,'cash','م احمد يسرى اركيديا - باقى حساب بادجيت شهرية',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(340,'2026-07-16','expense',4,NULL,NULL,NULL,NULL,700.00,'cash','فاتورة خطوط',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(341,'2026-07-16','income',1,NULL,NULL,41,NULL,1000.00,'cash','معرض اولاد مسعود - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(342,'2026-07-16','expense',10,NULL,NULL,NULL,NULL,1300.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(343,'2026-07-16','expense',11,NULL,NULL,NULL,NULL,9356.00,'cash','عبدالله حريرة - ظبط رصيد حساب عبدالله لصبح صفر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(344,'2026-07-16','expense',11,NULL,NULL,NULL,NULL,3600.00,'cash','فرق حساب تسعير جهاز عبدالله - الجهاز مفصول 31 الف وكنا حاطين 25 الف',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(345,'2026-07-24','income',1,NULL,NULL,63,NULL,900.00,'cash','الشربتلى للحج والعمرة - حساب تصوير ريلز',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(346,'2026-07-24','expense',7,NULL,NULL,NULL,NULL,400.00,'cash','ضيافة كافية - ضيافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(347,'2026-07-24','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(348,'2026-07-24','expense',11,NULL,NULL,NULL,NULL,150.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(349,'2026-07-24','expense',10,NULL,NULL,NULL,NULL,1510.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(350,'2026-07-24','expense',12,NULL,NULL,NULL,NULL,3600.00,'cash','قسط تكييف - قسط رقم 2 تكييف باقى 4',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(351,'2026-07-24','expense',10,NULL,NULL,NULL,NULL,1750.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(352,'2026-07-24','expense',4,NULL,NULL,NULL,NULL,110.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(353,'2026-07-24','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','نضافة - نضافة مكتب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(354,'2026-07-24','expense',4,NULL,NULL,NULL,NULL,200.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(355,'2026-07-24','expense',4,NULL,NULL,NULL,NULL,300.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(356,'2026-07-24','expense',10,NULL,NULL,NULL,NULL,1220.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(357,'2026-07-24','expense',11,NULL,NULL,NULL,NULL,400.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(358,'2026-07-24','income',1,NULL,NULL,30,NULL,10000.00,'cash','ماى دريس - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(359,'2026-07-24','expense',10,NULL,NULL,NULL,NULL,6010.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(360,'2026-07-24','expense',4,NULL,NULL,NULL,NULL,530.00,'cash','فيزا دولارية - استخراج فيزا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(361,'2026-07-24','expense',11,NULL,NULL,NULL,NULL,1000.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(362,'2026-07-24','expense',4,NULL,NULL,NULL,NULL,40.00,'cash','شاى - مصروفات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(363,'2026-07-24','expense',14,NULL,NULL,NULL,NULL,1000.00,'cash','ميديا جلو - تسويق',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(364,'2026-07-24','income',1,NULL,NULL,30,NULL,2000.00,'cash','ماى دريس - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(365,'2026-07-24','expense',7,NULL,NULL,NULL,NULL,680.00,'cash','تجديد نت - مصروفات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(366,'2026-07-24','expense',10,NULL,NULL,NULL,NULL,1030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(367,'2026-07-24','income',1,NULL,NULL,62,NULL,2000.00,'cash','فتحى النكلاوى - تصميمات وارداة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(368,'2026-07-24','income',1,NULL,NULL,41,NULL,1000.00,'cash','معرض اولاد مسعود - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(369,'2026-07-24','income',1,NULL,NULL,57,NULL,20000.00,'cash','مطاعم السلطان - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(370,'2026-07-24','expense',10,NULL,NULL,NULL,NULL,5070.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(371,'2026-07-24','expense',2,NULL,NULL,NULL,NULL,1500.00,'cash','فرحة رشاد - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(372,'2026-07-24','expense',7,NULL,NULL,NULL,NULL,125.00,'cash','مناديل ومعطر - مصروفات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(373,'2026-07-24','expense',7,NULL,NULL,NULL,NULL,250.00,'cash','شاى وسكر ونسكافية وينسون - مصروفات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(374,'2026-07-24','income',11,NULL,NULL,NULL,NULL,800.00,'cash','اوادر تصوير تجارى الوزير - اوردر تجارى سكر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(375,'2026-07-24','expense',11,NULL,NULL,NULL,NULL,800.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(376,'2026-07-24','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(377,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,100.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(378,'2026-08-10','income',1,NULL,NULL,64,NULL,700.00,'cash','جرين اتش - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(379,'2026-08-10','income',1,NULL,NULL,65,NULL,5000.00,'cash','مروة علام - شفل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(380,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,305.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(381,'2026-08-10','expense',15,NULL,NULL,NULL,NULL,1840.00,'cash','شحن فيزا لاحل محموج كويدار - شحن 35 دولار',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(382,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,3030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(383,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,1000.00,'cash','اسانسير وايرات - وايرات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(384,'2026-08-10','income',1,NULL,NULL,37,NULL,500.00,'cash','د اسماء مشرف - تقفيلة حساب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(385,'2026-08-10','income',1,NULL,NULL,66,NULL,1800.00,'cash','محمود قويدار - اشتراك تليجرام',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(386,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,1010.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(387,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,1005.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(388,'2026-08-10','income',1,NULL,NULL,30,NULL,3000.00,'cash','ماى دريس - اعلانت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(389,'2026-08-10','income',1,NULL,NULL,67,NULL,15000.00,'cash','اطلالة العقارية - شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(390,'2026-08-10','expense',2,NULL,NULL,NULL,NULL,6500.00,'cash','مصطفى مسعود - دزء من مرتب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(391,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,200.00,'cash','مرافق شهر 7',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(392,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,310.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(393,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,190.00,'cash','مصروفات ادارية - ورق وسكتش',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(394,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,210.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(395,'2026-08-10','expense',8,NULL,NULL,NULL,NULL,110.00,'cash','تيك توك ميديا جلو - شحن تيك توك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(396,'2026-08-10','expense',8,NULL,NULL,NULL,NULL,220.00,'cash','تيك توك ميديا جلو - شحن تيك توك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(397,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,1520.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(398,'2026-08-10','income',1,NULL,NULL,59,NULL,1000.00,'cash','احمد سارى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(399,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,2100.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(400,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','نضافة مكتب - نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(401,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,2600.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(402,'2026-08-10','expense',2,NULL,NULL,NULL,NULL,3000.00,'cash','الاء كارم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(403,'2026-08-10','income',1,NULL,NULL,30,NULL,8150.00,'cash','ماى دريس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(404,'2026-08-10','income',1,NULL,NULL,68,NULL,1050.00,'cash','جيرلز شوب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(405,'2026-08-10','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(406,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,300.00,'cash','اكل - عبدالله ومحمد والشرقاوى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(407,'2026-08-10','expense',16,NULL,NULL,NULL,NULL,1500.00,'cash','احمد سلمان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(408,'2026-08-10','income',1,NULL,NULL,NULL,NULL,2000.00,'cash','محمد الشرقاوى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(409,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,2600.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(410,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,300.00,'cash','مصروف خط ا سيم ناديين - خط',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(411,'2026-08-10','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','عبدالله حريرة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(412,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,100.00,'cash','اكرامية فنى تكييف - تكييف',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(413,'2026-08-10','expense',2,NULL,NULL,NULL,NULL,100.00,'cash','الاء كارم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(414,'2026-08-10','income',1,NULL,NULL,30,NULL,4500.00,'cash','ماى دريس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(415,'2026-08-10','expense',2,NULL,NULL,NULL,NULL,1950.00,'cash','نادين غزال',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(416,'2026-08-10','expense',2,NULL,NULL,NULL,NULL,920.00,'cash','فرح رشاد',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(417,'2026-08-10','income',1,NULL,NULL,45,NULL,3000.00,'cash','الطبرى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(418,'2026-08-10','income',1,NULL,NULL,30,NULL,5500.00,'cash','ماى دريس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(419,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,2600.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(420,'2026-08-10','expense',15,NULL,NULL,NULL,NULL,520.00,'cash','شحن فيزا دولارية لشحن بلاجن - فيزا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(421,'2026-08-10','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','محمد هيثم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(422,'2026-08-10','expense',11,NULL,NULL,NULL,NULL,1700.00,'cash','محمد هيثم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(423,'2026-08-10','expense',2,NULL,NULL,NULL,NULL,2000.00,'cash','مصطفى مسعود',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(424,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,130.00,'cash','مناديل ومعطر - مناديل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(425,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,200.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(426,'2026-08-10','expense',2,NULL,NULL,NULL,NULL,2500.00,'cash','ندى حجازى - مرتب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(427,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,3150.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(428,'2026-08-10','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(429,'2026-08-10','income',1,NULL,NULL,69,NULL,20000.00,'cash','وثاق الحق - عربون ويب سايت وبروفايل ولوجو',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(430,'2026-08-10','income',1,NULL,NULL,32,NULL,700.00,'cash','ضياء حسن - تةثيق شهرين',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(431,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,2100.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(432,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,3100.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(433,'2026-08-10','income',1,NULL,NULL,40,NULL,3500.00,'cash','ماء البركة - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(434,'2026-08-10','income',1,NULL,NULL,40,NULL,420.00,'cash','ماء البركة - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(435,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,205.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(436,'2026-08-10','income',17,NULL,NULL,NULL,NULL,250.00,'cash','احمد عمارة - حساب شهر الانترنت اشتراك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(437,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,700.00,'cash','تجديد نت - نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(438,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,3150.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(439,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,2000.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(440,'2026-08-10','income',1,NULL,NULL,70,NULL,20000.00,'cash','مول فيجا - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(441,'2026-08-10','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(442,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,500.00,'cash','نضافة مكتب مرتين - نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(443,'2026-08-10','expense',4,NULL,NULL,NULL,NULL,400.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(444,'2026-08-10','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(445,'2026-08-10','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','بنزين سيارة اول مرة تصوير مول فيجا - بنزين عربية',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(446,'2026-08-10','expense',18,NULL,NULL,52,NULL,250.00,'cash','د احمد صالح - د احمد ريتود باى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(447,'2026-08-10','expense',11,NULL,NULL,NULL,NULL,1000.00,'cash','اوردر تصوير درون مول فيجا الدلنجات - درون مول فيجا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(448,'2026-08-10','income',1,NULL,NULL,30,NULL,2000.00,'cash','ماى دريس - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(449,'2026-08-10','expense',10,NULL,NULL,NULL,NULL,5200.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(450,'2026-08-11','income',1,NULL,NULL,45,NULL,1200.00,'cash','الطبرى - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(451,'2026-08-13','income',1,NULL,NULL,71,NULL,700.00,'cash','محل ورد - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(452,'2026-08-13','expense',4,NULL,NULL,NULL,NULL,850.00,'cash','فاتورة خطوط - خطوط',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(453,'2026-08-13','expense',10,NULL,NULL,NULL,NULL,3700.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(454,'2026-08-13','income',1,NULL,NULL,67,NULL,6000.00,'cash','اطلالة العقارية - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(455,'2026-08-13','expense',2,NULL,NULL,NULL,NULL,6000.00,'cash','مصطفى مسعود - جزء من نسبتة بالهوية بتاعة اطلالة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(456,'2026-08-13','expense',10,NULL,NULL,NULL,NULL,810.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(457,'2026-08-13','expense',10,NULL,NULL,NULL,NULL,1870.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(458,'2026-08-13','income',1,NULL,NULL,65,NULL,2700.00,'cash','مروة علام - باقى حساب الشهر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(459,'2026-08-13','expense',12,NULL,NULL,NULL,NULL,3600.00,'cash','قسط تكييف - القسط التالت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(460,'2026-08-13','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(461,'2026-08-13','expense',10,NULL,NULL,NULL,NULL,5050.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(462,'2026-08-13','expense',4,NULL,NULL,NULL,NULL,170.00,'cash','دفع خط ارضى - خط ارضى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(463,'2026-08-13','expense',4,NULL,NULL,NULL,NULL,105.00,'cash','سكر وشاى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(464,'2026-08-13','expense',4,NULL,NULL,NULL,NULL,400.00,'cash','شحن كهرباء - كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(465,'2026-08-13','income',11,NULL,NULL,NULL,NULL,12000.00,'cash','عدد 9 اوردرات تبع عبدالله - تجارى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(466,'2026-08-13','expense',11,NULL,NULL,NULL,NULL,12000.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(467,'2026-08-13','expense',11,NULL,NULL,NULL,NULL,11618.00,'cash','عبدالله حريرة - دين على عبدالله للشركة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(468,'2026-08-13','income',1,NULL,NULL,72,NULL,20000.00,'cash','مصنع العباسى - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(469,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,2070.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(470,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,1650.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(471,'2026-09-05','income',1,NULL,NULL,68,NULL,1140.00,'cash','محمد الصياد جيرلز شوب - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(472,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,810.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(473,'2026-09-05','expense',20,NULL,NULL,NULL,NULL,250.00,'cash','مواصلات العباسى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(474,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,3050.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(475,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,5100.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(476,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,5000.00,'cash','مصروفات - ايجار شهر 8 مكتب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(477,'2026-09-05','expense',21,NULL,NULL,NULL,NULL,850.00,'cash','اركيديا - طباعة احمد يسرى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(478,'2026-09-05','income',1,NULL,NULL,52,NULL,13200.00,'cash','د احمد صالح - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(479,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,400.00,'cash','مصروفات - ضيافة كافية',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(480,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,75.00,'cash','مصروفات - كابل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(481,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,500.00,'cash','مصروفات - اكل ف المكتب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(482,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','مصروفات - نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(483,'2026-09-05','income',1,NULL,NULL,45,NULL,1050.00,'cash','د محمد السيد الطبرى - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(484,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,2550.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(485,'2026-09-05','expense',6,NULL,NULL,NULL,NULL,310.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(486,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,2600.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(487,'2026-09-05','income',1,NULL,NULL,41,NULL,1000.00,'cash','اواد مسعود - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(488,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,400.00,'cash','مصروفات - نوت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(489,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,3030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(490,'2026-09-05','income',1,NULL,NULL,39,NULL,2000.00,'cash','معامل الايمان - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(491,'2026-09-05','income',1,NULL,NULL,39,NULL,3500.00,'cash','معامل الايمان - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(492,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,70.00,'cash','مصروفات - حبارة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(493,'2026-09-05','income',1,NULL,NULL,73,NULL,1000.00,'cash','م عمر قنديل - تصوير',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(494,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,3060.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(495,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,3060.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(496,'2026-09-05','income',1,NULL,NULL,30,NULL,5000.00,'cash','ماى دريس - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(497,'2026-09-05','expense',8,NULL,NULL,NULL,NULL,1417.00,'cash','شحن تيك توك - شحن تيك توك ريتوت باى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(498,'2026-09-05','expense',8,NULL,NULL,NULL,NULL,300.00,'cash','شحن تيك توك - اطلالة ريتوت باى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(499,'2026-09-05','expense',8,NULL,NULL,NULL,NULL,300.00,'cash','شحن تيك توك - اطلالة ريتوت باى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(500,'2026-09-05','expense',8,NULL,NULL,NULL,NULL,300.00,'cash','شحن تيك توك - د احمد ريتود باى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(501,'2026-09-05','income',1,NULL,NULL,67,NULL,15900.00,'cash','اطلالة العقارية - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(502,'2026-09-05','expense',22,NULL,NULL,NULL,NULL,10000.00,'cash','عبد الفتاح خيرى مسحووب ارباح نقدا - عبدالفتاح خيرى مسحوب نقدا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(503,'2026-09-05','income',1,NULL,NULL,30,NULL,1700.00,'cash','ماى دريس - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(504,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,8160.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(505,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,700.00,'cash','مصروفات - تجديد نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(506,'2026-09-05','expense',23,NULL,NULL,NULL,NULL,200.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(507,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,4040.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(508,'2026-09-05','expense',23,NULL,NULL,NULL,NULL,200.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(509,'2026-09-05','expense',24,NULL,NULL,NULL,NULL,250.00,'cash','نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(510,'2026-09-05','income',1,NULL,NULL,74,NULL,5000.00,'cash','مركز روفان - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(511,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,3000.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(512,'2026-09-05','expense',23,NULL,NULL,NULL,NULL,1050.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(513,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,55.00,'cash','مصروفات - شاى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(514,'2026-09-05','income',1,NULL,NULL,60,NULL,4000.00,'cash','اركيديا - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(515,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,770.00,'cash','دومين موقع ميديا جلو - دومين',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(516,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,95.00,'cash','مصروفات - سكر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(517,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,90.00,'cash','مصروفات - معطر مناديل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(518,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,50.00,'cash','مصروفات - سكر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(519,'2026-09-05','expense',10,NULL,NULL,NULL,NULL,3030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(520,'2026-09-05','income',1,NULL,NULL,75,NULL,4000.00,'cash','محمد ونس - حساب اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(521,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,4000.00,'cash','شحن فيس بوك - تحت حساب اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(522,'2026-09-05','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(523,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,3030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(524,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,1010.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(525,'2026-09-05','income',1,NULL,NULL,40,NULL,1750.00,'cash','ماء البركة - اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(526,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,2030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(527,'2026-09-05','income',1,NULL,NULL,41,NULL,2800.00,'cash','اولاد مسعود - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(528,'2026-09-05','expense',8,NULL,NULL,NULL,NULL,1040.00,'cash','شحن تيك توك - شحن ريدوت باى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(529,'2026-09-05','expense',8,NULL,NULL,NULL,NULL,1140.00,'cash','شحن تيك توك - شحن تيك توك ماى دريس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(530,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,855.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(531,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,810.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(532,'2026-09-05','income',1,NULL,NULL,68,NULL,2800.00,'cash','محمد الصياد جيرلز شوب - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(533,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,1520.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(534,'2026-09-05','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','محمد هيثم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(535,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,115.00,'cash','مصروفات - معطر وبريل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(536,'2026-09-05','expense',24,NULL,NULL,NULL,NULL,250.00,'cash','نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(537,'2026-09-05','income',1,NULL,NULL,76,NULL,1950.00,'cash','احمد الشبانى دومين وايميل - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(538,'2026-09-05','expense',1,NULL,NULL,76,NULL,1550.00,'cash','احمد شبانى - محمد رضا - دومين وميل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(539,'2026-09-05','expense',11,NULL,NULL,NULL,NULL,350.00,'cash','عبدالله حريرة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(540,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,1510.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(541,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,400.00,'cash','مصروفات - توثيق بيدج فيس بوك وانستجرام',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(542,'2026-09-05','income',1,NULL,NULL,30,NULL,5400.00,'cash','ماى دريس - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(543,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,2020.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(544,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,3030.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(545,'2026-09-05','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','محمد هيثم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(546,'2026-09-05','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(547,'2026-09-05','income',1,NULL,NULL,45,NULL,880.00,'cash','د محمد السيد الطبرى - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(548,'2026-09-05','expense',23,NULL,NULL,NULL,NULL,300.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(549,'2026-09-05','expense',2,NULL,NULL,NULL,NULL,2400.00,'cash','ندى حجازى - مرتب 8',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(550,'2026-09-05','expense',2,NULL,NULL,NULL,NULL,3000.00,'cash','فرحة رشاد - مرتب 8',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(551,'2026-09-05','expense',25,NULL,NULL,NULL,NULL,1500.00,'cash','ملك حجازى - ملك حجازى تصوير 2 ريلز روفان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(552,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,220.00,'cash','مصروفات - جمناى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(553,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','مصروفات - جى بى تى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(554,'2026-09-05','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(555,'2026-09-05','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(556,'2026-09-05','expense',8,NULL,NULL,NULL,NULL,2280.00,'cash','شحن تيك توك - شحن تيك توك ماى دريس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(557,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,2020.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(558,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,110.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(559,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,310.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(560,'2026-09-05','expense',19,NULL,NULL,NULL,NULL,2900.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(561,'2026-09-05','expense',4,NULL,NULL,NULL,NULL,700.00,'cash','تجديد نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(562,'2026-09-05','income',26,NULL,NULL,NULL,NULL,250.00,'cash','احمد عمارة - نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(563,'2026-09-05','income',1,NULL,NULL,70,NULL,8500.00,'cash','مول فيجا - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(564,'2026-09-05','income',1,NULL,NULL,30,NULL,4000.00,'cash','ماى دريس - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(565,'2026-09-05','income',1,NULL,NULL,72,NULL,35000.00,'cash','مصنع العباسى - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(566,'2026-09-05','expense',2,NULL,NULL,NULL,NULL,7000.00,'cash','محمد الشرقاوى - نقفيل مرتب شهر 7',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(567,'2026-09-05','expense',2,NULL,NULL,NULL,NULL,10000.00,'cash','محمد الشرقاوى - مرتب 8',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(568,'2026-09-05','income',1,NULL,NULL,67,NULL,4000.00,'cash','اطلالة العقارية - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(569,'2026-09-05','income',1,NULL,NULL,67,NULL,9000.00,'cash','اطلالة العقارية - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(570,'2026-09-05','income',1,NULL,NULL,70,NULL,10000.00,'cash','مول فيجا - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(571,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,310.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(572,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,4550.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(573,'2026-09-19','expense',6,NULL,NULL,NULL,NULL,300.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(574,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,1810.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(575,'2026-09-19','income',27,NULL,NULL,NULL,NULL,12500.00,'cash','محمد ونس - لرفع اعلانات عملائة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(576,'2026-09-19','income',27,NULL,NULL,NULL,NULL,3000.00,'cash','محمد ونس - لرفع اعلانات عملائة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(577,'2026-09-19','expense',27,NULL,NULL,NULL,NULL,12500.00,'cash','محمد ونس - شحن رصيد اعلانى بدون عمولات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(578,'2026-09-19','expense',27,NULL,NULL,NULL,NULL,3000.00,'cash','محمد ونس - شحن رصيد اعلانى بدون عمولات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(579,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,2200.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(580,'2026-09-19','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(581,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,100.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(582,'2026-09-19','income',1,NULL,NULL,40,NULL,2500.00,'cash','ماء البركة - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(583,'2026-09-19','income',1,NULL,NULL,39,NULL,5000.00,'cash','معامل الايمان - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(584,'2026-09-19','income',1,NULL,NULL,77,NULL,700.00,'cash','سيدار للاثاث - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(585,'2026-09-19','income',1,NULL,NULL,78,NULL,1000.00,'cash','د محمد عبدالجواد - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(586,'2026-09-19','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','نضافة مكتب - نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(587,'2026-09-19','expense',2,NULL,NULL,NULL,NULL,3500.00,'cash','نادين غزال - مرتب وكوميشن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(588,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,1040.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(589,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,890.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(590,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,100.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(591,'2026-09-19','income',1,NULL,NULL,NULL,NULL,5000.00,'cash','محمد الشرقاوى - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(592,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,1810.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(593,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,1400.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(594,'2026-09-19','expense',6,NULL,NULL,NULL,NULL,300.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(595,'2026-09-19','expense',1,NULL,NULL,60,NULL,1350.00,'cash','اركيديا - طباعة اركيديا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(596,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,1150.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(597,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,2000.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(598,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,2000.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(599,'2026-09-19','income',1,NULL,NULL,67,NULL,6000.00,'cash','اطلالة العقارية - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(600,'2026-09-19','expense',2,NULL,NULL,NULL,NULL,6000.00,'cash','مصطفى مسعود',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(601,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,1500.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(602,'2026-09-19','expense',1,NULL,NULL,NULL,NULL,2000.00,'cash','محمد الشرقاوى - طباعة محمد الشرقاوى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(603,'2026-09-19','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(604,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,1000.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(605,'2026-09-19','expense',11,NULL,NULL,NULL,NULL,1600.00,'cash','محمد هيثم - تقفيلة شهر 8',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(606,'2026-09-19','income',1,NULL,NULL,NULL,NULL,4100.00,'cash','هدايا - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(607,'2026-09-19','expense',6,NULL,NULL,NULL,NULL,300.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(608,'2026-09-19','income',1,NULL,NULL,74,NULL,3000.00,'cash','روفان - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(609,'2026-09-19','expense',2,NULL,NULL,NULL,NULL,3000.00,'cash','الاء كارم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(610,'2026-09-19','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','نضافة مكتب - نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(611,'2026-09-19','expense',4,NULL,NULL,NULL,NULL,1170.00,'cash','مصروفات - مرافق 8 واسانسير 1000',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(612,'2026-09-19','expense',2,NULL,NULL,NULL,NULL,280.00,'cash','الاء كارم - باقى مرتب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(613,'2026-09-19','income',1,NULL,NULL,63,NULL,4800.00,'cash','الشربتلى - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(614,'2026-09-19','expense',6,NULL,NULL,NULL,NULL,250.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(615,'2026-09-19','expense',4,NULL,NULL,NULL,NULL,5000.00,'cash','ايجار مكتب - ايجار مكتب شهر 9',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(616,'2026-09-19','expense',4,NULL,NULL,NULL,NULL,670.00,'cash','فاتورة خطوط - خطوط',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(617,'2026-09-19','expense',2,NULL,NULL,NULL,NULL,4700.00,'cash','مصطفى مسعود - نسبة هوية اطلالة وباقى مرتب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(618,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,1000.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(619,'2026-09-19','income',1,NULL,NULL,79,NULL,2000.00,'cash','حضانة بابلز - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(620,'2026-09-19','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(621,'2026-09-19','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(622,'2026-09-19','expense',10,NULL,NULL,NULL,NULL,4010.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(623,'2026-09-19','expense',4,NULL,NULL,NULL,NULL,700.00,'cash','تجديد نت - نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(624,'2026-09-19','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(625,'2026-09-19','income',1,NULL,NULL,30,NULL,5850.00,'cash','ماى دريس - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(626,'2026-09-19','expense',4,NULL,NULL,NULL,NULL,70.00,'cash','مصروفات - شاى وسر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(627,'2026-09-19','expense',6,NULL,NULL,NULL,NULL,200.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(628,'2026-09-19','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(629,'2026-09-19','expense',8,NULL,NULL,NULL,NULL,1380.00,'cash','ماى دريس - شحن تيك توك ماى دريس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(630,'2026-09-19','expense',4,NULL,NULL,NULL,NULL,4075.00,'cash','اعلانات تسويقية - اعلانات فيس ميديا جلو انجليزى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(631,'2026-09-19','expense',4,NULL,NULL,NULL,NULL,2470.00,'cash','اعلانات - اعلانات فيس ميديا جلو اقاليم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(632,'2026-09-19','expense',2,NULL,NULL,NULL,NULL,6000.00,'cash','محمد الشرقاوى - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(633,'2026-09-22','income',1,NULL,NULL,57,NULL,23000.00,'cash','مطاعم السلطان - باقى شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(634,'2026-09-22','income',1,NULL,NULL,70,NULL,10000.00,'cash','مول فيجا - عربون شهر 10',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(635,'2026-09-22','expense',12,NULL,NULL,NULL,NULL,3600.00,'cash','قسط ميديا جلو تكييف - قسط تكييف',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(636,'2026-09-22','expense',2,NULL,NULL,NULL,NULL,3000.00,'cash','مصطفى مسعود - باقى نسبة اطلالة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(637,'2026-09-22','expense',10,NULL,NULL,NULL,NULL,3060.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(638,'2026-09-22','expense',11,NULL,NULL,NULL,NULL,800.00,'cash','محمد هيثم - سلفة اجمالى حتى الان شهر 9 = 1000 جنية',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(639,'2026-09-22','expense',1,NULL,NULL,NULL,NULL,1900.00,'cash','محمد الشرقاوى - مطبعة سلمان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(640,'2026-09-22','expense',2,NULL,NULL,NULL,NULL,4000.00,'cash','محمد الشرقاوى - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(641,'2026-09-22','expense',10,NULL,NULL,NULL,NULL,4040.00,'cash','شحن فيس بوك - شحن رصيد اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(642,'2026-09-22','expense',6,NULL,NULL,NULL,NULL,1000.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(643,'2026-09-22','expense',28,NULL,NULL,NULL,NULL,200.00,'cash','مياة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(644,'2026-09-22','expense',2,NULL,NULL,NULL,NULL,2000.00,'cash','محمد ونس - سلفة من مرتب 9',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(645,'2026-09-22','expense',6,NULL,NULL,NULL,NULL,400.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(646,'2026-09-22','expense',6,NULL,NULL,NULL,NULL,100.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(647,'2026-09-22','income',11,NULL,NULL,NULL,NULL,1000.00,'cash','اوردر تجارى - سكر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(648,'2026-09-22','income',11,NULL,NULL,NULL,NULL,800.00,'cash','اوردر تجارى - سكر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(649,'2026-09-22','income',11,NULL,NULL,NULL,NULL,800.00,'cash','اوردر تجارى - سكر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(650,'2026-09-22','income',11,NULL,NULL,NULL,NULL,1000.00,'cash','تبع عبدالله - حسام سعد',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(651,'2026-09-22','income',11,NULL,NULL,NULL,NULL,1000.00,'cash','تبع عبدالله - حسام سعد',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(652,'2026-09-22','income',11,NULL,NULL,NULL,NULL,1000.00,'cash','تبع عبدالله - حسام سعد',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(653,'2026-09-22','income',11,NULL,NULL,NULL,NULL,2000.00,'cash','تبع عبدالله - شكرى',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(654,'2026-09-22','income',11,NULL,NULL,NULL,NULL,900.00,'cash','تبع عبدالله - شهد ستور',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(655,'2026-09-22','expense',11,NULL,NULL,NULL,NULL,1000.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(656,'2026-09-22','expense',11,NULL,NULL,NULL,NULL,800.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(657,'2026-09-22','expense',11,NULL,NULL,NULL,NULL,800.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(658,'2026-09-22','expense',11,NULL,NULL,NULL,NULL,1000.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(659,'2026-09-22','expense',11,NULL,NULL,NULL,NULL,1000.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(660,'2026-09-22','expense',11,NULL,NULL,NULL,NULL,1000.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(661,'2026-09-22','expense',11,NULL,NULL,NULL,NULL,2000.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(662,'2026-09-22','expense',11,NULL,NULL,NULL,NULL,900.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(663,'2026-09-22','income',1,NULL,NULL,60,NULL,10000.00,'cash','اركيديا - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(664,'2026-09-23','expense',11,NULL,NULL,NULL,NULL,7995.00,'cash','عبدالله حريرة - اجمالى دين عبدالله 7995 + 11618 - 19613',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(665,'2026-10-26','expense',2,NULL,NULL,NULL,NULL,8000.00,'cash','محمد رضا - من حساب CRM',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(666,'2026-10-26','income',1,NULL,NULL,74,NULL,2000.00,'cash','روفان - باقى حساب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(667,'2026-10-26','income',1,NULL,NULL,80,NULL,1400.00,'cash','الاسبانى - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(668,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,1200.00,'cash','شحن اعلانات فيس بوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(669,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,710.00,'cash','شحن اعلانات فيس بوك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(670,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,2000.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(671,'2026-10-26','expense',4,NULL,NULL,NULL,NULL,275.00,'cash','مصروفات - مرافق',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(672,'2026-10-26','income',1,NULL,NULL,81,NULL,1300.00,'cash','بداية',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(673,'2026-10-26','expense',2,NULL,NULL,NULL,NULL,2000.00,'cash','محمد ونس - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(674,'2026-10-26','expense',4,NULL,NULL,NULL,NULL,95.00,'cash','مصروفات - مناديل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(675,'2026-10-26','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(676,'2026-10-26','expense',4,NULL,NULL,NULL,NULL,700.00,'cash','تجديد نت - نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(677,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,830.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(678,'2026-10-26','income',1,NULL,NULL,82,NULL,2000.00,'cash','الهندسية جروب - تقفيلة حساب',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(679,'2026-10-26','income',17,NULL,NULL,NULL,NULL,250.00,'cash','د احمد عمارة - جزء نت اشتراك',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(680,'2026-10-26','expense',2,NULL,NULL,NULL,NULL,6500.00,'cash','مصطفى مسعود - مرتب شهر 9',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(681,'2026-10-26','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(682,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,1030.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(683,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(684,'2026-10-26','income',1,NULL,NULL,70,NULL,7000.00,'cash','مول فيجا - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(685,'2026-10-26','income',1,NULL,NULL,30,NULL,2100.00,'cash','ماى دريس - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(686,'2026-10-26','expense',8,NULL,NULL,NULL,NULL,1200.00,'cash','شحن تيك توك - شحن تيك توك ماى دريس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(687,'2026-10-26','income',1,NULL,NULL,83,NULL,3000.00,'cash','بريشكا - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(688,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,1500.00,'cash','محمد هيثم - من مرتبة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(689,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,1000.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(690,'2026-10-26','expense',4,NULL,NULL,NULL,NULL,120.00,'cash','مصروفات - مياة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(691,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,1400.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(692,'2026-10-26','income',1,NULL,NULL,84,NULL,3000.00,'cash','تشيكن فارم - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(693,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,300.00,'cash','عبدالله حريرة - سلف',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(694,'2026-10-26','expense',2,NULL,NULL,NULL,NULL,5000.00,'cash','محمد ونس - تسوية حساب محمد ونس فاضلة 3000',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(695,'2026-10-26','expense',4,NULL,NULL,NULL,NULL,700.00,'cash','مصروفات - خطوط',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(696,'2026-10-26','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','مصروفات - نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(697,'2026-10-26','expense',4,NULL,NULL,NULL,NULL,470.00,'cash','مصروفات - خطوط',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(698,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,1040.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(699,'2026-10-26','income',1,NULL,NULL,83,NULL,5700.00,'cash','بريشكا - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(700,'2026-10-26','income',1,NULL,NULL,30,NULL,2000.00,'cash','ماى دريس - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(701,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(702,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,520.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(703,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,400.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(704,'2026-10-26','income',1,NULL,NULL,39,NULL,4500.00,'cash','معامل الايمان - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(705,'2026-10-26','expense',2,NULL,NULL,NULL,NULL,1000.00,'cash','الاء كارم - سلفة من 9',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(706,'2026-10-26','expense',4,NULL,NULL,NULL,NULL,500.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(707,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,2020.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(708,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(709,'2026-10-26','income',1,NULL,NULL,NULL,NULL,1280.00,'cash','تمويل - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(710,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,1010.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(711,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(712,'2026-10-26','income',1,NULL,NULL,30,NULL,2700.00,'cash','ماى دريس - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(713,'2026-10-26','expense',30,NULL,NULL,NULL,NULL,2900.00,'cash','نادر عيد - مصرو 3 ريلزات وصور ماى دريس',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(714,'2026-10-26','expense',31,NULL,NULL,NULL,NULL,3000.00,'cash','تكببف - من حساب قسط تكييق',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(715,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,500.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(716,'2026-10-26','income',1,NULL,NULL,39,NULL,3000.00,'cash','معامل الايمان - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(717,'2026-10-26','income',1,NULL,NULL,85,NULL,1000.00,'cash','موسسة غلاب - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(718,'2026-10-26','income',1,NULL,NULL,NULL,NULL,1100.00,'cash','تمويل - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(719,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,110.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(720,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,1200.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(721,'2026-10-26','expense',17,NULL,NULL,NULL,NULL,700.00,'cash','تجديد نت - نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(722,'2026-10-26','income',1,NULL,NULL,64,NULL,1000.00,'cash','جرين اتش - اعلان',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(723,'2026-10-26','expense',29,NULL,NULL,NULL,NULL,200.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(724,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,9500.00,'cash','عبدالله حريرة - فرق حساب السلطان على عبدالله',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(725,'2026-10-26','income',1,NULL,NULL,86,NULL,1000.00,'cash','ابراهيم مرعى - تصوير فرحة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(726,'2026-10-26','income',1,NULL,NULL,87,NULL,1500.00,'cash','فرح دلنجات - اوردر تصوير',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(727,'2026-10-26','income',1,NULL,NULL,88,NULL,800.00,'cash','محل تريند - اوردر تصوير',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(728,'2026-10-26','income',1,NULL,NULL,89,NULL,1500.00,'cash','فرح فينيسيا - اوردر تصوير',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(729,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,1500.00,'cash','عبدالله حريرة - فرح دلنجات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(730,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,800.00,'cash','عبدالله حريرة - محل تريند',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(731,'2026-10-26','expense',11,NULL,NULL,NULL,NULL,1500.00,'cash','عبدالله حريرة - فرح فينسيا',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(732,'2026-08-11','income',1,NULL,NULL,85,NULL,1000.00,'cash','موسسة غلاب - تحت حساب شغل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(733,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,200.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(734,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,100.00,'cash','مصروفات - شاى وسكر',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(735,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','مصروفات - نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(736,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,210.00,'cash','مصروفات - مرافق',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(737,'2026-08-11','income',1,NULL,NULL,90,NULL,900.00,'cash','حسام سعد - حسام اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(738,'2026-08-11','income',1,NULL,NULL,91,NULL,2000.00,'cash','شلتوتة - حسام اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(739,'2026-08-11','income',1,NULL,NULL,30,NULL,550.00,'cash','ماى دريس - حسام اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(740,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,330.00,'cash','مصروفات - ماوس وكيبورد',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(741,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,35.00,'cash','مصروفات - مناديل',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(742,'2026-08-11','income',1,NULL,NULL,92,NULL,2100.00,'cash','سيسترز ستور - حسام اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(743,'2026-08-11','expense',29,NULL,NULL,NULL,NULL,1870.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(744,'2026-08-11','income',1,NULL,NULL,90,NULL,1200.00,'cash','حسام سعد - حسام اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(745,'2026-08-11','income',1,NULL,NULL,41,NULL,650.00,'cash','معرض اولاد مسعود - حسام اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(746,'2026-08-11','expense',11,NULL,NULL,NULL,NULL,200.00,'cash','محمد هيثم',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(747,'2026-08-11','expense',2,NULL,NULL,NULL,NULL,10000.00,'cash','عبدالفتاح خيرى - مسحوب خزنة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(748,'2026-08-11','expense',2,NULL,NULL,NULL,NULL,1400.00,'cash','فرحة رشاد - باقى مرتب 9',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(749,'2026-08-11','expense',2,NULL,NULL,NULL,NULL,2800.00,'cash','نادين غزال - مرتب 9',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(750,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,150.00,'cash','شحن مياة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(751,'2026-08-11','expense',2,NULL,NULL,NULL,NULL,10000.00,'cash','مصطفى مسعود - من حساب وثاق',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(752,'2026-08-11','expense',2,NULL,NULL,NULL,NULL,7300.00,'cash','الاء كارم - مرتب 9 وشهر 10',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(753,'2026-08-11','expense',2,NULL,NULL,NULL,NULL,5500.00,'cash','ندى حجازى - مرتب 9 و شهر 10',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(754,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,100.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(755,'2026-08-11','expense',11,NULL,NULL,NULL,NULL,100.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(756,'2026-08-11','expense',11,NULL,NULL,NULL,NULL,500.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(757,'2026-08-11','income',1,NULL,NULL,91,NULL,2400.00,'cash','شلتوتة - حسام اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(758,'2026-08-11','expense',29,NULL,NULL,NULL,NULL,2400.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(759,'2026-08-11','expense',11,NULL,NULL,NULL,NULL,500.00,'cash','عبدالله حريرة - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(760,'2026-08-11','expense',11,NULL,NULL,NULL,NULL,1500.00,'cash','محمد هيثم - سلفة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(761,'2026-08-11','expense',12,NULL,NULL,NULL,NULL,11800.00,'cash','ايجار مكتب - شهر 10 وشهر 11 وزيادة 8و9',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(762,'2026-08-11','expense',12,NULL,NULL,NULL,NULL,4200.00,'cash','تكييف - باقى قسط 10 واخر قسط 11',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(763,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,500.00,'cash','كهرباء',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(764,'2026-08-11','income',1,NULL,NULL,56,NULL,560.00,'cash','اولاد سلامة - حسام اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(765,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,200.00,'cash','مصروفات - بن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(766,'2026-08-11','income',1,NULL,NULL,41,NULL,1000.00,'cash','اولاد مسعود - حسام اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(767,'2026-08-11','expense',29,NULL,NULL,NULL,NULL,725.00,'cash','شحن اعلانات فيس بوك - شحن',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(768,'2026-08-11','income',32,NULL,NULL,NULL,NULL,250.00,'cash','د احمد عمارة - جزء نت',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(769,'2026-08-11','income',1,NULL,NULL,30,NULL,600.00,'cash','ماى دريس - حسام اعلانات',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38'),(770,'2026-08-11','expense',4,NULL,NULL,NULL,NULL,250.00,'cash','مصروفات - نضافة',NULL,1,'2026-11-11 21:18:38','2026-11-11 21:18:38');
/*!40000 ALTER TABLE `ledger_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=66 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_02_23_231135_create_personal_access_tokens_table',1),(5,'2026_02_23_231621_create_projects_table',1),(6,'2026_02_23_235300_create_categories_table',1),(7,'2026_02_23_235329_add_category_id_to_projects_table',1),(8,'2026_03_16_013519_remove_category_from_projects_table',1),(9,'2026_03_16_013700_create_project_images_table',1),(10,'2026_03_16_015706_create_contact_messages_table',1),(11,'2026_03_16_031500_create_contact_infos_table',1),(12,'2026_03_16_055614_faq',1),(13,'2026_03_26_003807_change_columns_to_json_in_projects_table',1),(14,'2026_03_26_060305_create_services_table',1),(15,'2026_04_01_150711_blog',1),(16,'2026_04_09_173612_images_alt',1),(17,'2026_04_10_123843_create_testimonials_table',1),(18,'2026_04_18_145847_create_departments_table',1),(19,'2026_04_18_145850_modify_users_table',1),(20,'2026_04_18_150215_create_tasks_table',1),(21,'2026_04_18_150251_create_task_details_tables',1),(22,'2026_04_18_150428_create_contracts_table',1),(23,'2026_04_18_190219_create_internal_projects_table',1),(24,'2026_04_18_190749_contract_link_project',1),(25,'2026_04_19_001656_create_notifications_table',1),(26,'2026_04_19_013216_tasks_foreign_key',1),(27,'2026_04_19_190120_create_task_user_table',1),(28,'2026_04_21_003220_create_task_attachments_table',1),(29,'2026_04_23_010928_create_activity_log_table',1),(30,'2026_04_23_010929_add_event_column_to_activity_log_table',1),(31,'2026_04_23_010930_add_batch_uuid_column_to_activity_log_table',1),(32,'2026_05_08_191253_add_description_to_categories_table',1),(33,'2026_05_17_143610_add_view_in_home_to_projects_table',1),(34,'2026_05_17_145333_create_extras_table',1),(35,'2026_05_18_185359_make_job_title_nullable_in_testimonials_table',1),(36,'2026_05_18_185820_make_feedback_nullable_in_testimonials_table',1),(37,'2026_06_05_212943_add_detail_columns_to_projects_table',1),(38,'2026_06_06_092353_create_about_pages_table',1),(39,'2026_06_06_092422_create_about_timelines_table',1),(40,'2026_06_06_092917_create_page_contents_table',1),(41,'2026_06_06_123205_create_deals_table',1),(42,'2026_06_06_123219_add_deal_columns_to_tasks_table',1),(43,'2026_06_06_123224_create_task_notes_table',1),(44,'2026_06_06_123314_make_internal_project_id_nullable_on_tasks_table',1),(45,'2026_08_12_000001_create_roles_and_permissions_tables',1),(46,'2026_08_12_000002_create_notifications_table',1),(47,'2026_08_12_000003_create_task_attachments_table',1),(48,'2026_08_12_000004_create_finance_and_ledger_tables',1),(49,'2026_08_12_000005_extend_departments_and_sections_table',1),(50,'2026_08_12_000006_extend_deals_contracts_and_tasks_tables',1),(51,'2026_08_12_000007_extend_users_compensation_table',1),(52,'2026_08_15_000010_add_phone_to_users_table',1),(53,'2026_08_22_221000_alter_role_column_in_users_table',2),(54,'2026_08_24_115000_alter_sales_commission_type_in_deals_table',3),(55,'2026_08_24_123500_alter_status_column_in_tasks_table',4),(56,'2026_09_06_120001_add_hold_and_client_code_and_user_roles_table',5),(57,'2026_09_06_120002_add_dates_and_attachments_to_deals_and_tasks',5),(58,'2026_09_09_120003_alter_status_column_in_deals_table',5),(59,'2026_09_23_201500_fix_foreign_key_constraints_for_deletion',6),(60,'2026_09_23_210000_update_crm_features_and_fixes',7),(61,'2026_10_23_180000_add_client_id_to_tasks_table',8),(62,'2026_10_23_190000_add_category_and_description_to_attachments_table',9),(63,'2026_10_23_000001_add_client_category_and_vip_to_users_table',10),(64,'2026_10_31_120000_sync_task_description_and_scope',11),(65,'2026_11_03_182617_change_title_to_text_in_blogs_table',12);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `notifiable_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notifiable_id` bigint unsigned DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notifications_user_id_foreign` (`user_id`),
  CONSTRAINT `notifications_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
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
-- Table structure for table `page_contents`
--

DROP TABLE IF EXISTS `page_contents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `page_contents` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `page_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `page_contents_page_name_unique` (`page_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `page_contents`
--

LOCK TABLES `page_contents` WRITE;
/*!40000 ALTER TABLE `page_contents` DISABLE KEYS */;
/*!40000 ALTER TABLE `page_contents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payroll_records`
--

DROP TABLE IF EXISTS `payroll_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payroll_records` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` bigint unsigned NOT NULL,
  `month` int NOT NULL,
  `year` int NOT NULL,
  `payment_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'salary_based',
  `base_salary` decimal(12,2) NOT NULL DEFAULT '0.00',
  `task_earnings` decimal(12,2) NOT NULL DEFAULT '0.00',
  `commission_earnings` decimal(12,2) NOT NULL DEFAULT '0.00',
  `advances` decimal(12,2) NOT NULL DEFAULT '0.00',
  `deductions` decimal(12,2) NOT NULL DEFAULT '0.00',
  `bonuses` decimal(12,2) NOT NULL DEFAULT '0.00',
  `net_payable` decimal(12,2) NOT NULL DEFAULT '0.00',
  `status` enum('pending','approved','paid') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `paid_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `payroll_records_employee_id_foreign` (`employee_id`),
  CONSTRAINT `payroll_records_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payroll_records`
--

LOCK TABLES `payroll_records` WRITE;
/*!40000 ALTER TABLE `payroll_records` DISABLE KEYS */;
/*!40000 ALTER TABLE `payroll_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permission_role`
--

DROP TABLE IF EXISTS `permission_role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permission_role` (
  `role_id` bigint unsigned NOT NULL,
  `permission_id` bigint unsigned NOT NULL,
  PRIMARY KEY (`role_id`,`permission_id`),
  KEY `permission_role_permission_id_foreign` (`permission_id`),
  CONSTRAINT `permission_role_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `permission_role_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permission_role`
--

LOCK TABLES `permission_role` WRITE;
/*!40000 ALTER TABLE `permission_role` DISABLE KEYS */;
INSERT INTO `permission_role` VALUES (1,1),(7,1),(8,1),(9,1),(1,2),(7,2),(9,2),(1,3),(7,3),(9,3),(1,4),(7,4),(1,5),(7,5),(9,5),(1,6),(7,6),(9,6),(1,7),(7,7),(8,7),(1,8),(7,8),(10,8),(1,9),(7,9),(8,9),(9,9),(1,10),(7,10),(8,10),(9,10),(10,10),(1,11),(7,11),(1,12),(7,12),(8,12),(1,13),(7,13),(9,13),(1,14),(7,14),(9,14),(1,15),(7,15),(9,15),(1,16),(7,16),(9,16),(1,17),(7,17),(1,18),(7,18),(1,19),(7,19),(9,19),(1,20),(7,20),(1,21),(7,21),(1,22),(7,22),(1,23),(7,23),(1,24),(7,24),(1,25),(7,25),(1,26),(1,27),(7,27),(1,28),(7,28),(1,29),(7,29),(1,30),(7,30),(8,30),(1,31),(7,31),(1,32),(9,32),(1,33),(9,33),(1,34),(7,34),(8,34),(1,35),(9,35),(1,36),(9,36),(1,37),(9,37),(1,38),(9,38),(1,39),(9,39),(1,40),(9,40),(1,41),(9,41),(1,42),(7,42),(1,43),(7,43),(1,44),(7,44),(1,45),(7,45),(1,46),(7,46),(1,47),(7,47),(1,48),(7,48),(1,49),(7,49),(1,50),(7,50),(1,51),(7,51),(11,51);
/*!40000 ALTER TABLE `permission_role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `module` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'general',
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permissions_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=52 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES (1,'عرض الصفقات والعقود','view_deals','deals','الاطلاع على قائمة الصفقات والعقود في النظام','2026-10-23 14:56:25','2026-10-23 14:56:25'),(2,'إنشاء صفقات جديدة','create_deals','deals','إمكانية إضافة صفقات جديدة وتحديد الخدمات','2026-10-23 14:56:25','2026-10-23 14:56:25'),(3,'تعديل الصفقات','edit_deals','deals','تعديل بيانات وتفاصيل الصفقات القائمة ومراحلها','2026-10-23 14:56:25','2026-10-23 14:56:25'),(4,'حذف الصفقات','delete_deals','deals','حذف الصفقات من النظام نهائياً','2026-10-23 14:56:25','2026-10-23 14:56:25'),(5,'الاطلاع على القيمة المالية للصفقات','view_deal_finances','deals','رؤية أسعار الصفقات والمبالغ والعمولات','2026-10-23 14:56:25','2026-10-23 14:56:25'),(6,'عرض كافة مهام النظام','view_all_tasks','tasks','الاطلاع على كافة المهام لجميع الأقسام','2026-10-23 14:56:25','2026-10-23 14:56:25'),(7,'عرض مهام القسم فقط','view_dept_tasks','tasks','الاطلاع على مهام القسم التابع له فقط','2026-10-23 14:56:25','2026-10-23 14:56:25'),(8,'عرض المهام المسندة للشخص','view_own_tasks','tasks','الاطلاع على المهام المسندة للموظف شخصياً فقط','2026-10-23 14:56:25','2026-10-23 14:56:25'),(9,'إنشاء وتكليف مهام','create_tasks','tasks','إضافة مهام جديدة وتعيين الموظفين','2026-10-23 14:56:25','2026-10-23 14:56:25'),(10,'تعديل وحالات المهام','edit_tasks','tasks','تعديل تفاصيل المهمة وتغيير حالتها ومرفقاتها','2026-10-23 14:56:25','2026-10-23 14:56:25'),(11,'حذف المهام','delete_tasks','tasks','حذف المهام من النظام','2026-10-23 14:56:25','2026-10-23 14:56:25'),(12,'إسناد وتغيير أعضاء المهمة','assign_task_members','tasks','إسناد أعضاء الفريق أو إزالتهم من المهام','2026-10-23 14:56:25','2026-10-23 14:56:25'),(13,'الاعتماد نيابة عن العميل','approve_client_tasks','tasks','اعتماد وموافقة على المهام بالنيابة عن العميل','2026-10-23 14:56:25','2026-10-23 14:56:25'),(14,'عرض قائمة العملاء','view_clients','clients','الاطلاع على قائمة وسجلات العملاء وأكوادهم','2026-10-23 14:56:25','2026-10-23 14:56:25'),(15,'إضافة عميل جديد','create_clients','clients','إنشاء وتسجيل حساب عميل جديد','2026-10-23 14:56:25','2026-10-23 14:56:25'),(16,'تعديل بيانات العملاء','edit_clients','clients','تعديل بيانات العملاء وكلمات المرور والاتصال','2026-10-23 14:56:25','2026-10-23 14:56:25'),(17,'حذف العملاء','delete_clients','clients','حذف سجلات العملاء من النظام','2026-10-23 14:56:25','2026-10-23 14:56:25'),(18,'تجميد حساب العميل (Hold)','hold_clients','clients','إيقاف وتعليق حساب العميل مؤقتاً','2026-10-23 14:56:25','2026-10-23 14:56:25'),(19,'عرض البروفايل الشامل للعميل (360°)','view_client_profile','clients','الاطلاع على الأقسام الثلاثة والمالية الشاملة للعميل','2026-10-23 14:56:25','2026-10-23 14:56:25'),(20,'عرض فريق العمل والموظفين','view_staff','staff','الاطلاع على قائمة موظفي الشركة','2026-10-23 14:56:25','2026-10-23 14:56:25'),(21,'إضافة موظف جديد','create_staff','staff','إنشاء حساب موظف جديد وتحديد قسمه','2026-10-23 14:56:25','2026-10-23 14:56:25'),(22,'تعديل بيانات ورواتب الموظفين','edit_staff','staff','تعديل حسابات ورواتب وكلمات مرور الموظفين','2026-10-23 14:56:25','2026-10-23 14:56:25'),(23,'حذف الموظفين','delete_staff','staff','حذف حسابات الموظفين من النظام','2026-10-23 14:56:25','2026-10-23 14:56:25'),(24,'تجميد حساب الموظف (Hold)','hold_staff','staff','تعليق وإيقاف حساب الموظف واستبعاده من المهام','2026-10-23 14:56:25','2026-10-23 14:56:25'),(25,'إسناد الأدوار والصلاحيات للمستخدمين','assign_user_roles','staff','تحديد المستويات والأدوار المتعددة للمستخدمين','2026-10-23 14:56:25','2026-10-23 14:56:25'),(26,'إدارة مصفوفة الأدوار والصلاحيات','manage_roles','roles','الوصول إلى مصفوفة الصلاحيات والتعديل عليها','2026-10-23 14:56:25','2026-10-23 14:56:25'),(27,'إنشاء أدوار وظيفية جديدة','create_roles','roles','إضافة دور جديد وتحديد صلاحياته','2026-10-23 14:56:25','2026-10-23 14:56:25'),(28,'تعديل الأدوار والصلاحيات','edit_roles','roles','تعديل مسميات الأدوار والصلاحيات المسندة لها','2026-10-23 14:56:25','2026-10-23 14:56:25'),(29,'حذف الأدوار المخصصة','delete_roles','roles','حذف الأدوار غير الأساسية من النظام','2026-10-23 14:56:25','2026-10-23 14:56:25'),(30,'إدارة الأقسام والخدمات','manage_departments','departments','إضافة وتعديل وحذف الأقسام وتعيين المدراء','2026-10-23 14:56:25','2026-10-23 14:56:25'),(31,'إدارة الخدمات الفرعية للأقسام','manage_subcategories','departments','إدارة الفئات الفرعية التابعة للأقسام','2026-10-23 14:56:25','2026-10-23 14:56:25'),(32,'عرض رأس المال والسيولة','view_capital','finance','الاطلاع على رأس المال وصافي الأرباح والسيولة العامة','2026-10-23 14:56:25','2026-10-23 14:56:25'),(33,'الإدارة المالية الكاملة','manage_finance','finance','الوصول الكامل إلى لوحة الحسابات والمالية','2026-10-23 14:56:25','2026-10-23 14:56:25'),(34,'عرض مالية وأرباح القسم','view_dept_finance','finance','الاطلاع على الإيرادات والمصروفات الخاصة بالقسم','2026-10-23 14:56:25','2026-10-23 14:56:25'),(35,'إدارة القيود اليومية والدفتر العام','manage_ledger','finance','إضافة وتعديل قيود اليومية المحاسبية','2026-10-23 14:56:25','2026-10-23 14:56:25'),(36,'إدارة العُهد المالية للموظفين','manage_custody','finance','صرف وتسوية واسترداد العُهد المالية للموظفين','2026-10-23 14:56:25','2026-10-23 14:56:25'),(37,'إدارة الأصول الثابتة','manage_fixed_assets','finance','تسجيل الأصول وحساب الإهلاك ومتابعتها','2026-10-23 14:56:25','2026-10-23 14:56:25'),(38,'إدارة الرواتب ومسيرات القبض','manage_payroll','finance','اعتماد مسيرات الرواتب والمكافآت والخصومات','2026-10-23 14:56:25','2026-10-23 14:56:25'),(39,'إدارة دفعات وسندات قبض العملاء','manage_client_payments','finance','تسجيل دفعات العملاء وسندات القبض البنكية والنقدية','2026-10-23 14:56:25','2026-10-23 14:56:25'),(40,'إدارة توزيعات ونسب الشركاء','manage_partner_splits','finance','حساب وتوزيع الأرباح على الشركاء','2026-10-23 14:56:25','2026-10-23 14:56:25'),(41,'إدارة تصنيفات وبنود المالية','manage_finance_categories','finance','إدارة شجرة بنود الإيرادات والمصروفات','2026-10-23 14:56:25','2026-10-23 14:56:25'),(42,'إدارة المشاريع الداخلية والتطوير','manage_internal_projects','internal_projects','إدارة مشاريع الوكالة الداخلية وتطوير العمل','2026-10-23 14:56:25','2026-10-23 14:56:25'),(43,'إدارة سابقة الأعمال والمشاريع','manage_portfolio','cms','إضافة وتعديل الأعمال المنشورة على موقع الوكالة','2026-10-23 14:56:25','2026-10-23 14:56:25'),(44,'إدارة الباقات والخدمات المعروضة','manage_services','cms','إدارة الخدمات والباقات على الموقع','2026-10-23 14:56:25','2026-10-23 14:56:25'),(45,'إدارة مقالات المدونة','manage_blogs','cms','نشر وتعديل المقالات والمحتوى الترويجي','2026-10-23 14:56:25','2026-10-23 14:56:25'),(46,'إدارة آراء العملاء والشهادات','manage_testimonials','cms','إدارة تقييمات وشهادات العملاء المعروضة','2026-10-23 14:56:25','2026-10-23 14:56:25'),(47,'إدارة الأسئلة الشائعة','manage_faqs','cms','إضافة وتعديل الأسئلة والأجوبة الشائعة','2026-10-23 14:56:25','2026-10-23 14:56:25'),(48,'إدارة محتوى الصفحات وبيانات التواصل','manage_cms_content','cms','تعديل نصوص صفحات الموقع وبيانات الاتصال ورسائل الزوار','2026-10-23 14:56:25','2026-10-23 14:56:25'),(49,'استعراض سجل العمليات والرقابة','view_activity_logs','system','مراقبة سجل النشاطات والعمليات الرقابية في النظام','2026-10-23 14:56:25','2026-10-23 14:56:25'),(50,'إرسال وإدارة الإشعارات العامة','manage_notifications','system','إرسال تنبيهات وإشعارات للمستخدمين والموظفين','2026-10-23 14:56:25','2026-10-23 14:56:25'),(51,'الدخول لبوابة العميل','access_client_portal','system','صلاحية تسجيل الدخول واستخدام بوابة العميل الخاصة','2026-10-23 14:56:25','2026-10-23 14:56:25');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint unsigned NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_images`
--

DROP TABLE IF EXISTS `project_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project_images` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `project_id` bigint unsigned NOT NULL,
  `image_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `project_images_project_id_foreign` (`project_id`),
  CONSTRAINT `project_images_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_images`
--

LOCK TABLES `project_images` WRITE;
/*!40000 ALTER TABLE `project_images` DISABLE KEYS */;
/*!40000 ALTER TABLE `project_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `projects` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` json NOT NULL,
  `description` json NOT NULL,
  `ViewInHome` tinyint(1) NOT NULL DEFAULT '0',
  `main_image` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `category_id` bigint unsigned NOT NULL,
  `img_alt` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `color` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emoji` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tags` json DEFAULT NULL,
  `client` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `timeline` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `challenge` json DEFAULT NULL,
  `solution` json DEFAULT NULL,
  `results` json DEFAULT NULL,
  `testimonial` json DEFAULT NULL,
  `deliverables` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `projects_category_id_foreign` (`category_id`),
  CONSTRAINT `projects_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `projects`
--

LOCK TABLES `projects` WRITE;
/*!40000 ALTER TABLE `projects` DISABLE KEYS */;
/*!40000 ALTER TABLE `projects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_user`
--

DROP TABLE IF EXISTS `role_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_user` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `role_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `role_user_user_id_role_id_unique` (`user_id`,`role_id`),
  KEY `role_user_role_id_foreign` (`role_id`),
  CONSTRAINT `role_user_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `role_user_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_user`
--

LOCK TABLES `role_user` WRITE;
/*!40000 ALTER TABLE `role_user` DISABLE KEYS */;
INSERT INTO `role_user` VALUES (1,1,1,'2026-09-23 13:35:21','2026-09-23 13:35:21'),(2,29,1,NULL,NULL),(5,23,7,NULL,NULL),(8,30,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(9,31,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(10,32,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(11,33,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(12,34,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(13,35,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(14,36,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(15,37,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(16,38,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(17,39,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(18,40,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(19,41,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(20,42,11,'2026-11-11 21:58:00','2026-11-11 21:58:00'),(21,43,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(22,44,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(23,45,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(24,46,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(25,47,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(26,48,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(27,49,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(28,50,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(29,51,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(30,52,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(31,53,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(32,54,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(33,55,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(34,56,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(35,57,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(36,58,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(37,59,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(38,60,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(39,61,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(40,62,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(41,63,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(42,64,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(43,65,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(44,66,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(45,67,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(46,68,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(47,69,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(48,70,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(49,71,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(50,72,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(51,73,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(52,74,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(53,75,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(54,76,11,'2026-11-11 21:58:01','2026-11-11 21:58:01'),(55,77,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(56,78,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(57,79,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(58,80,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(59,81,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(60,82,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(61,83,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(62,84,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(63,85,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(64,86,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(65,87,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(66,88,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(67,89,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(68,90,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(69,91,11,'2026-11-11 21:58:02','2026-11-11 21:58:02'),(70,92,11,'2026-11-11 21:58:02','2026-11-11 21:58:02');
/*!40000 ALTER TABLE `role_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roles_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'مدير النظام العام (Super Admin)','super_admin','كامل الصلاحيات والتحكم الإداري والمالي والتقني الشامل لكافة مفاصل المنظومة','2026-08-22 16:07:37','2026-10-23 14:56:24'),(7,'مدير النظام (Admin)','admin','إدارة العمليات التشغيلية، فريق العمل، الصفقات، المشاريع، والمحتوى','2026-10-23 14:56:24','2026-10-23 14:56:24'),(8,'مدير قسم (Department Manager)','department_manager','إدارة مهام القسم، متابعة الصفقات الخاصة به، وإسناد المهام لأعضاء فريقه','2026-10-23 14:56:24','2026-10-23 14:56:24'),(9,'مدير حسابات (Account Manager)','account_manager','متابعة العملاء، إدارة الصفقات والعقود، والاعتماد بالوكالة والتنسيق المالي','2026-10-23 14:56:24','2026-10-23 14:56:24'),(10,'موظف (Employee)','employee','تنفيذ المهام المسندة، تحديث الحالات، ورفع المخرجات والمرفقات','2026-10-23 14:56:24','2026-10-23 14:56:24'),(11,'عميل (Client)','client','الدخول لبوابة العميل، مراجعة واعتماد المهام، وتقديم الملاحظات','2026-10-23 14:56:24','2026-10-23 14:56:24');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `icon` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` json NOT NULL,
  `subtitle` json DEFAULT NULL,
  `description` json NOT NULL,
  `features` json DEFAULT NULL,
  `stats` json DEFAULT NULL,
  `cta_text_en` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cta_text_ar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cta_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sub_categories`
--

DROP TABLE IF EXISTS `sub_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sub_categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `department_id` bigint unsigned NOT NULL,
  `name_ar` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name_en` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `sub_categories_department_id_foreign` (`department_id`),
  CONSTRAINT `sub_categories_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sub_categories`
--

LOCK TABLES `sub_categories` WRITE;
/*!40000 ALTER TABLE `sub_categories` DISABLE KEYS */;
/*!40000 ALTER TABLE `sub_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `task_attachments`
--

DROP TABLE IF EXISTS `task_attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_attachments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `task_id` bigint unsigned NOT NULL,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'image',
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_size` bigint unsigned DEFAULT NULL,
  `uploaded_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `task_attachments_task_id_foreign` (`task_id`),
  KEY `task_attachments_uploaded_by_foreign` (`uploaded_by`),
  CONSTRAINT `task_attachments_task_id_foreign` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `task_attachments_uploaded_by_foreign` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_attachments`
--

LOCK TABLES `task_attachments` WRITE;
/*!40000 ALTER TABLE `task_attachments` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_attachments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `task_checklists`
--

DROP TABLE IF EXISTS `task_checklists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_checklists` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `task_id` bigint unsigned NOT NULL,
  `item_text` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_completed` tinyint(1) NOT NULL DEFAULT '0',
  `completed_by` bigint unsigned DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `task_checklists_task_id_foreign` (`task_id`),
  KEY `task_checklists_completed_by_foreign` (`completed_by`),
  CONSTRAINT `task_checklists_completed_by_foreign` FOREIGN KEY (`completed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `task_checklists_task_id_foreign` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_checklists`
--

LOCK TABLES `task_checklists` WRITE;
/*!40000 ALTER TABLE `task_checklists` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_checklists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `task_custom_field_values`
--

DROP TABLE IF EXISTS `task_custom_field_values`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_custom_field_values` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `task_id` bigint unsigned NOT NULL,
  `custom_field_id` bigint unsigned NOT NULL,
  `value` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `task_custom_field_values_task_id_foreign` (`task_id`),
  KEY `task_custom_field_values_custom_field_id_foreign` (`custom_field_id`),
  CONSTRAINT `task_custom_field_values_custom_field_id_foreign` FOREIGN KEY (`custom_field_id`) REFERENCES `task_custom_fields` (`id`) ON DELETE CASCADE,
  CONSTRAINT `task_custom_field_values_task_id_foreign` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_custom_field_values`
--

LOCK TABLES `task_custom_field_values` WRITE;
/*!40000 ALTER TABLE `task_custom_field_values` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_custom_field_values` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `task_custom_fields`
--

DROP TABLE IF EXISTS `task_custom_fields`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_custom_fields` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `field_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'text',
  `options` json DEFAULT NULL,
  `is_required` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_custom_fields`
--

LOCK TABLES `task_custom_fields` WRITE;
/*!40000 ALTER TABLE `task_custom_fields` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_custom_fields` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `task_notes`
--

DROP TABLE IF EXISTS `task_notes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_notes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `task_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `note` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `task_notes_task_id_foreign` (`task_id`),
  KEY `task_notes_user_id_foreign` (`user_id`),
  CONSTRAINT `task_notes_task_id_foreign` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `task_notes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_notes`
--

LOCK TABLES `task_notes` WRITE;
/*!40000 ALTER TABLE `task_notes` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_notes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `task_status_histories`
--

DROP TABLE IF EXISTS `task_status_histories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_status_histories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `task_id` bigint unsigned NOT NULL,
  `from_status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `to_status` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `changed_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `task_status_histories_task_id_foreign` (`task_id`),
  KEY `task_status_histories_changed_by_foreign` (`changed_by`),
  CONSTRAINT `task_status_histories_changed_by_foreign` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `task_status_histories_task_id_foreign` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_status_histories`
--

LOCK TABLES `task_status_histories` WRITE;
/*!40000 ALTER TABLE `task_status_histories` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_status_histories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `task_user`
--

DROP TABLE IF EXISTS `task_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_user` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `task_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `task_user_task_id_foreign` (`task_id`),
  KEY `task_user_user_id_foreign` (`user_id`),
  CONSTRAINT `task_user_task_id_foreign` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `task_user_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_user`
--

LOCK TABLES `task_user` WRITE;
/*!40000 ALTER TABLE `task_user` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tasks`
--

DROP TABLE IF EXISTS `tasks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tasks` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `priority` enum('low','medium','high','urgent') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'medium',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'new',
  `due_date` date DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `shooting_date` date DEFAULT NULL,
  `delivery_date` date DEFAULT NULL,
  `dates_not_specified` tinyint(1) NOT NULL DEFAULT '0',
  `is_monthly_plan` tinyint(1) NOT NULL DEFAULT '0',
  `plan_duration_months` int NOT NULL DEFAULT '1',
  `is_standalone` tinyint(1) NOT NULL DEFAULT '0',
  `estimated_hours` int NOT NULL DEFAULT '0',
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `internal_project_id` bigint unsigned DEFAULT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `deal_id` bigint unsigned DEFAULT NULL,
  `client_id` bigint unsigned DEFAULT NULL,
  `client_price` decimal(10,2) DEFAULT '0.00',
  `employee_price` decimal(10,2) DEFAULT '0.00',
  `sub_category_id` bigint unsigned DEFAULT NULL,
  `parent_id` bigint unsigned DEFAULT NULL,
  `scope` text COLLATE utf8mb4_unicode_ci,
  `company_margin` decimal(10,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`),
  KEY `tasks_internal_project_id_foreign` (`internal_project_id`),
  KEY `tasks_deal_id_foreign` (`deal_id`),
  KEY `tasks_sub_category_id_foreign` (`sub_category_id`),
  KEY `tasks_parent_id_foreign` (`parent_id`),
  KEY `tasks_department_id_foreign` (`department_id`),
  KEY `tasks_client_id_index` (`client_id`),
  CONSTRAINT `tasks_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `tasks_deal_id_foreign` FOREIGN KEY (`deal_id`) REFERENCES `deals` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tasks_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `tasks_internal_project_id_foreign` FOREIGN KEY (`internal_project_id`) REFERENCES `internal_projects` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tasks_parent_id_foreign` FOREIGN KEY (`parent_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tasks_sub_category_id_foreign` FOREIGN KEY (`sub_category_id`) REFERENCES `sub_categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tasks`
--

LOCK TABLES `tasks` WRITE;
/*!40000 ALTER TABLE `tasks` DISABLE KEYS */;
/*!40000 ALTER TABLE `tasks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `testimonials`
--

DROP TABLE IF EXISTS `testimonials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `testimonials` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `client_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `job_title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `company_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `feedback` text COLLATE utf8mb4_unicode_ci,
  `rating` int NOT NULL DEFAULT '0',
  `avatar_color` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#f26522',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `testimonials`
--

LOCK TABLES `testimonials` WRITE;
/*!40000 ALTER TABLE `testimonials` DISABLE KEYS */;
/*!40000 ALTER TABLE `testimonials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `client_code` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `role` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'viewer',
  `department_id` bigint unsigned DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `role_id` bigint unsigned DEFAULT NULL,
  `is_hold` tinyint(1) NOT NULL DEFAULT '0',
  `client_category` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'normal',
  `is_vip` tinyint(1) NOT NULL DEFAULT '0',
  `payment_type` enum('task_based','salary_based','percentage_based','hybrid') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'salary_based',
  `base_salary` decimal(10,2) NOT NULL DEFAULT '0.00',
  `commission_rate` decimal(5,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  UNIQUE KEY `users_client_code_unique` (`client_code`),
  KEY `users_department_id_foreign` (`department_id`),
  KEY `users_role_id_foreign` (`role_id`),
  CONSTRAINT `users_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `users_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=93 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,NULL,'Media Glow Super Admin','admin@mediaglowegypt.com',NULL,NULL,'$2y$12$ZOv8zHuiXdBXawSJ9eT.WekTpaeQKm7ZOztF/qb3FyPqCpR5SXPPy',NULL,'2026-08-22 16:09:37','2026-10-23 14:53:54','super_admin',NULL,NULL,1,0,'normal',0,'salary_based',25000.00,0.00),(23,NULL,'Admin Test','admin_test@test.com',NULL,NULL,'$2y$12$djc6Sgp9qZ7W7rGcM2KIN.V3524C9Eplnd1Qz1UwdZfCn5NxJi0ti',NULL,'2026-10-23 12:07:15','2026-11-07 08:35:06','admin',NULL,NULL,7,0,'normal',0,'salary_based',0.00,0.00),(28,NULL,'Operations Admin','admin@mediaglow.com',NULL,NULL,'$2y$12$/jwBXgKcNmYivLqoIrsiL.pbPLq2DNtpHfpGE3qOk7k6qvRh28Paq',NULL,'2026-10-23 14:53:55','2026-10-23 14:53:55','admin',NULL,NULL,NULL,0,'normal',0,'salary_based',0.00,0.00),(29,NULL,'محمد وجية','ceo@mediaglowegypt.com',NULL,NULL,'$2y$12$z2otctuK2gyoPnfx6Zaun.Y4lMKnhEI/zuyO1s.gR1CZW/rpUxpoC',NULL,'2026-11-01 12:49:14','2026-11-01 12:54:49','super_admin',NULL,NULL,1,0,'normal',0,'salary_based',0.00,0.00),(30,'1001','ماى دريس','client1001@mediaglowegypt.com',NULL,NULL,'$2y$10$HuwYmfcnZ9PviFOYsy2J1e7WOr8braVFU6rsSqAftolh1M7pu96Fy',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(31,'1002','سمير الفخراني','client1002@mediaglowegypt.com',NULL,NULL,'$2y$10$gDv9E4nD07p7TDJDQl8XBu.X3X3v6tA4PGkKNDcIQOzuWdVpZph8K',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(32,'1003','ضياء حسن','client1003@mediaglowegypt.com',NULL,NULL,'$2y$10$TDcvN8ln4gFur08n05bJNu9pPzCiauxaCbxJXcDysDWuWPuHRJ.me',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(33,'1004','د. محمد الحمراوي','client1004@mediaglowegypt.com',NULL,NULL,'$2y$10$ztzS7Gjizd2lEAy23e9Agen8k3SABIhJrP4nVe1TMiP1bHwOYiRNu',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(34,'1005','حسام سنجر','client1005@mediaglowegypt.com',NULL,NULL,'$2y$10$Ia0HYjhJ6r9WmE6IKcq5aeEWauVjxS0zYWEqqBTCkjel6WZesxTMe',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(35,'1006','احمد بيه','client1006@mediaglowegypt.com',NULL,NULL,'$2y$10$yMx/oTQcxoyiW0IQN2Qzwu4IPw5q3aNAt0hM5BOTJJbBQyZPoU7dK',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(36,'1007','الفيروز','client1007@mediaglowegypt.com',NULL,NULL,'$2y$10$Va/sUAgIL20s6Z1HhlgVw..1rsfwDb83JP6RZ3Lhv2nvnkRy2Cwqq',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(37,'1008','د. اسماء مشرف','client1008@mediaglowegypt.com',NULL,NULL,'$2y$10$oKyz7BjJX9gByZFQRI5u8e7VSGJhoJOTSSbYisxRISCXCp3WGCNTC',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(38,'1009','ابو صلاح','client1009@mediaglowegypt.com',NULL,NULL,'$2y$10$5v.JPbzqsEmBUfjUUAzfeefWPGaf7uxhP1kGgvaidpklb56kKr7xq',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(39,'1010','معامل الايمان','client1010@mediaglowegypt.com',NULL,NULL,'$2y$10$ghB.S1KVFz4bgvTXflNDSuHAeibXGOFj/Un.oiz7qttrux/BqkxLq',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(40,'1011','ماء البركة','client1011@mediaglowegypt.com',NULL,NULL,'$2y$10$xZdRQx1mNWHZQeXuAnY3f.vhDxM/RfbpcELkNwoxkTZmsyS1wxepS',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(41,'1012','اولاد مسعود','client1012@mediaglowegypt.com',NULL,NULL,'$2y$10$RovhI.UA4evEF884EoLGuuZGTw07fWvXX3tfnzND2p5TzESknw5Qu',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(42,'1013','د. احمد عمارة','client1013@mediaglowegypt.com',NULL,NULL,'$2y$10$r0HB6x9P5l/Hfl4E8OLkF.U5Ex3Igs9Sdx4c8ycJZQAKqcmi8GHW.',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(43,'1014','حسام حموده','client1014@mediaglowegypt.com',NULL,NULL,'$2y$10$JcVyS9ThVHphs5EJcZ8GIuLcrko3wsawU0yJ5.PHoO7K3WBmeQd.W',NULL,'2026-11-11 21:58:00','2026-11-11 21:58:00','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(44,'1015','محمد عادل','client1015@mediaglowegypt.com',NULL,NULL,'$2y$10$/ADud0tVmzxXIMF/8Iz6oetMs5fffBsBHPvOojm/Yql/A4KH6uVny',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(45,'1016','د. محمد السيد الطبرى','client1016@mediaglowegypt.com',NULL,NULL,'$2y$10$AKrrmHJWD921qZflfZH33.sIoylZj/QW.7QzKM0V7oMN1ZlKPQVN2',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(46,'1017','ksh','client1017@mediaglowegypt.com',NULL,NULL,'$2y$10$/5cTf1hKWJvhAxF6uUHboOPNEi/w6zoYWVaPehMhghaEnjqrFzb66',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(47,'1018','د. وائل ابو نجم','client1018@mediaglowegypt.com',NULL,NULL,'$2y$10$vz4vjCUJXxA9WQhkdfVtIO8HGDTV2uU.9ukjWDrfDyLHKabf6LAu6',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(48,'1019','ايطاليانو','client1019@mediaglowegypt.com',NULL,NULL,'$2y$10$GCwrskavReI7v2TrxzCJ5.IsVztZF0wV1Xmg2sEvc/fzFeWGvZLyO',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(49,'1020','د. رامي خيرالله','client1020@mediaglowegypt.com',NULL,NULL,'$2y$10$98LuYo26GxZ8UtylqWNlXeNAXph/kKTHJaZZiyabE5gJXicOmFOH6',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(50,'1021','علي حاتم','client1021@mediaglowegypt.com',NULL,NULL,'$2y$10$CnBGUo3EUPBx6Xt1wNZ7T.um3uRB2bmI79bPSImZe1BY9dfSl.mmm',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(51,'1022','ارامكو','client1022@mediaglowegypt.com',NULL,NULL,'$2y$10$c/xK/E.rv2PBfVJJmzBhSufdp7.sDQ6f5EAvp0y5tHp1zl3h.9qMW',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(52,'1023','د. احمد صالح','client1023@mediaglowegypt.com',NULL,NULL,'$2y$10$aEgZ.4Xpdu2dNLyeKh1R7.4iHhUjHT9FeFIYYbyOuMGlYDIDvHZpe',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(53,'1024','تبارك','client1024@mediaglowegypt.com',NULL,NULL,'$2y$10$.utjuOrJ/lzOtpLH0V2lbeMHz9ksE6NaJpfBAR16lprgCEmrEeOqm',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(54,'1025','ملك المشوي','client1025@mediaglowegypt.com',NULL,NULL,'$2y$10$qblL.Qf4QnWDk7.vcVS1EexgNWxW0XZmJpWjm3EE6IUyYUsMz3U3m',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(55,'1026','القدس للمشويات','client1026@mediaglowegypt.com',NULL,NULL,'$2y$10$.C2UKmDOcM99tJ9WrV3pSu72W3r19dSEWLI9x1W47/R5hIdyZuNfi',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(56,'1027','اولاد سلامة','client1027@mediaglowegypt.com',NULL,NULL,'$2y$10$DiruCJZkStZT/xd11B8jQeChpH9KN7wN5TJIT5nnRhVW5T.c8Ihv2',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(57,'1028','مطاعم السلطان','client1028@mediaglowegypt.com',NULL,NULL,'$2y$10$DAAPdbtrb9H8ZS6SoE5H6e5hdCub4/GfBd9ixyxs20QBISaLoL8Na',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(58,'1029','كامل جزر','client1029@mediaglowegypt.com',NULL,NULL,'$2y$10$iQ20.pc.qXqHkxXFa7gr0e2AZhXZZz3veRLO1HeWc36W.PlpWpB3m',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(59,'1030','احمد سارى','client1030@mediaglowegypt.com',NULL,NULL,'$2y$10$c4D/kI8YXuIstjPcdHstFu7PGNtSyp4xSHlIpMIoSpbEwq1eb6VoS',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(60,'1031','اركيديا','client1031@mediaglowegypt.com',NULL,NULL,'$2y$10$yvIKWl8YENQOzqaKk8MlQeUaZnOUtFg3JzjI/q50gWoraZHcJk2wO',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(61,'1032','شركة النور','client1032@mediaglowegypt.com',NULL,NULL,'$2y$10$CD/Sdt3b.Kx5Eb.lEw0i5uOJpM/9ACu04tMv2VPY.Tgd4epNJddku',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(62,'1033','فتحى النكلاوى','client1033@mediaglowegypt.com',NULL,NULL,'$2y$10$DgFxkHlUK4ap7hxLvjih8u9H8CdTRoPqlLYCllaPf/JUGb3Mec9K.',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(63,'1034','الشربتلى','client1034@mediaglowegypt.com',NULL,NULL,'$2y$10$.9ug.8jQYkZ5NdVaB/FkuOx2S5/94bO3wjVKsH3964StyU5kc4RUe',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(64,'1035','جرين اتش','client1035@mediaglowegypt.com',NULL,NULL,'$2y$10$Ag29GpC9H1qv4n7NcB62KuhkY24p2BvecjZj8wK7YrC9lo8rtLRqi',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(65,'1036','مروة علام','client1036@mediaglowegypt.com',NULL,NULL,'$2y$10$iISQlP/HaxOgCXdRNEJjKe7tTo23nV.tuheuzd9SeyxZlJO2Pa/ve',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(66,'1037','محمود قويدار','client1037@mediaglowegypt.com',NULL,NULL,'$2y$10$s8JOdRcI29SFSgBMN8XjBOZGFuLf.cWW6ZbsDKQy7WUHX2g/r9YCe',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(67,'1038','اطلالة العقارية','client1038@mediaglowegypt.com',NULL,NULL,'$2y$10$N99.JZMC5Hl73M2Qut1H/.zXojhDQivENpjTFHB7S3762H9w.NYS.',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(68,'1039','جيرلز شوب','client1039@mediaglowegypt.com',NULL,NULL,'$2y$10$RKStfb.sVh1qcC7tSnffseys1D5KEEppwi18dFarmwXRONemqJYJK',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(69,'1040','وثاق الحق','client1040@mediaglowegypt.com',NULL,NULL,'$2y$10$nbl.LG1kI8jZVzCl4YHjm.LqM/2mQeXKYshbjpbVhkZ.u54dwQMYW',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(70,'1041','مول فيجا','client1041@mediaglowegypt.com',NULL,NULL,'$2y$10$jhUzMyNOs5ZozeVCJfIQ2uPUzF.vxvvgYOsFWl4Mmm9o48NjbI7qG',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(71,'1042','محل ورد','client1042@mediaglowegypt.com',NULL,NULL,'$2y$10$uYS/d1wdKqgvyFd/76fokOec9nSmOpnAqfK52x1fWykaXwSZD8m.6',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(72,'1043','مصنع العباسى','client1043@mediaglowegypt.com',NULL,NULL,'$2y$10$5zAFgGqL2Ycl0omE559bYuAp/C59PbrRR51KTStZKWkAgRGD.J5pG',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(73,'1044','م عمر قنديل','client1044@mediaglowegypt.com',NULL,NULL,'$2y$10$PewEAw.20fblQE0eOPPBNuZN1Nt9GSTK6Xuukpnx7DXdSj3sBb9CC',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(74,'1045','روفان','client1045@mediaglowegypt.com',NULL,NULL,'$2y$10$DmQcldS99we6VD5N.2n/Q.k7ietXVEvDqK/G/FwT06mbeR/fKFnlS',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(75,'1046','محمد ونس','client1046@mediaglowegypt.com',NULL,NULL,'$2y$10$27Xvl0Mc6SWXpKZnGrAKsOhWjvbhr4hVXW4lSWEO7CHIpWPAvaA72',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(76,'1047','احمد شبانى','client1047@mediaglowegypt.com',NULL,NULL,'$2y$10$.fNs8OBoXD4riu1RV67CQu7SL0hZLzUO5pY8QDb3irxUpto3gyuPm',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(77,'1048','سيدار للاثاث','client1048@mediaglowegypt.com',NULL,NULL,'$2y$10$5wO/HjatJFaw389eosFrqefZGjZVfAzT8C9PkpMahEhUEPMibpp/C',NULL,'2026-11-11 21:58:01','2026-11-11 21:58:01','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(78,'1049','د. محمد عبدالجواد','client1049@mediaglowegypt.com',NULL,NULL,'$2y$10$9q4mAQLLWyMLI.lb3MAhEuoCskJm6VNxUSM772FVSCshLNnZwsXfu',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(79,'1050','حضانة بابلز','client1050@mediaglowegypt.com',NULL,NULL,'$2y$10$Fi4I2CViN8pYaXau1dcY/OC.1RSDZCfxD9DpuRRtLRAUWJWDGyqvG',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(80,'1051','الاسبانى','client1051@mediaglowegypt.com',NULL,NULL,'$2y$10$uiayndl83h8buacbJg0Bie1ZtgBTQBA8AQXjaetOxXErjlP.3Iz86',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(81,'1052','بداية','client1052@mediaglowegypt.com',NULL,NULL,'$2y$10$kVeuGuXwrZzAi7CpxZ5l0eql5/otiiN.Tc4PBtm5G8d746xOIfZPG',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(82,'1053','الهندسية جروب','client1053@mediaglowegypt.com',NULL,NULL,'$2y$10$F4PkWiScbbxhrH5LdzqlT.E/a1wjJ6SXLCu6IqtmhOqxP5nGtyUoa',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(83,'1054','بريشكا','client1054@mediaglowegypt.com',NULL,NULL,'$2y$10$e5vYL3ZenLD9zynOXMpZAew1IJhMdaaL/kQCPYs455FEu0WFfvxoG',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(84,'1055','تشيكن فارم','client1055@mediaglowegypt.com',NULL,NULL,'$2y$10$rHQbuU3O0LGllK5bWg90..M5l2h8Zf461gxCVYw1gOl884hAYUrea',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(85,'1056','موسسة غلاب','client1056@mediaglowegypt.com',NULL,NULL,'$2y$10$xsUnZ0JSRDEoebpg.tCRGepxeUDIFQgpS.dQ1lt3qxocpglo2v46m',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(86,'1057','ابراهيم مرعى','client1057@mediaglowegypt.com',NULL,NULL,'$2y$10$70fxE3YNmNjH1femxSpI/uTfowTW5xVYz8huqgM/EneY.GWManRCe',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(87,'1058','فرح دلنجات','client1058@mediaglowegypt.com',NULL,NULL,'$2y$10$tTJLBlTDYgM.Xoitxy8MH.7L5upcOSHBOU.gJhfZQQQPMsAcVTAMu',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(88,'1059','محل تريند','client1059@mediaglowegypt.com',NULL,NULL,'$2y$10$W5fypBYTd0abbvLPF4SBJuVrOb76CTQhdp47cS.6zKM6EykvelGiK',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(89,'1060','فرح فينيسيا','client1060@mediaglowegypt.com',NULL,NULL,'$2y$10$cpRTTLcTrW552/daDr153eHuvkLYjHH/7AeAUHIOI8zXscFQH/vL.',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(90,'1061','حسام سعد','client1061@mediaglowegypt.com',NULL,NULL,'$2y$10$wjUZlj0XPpa79UMnYF5ia..3icQypvXfVTcfdyltmonNtJ9db0Xw6',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(91,'1062','شلتوتة','client1062@mediaglowegypt.com',NULL,NULL,'$2y$10$G7RQe/coRfSTFioi2jW9b.OSLxN19S9hff2IP99c7saTAIj5WNzu.',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00),(92,'1063','سيسترز ستور','client1063@mediaglowegypt.com',NULL,NULL,'$2y$10$EkfSDWzCBbg5ghBK2WYFUuH1okn0BXrEm6405aDPc.Nf6eIj/b8WO',NULL,'2026-11-11 21:58:02','2026-11-11 21:58:02','client',NULL,NULL,11,0,'normal',0,'salary_based',0.00,0.00);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'media_glow_crm'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-11 23:58:03
