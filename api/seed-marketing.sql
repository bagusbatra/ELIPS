-- ============================================================
-- ELIPS LMS - seed akun karyawan dummy divisi Marketing (6 akun)
-- Hasil konversi dari api/seed-marketing.php
-- Import langsung ke database hosting (phpMyAdmin).
-- Idempoten: dicocokkan lewat email (tidak membuat duplikat).
-- Password default akun: elips123
-- ============================================================

ALTER TABLE `users`
  MODIFY `role` ENUM('admin','instruktur','peserta','karyawan') NOT NULL DEFAULT 'peserta';

SET @__has_div := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'division'
);
SET @__sql := IF(@__has_div = 0,
  "ALTER TABLE `users` ADD COLUMN `division` VARCHAR(40) NOT NULL DEFAULT '' AFTER `role`, ADD KEY `idx_users_division` (`division`)",
  'SELECT 1'
);
PREPARE __stmt FROM @__sql; EXECUTE __stmt; DEALLOCATE PREPARE __stmt;

SET @__pw := '$2y$10$AQeGg.LZwz1/RR/g8xEM4uWAWtEEziWRmGFpnu2cb1LG8Fg80eDeC';

INSERT INTO `users` (`name`,`email`,`phone`,`password_hash`,`role`,`division`,`status`,`created_at`)
VALUES
  ('Andi Saputra','andi.marketing@example.com','081234568101',@__pw,'karyawan','marketing','aktif','2026-10-20 00:00:00'),
  ('Bella Kartika','bella.marketing@example.com','081234568102',@__pw,'karyawan','marketing','aktif','2026-10-21 00:00:00'),
  ('Candra Wijaya','candra.marketing@example.com','081234568103',@__pw,'karyawan','marketing','aktif','2026-10-22 00:00:00'),
  ('Dinda Maharani','dinda.marketing@example.com','081234568104',@__pw,'karyawan','marketing','aktif','2026-10-23 00:00:00'),
  ('Fajar Ramadhan','fajar.marketing@example.com','081234568105',@__pw,'karyawan','marketing','aktif','2026-10-24 00:00:00'),
  ('Gita Puspita','gita.marketing@example.com','081234568106',@__pw,'karyawan','marketing','aktif','2026-10-25 00:00:00')
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `phone` = VALUES(`phone`),
  `division` = 'marketing',
  `role` = 'karyawan',
  `status` = 'aktif';
