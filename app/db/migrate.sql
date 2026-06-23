-- ============================================================
-- Kinetic Business Solutions — Full Database Migration
-- Run this in phpMyAdmin → kinetic database → SQL tab
-- ============================================================

CREATE DATABASE IF NOT EXISTS `kinetic`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `kinetic`;

-- ── users ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `users` (
  `id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `unionId`           VARCHAR(255)    NOT NULL UNIQUE,
  `name`              VARCHAR(255),
  `email`             VARCHAR(320)    UNIQUE,
  `avatar`            TEXT,
  `role`              ENUM('user','admin') NOT NULL DEFAULT 'user',
  `passwordHash`      VARCHAR(255),
  `resetToken`        VARCHAR(255),
  `resetTokenExpires` DATETIME,
  `createdAt`         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt`         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `lastSignInAt`      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── clients ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `clients` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `userId`      BIGINT UNSIGNED,
  `companyName` VARCHAR(255),
  `phone`       VARCHAR(50),
  `address`     TEXT,
  `status`      ENUM('active','inactive') DEFAULT 'active',
  `createdAt`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_clients_user` FOREIGN KEY (`userId`) REFERENCES `users`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── staff ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `staff` (
  `id`        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name`      VARCHAR(255) NOT NULL,
  `position`  VARCHAR(255) NOT NULL,
  `bio`       TEXT,
  `photo`     VARCHAR(500),
  `linkedin`  VARCHAR(255),
  `email`     VARCHAR(255),
  `order`     INT DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── services ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `services` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `title`       VARCHAR(255) NOT NULL,
  `slug`        VARCHAR(255) NOT NULL UNIQUE,
  `description` TEXT,
  `icon`        VARCHAR(100),
  `features`    JSON,
  `order`       INT DEFAULT 0,
  `isActive`    TINYINT(1) DEFAULT 1,
  `createdAt`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── portfolio ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `portfolio` (
  `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `title`        VARCHAR(255) NOT NULL,
  `slug`         VARCHAR(255) NOT NULL UNIQUE,
  `category`     ENUM('web','mobile','ai','networking','security') NOT NULL,
  `description`  TEXT,
  `image`        VARCHAR(500),
  `technologies` JSON,
  `clientName`   VARCHAR(255),
  `isFeatured`   TINYINT(1) DEFAULT 0,
  `createdAt`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── testimonials ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `testimonials` (
  `id`        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `userId`    BIGINT UNSIGNED,
  `name`      VARCHAR(255) NOT NULL,
  `position`  VARCHAR(255),
  `company`   VARCHAR(255),
  `content`   TEXT NOT NULL,
  `avatar`    VARCHAR(500),
  `rating`    INT DEFAULT 5,
  `isActive`  TINYINT(1) DEFAULT 1,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_testimonials_user` FOREIGN KEY (`userId`) REFERENCES `users`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── blog_posts ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `blog_posts` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `title`       VARCHAR(255) NOT NULL,
  `slug`        VARCHAR(255) NOT NULL UNIQUE,
  `excerpt`     TEXT,
  `content`     TEXT,
  `image`       VARCHAR(500),
  `category`    VARCHAR(100),
  `authorId`    BIGINT UNSIGNED,
  `publishedAt` DATETIME,
  `isPublished` TINYINT(1) DEFAULT 0,
  `createdAt`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_blogposts_author` FOREIGN KEY (`authorId`) REFERENCES `users`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── contact_messages ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id`        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name`      VARCHAR(255) NOT NULL,
  `email`     VARCHAR(255) NOT NULL,
  `phone`     VARCHAR(50),
  `subject`   VARCHAR(255),
  `message`   TEXT NOT NULL,
  `isRead`    TINYINT(1) DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── tickets ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `tickets` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `clientId`    BIGINT UNSIGNED,
  `title`       VARCHAR(255) NOT NULL,
  `description` TEXT,
  `status`      ENUM('open','in_progress','resolved','closed') DEFAULT 'open',
  `priority`    ENUM('low','medium','high','urgent') DEFAULT 'medium',
  `createdAt`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_tickets_client` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── ticket_replies ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `ticket_replies` (
  `id`        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `ticketId`  BIGINT UNSIGNED,
  `userId`    BIGINT UNSIGNED,
  `message`   TEXT NOT NULL,
  `isStaff`   TINYINT(1) DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_replies_ticket` FOREIGN KEY (`ticketId`) REFERENCES `tickets`(`id`),
  CONSTRAINT `fk_replies_user`   FOREIGN KEY (`userId`)   REFERENCES `users`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── invoices ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `invoices` (
  `id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `clientId`      BIGINT UNSIGNED,
  `invoiceNumber` VARCHAR(100) NOT NULL UNIQUE,
  `amount`        DECIMAL(10,2) NOT NULL,
  `status`        ENUM('pending','paid','overdue','cancelled') DEFAULT 'pending',
  `dueDate`       DATETIME,
  `paidAt`        DATETIME,
  `description`   TEXT,
  `createdAt`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_invoices_client` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── quotations ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `quotations` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `clientId`    BIGINT UNSIGNED,
  `quoteNumber` VARCHAR(100) NOT NULL UNIQUE,
  `title`       VARCHAR(255) NOT NULL,
  `amount`      DECIMAL(10,2),
  `status`      ENUM('draft','sent','accepted','rejected','expired') DEFAULT 'draft',
  `validUntil`  DATETIME,
  `description` TEXT,
  `createdAt`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_quotations_client` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── projects ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `projects` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `clientId`    BIGINT UNSIGNED,
  `title`       VARCHAR(255) NOT NULL,
  `description` TEXT,
  `status`      ENUM('pending','in_progress','completed','on_hold') DEFAULT 'pending',
  `progress`    INT DEFAULT 0,
  `startDate`   DATETIME,
  `endDate`     DATETIME,
  `createdAt`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_projects_client` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── files ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `files` (
  `id`        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `clientId`  BIGINT UNSIGNED,
  `name`      VARCHAR(255) NOT NULL,
  `path`      VARCHAR(500) NOT NULL,
  `size`      INT,
  `mimeType`  VARCHAR(100),
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_files_client` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── notifications ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `notifications` (
  `id`        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `userId`    BIGINT UNSIGNED,
  `title`     VARCHAR(255) NOT NULL,
  `message`   TEXT,
  `isRead`    TINYINT(1) DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`userId`) REFERENCES `users`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── site_settings ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `site_settings` (
  `id`        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `key`       VARCHAR(100) NOT NULL UNIQUE,
  `value`     TEXT,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── activity_logs ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `userId`     BIGINT UNSIGNED,
  `action`     VARCHAR(255) NOT NULL,
  `entityType` VARCHAR(100),
  `entityId`   BIGINT UNSIGNED,
  `metadata`   JSON,
  `createdAt`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_logs_user` FOREIGN KEY (`userId`) REFERENCES `users`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Done! All 16 tables created successfully.
-- ============================================================
