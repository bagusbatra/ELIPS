-- Direktori: api/schema-presensi.sql
-- ============================================================
-- ELIPS LMS - skema database presensi (absensi karyawan)
-- Dibuat oleh api/install.php bila ELIPS_PRESENSI_DB diisi.
-- Berisi empat tabel absensi karyawan. TIDAK ada foreign key ke database
-- utama: kolom user_id, branch_id, created_by, decided_by hanya penunjuk,
-- integritasnya dijaga kode (lihat elips_purge_staff_presensi di api/presensi_db.php).
-- Struktur kolom, indeks, dan unique key identik dengan tabel di u403525286_elips_lms.
-- ============================================================

CREATE DATABASE IF NOT EXISTS `u403525286_elips_lms_presensi`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `u403525286_elips_lms_presensi`;

CREATE TABLE IF NOT EXISTS `staff_attendances` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` INT UNSIGNED NOT NULL,
    `kind` ENUM('in', 'out') NOT NULL DEFAULT 'in',
    `attendance_date` DATE NOT NULL,
    `taken_at` DATETIME NOT NULL,
    `timezone` VARCHAR(64) NOT NULL DEFAULT '',
    `photo` LONGTEXT NULL,
    `photo_mime` VARCHAR(50) NOT NULL DEFAULT 'image/jpeg',
    `latitude` DECIMAL(10,7) NULL,
    `longitude` DECIMAL(10,7) NULL,
    `accuracy_m` DECIMAL(10,2) NULL,
    `location_label` VARCHAR(255) NOT NULL DEFAULT '',
    `location_source` ENUM('gps', 'manual', 'none') NOT NULL DEFAULT 'none',
    `ip_address` VARCHAR(45) NOT NULL DEFAULT '',
    `user_agent` VARCHAR(255) NOT NULL DEFAULT '',
    `platform` VARCHAR(120) NOT NULL DEFAULT '',
    `language` VARCHAR(30) NOT NULL DEFAULT '',
    `screen` VARCHAR(30) NOT NULL DEFAULT '',
    `device_memory` DECIMAL(6,2) NULL,
    `hardware_concurrency` INT UNSIGNED NULL,
    `connection_type` VARCHAR(30) NOT NULL DEFAULT '',
    `online` TINYINT(1) NOT NULL DEFAULT 1,
    `notes` TEXT NOT NULL,
    `photo_hash` CHAR(64) NOT NULL DEFAULT '',
    `distance_m` DECIMAL(10,2) NULL,
    `geofence_name` VARCHAR(150) NOT NULL DEFAULT '',
    `status` VARCHAR(20) NOT NULL DEFAULT 'on_time',
    `late_minutes` INT NOT NULL DEFAULT 0,
    `flags` VARCHAR(255) NOT NULL DEFAULT '',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NULL,
    PRIMARY KEY (`id`),
    KEY `idx_staff_attendances_photo` (`user_id`, `photo_hash`),
    UNIQUE KEY `uq_staff_attendances_user_day_kind` (`user_id`, `attendance_date`, `kind`),
    KEY `idx_staff_attendances_user_date` (`user_id`, `attendance_date`),
    KEY `idx_staff_attendances_date` (`attendance_date`),
    KEY `idx_staff_attendances_taken` (`taken_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `staff_shifts` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` INT UNSIGNED NOT NULL,
    `branch_id` INT UNSIGNED NULL,
    `shift_date` DATE NOT NULL,
    `shift_type` ENUM('pagi', 'sore', 'custom') NOT NULL DEFAULT 'pagi',
    `start_time` TIME NOT NULL,
    `end_time` TIME NOT NULL,
    `note` VARCHAR(255) NOT NULL DEFAULT '',
    `created_by` INT UNSIGNED NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_staff_shifts_user_date` (`user_id`, `shift_date`),
    KEY `idx_staff_shifts_date` (`shift_date`),
    KEY `idx_staff_shifts_type` (`shift_type`),
    KEY `idx_staff_shifts_branch` (`branch_id`, `shift_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `staff_leave_requests` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` INT UNSIGNED NOT NULL,
    `leave_type` VARCHAR(20) NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `days` INT UNSIGNED NOT NULL,
    `reason` TEXT NOT NULL,
    `status` ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
    `decided_by` INT UNSIGNED NULL,
    `decided_at` DATETIME NULL,
    `decision_note` VARCHAR(500) NOT NULL DEFAULT '',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NULL,
    PRIMARY KEY (`id`),
    KEY `idx_leave_user_date` (`user_id`, `start_date`),
    KEY `idx_leave_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `staff_overtime_requests` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` INT UNSIGNED NOT NULL,
    `work_date` DATE NOT NULL,
    `start_time` TIME NOT NULL,
    `end_time` TIME NOT NULL,
    `minutes` INT UNSIGNED NOT NULL,
    `reason` TEXT NOT NULL,
    `status` ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
    `decided_by` INT UNSIGNED NULL,
    `decided_at` DATETIME NULL,
    `decision_note` VARCHAR(500) NOT NULL DEFAULT '',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NULL,
    PRIMARY KEY (`id`),
    KEY `idx_overtime_user_date` (`user_id`, `work_date`),
    KEY `idx_overtime_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
