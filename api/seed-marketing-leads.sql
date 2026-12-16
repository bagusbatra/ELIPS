-- ============================================================
-- ELIPS LMS - seed data marketing (campaigns/leads/followups/targets/tasks)
-- Hasil konversi dari api/seed-marketing-leads.php (setelah api/seed-marketing.php)
-- Catatan: tanggal relatif terhadap waktu generate. Import setelah akun marketing ada.
-- Generated: 2026-12-16T08:25:37+00:00
-- ============================================================

SET FOREIGN_KEY_CHECKS=0;
SET SQL_MODE='NO_AUTO_VALUE_ON_ZERO';

-- ------------------------------------------------------------
-- Table: `marketing_campaigns` (10 rows)
-- ------------------------------------------------------------
INSERT INTO `marketing_campaigns` (`id`,`owner_id`,`name`,`channel`,`status`,`start_date`,`end_date`,`budget`,`target_leads`,`target_enrollments`,`notes`,`created_at`,`updated_at`) VALUES
(1,1,'Promo Kelas Malam November','sosial_media','aktif','2026-12-06','2027-01-05','1500000.00',20,5,'Iklan berbayar dan konten organik untuk kelas malam.','2026-12-16 08:25:37',NULL),
(2,1,'Referral Alumni','komunitas','selesai','2026-11-06','2026-12-11','500000.00',10,3,'Program referral bersama alumni angkatan sebelumnya.','2026-12-16 08:25:37',NULL),
(3,2,'Campaign Sosial Media Bella','sosial_media','aktif','2026-12-08','2027-01-07','2000000.00',18,4,'Konten testimoni dan promosi kelas bahasa Jepang.','2026-12-16 08:25:37',NULL),
(4,3,'Kerja Sama Sekolah Candra','sekolah','aktif','2026-12-01','2026-12-31','1000000.00',16,4,'Presentasi program ke sekolah mitra di Garut.','2026-12-16 08:25:37',NULL),
(5,3,'Telemarketing Candra','telemarketing','batal','2026-11-26','2026-12-14','750000.00',12,3,'Penawaran telepon dihentikan karena respons rendah.','2026-12-16 08:25:37',NULL),
(6,4,'Open House Bandung','pameran','aktif','2026-12-11','2026-12-26','3000000.00',20,5,'Open house dan trial class di cabang Bandung.','2026-12-16 08:25:37',NULL),
(7,5,'Campaign Digital Fajar','email','draft','2026-12-16','2027-01-15','1200000.00',18,4,'Rencana email nurturing untuk prospek baru.','2026-12-16 08:25:37',NULL),
(8,5,'Kerja Sama Sekolah Fajar','sekolah','aktif','2026-12-04','2027-01-03','900000.00',15,4,'Kunjungan sekolah dan distribusi brosur digital.','2026-12-16 08:25:37',NULL),
(9,6,'Pameran Pendidikan Gita','pameran','selesai','2026-11-11','2026-12-14','2500000.00',16,4,'Booth pameran pendidikan dan pengumpulan lead.','2026-12-16 08:25:37',NULL),
(10,6,'Telemarketing Korporat Gita','telemarketing','aktif','2026-12-09','2027-01-08','1800000.00',18,4,'Penawaran program korporat untuk tim perusahaan.','2026-12-16 08:25:37',NULL);

-- ------------------------------------------------------------
-- Table: `marketing_leads` (12 rows)
-- ------------------------------------------------------------
INSERT INTO `marketing_leads` (`id`,`owner_id`,`campaign_id`,`name`,`phone`,`email`,`city`,`source`,`status`,`interest`,`notes`,`next_followup_date`,`converted_at`,`enrollment_value`,`created_at`,`updated_at`) VALUES
(1,1,1,'Budi Santoso','081298761001','budi.lead@example.com','Bandung','walk_in','baru','Bahasa Inggris Dewasa','Datang langsung ke cabang, minta info kelas malam.','2026-12-16',NULL,'0.00','2026-12-06 15:25:37',NULL),
(2,1,2,'Siti Aminah','081298761002','siti.lead@example.com','Cimahi','referensi','prospek','IELTS Preparation','Direkomendasikan alumni, butuh jadwal akhir pekan.','2026-12-14',NULL,'0.00','2026-12-06 15:25:37',NULL),
(3,2,3,'Rina Pratama','081298761003','rina.lead@example.com','Bandung','sosial_media','dihubungi','Bahasa Jepang Basic','Tertarik kelas online, menanyakan biaya cicilan.','2026-12-16',NULL,'0.00','2026-12-06 15:25:37',NULL),
(4,2,3,'Agus Salim','081298761004','agus.lead@example.com','Sumedang','pameran','terdaftar','Bahasa Inggris Anak','Mendaftar setelah trial, pembayaran lunas.',NULL,'2026-12-04 05:00:00','2500000.00','2026-12-06 15:25:37',NULL),
(5,3,4,'Dewi Lestari','081298761005','dewi.lead@example.com','Garut','sekolah','baru','Bahasa Mandarin Basic','Kontak dari kerja sama sekolah, perlu follow-up awal.','2026-12-18',NULL,'0.00','2026-12-06 15:25:37',NULL),
(6,3,5,'Hendra Gunawan','081298761006','hendra.lead@example.com','Bandung','telemarketing','batal','TOEFL Preparation','Menunda karena jadwal kerja padat.',NULL,NULL,'0.00','2026-12-06 15:25:37',NULL),
(7,4,6,'Maya Sari','081298761007','maya.lead@example.com','Bandung','walk_in','prospek','Bahasa Korea Basic','Sudah trial satu sesi, menimbang jadwal.','2026-12-14',NULL,'0.00','2026-12-06 15:25:37',NULL),
(8,4,6,'Rizky Maulana','081298761008','rizky.lead@example.com','Bandung','referensi','terdaftar','Bahasa Inggris Dewasa','Daftar kelas malam, pembayaran transfer.',NULL,'2026-12-04 05:00:00','3200000.00','2026-12-06 15:25:37',NULL),
(9,5,7,'Nabila Putri','081298761009','nabila.lead@example.com','Cimahi','sosial_media','dihubungi','Bahasa Jepang JLPT','Menanyakan sertifikat dan durasi program.','2026-12-16',NULL,'0.00','2026-12-06 15:25:37',NULL),
(10,5,8,'Yudi Hartono','081298761010','yudi.lead@example.com','Bandung','sekolah','baru','Bahasa Inggris Dewasa','Lead dari pameran sekolah, minta brosur digital.','2026-12-18',NULL,'0.00','2026-12-06 15:25:37',NULL),
(11,6,9,'Lestari Wulandari','081298761011','lestari.lead@example.com','Bandung','pameran','prospek','Bahasa Mandarin Bisnis','Tertarik program korporat untuk tim kecil.','2026-12-16',NULL,'0.00','2026-12-06 15:25:37',NULL),
(12,6,10,'Fahmi Idris','081298761012','fahmi.lead@example.com','Bandung','telemarketing','terdaftar','TOEFL Preparation','Daftar paket intensif dua bulan.',NULL,'2026-12-04 05:00:00','2800000.00','2026-12-06 15:25:37',NULL);

-- ------------------------------------------------------------
-- Table: `marketing_followups` (12 rows)
-- ------------------------------------------------------------
INSERT INTO `marketing_followups` (`id`,`lead_id`,`owner_id`,`channel`,`followup_date`,`note`,`outcome`,`next_date`,`created_at`,`updated_at`) VALUES
(1,1,1,'kunjungan','2026-12-13','Follow-up awal: Datang langsung ke cabang, minta info kelas malam.','Bersedia dihubungi lagi','2026-12-16','2026-12-16 08:25:37',NULL),
(2,2,1,'telepon','2026-12-13','Follow-up awal: Direkomendasikan alumni, butuh jadwal akhir pekan.','Bersedia dihubungi lagi','2026-12-14','2026-12-16 08:25:37',NULL),
(3,3,2,'telepon','2026-12-13','Follow-up awal: Tertarik kelas online, menanyakan biaya cicilan.','Bersedia dihubungi lagi','2026-12-16','2026-12-16 08:25:37',NULL),
(4,4,2,'whatsapp','2026-12-13','Konfirmasi pendaftaran dan pembayaran.','Terdaftar',NULL,'2026-12-16 08:25:37',NULL),
(5,5,3,'telepon','2026-12-13','Follow-up awal: Kontak dari kerja sama sekolah, perlu follow-up awal.','Bersedia dihubungi lagi','2026-12-18','2026-12-16 08:25:37',NULL),
(6,6,3,'telepon','2026-12-13','Konfirmasi ulang, lead menunda pendaftaran.','Tidak jadi',NULL,'2026-12-16 08:25:37',NULL),
(7,7,4,'kunjungan','2026-12-13','Follow-up awal: Sudah trial satu sesi, menimbang jadwal.','Bersedia dihubungi lagi','2026-12-14','2026-12-16 08:25:37',NULL),
(8,8,4,'whatsapp','2026-12-13','Konfirmasi pendaftaran dan pembayaran.','Terdaftar',NULL,'2026-12-16 08:25:37',NULL),
(9,9,5,'telepon','2026-12-13','Follow-up awal: Menanyakan sertifikat dan durasi program.','Bersedia dihubungi lagi','2026-12-16','2026-12-16 08:25:37',NULL),
(10,10,5,'telepon','2026-12-13','Follow-up awal: Lead dari pameran sekolah, minta brosur digital.','Bersedia dihubungi lagi','2026-12-18','2026-12-16 08:25:37',NULL),
(11,11,6,'telepon','2026-12-13','Follow-up awal: Tertarik program korporat untuk tim kecil.','Bersedia dihubungi lagi','2026-12-16','2026-12-16 08:25:37',NULL),
(12,12,6,'whatsapp','2026-12-13','Konfirmasi pendaftaran dan pembayaran.','Terdaftar',NULL,'2026-12-16 08:25:37',NULL);

-- ------------------------------------------------------------
-- Table: `marketing_targets` (6 rows)
-- ------------------------------------------------------------
INSERT INTO `marketing_targets` (`id`,`user_id`,`period`,`leads_target`,`followups_target`,`enrollments_target`,`revenue_target`,`created_at`,`updated_at`) VALUES
(1,1,'2026-12',20,60,5,'12500000.00','2026-12-16 08:25:37',NULL),
(2,2,'2026-12',18,55,4,'10000000.00','2026-12-16 08:25:37',NULL),
(3,3,'2026-12',16,50,4,'10000000.00','2026-12-16 08:25:37',NULL),
(4,4,'2026-12',20,60,5,'12500000.00','2026-12-16 08:25:37',NULL),
(5,5,'2026-12',18,55,4,'10000000.00','2026-12-16 08:25:37',NULL),
(6,6,'2026-12',16,50,4,'10000000.00','2026-12-16 08:25:37',NULL);

-- ------------------------------------------------------------
-- Table: `marketing_tasks` (12 rows)
-- ------------------------------------------------------------
INSERT INTO `marketing_tasks` (`id`,`owner_id`,`campaign_id`,`lead_id`,`title`,`description`,`type`,`priority`,`status`,`due_date`,`completed_at`,`created_at`,`updated_at`) VALUES
(1,1,1,1,'Follow-up lead Budi Santoso','Konfirmasi jadwal trial kelas malam dan kebutuhan jadwal peserta.','follow_up','tinggi','proses','2026-12-16',NULL,'2026-12-16 08:25:37',NULL),
(2,1,1,NULL,'Rekap laporan campaign mingguan','Rangkum capaian lead dan pendaftaran untuk evaluasi mingguan.','administrasi','sedang','belum','2026-12-18',NULL,'2026-12-16 08:25:37',NULL),
(3,2,3,3,'Kirim materi promosi ke Rina Pratama','Kirim brosur dan skema cicilan kelas bahasa Jepang.','follow_up','tinggi','belum','2026-12-15',NULL,'2026-12-16 08:25:37',NULL),
(4,2,3,NULL,'Evaluasi konten sosial media','Tinjau performa konten dan iklan campaign yang sedang berjalan.','campaign','sedang','selesai','2026-12-13','2026-12-15 15:25:37','2026-12-16 08:25:37',NULL),
(5,3,4,5,'Konfirmasi kunjungan sekolah','Pastikan jadwal presentasi program dengan pihak sekolah mitra.','follow_up','tinggi','proses','2026-12-17',NULL,'2026-12-16 08:25:37',NULL),
(6,3,5,6,'Susun ringkasan hasil telemarketing','Dokumentasikan alasan rendahnya respons untuk evaluasi kanal.','administrasi','rendah','batal','2026-12-12',NULL,'2026-12-16 08:25:37',NULL),
(7,4,6,7,'Konfirmasi trial Maya Sari','Tanyakan kesiapan jadwal trial dan opsi kelas bahasa Korea.','follow_up','tinggi','belum','2026-12-16',NULL,'2026-12-16 08:25:37',NULL),
(8,4,6,NULL,'Siapkan booth open house','Finalisasi materi, banner, dan perlengkapan trial class.','campaign','tinggi','selesai','2026-12-14','2026-12-15 15:25:37','2026-12-16 08:25:37',NULL),
(9,5,7,NULL,'Aktifkan email nurturing','Susun rangkaian email untuk prospek baru campaign digital.','campaign','sedang','proses','2026-12-19',NULL,'2026-12-16 08:25:37',NULL),
(10,5,8,10,'Follow-up brosur Yudi Hartono','Kirim brosur digital dan tawarkan jadwal konsultasi.','follow_up','sedang','belum','2026-12-18',NULL,'2026-12-16 08:25:37',NULL),
(11,6,9,11,'Rekap lead pameran pendidikan','Kelompokkan lead berdasarkan minat dan prioritas follow-up.','administrasi','sedang','selesai','2026-12-11','2026-12-15 15:25:37','2026-12-16 08:25:37',NULL),
(12,6,10,12,'Hubungi Fahmi Idris untuk paket korporat','Konfirmasi kebutuhan pelatihan tim dan jadwal presentasi.','follow_up','tinggi','proses','2026-12-17',NULL,'2026-12-16 08:25:37',NULL);

SET FOREIGN_KEY_CHECKS=1;
