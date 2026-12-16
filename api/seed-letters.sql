-- ============================================================
-- ELIPS LMS - seed 14 surat menyurat dummy
-- Hasil konversi dari api/seed-letters.php
-- Import langsung ke database hosting (phpMyAdmin).
-- Idempoten: dicocokkan lewat (direction, letter_number, letter_date).
-- ============================================================

SET @__admin_id := (SELECT id FROM `users` WHERE `role`='admin' ORDER BY id LIMIT 1);

-- masuk 421/DIKBUD/X/2026
UPDATE `letters` SET subject='Undangan Rapat Koordinasi Kurikulum', sender='Dinas Pendidikan Kota', recipient='ELIPS LMS', handled_date='2026-10-06', category='Undangan', classification='penting' WHERE direction='masuk' AND letter_number='421/DIKBUD/X/2026' AND letter_date='2026-10-05';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'masuk','421/DIKBUD/X/2026','Undangan Rapat Koordinasi Kurikulum','Dinas Pendidikan Kota','ELIPS LMS','2026-10-05','2026-10-06','Undangan','penting','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='masuk' AND letter_number='421/DIKBUD/X/2026' AND letter_date='2026-10-05');

-- masuk 118/PERS/IX/2026
UPDATE `letters` SET subject='Permohonan Kerja Sama Pelatihan', sender='PT Nusantara Digital', recipient='ELIPS LMS', handled_date='2026-10-09', category='Permohonan', classification='biasa' WHERE direction='masuk' AND letter_number='118/PERS/IX/2026' AND letter_date='2026-10-08';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'masuk','118/PERS/IX/2026','Permohonan Kerja Sama Pelatihan','PT Nusantara Digital','ELIPS LMS','2026-10-08','2026-10-09','Permohonan','biasa','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='masuk' AND letter_number='118/PERS/IX/2026' AND letter_date='2026-10-08');

-- masuk 77/UNIV/X/2026
UPDATE `letters` SET subject='Pemberitahuan Kunjungan Studi Banding', sender='Universitas Cendekia', recipient='ELIPS LMS', handled_date='2026-10-13', category='Pemberitahuan', classification='biasa' WHERE direction='masuk' AND letter_number='77/UNIV/X/2026' AND letter_date='2026-10-12';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'masuk','77/UNIV/X/2026','Pemberitahuan Kunjungan Studi Banding','Universitas Cendekia','ELIPS LMS','2026-10-12','2026-10-13','Pemberitahuan','biasa','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='masuk' AND letter_number='77/UNIV/X/2026' AND letter_date='2026-10-12');

-- masuk 005/KEU/X/2026
UPDATE `letters` SET subject='Laporan Realisasi Anggaran Triwulan III', sender='Bagian Keuangan', recipient='ELIPS LMS', handled_date='2026-10-16', category='Laporan', classification='penting' WHERE direction='masuk' AND letter_number='005/KEU/X/2026' AND letter_date='2026-10-15';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'masuk','005/KEU/X/2026','Laporan Realisasi Anggaran Triwulan III','Bagian Keuangan','ELIPS LMS','2026-10-15','2026-10-16','Laporan','penting','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='masuk' AND letter_number='005/KEU/X/2026' AND letter_date='2026-10-15');

-- masuk 332/BKD/X/2026
UPDATE `letters` SET subject='Undangan Sosialisasi Jabatan Fungsional', sender='Badan Kepegawaian Daerah', recipient='ELIPS LMS', handled_date='2026-10-21', category='Undangan', classification='biasa' WHERE direction='masuk' AND letter_number='332/BKD/X/2026' AND letter_date='2026-10-20';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'masuk','332/BKD/X/2026','Undangan Sosialisasi Jabatan Fungsional','Badan Kepegawaian Daerah','ELIPS LMS','2026-10-20','2026-10-21','Undangan','biasa','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='masuk' AND letter_number='332/BKD/X/2026' AND letter_date='2026-10-20');

-- masuk 091/HRD/X/2026
UPDATE `letters` SET subject='Pemberitahuan Perpanjangan Kontrak Instruktur', sender='PT Sumber Daya Mandiri', recipient='ELIPS LMS', handled_date='2026-10-27', category='Kepegawaian', classification='segera' WHERE direction='masuk' AND letter_number='091/HRD/X/2026' AND letter_date='2026-10-26';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'masuk','091/HRD/X/2026','Pemberitahuan Perpanjangan Kontrak Instruktur','PT Sumber Daya Mandiri','ELIPS LMS','2026-10-26','2026-10-27','Kepegawaian','segera','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='masuk' AND letter_number='091/HRD/X/2026' AND letter_date='2026-10-26');

-- masuk 014/SEK/X/2026
UPDATE `letters` SET subject='Penyampaian Dokumen Akreditasi', sender='Sekretariat Yayasan', recipient='ELIPS LMS', handled_date='2026-11-03', category='Umum', classification='rahasia' WHERE direction='masuk' AND letter_number='014/SEK/X/2026' AND letter_date='2026-11-02';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'masuk','014/SEK/X/2026','Penyampaian Dokumen Akreditasi','Sekretariat Yayasan','ELIPS LMS','2026-11-02','2026-11-03','Umum','rahasia','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='masuk' AND letter_number='014/SEK/X/2026' AND letter_date='2026-11-02');

-- keluar 045/ELIPS/X/2026
UPDATE `letters` SET subject='Balasan Undangan Rapat Koordinasi', sender='ELIPS LMS', recipient='Dinas Pendidikan Kota', handled_date='2026-10-07', category='Undangan', classification='penting' WHERE direction='keluar' AND letter_number='045/ELIPS/X/2026' AND letter_date='2026-10-07';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'keluar','045/ELIPS/X/2026','Balasan Undangan Rapat Koordinasi','ELIPS LMS','Dinas Pendidikan Kota','2026-10-07','2026-10-07','Undangan','penting','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='keluar' AND letter_number='045/ELIPS/X/2026' AND letter_date='2026-10-07');

-- keluar 052/ELIPS/X/2026
UPDATE `letters` SET subject='Penawaran Program Pelatihan Digital', sender='ELIPS LMS', recipient='PT Nusantara Digital', handled_date='2026-10-10', category='Permohonan', classification='biasa' WHERE direction='keluar' AND letter_number='052/ELIPS/X/2026' AND letter_date='2026-10-10';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'keluar','052/ELIPS/X/2026','Penawaran Program Pelatihan Digital','ELIPS LMS','PT Nusantara Digital','2026-10-10','2026-10-10','Permohonan','biasa','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='keluar' AND letter_number='052/ELIPS/X/2026' AND letter_date='2026-10-10');

-- keluar 058/ELIPS/X/2026
UPDATE `letters` SET subject='Konfirmasi Jadwal Kunjungan Studi Banding', sender='ELIPS LMS', recipient='Universitas Cendekia', handled_date='2026-10-14', category='Pemberitahuan', classification='biasa' WHERE direction='keluar' AND letter_number='058/ELIPS/X/2026' AND letter_date='2026-10-14';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'keluar','058/ELIPS/X/2026','Konfirmasi Jadwal Kunjungan Studi Banding','ELIPS LMS','Universitas Cendekia','2026-10-14','2026-10-14','Pemberitahuan','biasa','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='keluar' AND letter_number='058/ELIPS/X/2026' AND letter_date='2026-10-14');

-- keluar 063/ELIPS/X/2026
UPDATE `letters` SET subject='Laporan Penyelenggaraan Pelatihan Oktober', sender='ELIPS LMS', recipient='Kepala Dinas Pendidikan', handled_date='2026-10-19', category='Laporan', classification='penting' WHERE direction='keluar' AND letter_number='063/ELIPS/X/2026' AND letter_date='2026-10-18';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'keluar','063/ELIPS/X/2026','Laporan Penyelenggaraan Pelatihan Oktober','ELIPS LMS','Kepala Dinas Pendidikan','2026-10-18','2026-10-19','Laporan','penting','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='keluar' AND letter_number='063/ELIPS/X/2026' AND letter_date='2026-10-18');

-- keluar 071/ELIPS/X/2026
UPDATE `letters` SET subject='Permohonan Narasumber Sosialisasi', sender='ELIPS LMS', recipient='Badan Kepegawaian Daerah', handled_date='2026-10-22', category='Permohonan', classification='biasa' WHERE direction='keluar' AND letter_number='071/ELIPS/X/2026' AND letter_date='2026-10-22';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'keluar','071/ELIPS/X/2026','Permohonan Narasumber Sosialisasi','ELIPS LMS','Badan Kepegawaian Daerah','2026-10-22','2026-10-22','Permohonan','biasa','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='keluar' AND letter_number='071/ELIPS/X/2026' AND letter_date='2026-10-22');

-- keluar 078/ELIPS/X/2026
UPDATE `letters` SET subject='Tanggapan Perpanjangan Kontrak Instruktur', sender='ELIPS LMS', recipient='PT Sumber Daya Mandiri', handled_date='2026-10-30', category='Kepegawaian', classification='segera' WHERE direction='keluar' AND letter_number='078/ELIPS/X/2026' AND letter_date='2026-10-29';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'keluar','078/ELIPS/X/2026','Tanggapan Perpanjangan Kontrak Instruktur','ELIPS LMS','PT Sumber Daya Mandiri','2026-10-29','2026-10-30','Kepegawaian','segera','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='keluar' AND letter_number='078/ELIPS/X/2026' AND letter_date='2026-10-29');

-- keluar 084/ELIPS/XI/2026
UPDATE `letters` SET subject='Pengiriman Dokumen Akreditasi', sender='ELIPS LMS', recipient='Sekretariat Yayasan', handled_date='2026-11-04', category='Umum', classification='rahasia' WHERE direction='keluar' AND letter_number='084/ELIPS/XI/2026' AND letter_date='2026-11-04';
INSERT INTO `letters` (direction,letter_number,subject,sender,recipient,letter_date,handled_date,category,classification,status,created_by,created_at)
SELECT 'keluar','084/ELIPS/XI/2026','Pengiriman Dokumen Akreditasi','ELIPS LMS','Sekretariat Yayasan','2026-11-04','2026-11-04','Umum','rahasia','baru',@__admin_id,NOW()
WHERE @__admin_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM `letters` WHERE direction='keluar' AND letter_number='084/ELIPS/XI/2026' AND letter_date='2026-11-04');
