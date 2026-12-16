-- ============================================================
-- ELIPS LMS - seed akun karyawan dummy (10 akun)
-- Hasil konversi dari api/seed-karyawan.php
-- Import langsung ke database hosting (phpMyAdmin).
-- Idempoten: dicocokkan lewat email (tidak membuat duplikat).
-- Password default akun: elips123
-- ============================================================

-- Pastikan role 'karyawan' ada pada enum users.role (database lama)
ALTER TABLE `users`
  MODIFY `role` ENUM('admin','instruktur','peserta','karyawan') NOT NULL DEFAULT 'peserta';

-- Pastikan kolom division ada (database lama)
SET @__has_div := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'division'
);
SET @__sql := IF(@__has_div = 0,
  "ALTER TABLE `users` ADD COLUMN `division` VARCHAR(40) NOT NULL DEFAULT '' AFTER `role`, ADD KEY `idx_users_division` (`division`)",
  'SELECT 1'
);
PREPARE __stmt FROM @__sql; EXECUTE __stmt; DEALLOCATE PREPARE __stmt;

-- Password hash bcrypt untuk: elips123
SET @__pw := '$2y$10$AQeGg.LZwz1/RR/g8xEM4uWAWtEEziWRmGFpnu2cb1LG8Fg80eDeC';

INSERT INTO `users` (`name`,`email`,`phone`,`password_hash`,`role`,`division`,`status`,`created_at`)
VALUES
  ('Dewi Lestari','dewi.karyawan@example.com','081234567801',@__pw,'karyawan','marketing','aktif','2026-10-05 00:00:00'),
  ('Agus Prasetyo','agus.karyawan@example.com','081234567802',@__pw,'karyawan','operasional','aktif','2026-10-06 00:00:00'),
  ('Sri Wahyuni','sri.karyawan@example.com','081234567803',@__pw,'karyawan','keuangan','aktif','2026-10-07 00:00:00'),
  ('Joko Susilo','joko.karyawan@example.com','081234567804',@__pw,'karyawan','keuangan','aktif','2026-10-08 00:00:00'),
  ('Ratna Sari','ratna.karyawan@example.com','081234567805',@__pw,'karyawan','marketing','aktif','2026-10-09 00:00:00'),
  ('Hendra Gunawan','hendra.karyawan@example.com','081234567806',@__pw,'karyawan','operasional','aktif','2026-10-10 00:00:00'),
  ('Maya Putri','maya.karyawan@example.com','081234567807',@__pw,'karyawan','keuangan','aktif','2026-10-11 00:00:00'),
  ('Eko Nugroho','eko.karyawan@example.com','081234567808',@__pw,'karyawan','keuangan','aktif','2026-10-12 00:00:00'),
  ('Nur Aisyah','nur.karyawan@example.com','081234567809',@__pw,'karyawan','marketing','aktif','2026-10-13 00:00:00'),
  ('Bayu Pratama','bayu.karyawan@example.com','081234567810',@__pw,'karyawan','operasional','aktif','2026-10-14 00:00:00')
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `phone` = VALUES(`phone`),
  `division` = VALUES(`division`),
  `role` = 'karyawan',
  `status` = 'aktif';
