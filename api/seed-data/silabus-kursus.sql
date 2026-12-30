-- Direktori: api/seed-data/silabus-kursus.sql
-- Dibuat otomatis dari api/seed-data/silabus-kursus.json
-- Import ke database utama ELIPS (u403525286_elips_lms).
-- Idempoten: kursus dengan judul sama akan dilewati (tidak dibuat ulang).
-- Catatan: butuh tabel courses/modules/lessons/curriculum_versions/categories (schema ELIPS).

SET NAMES utf8mb4;
START TRANSACTION;

-- Pastikan kolom auto_generated ada (kompatibel dengan seed-silabus.php)
SET @__has_auto := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lessons' AND COLUMN_NAME = 'auto_generated');
SET @__sql := IF(@__has_auto = 0, "ALTER TABLE lessons ADD COLUMN auto_generated TINYINT(1) NOT NULL DEFAULT 0 AFTER content", 'SELECT 1');
PREPARE __stmt FROM @__sql; EXECUTE __stmt; DEALLOCATE PREPARE __stmt;

-- Kategori: Teknik & Desain 3D
INSERT INTO categories (name, slug, status)
SELECT 'Teknik & Desain 3D', 'teknik-desain-3d', 'active'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') OR slug = 'teknik-desain-3d' LIMIT 1);

-- Kategori: Akuntansi & Keuangan
INSERT INTO categories (name, slug, status)
SELECT 'Akuntansi & Keuangan', 'akuntansi-keuangan', 'active'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Akuntansi & Keuangan') OR slug = 'akuntansi-keuangan' LIMIT 1);

-- Kategori: Pemrograman
INSERT INTO categories (name, slug, status)
SELECT 'Pemrograman', 'pemrograman', 'active'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Pemrograman') OR slug = 'pemrograman' LIMIT 1);

-- Kategori: Desain Grafis
INSERT INTO categories (name, slug, status)
SELECT 'Desain Grafis', 'desain-grafis', 'active'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Desain Grafis') OR slug = 'desain-grafis' LIMIT 1);

-- Kategori: Digital Marketing
INSERT INTO categories (name, slug, status)
SELECT 'Digital Marketing', 'digital-marketing', 'active'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Digital Marketing') OR slug = 'digital-marketing' LIMIT 1);

-- Kategori: Perkantoran
INSERT INTO categories (name, slug, status)
SELECT 'Perkantoran', 'perkantoran', 'active'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Perkantoran') OR slug = 'perkantoran' LIMIT 1);

-- ============================================================
-- Kursus: 3ds Max
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('3ds Max') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT '3ds Max', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program 3DSMAX yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami antarmuka dan tools dasar 3ds Max.\n2. Membuat objek 3D sederhana menggunakan primitive dan modifier.\n3. Memberi material dan tekstur pada objek.\n4. Mengatur pencahayaan, kamera, dan rendering untuk menghasilkan visual realistik.\n5. Membuat animasi sederhana menggunakan timeline dan keyframe.', NULL, 'draft', 0, 0, '', NULL, 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('3ds Max') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - 3ds Max', 'Versi awal kurikulum 3ds Max.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan 3ds Max', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan 3ds Max', 'text', 'Sasaran Pembelajaran:\n- Memahami interface, navigasi, dan objek dasar.\n\nMateri Pembelajaran:\n1. Konsep 3D Modeling & Aplikasi 3ds Max: Perbedaan 2D vs 3D, peran 3ds Max dalam arsitektur, interior, animasi, dan game.\n2. Antarmuka (Interface): Menu utama, command panel, ribbon, Viewport navigation (zoom, pan, orbit), Project setup & unit setup (meter, cm, inch).\n3. Pengenalan Objek Dasar (Primitive): Geometri standar: Box, Sphere, Cylinder, Plane, Torus. dan Objek extended primitives: Chamfer box, Teapot, Capsule, dll.\n4. Transformasi Objek: Move (X, Y, Z), Rotate, Scale dan Pivot point & coordinate system.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Modeling Dasar dengan Modifier & Editable Poly', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Modeling Dasar dengan Modifier & Editable Poly', 'text', 'Sasaran Pembelajaran:\n- Membuat model 3D sederhana menggunakan modifier dan editable poly.\n\nMateri Pembelajaran:\n1. Modifier Stack: Extrude, Bevel, Bend, Taper, Twist, Lathe (untuk membuat bentuk simetris). dan Lattice & FFD (Free-Form Deformation).\n2. Editable Poly: Sub-object: Vertex, Edge, Border, Polygon, Element. dan Operasi dasar: Extrude, Bevel, Inset, Bridge, Weld.\n3. Teknik Modeling Interior/Objek Sederhana: Membuat kursi, meja, atau objek rumah sederhana. dan Penggunaan snapping (2.5D snap, angle snap).\n4. Organizing Scene: Layer, grouping, naming objek.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Material & Tekstur', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Material & Tekstur', 'text', 'Sasaran Pembelajaran:\n- Memberi material dan tekstur pada objek 3D.\n\nMateri Pembelajaran:\n1. Pengenalan Material Editor: Compact vs Slate Material Editor. dan Assign material ke objek.\n2. Jenis Material: Standard, Physical Material. dan Parameter: diffuse, specular, reflection, opacity.\n3. Tekstur (Mapping): Bitmap textures (menggunakan gambar JPG/PNG). Procedural textures (checker, noise, gradient). dan UVW Mapping: planar, box, cylindrical, spherical.\n4. Realistic Material: Kayu, kaca, logam, plastik, keramik.\n5. Rendering Preview Material', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Lighting, Camera, & Rendering', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Lighting, Camera, & Rendering', 'text', 'Sasaran Pembelajaran:\n- Menambahkan lighting, kamera, dan rendering scene.\n\nMateri Pembelajaran:\n1. Lighting: Standard lights: Omni, Target Spot, Free Spot, Directional. Photometric lights (lebih realistis dengan intensitas lumen/candela). dan Daylight system (simulasi cahaya matahari).\n2. Camera: Free Camera & Target Camera. Field of View, Depth of Field. dan Penempatan kamera untuk interior & eksterior.\n3. Rendering: Render Setup (output size, quality). Scanline Renderer vs Arnold Renderer. Penerapan environment (background). dan Rendering still image (single frame).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Animasi Sederhana & Presentasi Proyek', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Animasi Sederhana & Presentasi Proyek', 'text', 'Sasaran Pembelajaran:\n- Membuat animasi sederhana & mempresentasikan hasil akhir.\n\nMateri Pembelajaran:\n1. Dasar Animasi: Timeline, keyframe animation. Auto Key vs Set Key. dan Transformasi animasi (gerakan, rotasi, skala).\n2. Animasi Kamera & Objek: Animasi kamera untuk walkthrough/flythrough interior. dan Animasi objek (misal: bola menggelinding, pintu terbuka).\n3. Rendering Animasi: Output animasi (AVI/MP4). dan Frame rate & resolution.\n4. Presentasi Proyek Akhir: Menggabungkan modeling, material, lighting, camera, animasi. dan Peserta mempresentasikan hasil proyek (render still + animasi singkat).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Accurate
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Accurate') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Akuntansi & Keuangan') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Accurate', 'Akuntansi & Keuangan', @cat_id, 'Pelatihan ACCURATE yang disediakan oleh Elips Computer Academy memberikan materi terkait aplikasi Accurate. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar Akuntansi dan Accurate: Mengenal modul-modul utama seperti penjualan, pembelian, kas/bank, dan persediaan.\n2. Menguasai Penggunaan Software Accurate: Menggunakan menu dan fitur untuk mencatat transaksi secara benar.\n3. Menerapkan Siklus Akuntansi dalam Accurate: Mengelola data mulai dari setup awal, entri transaksi, hingga laporan keuangan.\n4. Membangun Laporan Keuangan Lengkap: Membuat laporan seperti Neraca, Laba Rugi, dan Arus Kas sebagai bukti hasil pembelajaran.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Accurate') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Accurate', 'Versi awal kurikulum Accurate.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan dan Set Up Awal Database', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan dan Set Up Awal Database', 'text', 'Sasaran Pembelajaran:\n- Siswa dapat melakukan set up awal database perusahaan\n- Siswa mampu membuat file perusahaan serta daftar akun, pelanggan, pemasok, dan penjual\n\nMateri Pembelajaran:\n1. Pengenalan software Accurate dan fungsi utamanya\n2. Pembuatan database perusahaan baru\n3. Set up awal: akun-akun, daftar pelanggan, pemasok, dan penjual', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Warehouse & Inventory', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Warehouse & Inventory', 'text', 'Sasaran Pembelajaran:\n- Siswa dapat menyiapkan daftar gudang dan daftar persediaan barang\n- Siswa mampu menghubungkan data gudang dengan transaksi\n\nMateri Pembelajaran:\n1. Pembuatan daftar gudang\n2. Pembuatan daftar persediaan barang\n3. Penggunaan daftar gudang pada transaksi pembelian dan penjualan', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Transaksi Pembelian', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Transaksi Pembelian', 'text', 'Sasaran Pembelajaran:\n- Siswa dapat mencatat seluruh transaksi pembelian dalam 1 periode Siswa mampu melakukan retur dan pelunasan pembelian\n\nMateri Pembelajaran:\n1. Input transaksi pembelian tunai dan kredit Retur pembelian Pembayaran/pelunasan hutang pembelian', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Transaksi Penjualan', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Transaksi Penjualan', 'text', 'Sasaran Pembelajaran:\n- Siswa dapat mencatat seluruh transaksi penjualan dalam satu periode\n- Siswa mampu melakukan retur dan pelunasan penjualan\n\nMateri Pembelajaran:\n1. Input transaksi penjualan tunai dan kredit\n2. Retur penjualan\n3. Penerimaan/pelunasan piutang penjualan', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Kas & Bank', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Kas & Bank', 'text', 'Sasaran Pembelajaran:\n- Siswa dapat mengelola transaksi kas masuk dan kas keluar dengan benar\n- Siswa mampu membuat catatan kas dan bank yang sesuai realita\n\nMateri Pembelajaran:\n1. Pencatatan penerimaan kas dan bank\n2. Pencatatan pengeluaran kas dan bank\n3. Rekonsiliasi transaksi kas dan bank', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: General Ledger (Jurnal Umum)', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'General Ledger (Jurnal Umum)', 'text', 'Sasaran Pembelajaran:\n- Siswa dapat membuat jurnal umum secara manual\n- Siswa mampu mencatat transaksi yang tidak otomatis masuk ke modul pembelian/penjualan\n\nMateri Pembelajaran:\n1. Input jurnal umum dari transaksi di luar pembelian & penjualan\n2. Contoh: pembelian ATK, biaya parkir, pembayaran gaji, biaya operasional lainnya', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Persediaan', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Persediaan', 'text', 'Sasaran Pembelajaran:\n- Siswa dapat mengelola stok barang dengan baik\n- Siswa mampu melakukan penyesuaian persediaan sesuai kondisi lapangan\n\nMateri Pembelajaran:\n1. Pengelolaan stok barang\n2. Penyesuaian persediaan (stock opname)\n3. Mutasi barang antar gudang', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Jurnal Penyesuaian', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Jurnal Penyesuaian', 'text', 'Sasaran Pembelajaran:\n- Siswa dapat membuat jurnal penyesuaian akhir periode\n- Siswa mampu menyusun laporan keuangan yang lebih akurat dengan penyesuaian\n\nMateri Pembelajaran:\n1. Pencatatan biaya dibayar dimuka\n2. Pencatatan pendapatan diterima dimuka\n3. Pencatatan penyusutan aset tetap', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Laporan Keuangan', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Laporan Keuangan', 'text', 'Sasaran Pembelajaran:\n- Mampu menghasilkan laporan keuangan perusahaan secara lengkap\n- Mampu membaca laporan keuangan untuk analisis sederhana\n\nMateri Pembelajaran:\n1. Membuat Laporan Laba Rugi\n2. Membuat Laporan Neraca\n3. Membuat Laporan Arus Kas\n4. Membuat Laporan Buku Besar', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Integrasi & Proyek Akhir', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Integrasi & Proyek Akhir', 'text', 'Sasaran Pembelajaran:\n- Mampu mengintegrasikan seluruh modul Accurate.\n\nMateri Pembelajaran:\n1. Siklus akuntansi dalam Accurate (dari setup hingga laporan).\n2. Best practice penggunaan Accurate di perusahaan nyata.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Akuntansi
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Akuntansi') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Akuntansi & Keuangan') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Akuntansi', 'Akuntansi & Keuangan', @cat_id, 'Pelatihan Program AKUNTANSI yang disediakan oleh Elips Computer Academy memberikan materi terkait Akuntansi. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami konsep dasar akuntansi dan prinsip-prinsipnya.\n2. Menganalisis bukti transaksi dan mencatatnya dalam jurnal.\n3. Menyusun buku besar, neraca saldo, serta jurnal penyesuaian.\n4. Menyusun neraca saldo setelah penyesuaian & jurnal penutup.\n5. Menyusun laporan keuangan sederhana (laba rugi, perubahan modal, neraca).\n6. Menerapkan seluruh siklus akuntansi dalam kasus perusahaan dagang.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Akuntansi') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Akuntansi', 'Versi awal kurikulum Akuntansi.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Dasar Akuntansi', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dasar Akuntansi', 'text', 'Sasaran Pembelajaran:\n- Memahami pengertian akuntansi, fungsi, dan perannya dalam bisnis.\n\nMateri Pembelajaran:\n1. Definisi akuntansi, pengguna informasi akuntansi, prinsip- prinsip dasar akuntansi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Persamaan Dasar Akuntansi & Siklus Akuntansi', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Persamaan Dasar Akuntansi & Siklus Akuntansi', 'text', 'Sasaran Pembelajaran:\n- Mengenal persamaan akuntansi serta alur siklus akuntansi.\n\nMateri Pembelajaran:\n1. Persamaan dasar akuntansi (Aset = Utang + Modal), pengaruh transaksi, tahapan siklus akuntansi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Bukti Transaksi & Pencatatan Awal', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Bukti Transaksi & Pencatatan Awal', 'text', 'Sasaran Pembelajaran:\n- Mampu mengenali dan mencatat transaksi berdasarkan bukti transaksi.\n\nMateri Pembelajaran:\n1. Blade template engine.\n2. Template inheritance (@extends, @yield, @section).\n3. Directive (@if, @foreach).\n4. Komponen Blade.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Jurnal Umum', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Jurnal Umum', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat jurnal transaksi dengan benar.\n\nMateri Pembelajaran:\n1. Bentuk jurnal umum, pencatatan debit & kredit. contoh kasus transaksi harian.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Buku Besar & Posting', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Buku Besar & Posting', 'text', 'Sasaran Pembelajaran:\n- Memahami cara memindahkan data dari jurnal ke buku besar.\n\nMateri Pembelajaran:\n1. Konsep buku besar\n2. Posting akun\n3. Saldo akun.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Neraca Saldo & Jurnal Penyesuaian', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Neraca Saldo & Jurnal Penyesuaian', 'text', 'Sasaran Pembelajaran:\n- Mampu menyusun neraca saldo serta membuat jurnal penyesuaian.\n\nMateri Pembelajaran:\n1. Neraca saldo percobaan, pentingnya penyesuaian contoh penyesuaian (beban dibayar dimuka, penyusutan, piutang tak tertagih).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Neraca Saldo Setelah Penyesuaian', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Neraca Saldo Setelah Penyesuaian', 'text', 'Sasaran Pembelajaran:\n- Memahami penyusunan neraca saldo setelah penyesuaian.\n\nMateri Pembelajaran:\n1. Penyusunan laporan keuangan berdasarkan neraca saldo setelah penyesuaian.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Tutup Buku (Closing Entries)', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Tutup Buku (Closing Entries)', 'text', 'Sasaran Pembelajaran:\n- Menyusun jurnal penutup untuk memindahkan saldo akun sementara ke modal.\n\nMateri Pembelajaran:\n1. Jurnal penutup untuk pendapatan, beban, dan prive.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Laporan Keuangan Sederhana', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Laporan Keuangan Sederhana', 'text', 'Sasaran Pembelajaran:\n- Mampu menyusun laporan keuangan dari siklus akuntansi lengkap.\n\nMateri Pembelajaran:\n1. Laporan laba rugi\n2. Perubahan ekuitas.\n3. Neraca (laporan posisi keuangan).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Praktik Akuntansi Perusahaan Dagang (Project Akhir)', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Praktik Akuntansi Perusahaan Dagang (Project Akhir)', 'text', 'Sasaran Pembelajaran:\n- Menerapkan seluruh siklus akuntansi dalam kasus perusahaan dagang.\n\nMateri Pembelajaran:\n1. Pencatatan transaksi pembelian, penjualan, retur, potongan, jurnal penyesuaian, laporan keuangan. UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Android Programming
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Android Programming') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Pemrograman') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Android Programming', 'Pemrograman', @cat_id, 'Pelatihan ANDROID PROGRAMMING di Elips Computer Academy membekali peserta dengan keterampilan membuat aplikasi Android menggunakan Kotlin/Java, UI/UX, API, hingga publikasi ke Play Store. Materi disampaikan oleh tentor ahli dengan metode praktik langsung, tugas rumah, dan project akhir sehingga peserta tidak hanya memahami teori, tapi juga mampu membangun aplikasi secara mandiri.\n\nTujuan pembelajaran:\n1. Setelah mengikuti pelatihan ini, peserta diharapkan mampu: Memahami Dasar-dasar Pemrograman Android: Mengenal struktur project Android, bahasa Kotlin/Java, dan penggunaan Android Studio. Menguasai Pengembangan Aplikasi Android: Membuat tampilan dengan XML/Jetpack Compose, mengatur navigasi, serta menghubungkan aplikasi dengan API. Menerapkan Konsep Data & Fungsi Aplikasi: Mengelola database lokal (SQLite/Room), memproses input pengguna, dan menerapkan logika bisnis. Membangun Aplikasi Android Lengkap: Mengembangkan project akhir hingga siap diuji dan dipublikasikan ke Google Play Store sebagai bukti hasil pembelajaran.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Android Programming') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Android Programming', 'Versi awal kurikulum Android Programming.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pendahuluan dan Pengenalan Android', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pendahuluan dan Pengenalan Android', 'text', 'Sasaran Pembelajaran:\n- Siswa memahami dasar Android, kelebihan, serta posisi Android di pasar global.\n- Siswa mengenal Android Studio dan komponennya.\n\nMateri Pembelajaran:\n1. Pengenalan Android dan market share\n2. Play Store & Android SDK\n3. Pengenalan Android Studio\n4. Antarmuka Android Studio\n5. Struktur project Android', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Persiapan Perangkat', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Persiapan Perangkat', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu melakukan instalasi dan konfigurasi perangkat pengembangan Android.\n\nMateri Pembelajaran:\n1. Instalasi Java Development Kit (JDK)\n2. Download dan set path JDK\n3. Instalasi Android Studio\n4. Instalasi Nox Emulator\n5. Menyetel perangkat pengembang', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Pengenalan Dasar Android Studio', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Dasar Android Studio', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu memahami konsep kerja Android Studio dan membuat project sederhana.\n\nMateri Pembelajaran:\n1. Konsep kerja Android Studio\n2. Activity & pembuatan project baru\n3. Atribut dasar layout\n4. Match Parent & Wrap Content\n5. Padding & Margin', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Lanjutan Android Studio dan Widget Dasar', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Lanjutan Android Studio dan Widget Dasar', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu menggunakan layout dan widget dasar dalam aplikasi.\n\nMateri Pembelajaran:\n1. Linear Layout & Relative Layout\n2. Implementasi layout dalam project\n3. View Group & View\n4. Text View: id, alignment, ukuran\n5. Warna, background, dan implementasi Text View', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Lanjutan Widget Dasar', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Lanjutan Widget Dasar', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu membuat interaksi sederhana dengan Button dan Image View.\n\nMateri Pembelajaran:\n1. Button: id, alignment, text, background\n2. Menyisipkan ikon pada Button\n3. Implementasi program dengan Button\n4. Image View: id, alignment, insert gambar\n5. Implementasi program dengan Image View', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Membuat Project Pertama', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Project Pertama', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu membuat aplikasi sederhana dengan tampilan login.\n\nMateri Pembelajaran:\n1. Pengaturan Manifest\n2. Mengubah nama label\n3. Memasang ikon aplikasi\n4. Pengaturan warna label\n5. Membuat tampilan login', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Studi Kasus Aplikasi (Bagian 1)', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Studi Kasus Aplikasi (Bagian 1)', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu memahami struktur Activity dan XML pada project aplikasi.\n\nMateri Pembelajaran:\n1. Activity_main.xml\n2. MainActivity.java\n3. Menu Chart View\n4. Activity_menu.xml\n5. Adapter Menu', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Studi Kasus Aplikasi (Bagian 2)', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Studi Kasus Aplikasi (Bagian 2)', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu membuat halaman detail dalam aplikasi Android.\n\nMateri Pembelajaran:\n1. Class Home.java\n2. Class HomeAdapter.java\n3. Halaman detail pembelian\n4. Activity_home_detail.xml\n5. HomeDetailActivity.java', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Debugging dan Generate APK', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Debugging dan Generate APK', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu mengatasi error umum dan membuat file APK.\n\nMateri Pembelajaran:\n1. Mengatasi error “Plugin is Too Old”\n2. Mengatasi Gradle Error\n3. Mengatasi error pada SDK\n4. Menjalankan aplikasi di emulator & device\n5. Build APK & Generate Signed APK', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Tips & Trik Developer Android', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Tips & Trik Developer Android', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu mengetahui langkah lanjutan setelah membuat aplikasi.\n\nMateri Pembelajaran:\n1. Upload aplikasi ke Google Play\n2. Bergabung dengan komunitas developer\n3. Membangun blog developer\n4. Public Speaking untuk presentasi aplikasi\n5. Strategi meraup keuntungan dari aplikasi', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: ArcGIS
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('ArcGIS') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'ArcGIS', 'Teknik & Desain 3D', @cat_id, 'Pelatihan ini dirancang khusus untuk memberikan pemahaman mendalam mengenai aplikasi ArcGIS. Materi akan disampaikan langsung oleh tentor berpengalaman dan ahli di bidangnya, sehingga peserta dapat belajar secara sistematis dan terarah. Peserta juga akan mendapatkan pengalaman praktik langsung serta tugas rumah (project assignment) untuk menguji dan memperdalam pemahaman. Dengan metode ini, peserta tidak hanya menguasai konsep dasar Sistem Informasi Geografis (SIG), tetapi juga mampu menerapkannya dalam analisis spasial, pemetaan, dan pengelolaan data geografi pada kasus nyata.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar ArcGIS: Mengenal konsep Sistem Informasi Geografis (SIG), antarmuka ArcGIS, serta fungsi utama dalam pemetaan dan pengelolaan data spasial.\n2. Menguasai Fitur dan Tools ArcGIS: Menggunakan menu dan perintah untuk membuat, mengedit, serta menganalisis data spasial, termasuk digitasi, pengolahan atribut, query, dan analisis spasial.\n3. Menerapkan Proses Pemetaan dan Analisis Spasial: Mengelola alur kerja mulai dari pengumpulan data (GPS, citra), pengolahan, analisis, hingga visualisasi data spasial.\n4. Membangun Peta dan Dokumentasi Teknis Lengkap: Menghasilkan peta tematik, model 3D, serta layout peta yang siap digunakan untuk kebutuhan analisis, perencanaan, maupun laporan proyek di dunia industri.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('ArcGIS') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - ArcGIS', 'Versi awal kurikulum ArcGIS.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan ArcGIS & Instalasi', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan ArcGIS & Instalasi', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami dasar-dasar Sistem Informasi Geografis (SIG).\n- Peserta mampu mengenali interface ArcGIS dan melakukan instalasi.\n\nMateri Pembelajaran:\n1. Pengantar SIG & software GIS lain\n2. Pengenalan interface ArcGIS\n3. Instalasi & konfigurasi software', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Desktop Mapping Dasar', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Desktop Mapping Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menggunakan ArcCatalog & ArcMap.\n- Peserta dapat membuat peta dasar dan mengelola layer.\n\nMateri Pembelajaran:\n1. ArcCatalog: manajemen data & projection\n2. Tools dasar ArcMap (zoom, pan, labeling, atribut)\n3. Pembuatan peta tematik', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Tabel Atribut & Join Data', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Tabel Atribut & Join Data', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat dan mengedit tabel atribut.\n- Peserta dapat melakukan join data & hyperlink.\n\nMateri Pembelajaran:\n1. Membuat & modifikasi tabel atribut\n2. Statistik & grafik data\n3. Join tabel Excel & hyperlink multimedia', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Pembuatan & Pengolahan Data Baru', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pembuatan & Pengolahan Data Baru', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat data baru dari hasil survey GPS.\n- Peserta dapat mengolah data GPS di ArcGIS.\n\nMateri Pembelajaran:\n1. Create data di ArcMap\n2. Survey GPS & import data GPS\n3. Modifikasi atribut data', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Digitasi & Registrasi Citra', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Digitasi & Registrasi Citra', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu melakukan digitasi titik, garis, dan polygon.\n- Peserta dapat melakukan registrasi citra.\n\nMateri Pembelajaran:\n1. Digitasi onscreen (point, line, polygon)\n2. Editing data hasil digitasi\n3. Registrasi citra', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Query Spasial & SQL', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Query Spasial & SQL', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat query spasial.\n- Peserta memahami penggunaan SQL untuk analisis data.\n\nMateri Pembelajaran:\n1. Query grafis (point, line, polygon)\n2. Overlay data\n3. SQL expression & query database', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Analisis Spasial', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Analisis Spasial', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu melakukan analisis spasial dengan tools ArcGIS.\n\nMateri Pembelajaran:\n1. Extract, Overlay, Proximity\n2. Statistik spasial\n3. Studi kasus analisis spasial', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Digital Elevation Model (DEM) & 3D', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Digital Elevation Model (DEM) & 3D', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat DEM dari data ketinggian.\n- Peserta dapat membuat visualisasi 3D.\n\nMateri Pembelajaran:\n1. Interpolasi & surface analysis\n2. Raster tools (reclassify, convert)\n3. ArcScene & ArcGlobe untuk model 3D', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Layout Peta', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Layout Peta', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menyajikan hasil analisis dalam layout peta siap cetak.\n\nMateri Pembelajaran:\n1. Layout peta (judul, legenda, skala)\n2. Penataan elemen visual\n3. Export & print peta', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Proyek Akhir & Evaluasi', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir & Evaluasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengintegrasikan seluruh kemampuan dalam proyek akhir.\n- Peserta dapat menyajikan hasil pemetaan dengan ArcGIS.\n\nMateri Pembelajaran:\n1. Pengerjaan studi kasus pemetaan\n2. Review materi\n3. Presentasi & evaluasi akhir UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: AutoCAD 2D/3D
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('AutoCAD 2D/3D') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'AutoCAD 2D/3D', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program AUTOCAD 2D/3D yang disediakan oleh Elips Computer Academy memberikan materi terkait AutoCAD 2D/3D. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Menguasai dasar AutoCAD untuk menggambar 2D dengan presisi.\n2. Mampu membuat objek 3D sederhana hingga model bangunan.\n3. Mampu memberi keterangan, dimensi, dan menyiapkan gambar untuk dicetak.\n4. Membuat dan mengedit objek 3D hingga rendering sederhana.\n5. Menghasilkan proyek akhir berupa berupa gambar denah 2D lengkap dengan model 3D.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('AutoCAD 2D/3D') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - AutoCAD 2D/3D', 'Versi awal kurikulum AutoCAD 2D/3D.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan AutoCAD & Setting Dasar', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan AutoCAD & Setting Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal tampilan AutoCAD dan bisa mengatur area kerja.\n\nMateri Pembelajaran:\n1. Tampilan AutoCAD, membuka & menyimpan file, pengaturan units, latihan membuat garis, segi 8, dan bentuk dasar.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Gambar Dasar 2D (Line, Mirror, Rotate)', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Gambar Dasar 2D (Line, Mirror, Rotate)', 'text', 'Sasaran Pembelajaran:\n- Peserta bisa menggambar objek sederhana dengan perintah dasar.\n\nMateri Pembelajaran:\n1. Line, Circle, Arc, Rectangle, Polygon.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Perintah Edit (Modifikasi Objek 2D)', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Perintah Edit (Modifikasi Objek 2D)', 'text', 'Sasaran Pembelajaran:\n- Membuat bentuk dengan rectangle dan memodifikasi dengan fillet/chamfer.\n\nMateri Pembelajaran:\n1. Move, Copy, Mirror, Rotate, Scale, Trim, Extend, Fillet, Rectangle, Chamfer. Penerapan pada kusen pintu.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Penerapan pada gambar pondasi.', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Penerapan pada gambar pondasi.', 'text', 'Sasaran Pembelajaran:\n- Peserta bisa mengedit gambar dengan trim/extend/Hatch dan menambahkan arsiran.\n\nMateri Pembelajaran:\n1. Trim, Extend, Hatch. Penerapan pada gambar pondasi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Offset, Spline & Denah Rumah', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Offset, Spline & Denah Rumah', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat denah rumah dengan perintah offset dan spline.\n\nMateri Pembelajaran:\n1. Offset, Spline, latihan membuat denah rumah sederhana.\n2. Membuat denah rumah 1 lantai dengan pintu dan jendela.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Polyline, Multiline & Block', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Polyline, Multiline & Block', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengatur gambar agar rapi dengan layer dan block.\n\nMateri Pembelajaran:\n1. Membuat & mengatur layer, warna, linetype, pembuatan block sederhana.\n2. Polyline, Multiline, Block. Penerapan pada denah rumah.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Layer, Scale & Array', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Layer, Scale & Array', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami manajemen layer dan penggunaan scale/array.\n\nMateri Pembelajaran:\n1. Layer, Scale, Array. Latihan gambar tampak rumah 1 lantai dengan layer berbeda untuk tiap elemen.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Tampak Rumah 2 Lantai', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Tampak Rumah 2 Lantai', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menggambar tampak bangunan 2 lantai.\n\nMateri Pembelajaran:\n1. Pengembangan dari denah menjadi tampak rumah 2 lantai.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Pengenalan 3D di AutoCAD', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan 3D di AutoCAD', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat memulai membuat model 3D dari denah/tampak di segala arah.\n\nMateri Pembelajaran:\n1. Sistem koordinat WCS & UCS, membuat bentuk 3D dasar, extrude.\n2. UCS, Orbit, Extrude, Revolve, Sweep.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Edit 3D, Material & Tampilan', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Edit 3D, Material & Tampilan', 'text', 'Sasaran Pembelajaran:\n- Peserta bisa memodifikasi objek 3D dan memberi tampilan lebih realistis.\n\nMateri Pembelajaran:\n1. Union, Subtract, Fillet Edge, Shell, Material, View.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: AutoCAD Electrical
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('AutoCAD Electrical') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'AutoCAD Electrical', 'Teknik & Desain 3D', @cat_id, 'Pelatihan ini dirancang khusus untuk memberikan pemahaman mendalam mengenai aplikasi AutoCad Electrical. Materi akan disampaikan langsung oleh tentor berpengalaman dan ahli di bidangnya, sehingga peserta dapat belajar secara sistematis dan terarah. Peserta juga akan mendapatkan pengalaman praktik langsung serta tugas rumah (project assignment) untuk menguji dan memperdalam pemahaman. Dengan metode ini, peserta tidak hanya menguasai konsep, tetapi juga mampu menerapkannya pada kasus nyata.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar AutoCAD Electrical: Mengenal antarmuka, workspace, serta komponen utama yang digunakan dalam perancangan skema listrik.\n2. Menguasai Fitur dan Tools AutoCAD Electrical: Menggunakan menu dan perintah untuk membuat project file, schematic diagram, panel drawings, wiring, serta simbol listrik dengan benar.\n3. Menerapkan Proses Perancangan Kelistrikan: Mengelola alur kerja mulai dari pembuatan rangkaian single wire, multiwire, circuit builder, hingga integrasi panel dan wiring.\n4. Membangun Desain dan Dokumentasi Teknis Lengkap: Menghasilkan skema listrik, diagram kontrol, panel drawings, serta laporan proyek yang siap digunakan dalam dunia industri.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('AutoCAD Electrical') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - AutoCAD Electrical', 'Versi awal kurikulum AutoCAD Electrical.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Autodesk Inventor & Set Up Awal', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Autodesk Inventor & Set Up Awal', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami fungsi dan manfaat AutoCAD Electrical.\n- Peserta mampu mengenali interface, workspace, serta komponen dasar.\n\nMateri Pembelajaran:\n1. Overview AutoCAD Electrical & Interface\n2. Interface Components and Commands\n3. Workspace Settings', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Project Files and Drawings', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Project Files and Drawings', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat dan mengelola project file.\n- Peserta dapat membuka, membuat, dan menambahkan drawing baru.\n\nMateri Pembelajaran:\n1. Project Manager Interface\n2. Accessing Project Files\n3. Opening / Creating Drawing\n4. Add a Drawing to a Project File\n5. Managing Drawings in Projects', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Schematics I (Single Wires/Components 1)', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Schematics I (Single Wires/Components 1)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat dan mengedit single wire.\n- Peserta dapat menggunakan ladder serta pengaturan dasar wire.\n\nMateri Pembelajaran:\n1. Referencing\n2. Ladders\n3. Insert Wires & Edit Wires\n4. Add Rungs\n5. Wire Setup\n6. Wire Numbers', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Schematics I (Single Wires/Components 2)', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Schematics I (Single Wires/Components 2)', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami hubungan source dan destination signal.\n- Peserta dapat menggunakan parent/child components.\n\nMateri Pembelajaran:\n1. Source & Destination Signal Arrows\n2. Parent/Child Components', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Schematics II (Multiwire and Circuits)', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Schematics II (Multiwire and Circuits)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat rangkaian multiwire dan sirkuit.\n- Peserta dapat menggunakan circuit builder pada desain listrik.\n\nMateri Pembelajaran:\n1. Dashed Link Lines\n2. 3-Phase Ladders\n3. Multiple Wire Bus\n4. 3-Phase Components\n5. Circuit Builder', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Panel Drawings', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Panel Drawings', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat panel drawing dengan komponen listrik.\n- Peserta dapat menambahkan item numbers dan balloons.\n\nMateri Pembelajaran:\n1. Insert Footprint\n2. Insert Component\n3. Edit Footprint\n4. Assign Item Numbers\n5. Add Balloons', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Wiring', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Wiring', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat wiring diagram dengan konektor dan splices.\n- Peserta dapat mengatur multiple wires dengan benar.\n\nMateri Pembelajaran:\n1. Insert Connectors\n2. Edit Connectors\n3. Insert Splices\n4. Insert Multiple Wires\n5. Bend Wires', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Symbol Creation', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Symbol Creation', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat simbol schematic baru.\n- Peserta memahami database dan naming convention.\n\nMateri Pembelajaran:\n1. Schematic Symbols\n2. Naming Convention\n3. Icon Menu Wizard\n4. AutoCAD Electrical Databases', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Simulasi dan Analisis (Stress Analysis)', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Simulasi dan Analisis (Stress Analysis)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengatur properti project dan drawing.\n\nMateri Pembelajaran:\n1. Project Properties\n2. Drawing Properties', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Proyek Akhir & Review', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir & Review', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat template file dan berbagi library simbol.\n- Peserta dapat menyelesaikan studi kasus desain listrik sederhana.\n\nMateri Pembelajaran:\n1. Template Files\n2. Sharing Symbol Libraries and Databases\n3. Review & Evaluasi Akhir UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: AutoCAD Mesin
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('AutoCAD Mesin') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'AutoCAD Mesin', 'Teknik & Desain 3D', @cat_id, 'Pelatihan ini dirancang khusus untuk memberikan pemahaman mendalam mengenai aplikasi AutoCAD Mesin. Materi akan disampaikan langsung oleh tentor berpengalaman dan ahli di bidangnya, sehingga peserta dapat belajar secara sistematis dan terarah. Peserta juga akan mendapatkan pengalaman praktik langsung serta tugas rumah (project assignment) untuk menguji dan memperdalam pemahaman. Dengan metode ini, peserta tidak hanya menguasai konsep dasar desain teknik mesin, tetapi juga mampu menerapkannya dalam pembuatan sketch 2D, pemodelan 3D mechanical drawing, pengaturan standar gambar teknik, hingga pembuatan assembly drawing dan detail drawing yang siap digunakan pada kebutuhan desain, perancangan, maupun manufaktur di dunia industri.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar AutoCAD Mesin: Mengenal antarmuka, workspace, serta konsep dasar gambar teknik mesin dalam 2D dan 3D.\n2. Menguasai Fitur dan Tools AutoCAD Mesin: Menggunakan menu dan perintah untuk membuat sketch 2D, pemodelan part 3D, assembly, serta detail drawing secara benar sesuai standar teknik.\n3. Menerapkan Proses Perancangan Mekanik: Mengelola alur kerja mulai dari pembuatan gambar kerja 2D, pemodelan 3D komponen mesin, hingga penyusunan gambar perakitan (assembly drawing).\n4. Membangun Desain dan Dokumentasi Teknis Lengkap: Menghasilkan gambar teknik mesin, model 3D, serta dokumen perancangan yang siap digunakan pada kebutuhan desain, perencanaan, maupun manufaktur di dunia industri.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('AutoCAD Mesin') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - AutoCAD Mesin', 'Versi awal kurikulum AutoCAD Mesin.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan AutoCAD Mesin', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan AutoCAD Mesin', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami fungsi AutoCAD untuk gambar teknik mesin.\n- Peserta mengenali antarmuka, workspace, dan perintah dasar.\n\nMateri Pembelajaran:\n1. Pengenalan CAD dan AutoCAD Mesin\n2. Navigasi antarmuka & pengaturan workspace\n3. Perintah dasar: line, circle, rectangle, trim, offset', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Pengaturan Template & Standar Gambar Teknik', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengaturan Template & Standar Gambar Teknik', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat template sesuai standar gambar teknik mesin.\n- Peserta memahami pengaturan layer, dimension, dan style.\n\nMateri Pembelajaran:\n1. Pengaturan unit & ukuran kertas\n2. Layer, linetype, dan warna\n3. Dimension style & text style sesuai standar ISO', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Pembuatan Gambar 2D Dasar', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pembuatan Gambar 2D Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat gambar kerja 2D sederhana.\n- Peserta memahami penggunaan perintah modifikasi.\n\nMateri Pembelajaran:\n1. Pembuatan sketch 2D komponen mesin\n2. Perintah modify (move, copy, array, mirror, scale)\n3. Latihan gambar 2D part sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Pembuatan Gambar 2D Lanjutan', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pembuatan Gambar 2D Lanjutan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat gambar 2D kompleks.\n- Peserta memahami teknik editing dan anotasi.\n\nMateri Pembelajaran:\n1. Pembuatan gambar 2D part mesin lebih detail\n2. Hatching, section view, dan detail view\n3. Anotasi & simbol gambar teknik', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Dasar Pemodelan 3D di AutoCAD Mesin', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dasar Pemodelan 3D di AutoCAD Mesin', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep model 3D part mesin.\n- Peserta mampu menggunakan perintah 3D dasar.\n\nMateri Pembelajaran:\n1. Workspace 3D Modeling\n2. Perintah dasar 3D: extrude, revolve, sweep, loft\n3. Latihan membuat model 3D sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Pemodelan 3D Part Mesin Lanjutan', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pemodelan 3D Part Mesin Lanjutan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat part mesin kompleks dalam 3D.\n- Peserta dapat memodifikasi model 3D sesuai kebutuhan\n\nMateri Pembelajaran:\n1. Boolean operations (union, subtract, intersect)\n2. Fillet, chamfer, shell, pattern\n3. Latihan membuat part mesin 3', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Assembly Drawing', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Assembly Drawing', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat gambar perakitan (assembly) dari beberapa part.\n- Peserta memahami penggunaan constraints antar komponen.\n\nMateri Pembelajaran:\n1. Menyusun assembly sederhana di AutoCAD\n2. Teknik peletakan & penyusunan komponen\n3. Pembuatan exploded view', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Detailing & Dimensioning Gambar Teknik Mesin', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Detailing & Dimensioning Gambar Teknik Mesin', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menambahkan detail, dimensi, dan anotasi pada gambar.\n- Peserta memahami standar simbol gambar teknik mesin.\n\nMateri Pembelajaran:\n1. Dimensioning sesuai standar ISO\n2. Surface roughness, toleransi, dan fit\n3. Penempatan simbol las & anotasi mesin', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Pembuatan Layout & Plotting', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pembuatan Layout & Plotting', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat layout gambar siap cetak.\n- Peserta dapat mengatur skala, viewport, dan plotting.\n\nMateri Pembelajaran:\n1. Pembuatan layout untuk gambar kerja\n2. Pengaturan skala gambar & viewport\n3. Plotting & export ke PDF', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Proyek Akhir & Presentasi', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir & Presentasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengintegrasikan seluruh kemampuan AutoCAD Mesin dalam satu proyek.\n- Peserta dapat menghasilkan gambar teknik yang siap digunakan dalam dunia industri.\n\nMateri Pembelajaran:\n1. Studi kasus: pembuatan part, assembly, dan detail drawing\n2. Review materi & best practice gambar teknik mesin\n3. Presentasi hasil proyek akhir UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Canva & CapCut
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Canva & CapCut') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Desain Grafis') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Canva & CapCut', 'Desain Grafis', @cat_id, 'Pelatihan Program CANVA & CAPCUT yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Peserta mampu membuat desain grafis sederhana & profesional dengan Canva.\n2. Peserta mampu mengedit video kreatif & menarik menggunakan CapCut.\n3. Peserta dapat menghasilkan konten visual (gambar & video) untuk kebutuhan promosi, tugas, atau sosial media.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Canva & CapCut') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Canva & CapCut', 'Versi awal kurikulum Canva & CapCut.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Canva & CapCut', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Canva & CapCut', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal antarmuka Canva & CapCut, fungsi dasar, dan cara membuat akun.\n\nMateri Pembelajaran:\n1. Membuat akun Canva & CapCut.\n2. Mengenal tools utama Canva (template, teks, elemen, upload).\n3. Mengenal tools utama CapCut (timeline, import, layer).\n\nLatihan dan Praktik:\n1. Membuat desain poster sederhana di Canva & video singkat dengan teks di CapCut.\n2. Membuat poster biodata diri (Canva).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Desain Dasar di Canva', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Desain Dasar di Canva', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami prinsip desain sederhana\n\nMateri Pembelajaran:\n1. Layout & komposisi.\n2. Penggunaan font & warna.\n3. Pengenalan brand kit (opsional).\n\nLatihan dan Praktik:\n1. Mendesain poster acara sederhana.\n2. Membuat flyer kegiatan sekolah/komunitas.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Editing Video Dasar di CapCut', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Editing Video Dasar di CapCut', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami alur editing dasar.\n\nMateri Pembelajaran:\n1. Import video & foto.\n2. Pemotongan (cut, split).\n3. Menambahkan teks & musik.\n\nLatihan dan Praktik:\n1. Mengedit vlog pendek 15–30 detik.\n2. Membuat video perkenalan diri dengan teks + musik.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Desain Konten Sosial Media (Canva)', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Desain Konten Sosial Media (Canva)', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat membuat desain konten Instagram / TikTok.\n\nMateri Pembelajaran:\n1. Template sosial media.\n2. Penggunaan grid & mockup.\n3. Optimasi ukuran posting & story.\n\nLatihan dan Praktik:\n1. Membuat 3 desain feed IG.\n2. Mendesain 1 set konten promosi produk.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Transisi & Efek Video (CapCut)', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Transisi & Efek Video (CapCut)', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal efek & transisi video.\n\nMateri Pembelajaran:\n1. Menambahkan transisi antar klip.\n2. Efek filter & adjustment warna.\n3. Motion text sederhana.\n\nLatihan dan Praktik:\n1. Membuat video promosi 30 detik.\n2. Membuat video dengan minimal 3 transisi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Desain Presentasi & Infografis (Canva)', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Desain Presentasi & Infografis (Canva)', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat membuat slide & infografis menarik.\n\nMateri Pembelajaran:\n1. Mendesain presentasi.\n2. Membuat infografis.\n3. Menyusun data visual (diagram/grafik).\n\nLatihan dan Praktik:\n1. Mendesain 5 slide presentasi.\n2. Membuat 1 infografis topik bebas.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Editing Lanjutan di CapCut', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Editing Lanjutan di CapCut', 'text', 'Sasaran Pembelajaran:\n- Peserta menguasai fitur lanjut editing.\n\nMateri Pembelajaran:\n1. Overlay video & gambar.\n2. Green screen / remove background.\n3. Voice over & sound effect.\n\nLatihan dan Praktik:\n1. Membuat video tutorial singkat.\n2. Membuat video “tips & trick” dengan teks + VO.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Branding & Desain Produk (Canva)', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Branding & Desain Produk (Canva)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat desain branding sederhana.\n\nMateri Pembelajaran:\n1. Logo sederhana.\n2. Banner promosi.\n3. Packaging mockup.\n\nLatihan dan Praktik:\n1. Mendesain logo + banner.\n2. Membuat 1 logo usaha kecil & banner promosi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Editing Konten Kreatif (CapCut)', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Editing Konten Kreatif (CapCut)', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat membuat konten kreatif untuk sosial media.\n\nMateri Pembelajaran:\n1. Template CapCut trending.\n2. Sync musik dengan beat.\n3. Subtitle otomatis.\n\nLatihan dan Praktik:\n1. Membuat video konten TikTok/IG Reels.\n2. Membuat video kreatif 30 detik dengan musik trending.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Project Akhir (Canva + CapCut)', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Project Akhir (Canva + CapCut)', 'text', 'Sasaran Pembelajaran:\n- Peserta mengintegrasikan Canva & CapCut untuk project nyata.\n\nMateri Pembelajaran:\n1. Menggabungkan desain Canva ke dalam video CapCut.\n2. Storytelling visual (gambar + video).\n\nLatihan dan Praktik:\n1. Membuat konten kampanye promosi (poster + video).\n2. Presentasi project (Poster Canva + Video CapCut).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: CATIA
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('CATIA') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'CATIA', 'Teknik & Desain 3D', @cat_id, 'Pelatihan ini dirancang khusus untuk memberikan pemahaman mendalam mengenai aplikasi CATIA. Materi akan disampaikan langsung oleh tentor berpengalaman dan ahli di bidangnya, sehingga peserta dapat belajar secara sistematis dan terarah. Peserta juga akan mendapatkan pengalaman praktik langsung serta tugas rumah (project assignment) untuk menguji dan memperdalam pemahaman. Dengan metode ini, peserta tidak hanya menguasai konsep dasar perancangan 3D, tetapi juga mampu menerapkannya dalam pembuatan part, assembly, surface design, hingga drawing yang siap digunakan pada kebutuhan desain dan manufaktur di dunia industri.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar CATIA: Mengenal antarmuka, workspace, serta konsep dasar pemodelan 3D untuk desain mekanik.\n2. Menguasai Fitur dan Tools CATIA: Menggunakan menu dan perintah untuk membuat sketch, part, assembly, surface, dan drawing secara benar.\n3. Menerapkan Proses Perancangan Produk: Mengelola alur kerja mulai dari pembuatan sketch 2D, pemodelan part 3D, perakitan (assembly), hingga pembuatan gambar kerja (drafting).\n4. Membangun Desain dan Dokumentasi Teknis Lengkap: Menghasilkan model 3D, assembly, surface design, serta gambar teknik yang siap digunakan dalam proses desain maupun manufaktur di dunia industri.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('CATIA') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - CATIA', 'Versi awal kurikulum CATIA.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan CATIA & Interface', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan CATIA & Interface', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep dasar CAD 3D menggunakan CATIA.\n- Peserta mampu mengenali interface, workspace, dan navigasi dasar.\n\nMateri Pembelajaran:\n1. Pengenalan CATIA & fungsi utama\n2. Navigasi 3D dan toolbar dasar\n3. Manajemen file dan template part', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Sketcher Workbench', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Sketcher Workbench', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat 2D sketch sebagai dasar pemodelan.\n- Peserta memahami penggunaan constraint dan dimension.\n\nMateri Pembelajaran:\n1. Membuat sketch (line, circle, rectangle, arc)\n2. Geometric & dimensional constraints\n3. Editing sketch', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Part Design I (Basic Features)', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Part Design I (Basic Features)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat part 3D sederhana dari sketch.\n- Peserta dapat menggunakan fitur dasar part design.\n\nMateri Pembelajaran:\n1. Extrude (Pad) & Pocket\n2. Shaft (Revolve)\n3. Hole & Fillet', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Part Design II (Advanced Features', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Part Design II (Advanced Features', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat part dengan fitur lanjutan.\n- Peserta memahami kombinasi sketch dan fitur kompleks.\n\nMateri Pembelajaran:\n1. Rib & Slot\n2. Stiffener\n3. Draft & Shell\n4. Pattern (rectangular, circular)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Assembly Design I', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Assembly Design I', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu merakit beberapa part menjadi assembly.\n- Peserta memahami penggunaan constraint dalam assembly.\n\nMateri Pembelajaran:\n1. Membuat file assembly baru\n2. Insert & positioning parts\n3. Assembly constraints (coincidence, contact, offset, angle)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Assembly Design II', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Assembly Design II', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengelola assembly yang lebih kompleks.\n- Peserta dapat melakukan analisis gerakan sederhana.\n\nMateri Pembelajaran:\n1. Managing sub-assemblies\n2. Exploded view\n3. Clash & interference check\n4. Basic kinematic simulation', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Drafting I (2D Drawing)', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Drafting I (2D Drawing)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat gambar kerja dari part 3D.\n- Peserta memahami standar dimensi dan anotasi.\n\nMateri Pembelajaran:\n1. Membuat template drawing\n2. Standard views (front, top, side, isometric)\n3. Adding dimensions & annotations', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Drafting II (Advanced Drawing)', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Drafting II (Advanced Drawing)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat gambar detail dan potongan.\n- Peserta dapat menyiapkan gambar teknik untuk produksi.\n\nMateri Pembelajaran:\n1. Section & detail views\n2. Bill of Material (BOM)\n3. Title block & standard symbols', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Surface Design', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Surface Design', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat dan memodifikasi permukaan (surface).\n- Peserta memahami penggunaan surface untuk desain kompleks.\n\nMateri Pembelajaran:\n1. Layout peta (judul, legenda, skala)\n2. Penataan elemen visual\n3. Export & print peta', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Proyek Akhir & Evaluasi', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir & Evaluasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengintegrasikan part, assembly, dan drafting.\n- Peserta dapat menghasilkan desain lengkap yang siap dipresentasikan.\n\nMateri Pembelajaran:\n1. Studi kasus desain produk\n2. Pembuatan assembly & drawing final\n3. Review & presentasi proyek akhir UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Coding Python
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Coding Python') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Pemrograman') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Coding Python', 'Pemrograman', @cat_id, 'Pelatihan CODING PYTHON yang disediakan oleh Elips Computer Academy memberikan materi terkait aplikasi PYTHON. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Menguasai dasar-dasar Python.\n2. Mengelola data dengan struktur Python\n3. Menangani error & exception, Menggunakan try, except, else, dan finally agar program tetap berjalan.\n4. Menerapkan konsep Object-Oriented Programming (OOP)\n5. Mengenal dasar-dasar Artificial Intelligence (AI)\n6. Membangun aplikasi berbasis GUI (Graphical User Interface)\n7. Menggabungkan konsep dasar Python, OOP, error handling, dan GUI dalam 1 aplikasi sederhana.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Coding Python') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Coding Python', 'Versi awal kurikulum Coding Python.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Python & Instalasi', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Python & Instalasi', 'text', 'Sasaran Pembelajaran:\n- Memahami apa itu Python dan keunggulannya.\n- Mampu menginstal Python dan menggunakan IDE (IDLE, Jupyter, atau VS Code).\n\nMateri Pembelajaran:\n1. Sejarah & fungsi Python.\n2. Instalasi Python & IDE.\n3. Menjalankan kode Python pertama (Hello World) dan menampilkan biodata diri.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Variabel, Tipe Data & OperatorV', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Variabel, Tipe Data & OperatorV', 'text', 'Sasaran Pembelajaran:\n- Memahami variabel dan tipe data di Python.\n- Menggunakan operator aritmatika & logika.\n\nMateri Pembelajaran:\n1. Variabel & tipe data (int, float, string, boolean).\n2. Operator (+, -, *, /, %, **, //, and, or, not).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Percabangan (If/Else)', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Percabangan (If/Else)', 'text', 'Sasaran Pembelajaran:\n- Membuat program yang bisa mengambil keputusan berdasarkan suatu kondisi (benar/salah /True/False)\n\nMateri Pembelajaran:\n1. If, if-else, if-elif-else.\n2. Operator perbandingan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Perulangan (Looping)', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Perulangan (Looping)', 'text', 'Sasaran Pembelajaran:\n- Menggunakan perulangan for dan while.\n- Mengulang setiap item dalam sebuah list, string, tuple, atau range\n\nMateri Pembelajaran:\n1. For Loop dan While Loop.\n2. Fungsi range().\n3. KONTROL PENGULANGAN (BREAK, CONTINUE, PASS)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Fungsi (Function)', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Fungsi (Function)', 'text', 'Sasaran Pembelajaran:\n- Mengorganisir kode agar rapi dan modular\n- Menghindari pengulangan (reusability)\n- Membuat program lebih mudah dibaca dan diuji\n\nMateri Pembelajaran:\n1. Definisi fungsi dengan def.\n2. Parameter & return value.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: File Handling', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'File Handling', 'text', 'Sasaran Pembelajaran:\n- Membaca dan menulis file dengan Python.\n\nMateri Pembelajaran:\n1. Membuka file dengan open().\n2. Membaca file (read, readline).\n3. Menulis file (write, writelines).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Eror & Exception Handling', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Eror & Exception Handling', 'text', 'Sasaran Pembelajaran:\n- Mendeteksi, menangani, dan mengontrol kesalahan (error) yang terjadi saat program dijalankan, agar program tidak langsung berhenti atau crash secara tiba-tiba.\n\nMateri Pembelajaran:\n1. Pengenalan Error & Exception\n2. Menangani Exception dengan try dan except\n3. Blok Tambahan Exception (Else, Finally)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Object-Oriented Programing (OOP)', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Object-Oriented Programing (OOP)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat kode lebih modular, reusable, dan mudah dikelola.\n\nMateri Pembelajaran:\n1. Pengenalan OOP vs Pemrograman Prosedural.\n2. Class & Object (atribut, method).\n3. Constructor (__init__).\n4. Encapsulation (public, private, protected).\n5. Inheritance (pewarisan class).\n6. Polymorphism (method overriding & overloading).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Artificial Intelligence (AI / Kecerdasan Buatan)', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Artificial Intelligence (AI / Kecerdasan Buatan)', 'text', 'Sasaran Pembelajaran:\n- Menggunakan Python library untuk AI (NumPy, Pandas, Scikit-learn).\n- Membuat model AI sederhana\n\nMateri Pembelajaran:\n1. Pengenalan AI, Machine Learning, dan Data Science.\n2. Library dasar AI: NumPy, Pandas, Matplotlib.\n3. Pengenalan Scikit-learn.\n4. Dataset sederhana (import, bersihkan, analisis).\n5. Algoritma supervised learning: Linear Regression, Decision Tree.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Graphical User Interface (GUI)', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Graphical User Interface (GUI)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat aplikasi web sederhana dengan Laravel.\n\nMateri Pembelajaran:\n1. Pengenalan GUI dan Tkinter\n2. Widget dasar: Label, Entry, Button, Text.\n3. Layout management (pack, grid, place).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Desain Grafis
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Desain Grafis') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Desain Grafis') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Desain Grafis', 'Desain Grafis', @cat_id, 'Pelatihan Program DESAIN GRAFIS yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar Desain Grafis: Mengenal elemen-elemen desain seperti garis, bentuk, warna, dan tekstur.\n2. Menguasai Alat Digital: Menggunakan aplikasi desain dasar (misalnya Canva atau Adobe Express) untuk membuat karya.\n3. Mengekspresikan Kreativitas: Mengembangkan ide-ide unik dan mengubahnya menjadi visual yang menarik.\n4. Membangun Portofolio Sederhana: Membuat beberapa proyek pribadi sebagai bukti karya kalian.', NULL, 'draft', 0, 0, '', NULL, 15, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Desain Grafis') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Desain Grafis', 'Versi awal kurikulum Desain Grafis.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Desain Grafis dan Antarmuka CorelDraw', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Desain Grafis dan Antarmuka CorelDraw', 'text', 'Sasaran Pembelajaran:\n- Siswa memahami konsep dasar desain grafis & Mengenal berbagai software desain populer dan keunggulannya.\n\nMateri Pembelajaran:\n1. Konsep dasar desain grafis (visual, tipografi, warna, layout).\n2. Pengenalan software desain: CorelDRAW, Adobe Illustrator, Photoshop, Canva.\n3. Antarmuka (workspace) CorelDRAW: menu, toolbar, property bar, page setup.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Manipulasi Objek Dasar di CorelDRAW', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Manipulasi Objek Dasar di CorelDRAW', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat, memodifikasi, dan mengatur objek dasar.\n\nMateri Pembelajaran:\n1. Pembuatan objek dasar (rectangle, ellipse, polygon, star, freehand).\n2. Seleksi, rotasi, skala, mirroring, grouping, alignment.\n3. Latihan membuat ilustrasi sederhana dengan objek dasar.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Bekerja dengan Teks dan Efek Dasar di CorelDRAW', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Bekerja dengan Teks dan Efek Dasar di CorelDRAW', 'text', 'Sasaran Pembelajaran:\n- Mampu menambahkan teks dan memberi efek dasar.\n\nMateri Pembelajaran:\n1. Konsep frame element (kolom, balok, bracing)\n2. Cara menggambar kolom dan balok\n3. Editing properti section (default)\n4. Latihan pemodelan struktur rangka sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Operasi Objek Lanjut dan Efek di CorelDRAW', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Operasi Objek Lanjut dan Efek di CorelDRAW', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu melakukan pengolahan objek tingkat lanjut.\n\nMateri Pembelajaran:\n1. Shaping tools (trim, weld, intersect).\n2. PowerClip, Envelope, dan Blend.\n3. Efek lanjutan: contour, extrude, distortion.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: CorelDRAW Project – Desain Poster/Brosur', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'CorelDRAW Project – Desain Poster/Brosur', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu membuat media promosi cetak yang komunikatif.\n\nMateri Pembelajaran:\n1. Prinsip desain poster & brosur (hierarki informasi, keseimbangan visual).\n2. Integrasi teks, gambar, dan efek.\n3. Latihan project: desain poster promosi acara atau brosur produk.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Pengantar Photoshop & Dasar-dasar Gambar Digital', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengantar Photoshop & Dasar-dasar Gambar Digital', 'text', 'Sasaran Pembelajaran:\n- Siswa memahami dasar grafis bitmap dan antarmuka Photoshop.\n\nMateri Pembelajaran:\n1. Perbedaan grafis vektor vs bitmap.\n2. Antarmuka Photoshop (workspace, panel, tools).\n3. Membuka, menyimpan, dan mengatur dokumen kerja.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Seleksi dan Masking di Photoshop', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Seleksi dan Masking di Photoshop', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu mengisolasi objek dengan seleksi dan masking.\n\nMateri Pembelajaran:\n1. Teknik seleksi (Marquee, Lasso, Magic Wand, Quick Selection).\n2. Refining edge & feather.\n3. Masking dasar dan non-destruktif editing.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Retouching dan Koreksi Warna di Photoshop', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Retouching dan Koreksi Warna di Photoshop', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu memperbaiki foto dan mengatur warna.\n\nMateri Pembelajaran:\n1. Retouching (healing brush, clone stamp, patch tool).\n2. Adjustment (levels, curves, hue/saturation, color balance).\n3. Teknik memperbaiki foto lama atau potret wajah.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Bekerja dengan Layer dan Teks di Photoshop', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Bekerja dengan Layer dan Teks di Photoshop', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu mengatur layer kompleks dan mengolah teks.\n\nMateri Pembelajaran:\n1. Layer panel, layer group, blending modes.\n2. Smart objects & layer style.\n3. Membuat tipografi kreatif dengan Photoshop.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Photoshop Project – Manipulasi Foto & Web Banner', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Photoshop Project – Manipulasi Foto & Web Banner', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu membuat karya digital berbasis foto.\n\nMateri Pembelajaran:\n1. Prinsip manipulasi foto (komposisi, realisme, pencahayaan).\n2. Mendesain web banner promosi.\n3. Latihan project: manipulasi foto + banner digital.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 11
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 11: Pengantar Illustrator & Dasar-dasar Vektor Lanjut', '', 11, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengantar Illustrator & Dasar-dasar Vektor Lanjut', 'text', 'Sasaran Pembelajaran:\n- Siswa memahami konsep desain berbasis vektor.\n\nMateri Pembelajaran:\n1. Perbedaan desain vektor vs bitmap dalam produksi media.\n2. Antarmuka Illustrator: toolbar, panels, artboard.\n3. Membuat objek dasar di Illustrator.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 12
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 12: Menggambar dengan Pen Tool & Modifikasi Path', '', 12, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Menggambar dengan Pen Tool & Modifikasi Path', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu membuat bentuk bebas dan presisi.\n\nMateri Pembelajaran:\n1. Penggunaan Pen Tool untuk menggambar shape bebas.\n2. Modifikasi path dengan anchor point dan handles.\n3. Latihan tracing logo sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 13
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 13: Teks dan Warna Lanjut di Illustrator', '', 13, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Teks dan Warna Lanjut di Illustrator', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu mengatur layer kompleks dan mengolah teks.\n\nMateri Pembelajaran:\n1. Teks pada path, teks melingkar, dan teks artistik.\n2. Color Guide, Recolor Artwork, dan kombinasi warna.\n3. Prinsip psikologi warna dalam desain.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 14
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 14: Efek dan Symbol di Illustrator', '', 14, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Efek dan Symbol di Illustrator', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu menerapkan efek kreatif dan simbol.\n\nMateri Pembelajaran:\n1. Efek artistik, 3D, dan appearance.\n2. Symbol tools (create, edit, reuse symbol).\n3. Menerapkan efek kreatif pada objek, membuat pattern & icon pack.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 15
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 15: Illustrator Project – Desain Logo / Ilustrasi Vektor', '', 15, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Illustrator Project – Desain Logo / Ilustrasi Vektor', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu menghasilkan karya vektor profesional.\n\nMateri Pembelajaran:\n1. Prinsip desain logo profesional (simplicity, scalability, memorability).\n2. Teknik ilustrasi vektor untuk kebutuhan digital & cetak.\n3. Project akhir: Desain logo brand atau ilustrasi vektor.\n4. Penyusunan portofolio karya kursus.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Desain Grafis Anak
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Desain Grafis Anak') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Desain Grafis Anak', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program DESAIN GRAFIS ANAK yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami dasar desain grafis\n2. Menguasai keterampilan teknis dasar aplikasi desain\n3. Mengembangkan kreativitas visual\n4. Menerapkan prinsip komunikasi visual\n5. Melatih problem solving dan logika visual\n6. Membangun rasa percaya diri melalui karya', NULL, 'draft', 0, 0, '', NULL, 15, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Desain Grafis Anak') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Desain Grafis Anak', 'Versi awal kurikulum Desain Grafis Anak.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Dasar Desain', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Dasar Desain', 'text', 'Sasaran Pembelajaran:\n- Memahami apa itu desain grafis dan perannya di sekitar kita.\n- Mengenal software: Photoshop/Photopea (bitmap) dan Illustrator/Inkscape (vektor).\n- Memahami beda vektor vs bitmap secara sederhana.\n\nMateri Pembelajaran:\n1. Fungsi desain: menyampaikan pesan lewat visual.\n2. Elemen dasar: garis, bentuk, warna, huruf, gambar.\n3. Vektor vs bitmap: kapan pakai masing-masing.\n4. Pengenalan workspace aplikasi (menu, tool, zoom, undo).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Garis dan Bentuk', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Garis dan Bentuk', 'text', 'Sasaran Pembelajaran:\n- Mengerti jenis garis & bentuk dan dampak visualnya.\n- Mampu membuat komposisi sederhana dari garis & bentuk.\n\nMateri Pembelajaran:\n1. Garis: lurus, lengkung, zigzag, tebal-tipis (ritme & emosi).\n2. Bentuk: geometri & organik; siluet dan kesan visual.\n3. Gestalt sederhana: proximity & repetition.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Dunia Warna', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dunia Warna', 'text', 'Sasaran Pembelajaran:\n- Memahami roda warna, kombinasi, dan psikologi warna.\n- Bisa memilih palet warna yang serasi.\n\nMateri Pembelajaran:\n1. Hue, saturation, warna (monokrom, komplementer, analog).\n2. Buat 3 palet warna untuk 3 suasana (ceria, kalem, misteri).\n3. Format warna (RGB vs CMYK, sekilas).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Tekstur dan Pola', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Tekstur dan Pola', 'text', 'Sasaran Pembelajaran:\n- Mengenal tekstur (nyata & semu) dan pola (pattern).\n- Menerapkan pola untuk latar/desain sederhana.\n\nMateri Pembelajaran:\n1. Tekstur foto vs tekstur buatan (brush).\n2. Pola: pengulangan, jarak, ritme.\n3. Cara membuat pattern tile sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Tipografi (Huruf)', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Tipografi (Huruf)', 'text', 'Sasaran Pembelajaran:\n- Memahami jenis font dan fungsinya.\n- Menata teks agar mudah dibaca & menarik.\n\nMateri Pembelajaran:\n1. Serif, sans, display; hierarki (judul, subjudul, isi).\n2. Jarak huruf (tracking), jarak baris (leading), alignment.\n3. Kombinasi 2 font yang serasi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Pengenalan Aplikasi Desain', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Aplikasi Desain', 'text', 'Sasaran Pembelajaran:\n- Percaya diri memakai tool dasar di Photoshop/Illustrator.\n- Menyiapkan dokumen dengan ukuran & resolusi tepat.\n\nMateri Pembelajaran:\n1. Dokumen baru: ukuran, satuan (px/mm).\n2. Tool penting: move, transform, shape, text, layers.\n3. Menyimpan file (format kerja & ekspor JPG/PNG).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Membuat Desain Poster', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Desain Poster', 'text', 'Sasaran Pembelajaran:\n- Menerapkan komposisi, warna, & tipografi dalam poster.\n- Menata informasi utama & pendukung.\n\nMateri Pembelajaran:\n1. Desain poster acara sekolah (judul, waktu, tempat).\n2. Menata layout: keseimbangan, kontras, ruang kosong.\n3. Impor gambar favorit (opsi: aset kelas, komputer).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Membuat Desain Kartu Ucapan', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Desain Kartu Ucapan', 'text', 'Sasaran Pembelajaran:\n- Merancang kartu ucapan personal yang hangat & rapi.\n- Menggabungkan teks pendek, gambar, dan pattern.\n\nMateri Pembelajaran:\n1. Rancang kartu ucapan 2 sisi (depan-belakang).\n2. Gunakan pattern dari pertemuan 4 sebagai latar.\n3. Bahasa visual untuk ucapan (ulang tahun, terima kasih).\n4. Dekorasi ringan (ornamen, ikon kecil).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Desain Logo Sederhana', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Desain Logo Sederhana', 'text', 'Sasaran Pembelajaran:\n- Memahami prinsip dasar logo: sederhana, mudah diingat, fleksibel.\n- Membuat logo untuk pribadi/hobi.\n\nMateri Pembelajaran:\n1. Jenis logo: simbol, wordmark, kombinasi.\n2. Sketsa cepat (pensil/kertas) → digital tracing (vektor).\n3. Buat versi hitam-putih & berwarna.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Desain Stiker Digital', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Desain Stiker Digital', 'text', 'Sasaran Pembelajaran:\n- Mendesain stiker lucu untuk chat/print kecil.\n- Menjaga outline & warna agar “pop”.\n\nMateri Pembelajaran:\n1. Bentuk stiker, stroke/outline, background transparan.\n2. Paket stiker (tema & konsistensi).\n3. Ekspor PNG transparan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 11
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 11: Merancang Karakter Kartun', '', 11, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Merancang Karakter Kartun', 'text', 'Sasaran Pembelajaran:\n- Mengembangkan ide karakter (sifat, warna, aksesori).\n- Menggambar karakter sederhana secara digital.\n\nMateri Pembelajaran:\n1. Bentuk dasar tubuh (geometri), proporsi sederhana.\n2. Ekspresi wajah & pose dasar.\n3. Palet warna karakter (konsisten).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 12
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 12: Desain Sampul Buku Cerita', '', 12, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Desain Sampul Buku Cerita', 'text', 'Sasaran Pembelajaran:\n- Menata layout sampul: judul, ilustrasi, penulis, elemen penerbit.\n- Memadukan ilustrasi/karakter & tipografi.\n\nMateri Pembelajaran:\n1. Desain cover (depan, punggung, belakang) versi sederhana.\n2. Hierarki teks judul - subjudul - penulis.\n3. Kesesuaian gaya ilustrasi dengan tema cerita.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 13
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 13: Membuat Infografis', '', 13, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Infografis', 'text', 'Sasaran Pembelajaran:\n- Menyederhanakan data menjadi visual mudah dipahami.\n- Memilih ikon & grafik yang tepat.\n\nMateri Pembelajaran:\n1. Struktur infografis: judul, bagian, fakta utama.\n2. infografis sederhana: diagram batang/lingkar.\n3. Konsistensi warna & font untuk keterbacaan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 14
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 14: Proyek Akhir', '', 14, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir', 'text', 'Sasaran Pembelajaran:\n- Menggabungkan keterampilan jadi proyek pribadi utuh.\n- Merencanakan, mengeksekusi, dan memoles karya.\n\nMateri Pembelajaran:\n1. Pilih salah satu: mini komik 2–4 halaman / portofolio mini 6 karya / kampanye kecil (poster+stiker+banner).\n2. Alur kerja: sketsa→ digital→ revisi → final.\n3. Persiapan file untuk presentasi/cetak.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 15
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 15: Presentasi & Evaluasi', '', 15, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Presentasi & Evaluasi', 'text', 'Sasaran Pembelajaran:\n- Melatih presentasi karya & menerima feedback membangun.\n\nMateri Pembelajaran:\n1. Cara bercerita tentang proses & pilihan desain.\n2. Kriteria penilaian: ide, kerapian, warna, tipografi, kemenarikan.\n3. Menyusun rencana proyek desain selanjutnya.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Digital Marketing
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Digital Marketing') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Digital Marketing') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Digital Marketing', 'Digital Marketing', @cat_id, 'Digital Marketing. Materi akan disampaikan langsung oleh tentor berpengalaman dan ahli di bidangnya, sehingga peserta dapat belajar secara sistematis dan terarah. Peserta juga akan mendapatkan pengalaman praktik langsung serta tugas rumah (project assignment) untuk menguji dan memperdalam pemahaman. Dengan metode ini, peserta tidak hanya menguasai konsep dasar pemasaran digital, tetapi juga mampu menerapkannya dalam strategi branding, pembuatan konten, optimasi media sosial, SEO, pemasaran melalui marketplace, email marketing, hingga analisis data digital yang siap digunakan pada kebutuhan promosi, bisnis, maupun pengembangan karier di dunia industri.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar Digital Marketing: Mengenal konsep, ruang lingkup, serta peluang karier di bidang pemasaran digital.\n2. Menguasai Fitur dan Tools Digital Marketing: Menggunakan strategi branding, content marketing, media sosial, SEO, marketplace, dan email marketing secara tepat.\n3. Menerapkan Proses Kampanye Digital: Mengelola alur kerja mulai dari perencanaan, pembuatan konten, distribusi, optimasi, hingga evaluasi hasil kampanye.\n4. Membangun Strategi dan Dokumentasi Digital Lengkap: Menghasilkan strategi pemasaran digital, laporan analisis data, serta kampanye terpadu yang siap digunakan untuk kebutuhan bisnis maupun pengembangan karier di dunia industri.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Digital Marketing') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Digital Marketing', 'Versi awal kurikulum Digital Marketing.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Digital Marketing & Peluang Kerja', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Digital Marketing & Peluang Kerja', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep dasar digital marketing.\n- Peserta mengetahui peluang kerja dan prospek karier di bidang digital marketing.\n\nMateri Pembelajaran:\n1. Definisi & ruang lingkup digital marketing\n2. Perbedaan digital marketing vs konvensional\n3. Tren dan peluang kerja di bidang digital marketing', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Strategi Branding dalam Digital Marketing', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Strategi Branding dalam Digital Marketing', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu memahami konsep branding dalam dunia digital.\n- Peserta dapat menyusun strategi branding yang relevan.\n\nMateri Pembelajaran:\n1. Konsep branding dan positioning\n2. Peran branding dalam digital marketing\n3. Studi kasus strategi branding yang berhasil', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Content Marketing', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Content Marketing', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami peran konten dalam pemasaran digital.\n- Peserta mampu merencanakan dan membuat konten sesuai target audiens.\n\nMateri Pembelajaran:\n1. Jenis konten digital (artikel, video, infografis, dll.)\n2. Content planning & content calendar\n3. Strategi storytelling untuk marketing', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Optimasi Media Sosial', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Optimasi Media Sosial', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengelola media sosial untuk bisnis.\n- Peserta memahami cara meningkatkan engagement audiens.\n\nMateri Pembelajaran:\n1. Platform media sosial utama (Instagram, TikTok, Facebook, LinkedIn)\n2. Strategi posting & interaksi dengan audiens\n3. Tools optimasi media sosial', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Dasar-dasar Copywriting & Desain Konten', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dasar-dasar Copywriting & Desain Konten', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menulis copywriting yang menarik.\n- Peserta dapat membuat desain konten visual yang efektif.\n\nMateri Pembelajaran:\n1. Prinsip copywriting untuk iklan & media sosial\n2. Teknik AIDA (Attention, Interest, Desire, Action)\n3. Dasar desain konten dengan tools populer (Corel, Photoshop, dll.)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Dasar SEO (Search Engine Optimization)', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dasar SEO (Search Engine Optimization)', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep SEO.\n- Peserta mampu mengoptimasi konten agar muncul di mesin pencari.\n\nMateri Pembelajaran:\n1. On-page SEO (judul, meta, keyword, struktur konten)\n2. Off-page SEO (backlink, domain authority)\n3. Tools SEO (Google Search Console, Ubersuggest, Ahrefs, dll.)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Pemasaran melalui Marketplace', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pemasaran melalui Marketplace', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengoptimalkan penjualan di marketplace.\n- Peserta memahami strategi promosi di e-commerce.\n\nMateri Pembelajaran:\n1. Platform marketplace utama (Shopee, Tokopedia, Lazada, dll.)\n2. Optimasi produk (judul, deskripsi, foto, keyword)\n3. Strategi promosi & campaign marketplace', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Email Marketing & WhatsApp Business', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Email Marketing & WhatsApp Business', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat kampanye email marketing.\n- Peserta dapat memanfaatkan WhatsApp Business untuk komunikasi pelanggan.\n\nMateri Pembelajaran:\n1. Dasar email marketing (list building, automation, newsletter)\n2. Tools email marketing (Mailchimp, Sendinblue, dll.)\n3. Fitur WhatsApp Business (katalog, quick reply, broadcast)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Analisis Data Digital Marketing (Insight & Metrics)', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Analisis Data Digital Marketing (Insight & Metrics)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membaca dan menganalisis data performa digital marketing.\n- Peserta dapat menggunakan data untuk meningkatkan strategi.\n\nMateri Pembelajaran:\n1. Metrics utama (reach, engagement, conversion, ROI)\n2. Analisis insight media sosial\n3. Google Analytics dasar', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Penyusunan Strategi Kampanye Digital', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Penyusunan Strategi Kampanye Digital', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menyusun strategi digital marketing terpadu.\n- Peserta dapat merancang kampanye digital untuk kebutuhan bisnis nyata.\n\nMateri Pembelajaran:\n1. Penyusunan digital marketing plan\n2. Integrasi media sosial, SEO, marketplace, dan email marketing\n3. Presentasi strategi kampanye digital UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Enscape
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Enscape') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Enscape', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program ENSCAPE yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Peserta memahami dasar-dasar Enscape dan integrasinya dengan software 3D (SketchUp/Revit).\n2. Peserta mampu mengatur pencahayaan, material, dan kamera dengan Enscape.\n3. Peserta dapat membuat visualisasi 3D realistis (render image & panorama).\n4. Peserta mampu membuat animasi walkthrough menggunakan Enscape.\n5. Peserta dapat menghasilkan presentasi profesional untuk klien.', NULL, 'draft', 0, 0, '', NULL, 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Enscape') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Enscape', 'Versi awal kurikulum Enscape.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Enscape & Setup Awal', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Enscape & Setup Awal', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal Enscape sebagai plugin rendering real-time.\n- Peserta memahami integrasi Enscape dengan software 3D (SketchUp/Revit).\n- Peserta mampu melakukan instalasi, setup, dan navigasi dasar di Enscape.\n\nMateri Pembelajaran:\n1. Konsep rendering real-time dan keunggulan Enscape dibanding render konvensional.\n2. Instalasi & integrasi Enscape dengan SketchUp/Revit/ArchiCAD/Rhino.\n3. Interface & navigasi dasar Enscape (viewport, toolbar, shortcut).\n4. Pengaturan awal proyek: resolusi, rendering quality, performance.\n5. Praktik: eksplorasi model sederhana dengan Enscape.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Material & Lighting dengan Enscape', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Material & Lighting dengan Enscape', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami cara mengatur material agar realistis dengan Enscape Material Editor.\n- Peserta mampu mengatur pencahayaan alami (sunlight) & buatan (artificial light).\n- Peserta dapat mengatur suasana ruangan (day/night, exposure, white balance).\n\nMateri Pembelajaran:\n1. Material: penggunaan Enscape Material Editor, pengaturan texture (albedo, bump, reflection, transparency).\n2. Lighting alami: orientasi matahari, intensitas cahaya, suasana waktu (siang/malam).\n3. Lighting buatan: pengaturan lampu spot, point, dan area light.\n4. Pengaturan kamera exposure, white balance, dan efek visual (bloom, vignette, depth of field).\n5. Praktik: membuat interior sederhana dengan material dan pencahayaan realistis.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Kamera, Rendering & Panorama', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Kamera, Rendering & Panorama', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengatur kamera, angle, dan field of view.\n- Peserta dapat melakukan render still image dengan kualitas tinggi.\n- Peserta dapat membuat panorama 360° untuk presentasi interaktif.\n\nMateri Pembelajaran:\n1. Pengaturan kamera: angle, field of view, focal length, depth of field.\n2. Output gambar: snapshot & batch rendering (pengaturan resolusi, format file, rendering quality).\n3. Panorama 360°: export panorama (untuk VR/online viewer).\n4. Pengaturan style visual: outlines, two-point perspective, atmosphere.\n5. Praktik: rendering gambar eksterior + panorama interior.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Animasi & Walkthrough', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Animasi & Walkthrough', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat path animasi (flythrough/walkthrough).\n- Peserta dapat mengatur transisi kamera, kecepatan, dan kualitas video.\n- Peserta menghasilkan video presentasi desain arsitektur/interior.\n\nMateri Pembelajaran:\n1. Membuat path animasi: menambahkan keyframe kamera.\n2. Pengaturan transisi, kecepatan pergerakan, dan panjang video.\n3. Efek animasi: perubahan waktu (time-lapse siang → malam).\n4. Export video presentasi (format, resolusi, frame rate).\n5. Praktik: membuat walkthrough proyek rumah/kantor sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Project Akhir & Presentasi', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Project Akhir & Presentasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat project visualisasi lengkap (render + animasi).\n- Peserta dapat menyusun portofolio visualisasi untuk presentasi ke klien.\n- Peserta dapat mempresentasikan hasil akhir secara profesional.\n\nMateri Pembelajaran:\n1. Review workflow: modeling → material → lighting → render→ animasi.\n2. Penerapan efek visual tambahan (skybox HDRI, global illumination, reflection).\n3. Pembuatan portofolio visualisasi (image render + video + panorama).\n4. Penyusunan presentasi hasil desain untuk klien.\n5. Project akhir: setiap peserta membuat visualisasi 1 proyek desain lengkap.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: ETABS Advance
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('ETABS Advance') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'ETABS Advance', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program ETABS yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Analisis gempa dinamik (response spectrum, time history).\n2. Nonlinear static pushover analysis.\n3. Performance-based seismic design (PBSD).\n4. Desain beton & baja sesuai SNI.\n5. Optimasi desain untuk efisiensi struktur.\n6. Menyusun laporan hasil analisis & desain profesional.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('ETABS Advance') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - ETABS Advance', 'Versi awal kurikulum ETABS Advance.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Review Basic dan Pemodelan Kompleks', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Review Basic dan Pemodelan Kompleks', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu menyegarkan kembali pemahaman dasar ETABS dan membuat model gedung bertingkat tinggi.\n\nMateri Pembelajaran:\n1. Review konsep dasar (grid, material, section, beban).\n2. Pemodelan struktur bertingkat (10–15 lantai).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Beban Gempa Dinamik (Response Spectrum)', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Beban Gempa Dinamik (Response Spectrum)', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu membuat analisis respons spektrum gempa sesuai SNI 1726:2019.\n\nMateri Pembelajaran:\n1. Konsep respons spektrum.\n2. Input parameter gempa (Ss, S1, SDS, SD1).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Beban Gempa Statik Ekivalen vs Dinamik', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Beban Gempa Statik Ekivalen vs Dinamik', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu membandingkan hasil gempa statik ekivalen dengan dinamik.\n\nMateri Pembelajaran:\n1. Perbedaan dasar static equivalent vs dynamic response spectrum.\n2. Kontrol base shear menurut SNI.\n3. Running gempa statik ekivalen.\n4. Running gempa dinamik respons spektrum.\n5. Membandingkan base shear & drift.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Pushover Analysis (Nonlinear Static)', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pushover Analysis (Nonlinear Static)', 'text', 'Sasaran Pembelajaran:\n- Memahami analisis kapasitas struktur dengan metode pushover.\n\nMateri Pembelajaran:\n1. Konsep pushover & kurva kapasitas.\n2. Target displacement (FEMA 356 / ATC 40).\n3. Menentukan pola beban pushover.\n4. Menjalankan analisis pushover.\n5. Membaca kurva kapasitas.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Analisis Time History', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Analisis Time History', 'text', 'Sasaran Pembelajaran:\n- Mampu menjalankan analisis riwayat waktu untuk respons struktur akibat gempa tertentu.\n\nMateri Pembelajaran:\n1. Konsep time history analysis.\n2. Pemilihan Input data ground motion (accelerogram).\n3. Menjalankan analisis time history.\n4. Membaca respons percepatan, kecepatan, dan simpangan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Performance Based Seismic Design (PBSD)', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Performance Based Seismic Design (PBSD)', 'text', 'Sasaran Pembelajaran:\n- Memahami konsep desain berbasis kinerja (IO, LS, CP).\n\nMateri Pembelajaran:\n1. Level kinerja (Immediate Occupancy, Life Safety, Collapse Prevention).\n2. Standar FEMA & SNI.\n3. Evaluasi hasil pushover vs target displacement.\n4. Menentukan level kinerja gedung.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Desain Struktur Beton Lanjut', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Desain Struktur Beton Lanjut', 'text', 'Sasaran Pembelajaran:\n- Mampu melakukan desain beton bertulang sesuai SNI 2847:2019.\n\nMateri Pembelajaran:\n1. Strong Column Weak Beam Concept.\n2. Menjalankan desain beton (beam, column, shear wall).\n3. Membaca output kebutuhan tulangan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Desain Struktur Baja Lanjut', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Desain Struktur Baja Lanjut', 'text', 'Sasaran Pembelajaran:\n- Siswa mampu melakukan desain baja sesuai SNI 1729:2020.\n\nMateri Pembelajaran:\n1. Pemeriksaan kelangsingan & kekuatan.\n2. Menjalankan design check baja (WF, bracing).\n3. Membaca kapasitas profil baja.\n4. Desain elemen baja (tension, compression, bending).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Optimasi Struktur', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Optimasi Struktur', 'text', 'Sasaran Pembelajaran:\n- Mampu mengoptimalkan desain dengan memilih section efisien.\n\nMateri Pembelajaran:\n1. Membaca hasil gaya dalam (Momen, Geser, Aksial)\n2. Membaca deformasi struktur\n3. Membaca output tabel & diagram warna\n4. Peserta terbiasa menggunakan display hasil analisis (color diagram, tabel).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Final Project & Presentasi', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Final Project & Presentasi', 'text', 'Sasaran Pembelajaran:\n- Mampu mengintegrasikan seluruh kompetensi dalam mini project gedung tinggi.\n\nMateri Pembelajaran:\n1. Pemodelan gedung 15 lantai.\n2. Analisis beban gravitasi, gempa statik, gempa dinamik, pushover, time history.\n3. Desain beton & baja.\n4. Evaluasi kinerja gedung (PBSD).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Excel Advance
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Excel Advance') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Perkantoran') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Excel Advance', 'Perkantoran', @cat_id, 'Pelatihan Microsoft Office yang disediakan oleh Elips Computer Academy memberikan materi terkait Microsoft Excel Advanced. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami fitur lanjutan Excel dan mengulang konsep dasar yang sering dipakai.\n2. Mampu menggunakan fungsi logika dan pencarian data kompleks.\n3. Mampu mengolah data berbasis teks dan tanggal.\n4. Mengolah data numerik untuk analisis stastitik dan finansial\n5. Membuat laporan dinamis dengan pivot table dan pivot chart.\n6. Menggunakan tools analisis lanjutan untuk pengambilan keputusan.', NULL, 'draft', 0, 0, '', NULL, 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Excel Advance') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Excel Advance', 'Versi awal kurikulum Excel Advance.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Review Dasar & Formula Lanjutan', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Review Dasar & Formula Lanjutan', 'text', 'Sasaran Pembelajaran:\n- Menggunakan Conditional Formatting untuk memperjelas informasi data.\n- Memahami kode error di Excel serta cara mengatasinya.\n\nMateri Pembelajaran:\n1. Conditional Formatting (highlight, icon set, color scale)\n2. Mengenal kode Error (#DIV/0, #N/A, #VALUE, dll.)\n3. Fungsi IFERROR\n4. Fungsi Terbilang', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Kombinasi Rumus dan Rumus Antar File', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Kombinasi Rumus dan Rumus Antar File', 'text', 'Sasaran Pembelajaran:\n- Mengombinasikan beberapa fungsi dalam satu formula.\n- Menghubungkan data antar file Excel.\n\nMateri Pembelajaran:\n1. Kombinasi fungsi SUM dengan SUMIF\n2. Rumus beda file (mengambil data dari workbook lain)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Fungsi Date & Time', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Fungsi Date & Time', 'text', 'Sasaran Pembelajaran:\n- Menggunakan fungsi tanggal dan waktu untuk pengolahan data dinamis.\n- Menyusun formula yang melibatkan perhitungan tanggal kerja.\n\nMateri Pembelajaran:\n1. Fungsi Date: TODAY, NOW, DATE, DAY, MONTH, YEAR, DAYS, DAYS360, NETWORKDAYS, WORKDAY, DATEDIF\n2. Fungsi Time: TIME, HOUR, MINUTE, SECOND', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Data Validation & Pivot Table', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Data Validation & Pivot Table', 'text', 'Sasaran Pembelajaran:\n- Mengendalikan input data dengan Data Validation.\n- Membuat laporan dinamis menggunakan Pivot Table dan Pivot Chart.\n\nMateri Pembelajaran:\n1. Data Validation (Drop-down list, batasan input, dll.)\n2. Pivot Table & Pivot Chart untuk analisis data', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Lookup & Page Setup', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Lookup & Page Setup', 'text', 'Sasaran Pembelajaran:\n- Menguasai fungsi pencarian data (Lookup & Reference).\n- Memahami pengaturan halaman (Page Setup)\n\nMateri Pembelajaran:\n1. Fungsi INDEX\n2. Fungsi MATCH\n3. Kombinasi INDEX + MATCH\n4. Page Setup', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Fungsi Database', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Fungsi Database', 'text', 'Sasaran Pembelajaran:\n- Menggunakan fungsi database untuk analisis cepat.\n\nMateri Pembelajaran:\n1. DSUM, DCOUNT, DMAX, DMIN, DAVERAGE.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Finalisasi Laporan', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Finalisasi Laporan', 'text', 'Sasaran Pembelajaran:\n- Mengintegrasikan semua materi untuk membuat laporan profesional.\n- Menyusun data akhir dengan pengaturan cetak yang rapi.\n- Membagi data dengan fitur Text to Column.\n\nMateri Pembelajaran:\n1. Text to Column (memisahkan data dalam satu kolom).\n2. Page Setup lanjutan.\n3. Integrasi formula, validation, Pivot, lookup.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Excel Basic
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Excel Basic') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Perkantoran') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Excel Basic', 'Perkantoran', @cat_id, 'Pelatihan Program EXCEL BASIC yang disediakan oleh Elips Computer Academy memberikan materi terkait APLIKASI MS.EXCEL. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Mengenal antarmukadan fungsi dasar Microsoft Excel.\n2. Menginput, mengelola, dan memformat data dalam worksheet.\n3. Menggunakan rumus dan fungsi dasar untuk perhitungan sederhana.\n4. Membuat tabel dan visualisasi data dengan grafik.\n5. Menyiapkan dan mencetak laporansederhana secara rapi.\n6. Menerapkan semua keterampilan dasar dalam sebuah proyek laporan Excel sederhana (misalnya laporan penjualan bulanan).', NULL, 'draft', 0, 0, '', NULL, 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Excel Basic') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Excel Basic', 'Versi awal kurikulum Excel Basic.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Microsoft Excel& Antarmuka', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel& Antarmuka', 'text', 'Sasaran Pembelajaran:\n- Mengenal tampilanExcel dan mampu mengelola data sederhana.\n\nMateri Pembelajaran:\n1. Antarmuka Excel (Ribbon, Menu, Worksheet).\n2. Membuat, membuka, dan menyimpan file.\n3. Navigasi lembar kerja.\n4. Input angka, teks, dan tanggal.\n5. Autofill & Copy-Paste.\n6. Format dasar sel (font, warna, border).\n7. Format angka (currency, persen, tanggal).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Pengolahan Data dan Rumus Dasar', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengolahan Data dan Rumus Dasar', 'text', 'Sasaran Pembelajaran:\n- Mampu mengelola data dan menggunakan rumus dasar Excel.\n\nMateri Pembelajaran:\n1. Sort & Filter data.\n2. Rumus dasar (penjumlahan, pengurangan, perkalian, pembagian).\n3. Fungsi SUM, AVERAGE, MIN, MAX, COUNT.\n4. Alamat sel relatif dan absolut ($).\n5. Latihan pengolahan data sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Pengaturan Tabel dan Analisis Data', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengaturan Tabel dan Analisis Data', 'text', 'Sasaran Pembelajaran:\n- Membuat tabel yang rapi dan mudah dianalisis.\n\nMateri Pembelajaran:\n1. Membuat dan memformat tabel.\n2. Freeze Panes & Split.\n3. Find & Replace.\n4. Conditional Formatting dasar.\n5. Studi kasus pengelolaan data.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Grafik, Visualisasi Data, dan Pengaturan Cetak', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Grafik, Visualisasi Data, dan Pengaturan Cetak', 'text', 'Sasaran Pembelajaran:\n- Mampu menyajikan data dalam bentuk grafik dan menyiapkan dokumen untuk dicetak.\n\nMateri Pembelajaran:\n1. Membuat grafik (Bar, Line, Pie).\n2. Menambahkan judul, label, dan legend.\n3. Modifikasi tampilan grafik.\n4. Page Setup (margin, orientasi, ukuran kertas).\n5. Header & Footer.\n6. Print Area, Print Preview, dan ekspor PDF.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Proyek Akhir & Ujian Kompetensi', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir & Ujian Kompetensi', 'text', 'Sasaran Pembelajaran:\n- Mengintegrasikan seluruh materi ke dalam sebuah laporan sederhana.\n\nMateri Pembelajaran:\n1. Membuat tabel data penjualan/laporan sederhana.\n2. Menggunakan fungsi dasar untuk analisis data.\n3. Membuat grafik berdasarkan data.\n4. Menyiapkan laporan siap cetak/PDF.\n5. Ujian Akhir Kompetensi (Final Test). Output Proyek: Laporan sederhana menggunakan Excel yang memuat tabel data, perhitungan, grafik, dan format cetak yang rapi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Excel Basic to Advance
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Excel Basic to Advance') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Perkantoran') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Excel Basic to Advance', 'Perkantoran', @cat_id, 'Pelatihan Program EXCEL BASIC TO ADVANCE yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Peserta memahami dasar penggunaan Excel.\n2. Peserta dapat menggunakan rumus dasar Excel.\n3. Peserta menguasai fungsi logika & teks.\n4. Peserta dapat mengolah data dalam jumlah banyak.\n5. Peserta menguasai fungsi pencarian & referensi.\n6. Peserta mampu melakukan analisis data menggunakan Excel.\n7. Peserta mampu membuat laporan profesional dengan grafik & dashboard.', NULL, 'draft', 0, 0, '', NULL, 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Excel Basic to Advance') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Excel Basic to Advance', 'Versi awal kurikulum Excel Basic to Advance.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Formula & Fungsi Dasar', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Formula & Fungsi Dasar', 'text', 'Sasaran Pembelajaran:\n- Memahami operasi dan tools dasar Microsoft Excel\n- Mengatur halaman pada Microsoft Excel\n- Memahami Arimatika Dasar Microsoft Excel\n- Memahami Penggunaan Rumus Dasar Microsoft Excel\n\nMateri Pembelajaran:\n1. Penjelasan Operasi dan Tools Dasar Microsoft Excel\n2. Arimatika Dasar Excel\n3. Rumus Dasar: SUM (SUM, SUMIF, SUMIFS), COUNT (COUNT, COUNTA, COUNTBLANK, COUNTIF, COUNTIFS), MAX and MIN, AVERAGE (AVERAGE, AVERAGEA, AVERAGEIF)\n4. Mengunci Cell/Range (Sel Absolute)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Pengolahan Data Menengah', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengolahan Data Menengah', 'text', 'Sasaran Pembelajaran:\n- Memahami penggunaan Fungsi Teks dan Fungsi Logika\n\nMateri Pembelajaran:\n1. Fungsi Teks: LEFT, MID, RIGHT\n2. Fungsi Logical: IF(IF Tunggal, IF Bertingkat), IFS, AND, OR\n3. Kombinasi Fungsi Teks dan Logikal', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Fungsi Lanjutan & Lookup', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Fungsi Lanjutan & Lookup', 'text', 'Sasaran Pembelajaran:\n- Memahami penggunaan Fungsi Lookup and References\n\nMateri Pembelajaran:\n1. Function Lookup: HLOOKUP, VLOOKUP\n2. Kombinasi Fungsi Lookup dan Teks\n3. Kombinasi Fungsi Lookup dan Logikal', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Mengelola Data (bagian 1)', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Mengelola Data (bagian 1)', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat nama range\n- Mampu penggunaan Fungsi Teks\n- Mampu menggunakan Conditional Formatting\n- Memahami kode error di Microsoft Excel\n\nMateri Pembelajaran:\n1. Fungsi Teks: UPPER, LOWER, PROPER, TRIM\n2. Penggabungkan kata: CONCAT/CONCATENATE dan AMPERSAND (&)\n3. Sparklines\n4. Define Name\n5. Kombinasi Fungsi SUM dengan SUMIF\n6. Rumus beda file', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Manajemen Data (bagian 1)', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Manajemen Data (bagian 1)', 'text', 'Sasaran Pembelajaran:\n- Mampu menggunakan kombinasi rumus\n- Mampu menggunakan rumus beda file\n- Mampu menggunakan Fungsi Date & Time\n\nMateri Pembelajaran:\n1. Kombinasi Fungsi SUM dengan SUMIF\n2. Rumus beda file\n3. Fungsi Date: TODAY, NOW, DATE, DAY, MONTH, YEAR, DAYS, DAYS360, NETWORKDAYS, WORKDAY, DATEDIF\n4. Fungsi Time: TIME, HOUR, MINUTES, SECOND', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Mengelola Data (bagian 2)', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Mengelola Data (bagian 2)', 'text', 'Sasaran Pembelajaran:\n- Mampu menggunakan Data Validation\n- Mampu menggunakan Data Pivot\n- Mampu mengatur Page Setup\n\nMateri Pembelajaran:\n1. Data Validation\n2. Pivot Tabel dan Pivot Chart\n3. Slincer dan Timeline\n4. Page Setup', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Manajemen Data (bagian 2)', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Manajemen Data (bagian 2)', 'text', 'Sasaran Pembelajaran:\n- Memahami penggunaan Fungsi Lookup and References\n- Mampu menggunakan Fungsi Database\n- Mampu mengatur Page Setup\n- Mampu membagi data per kolom\n\nMateri Pembelajaran:\n1. Fungsi INDEX, Fungsi MATCH\n2. Kombinasi Fungsi INDEX dan Fungsi MATCH\n3. Fungsi Database: DSUM, DCOUNT, DMAX, DMIN, DAVERAGE\n4. Text to Coloumn', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Excel Data Analisis
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Excel Data Analisis') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Perkantoran') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Excel Data Analisis', 'Perkantoran', @cat_id, 'Pelatihan Program EXCEL DATA ANALYSIS yang disediakan oleh Elips Computer Academy memberikan materi terkait pengolahan, analisis, dan visualisasi data menggunakan MS. Excel. Penyampaian materi akan diberikan oleh Tentor pengampu yang berpengalaman dan ahli di bidangnya. Peserta juga akan mendapatkan pengalaman belajar melalui praktik dan tugas guna menguji serta meningkatkan pemahaman dalam mengolah dan menganalisis data secara efektif.\n\nTujuan pembelajaran:\n1. Mengelola dan menyiapkan data.\n2. Melakukan data cleaning dan validasi data.\n3. Menggunakan rumus dan fungsi Excel.\n4. Mengolah data dengan Sort, Filter, dan Conditional Formatting.\n5. Membuat PivotTable dan PivotChart.\n6. Membuat grafik dan dashboard data.\n7. Menerapkan analisis data dalam proyek Excel.', NULL, 'draft', 0, 0, '', NULL, 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Excel Data Analisis') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Excel Data Analisis', 'Versi awal kurikulum Excel Data Analisis.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengolahan & Persiapan Data', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengolahan & Persiapan Data', 'text', 'Sasaran Pembelajaran:\n- Mampu menyiapkan dan mengelola data untuk kebutuhan\n\nMateri Pembelajaran:\n1. Struktur dan tipe data.\n2. Format tabel data.\n3. Sort & Filter data.\n4. Find & Replace.\n5. Remove Duplicates.\n6. Text to Columns.\n7. Data Validation.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Data Cleaning & Formatting', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Data Cleaning & Formatting', 'text', 'Sasaran Pembelajaran:\n- Mampu membersihkan dan merapikan data sebelum dianalisis.\n\nMateri Pembelajaran:\n1. Identifikasi data kosong dan duplikat.\n2. Penggunaan TRIM, CLEAN, LEFT, RIGHT, MID.\n3. Penggabungan dan pemisahan data.\n4. Flash Fill.\n5. Standarisasi format data.\n6. Latihan data cleaning.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Rumus & Fungsi untuk Analisis Data', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Rumus & Fungsi untuk Analisis Data', 'text', 'Sasaran Pembelajaran:\n- Mampu menggunakan fungsi Excel untuk mengolah dan menganalisis data.\n\nMateri Pembelajaran:\n1. IF, AND, OR.\n2. SUMIF & SUMIFS.\n3. COUNTIF & COUNTIFS.\n4. AVERAGEIF & AVERAGEIFS.\n5. XLOOKUP / VLOOKUP.\n6. Fungsi tanggal dan teks.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Analisis Data dengan PivotTable', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Analisis Data dengan PivotTable', 'text', 'Sasaran Pembelajaran:\n- Mampu menganalisis dan mengelompokkan data menggunakan PivotTable.\n\nMateri Pembelajaran:\n1. Membuat PivotTable.\n2. Rows, Columns, Values & Filters.\n3. Grouping data.\n4. Calculated Field.\n5. Penggunaan Slicer.\n6. Analisis data berdasarkan kategori dan periode.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Visualisasi Data & PivotChart', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Visualisasi Data & PivotChart', 'text', 'Sasaran Pembelajaran:\n- Mampu menyajikan hasil analisis dalam bentuk visual yang informatif.\n\nMateri Pembelajaran:\n1. Jenis dan penggunaan grafik.\n2. Membuat PivotChart.\n3. Kombinasi grafik.\n4. Conditional Formatting.\n5. Slicer & Timeline.\n6. Penyajian data yang efektif.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Pembuatan Dashboard Excel', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pembuatan Dashboard Excel', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat dashboard untuk menyajikan informasi dari hasil analisis data.\n\nMateri Pembelajaran:\n1. Struktur dashboard.\n2. Menentukan indikator/KPI.\n3. ntegrasi tabel, grafik & PivotTable.\n4. Penggunaan Slicer & Timeline.\n5. Layout dan desain dashboard.\n6. Membuat dashboard interaktif.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Project Analisis Data Excel', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Project Analisis Data Excel', 'text', 'Sasaran Pembelajaran:\n- Mampu menerapkan teknik analisis data dalam sebuah project Excel.\n\nMateri Pembelajaran:\n1. Persiapan dan cleaning data.\n2. Pengolahan data dengan rumus.\n3. Analisis menggunakan PivotTable.\n4. Pembuatan grafik dan dashboard.\n5. Interpretasi hasil analisis.\n6. Presentasi hasil project.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Excel Macro
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Excel Macro') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Perkantoran') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Excel Macro', 'Perkantoran', @cat_id, 'Pelatihan Program EXCEL MACRO yang disediakan oleh Elips Computer Academy memberikan materi terkait APLIKASI MS.EXCEL. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami konsep dasar Macro & VBA serta peranannya dalam mengotomatisasi pekerjaan di Excel.\n2. Merekam dan menjalankan macro sederhana untuk mempercepat pekerjaan rutin.\n3. Menulis kode VBA secara mandiri.\n4. Menggunakan struktur logika (If, Select Case) dan perulangan (Looping).\n5. Membuat macro interaktif dengan custom sederhana.\n6. Mengelola error dan event supaya bisa berjalan otomatis sesuai kondisi tertentu.\n7. Membangun UserForm (Form Input Data), memasukkan data dengan cara yang lebih mudah dan terstruktur.\n8. Mengintegrasikan seluruh fitur VBA dalam sebuah sistem otomatis.\n9. Menerapkan best practices dalam penulisan kode.\n10. Menghasilkan aplikasi Excel sederhana berbasis Macro & VBA yang profesional, aman, dan siap digunakan di lingkungan kerja nyata.', NULL, 'draft', 0, 0, '', NULL, 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Excel Macro') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Excel Macro', 'Versi awal kurikulum Excel Macro.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: : Pengenalan Dasar Macro dan VBA', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, ': Pengenalan Dasar Macro dan VBA', 'text', 'Sasaran Pembelajaran:\n- Mengenal konsep macro & VBE.\n\nMateri Pembelajaran:\n1. Rekam & jalankan macro, antarmuka VBE, Module.\n2. Macro memformat tabel otomatis.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: VBA (1) - Variabel, Objek & Properti', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'VBA (1) - Variabel, Objek & Properti', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami struktur penulisan kode VBA, konsep objek, properti, metode, dan penggunaan variabel.\n\nMateri Pembelajaran:\n1. Konsep Objek (Worksheet, Range, Cell), Properti (.Value,.Font.Color), dan Metode (.Select,.Copy,.Paste).\n2. Pengenalan Variabel: Tipe data (String, Integer, Long, Double) dan deklarasi dengan Dim.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: VBA (2) - Struktur Kendali', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'VBA (2) - Struktur Kendali', 'text', 'Sasaran Pembelajaran:\n- Menggunakan struktur kendali percabangan (If...Then...Else) dan perulangan (For...Next, For Each...Next) untuk menangani data dinamis.\n\nMateri Pembelajaran:\n1. Struktur Percabangan (If…Else, Select Case)\n2. Struktur Perulangan (For).\n3. Menggunakan Do Until...Loop atau Do While...Loop', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Interaksi dengan User', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Interaksi dengan User', 'text', 'Sasaran Pembelajaran:\n- Membuat macro yang interaktif dengan menggunakan Message Box dan Input Box\n\nMateri Pembelajaran:\n1. Message Box, InputBox, fungsi custom.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Error Handling & Event', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Error Handling & Event', 'text', 'Sasaran Pembelajaran:\n- Membuat macro yang "tahan banting" dengan menangani error dan memanfaatkan event\n\nMateri Pembelajaran:\n1. Error Handling\n2. Worksheet Events & Workbook Events', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: UserForm (Formulir Input Data)', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'UserForm (Formulir Input Data)', 'text', 'Sasaran Pembelajaran:\n- Membuat form input data berbasis VBA yang ramah pengguna.\n\nMateri Pembelajaran:\n1. Kode tombol Submit untuk input data ke worksheet.\n2. Kode tombol Submit untuk input data ke worksheet.\n3. Menampilkan, menyembunyikan UserForm\n4. Mendesain Userform.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Project Integrasi dan Best Practices', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Project Integrasi dan Best Practices', 'text', 'Sasaran Pembelajaran:\n- Peserta menggabungkan semua ilmu yang dipelajari untuk membuat sebuah project lengkap dan mempelajari tips best practices.\n\nMateri Pembelajaran:\n1. Project integrasi: sistem laporan penjualan (import data, bersihkan data, buat Pivot Table, cetak laporan).\n2. Penamaan variabel & macro konsisten.\n3. Option Explicit.\n4. Proteksi macro dengan password. Final Project: Merancang solusi macro otomatis untuk sebuah kasus yang relevan dengan pekerjaan peserta.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Inventor
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Inventor') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Inventor', 'Teknik & Desain 3D', @cat_id, 'Pelatihan ini dirancang khusus untuk memberikan pemahaman mendalam mengenai aplikasi Autodesk Inventor. Materi akan disampaikan langsung oleh tentor berpengalaman dan ahli di bidangnya, sehingga peserta dapat belajar secara sistematis dan terarah. Peserta juga akan mendapatkan pengalaman praktik langsung serta tugas rumah (project assignment) untuk menguji dan memperdalam pemahaman. Dengan metode ini, peserta tidak hanya menguasai konsep, tetapi juga mampu menerapkannya pada kasus nyata.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar Autodesk Inventor: Mengenal antarmuka, tools utama, serta fungsi dasar dalam perancangan 3D.\n2. Menguasai Fitur dan Tools Inventor: Menggunakan menu dan perintah untuk membuat sketch, part, assembly, dan drawing secara benar.\n3. Menerapkan Proses Perancangan Mekanik: Mengelola alur kerja mulai dari pembuatan desain, simulasi, hingga dokumentasi teknis.\n4. Membangun Desain dan Dokumentasi Teknis Lengkap: Menghasilkan model 3D, assembly, serta gambar kerja yang siap digunakan dalam dunia industri.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Inventor') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Inventor', 'Versi awal kurikulum Inventor.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Autodesk Inventor & Set Up Awal', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Autodesk Inventor & Set Up Awal', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu memahami fungsi dan kegunaan Autodesk Inventor.\n- Peserta dapat membuka, menjalankan, serta membuat lembar kerja baru.\n\nMateri Pembelajaran:\n1. Pengenalan software Autodesk Inventor dan antarmuka utamanya.\n2. Fungsi toolbar dasar.\n3. Membuat lembar kerja (part/assembly).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Membuat Sketch 2D', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Sketch 2D', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menggunakan tool dasar untuk membuat gambar 2D.\n- Peserta dapat membuat bentuk geometri sederhana sesuai gambar teknik.\n\nMateri Pembelajaran:\n1. Penggunaan tool line, circle, rectangle, arc.\n2. Pengaturan ukuran (dimension).\n3. Sketch constraint.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Membuat Model 3D (Part Modeling Dasar)', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Model 3D (Part Modeling Dasar)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengubah sketch menjadi model 3D.\n- Peserta dapat menggunakan fitur extrude, revolve, sweep, loft.\n\nMateri Pembelajaran:\n1. Dasar pembuatan part.\n2. Penggunaan tool 3D utama.\n3. Editing fitur (fillet, chamfer, hole).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Assembly Dasar', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Assembly Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu merakit beberapa part menjadi satu assembly.\n- Peserta dapat menggunakan constraint assembly\n\nMateri Pembelajaran:\n1. Membuat file assembly baru.\n2. Memasukkan part.\n3. Menggunakan constraint (mate, flush, insert).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Drawing 2D (Gambar Kerja)', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Drawing 2D (Gambar Kerja)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat gambar kerja dari model 3D.\n- Peserta dapat menambahkan dimensi dan keterangan teknis.\n\nMateri Pembelajaran:\n1. Membuat template drawing.\n2. Projected view, section view, detail view.\n3. Menambahkan dimensi dan notasi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Advanced Part Modeling', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Advanced Part Modeling', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat desain part kompleks.\n- Peserta dapat memodifikasi part dengan fitur lanjutan.\n\nMateri Pembelajaran:\n1. Pattern (circular, rectangular).\n2. Shell, rib, draft.\n3. Work features (plane, axis, point).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Persediaan', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Persediaan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat desain part kompleks.\n- Peserta dapat memodifikasi part dengan fitur lanjutan.\n\nMateri Pembelajaran:\n1. Assembly constraint lanjutan.\n2. Sub-assembly.\n3. Motion constraint dan contact set.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Presentasi & Visualisasi', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Presentasi & Visualisasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menampilkan model dengan tampilan realistis.\n- Peserta dapat membuat animasi sederhana dari assembly.\n\nMateri Pembelajaran:\n1. Appearance & material.\n2. Exploded view.\n3. Animation & presentation file.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Simulasi dan Analisis (Stress Analysis)', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Simulasi dan Analisis (Stress Analysis)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu melakukan simulasi sederhana.\n- Peserta dapat menganalisis kekuatan desain.\n\nMateri Pembelajaran:\n1. Static stress analysis.\n2. Menentukan beban & tumpuan.\n3. Membaca hasil analisis.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Proyek Akhir & Review', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir & Review', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengintegrasikan seluruh kemampuan yang telah dipelajari.\n- Peserta dapat menyelesaikan proyek desain secara mandiri.\n\nMateri Pembelajaran:\n1. Pengerjaan proyek akhir (membuat part, assembly, drawing).\n2. Review materi keseluruhan. UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Laravel
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Laravel') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Pemrograman') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Laravel', 'Pemrograman', @cat_id, 'Pelatihan Program laravel yang disediakan oleh Elips Computer Academy memberikan materi terkait Web laravel. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami konsep MVC dan arsitektur Laravel.\n2. Menguasai routing, controller, view (Blade), serta pengelolaan database dengan migration & ORM.\n3. Membuat form input dengan validasi & proteksi keamanan.\n4. Menerapkan autentikasi & middleware untuk keamanan aplikasi.\n5. Membangun API sederhana untuk integrasi sistem.\n6. Melakukan testing dan deployment aplikasi Laravel.\n7. Menghasilkan mini project aplikasi web berbasis Laravel yang dapat dijalankan di server.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Laravel') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Laravel', 'Versi awal kurikulum Laravel.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Laravel & Instalasi', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Laravel & Instalasi', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep MVC, keunggulan Laravel & mampu melakukan instalasi.\n\nMateri Pembelajaran:\n1. Konsep MVC dalam framework.\n2. Instalasi Laravel via Composer.\n3. Struktur folder Laravel.\n4. Konfigurasi environment (.env).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Routing & Controller', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Routing & Controller', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat mengelola rute aplikasi dengan controller.\n\nMateri Pembelajaran:\n1. Routing dasar (GET, POST).\n2. Route parameter, group, dan alias.\n3. Membuat controller dan mengatur request/response.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Blade Template & View', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Blade Template & View', 'text', 'Sasaran Pembelajaran:\n- Membuat tampilan dinamis dengan Blade.\n\nMateri Pembelajaran:\n1. Blade template engine.\n2. Template inheritance (@extends, @yield, @section).\n3. Directive (@if, @foreach).\n4. Komponen Blade.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Database & Migration', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Database & Migration', 'text', 'Sasaran Pembelajaran:\n- Mengelola database melalui migration.\n\nMateri Pembelajaran:\n1. Konfigurasi database di.env.\n2. Migration untuk pembuatan tabel.\n3. Seeder & factory untuk data awal.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Eloquent ORM (Model & Relasi)', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Eloquent ORM (Model & Relasi)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menggunakan Eloquent ORM untuk manipulasi data dan Menggunakan model untuk CRUD dan relasi antar tabel.\n\nMateri Pembelajaran:\n1. Membuat model & query dasar (CRUD).\n2. Relasi One to One, One to Many, Many to Many.\n3. Eager loading.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Form Input & Validasi', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Form Input & Validasi', 'text', 'Sasaran Pembelajaran:\n- Membuat form input yang aman dan tervalidasi.\n\nMateri Pembelajaran:\n1. Membuat form input.\n2. CSRF Protection.\n3. Validasi form dengan Form Request.\n4. Custom validation rules.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Autentikasi & Middleware', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Autentikasi & Middleware', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami sistem login dan proteksi halaman.\n\nMateri Pembelajaran:\n1. Auth scaffolding Laravel.\n2. Login, register, logout.\n3. Middleware untuk proteksi route.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Testing & Deployment', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Testing & Deployment', 'text', 'Sasaran Pembelajaran:\n- Menguji aplikasi & men-deploy ke server.\n\nMateri Pembelajaran:\n1. Unit testing dengan PHPUnit.\n2. Fitur testing bawaan Laravel.\n3. Deployment ke hosting (CPanel/VPS).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: API dengan Laravel', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'API dengan Laravel', 'text', 'Sasaran Pembelajaran:\n- Membuat API sederhana berbasis Laravel.\n\nMateri Pembelajaran:\n1. Resource controller.\n2. JSON response & serialization.\n3. Autentikasi API (token).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: File Upload & Storage', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'File Upload & Storage', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat fitur upload file.\n\nMateri Pembelajaran:\n1. Form upload file.\n2. Menyimpan file ke storage.\n3. Menampilkan file di view. Final Project: Aplikasi manajemen data (Sistem manajemen produk, blog atau sistem kasir sederhana).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Microsoft Office Privat
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Microsoft Office Privat') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Perkantoran') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Microsoft Office Privat', 'Perkantoran', @cat_id, 'Pelatihan Program MICROSOFT OFFICE yang disediakan oleh Elips Computer Academy mencakup Microsoft Word, Microsoft Excel, dan Microsoft PowerPoint secara bertahap, mulai dari tingkat dasar hingga lanjutan. Pelatihan ini bertujuan meningkatkan kemampuan peserta dalam membuat dokumen profesional, mengolah serta menganalisis data, dan menyusun presentasi yang efektif. Pembelajaran dilakukan melalui teori, praktik langsung, studi kasus, latihan terstruktur, dan tugas mandiri. Materi disusun sesuai kebutuhan administrasi, pelaporan, pengolahan data, dan pekerjaan perkantoran.\n\nTujuan pembelajaran:\n1. Membuat dan mengelola dokumen Microsoft Word secara profesional.\n2. Menggunakan fitur lanjutan Word untuk menyusun laporan dan dokumen administrasi.\n3. Mengolah dan menganalisis data menggunakan formula serta fitur Microsoft Excel.\n4. Membuat laporan dan dashboard sederhana.\n5. Menyusun presentasi PowerPoint yang profesional dan informatif.\n6. Mengintegrasikan Word, Excel, dan PowerPoint untuk menyelesaikan pekerjaan perkantoran.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Microsoft Office Privat') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Microsoft Office Privat', 'Versi awal kurikulum Microsoft Office Privat.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Microsoft Word - Pengelolaan Dokumen Profesional', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Word - Pengelolaan Dokumen Profesional', 'text', 'Sasaran Pembelajaran:\n- Mampu menyusun dokumen dengan format dan struktur profesional.\n- Mampu mengelola dokumen panjang secara efisien.\n\nMateri Pembelajaran:\n1. Styles, Heading, dan Navigation Pane.\n2. Section Break dan Page Setup.\n3. Header, Footer, dan Page Number.\n4. Pengaturan paragraf, tab, dan format dokumen.\n5. Pengelolaan gambar dan objek.\n6. Penyusunan dokumen laporan profesional.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Microsoft Word - Laporan & Referensi', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Word - Laporan & Referensi', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat laporan terstruktur dengan elemen otomatis.\n- Mampu mengelola referensi dan tabel secara profesional.\n\nMateri Pembelajaran:\n1. Table of Contents dan Table of Figures.\n2. Caption dan Cross-reference.\n3. Footnote, Endnote, Bookmark, dan Hyperlink.\n4. Pembuatan dan pengaturan tabel kompleks.\n5. Penomoran otomatis.\n6. Penyusunan laporan profesional.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Microsoft Word - Mail Merge & Otomatisasi', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Word - Mail Merge & Otomatisasi', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat dokumen massal menggunakan sumber data.\n- Mampu mengotomatisasi pembuatan dokumen administrasi.\n\nMateri Pembelajaran:\n1. Mail Merge dan integrasi Word–Excel.\n2. Insert Merge Field dan pengaturan data.\n3. Filter dan Conditional Mail Merge.\n4. Surat, sertifikat, dan label massal.\n5. Pengaturan hasil Mail Merge.\n6. Studi kasus dokumen administrasi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Microsoft Excel - Formula & Pengolahan Data', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel - Formula & Pengolahan Data', 'text', 'Sasaran Pembelajaran:\n- Mampu mengolah data menggunakan formula dan fungsi.\n- Mampu menerapkan formula untuk kebutuhan pekerjaan.\n\nMateri Pembelajaran:\n1. Excel Table dan Structured Reference.\n2. Relative, Absolute, dan Mixed Reference.\n3. SUMIF, SUMIFS, COUNTIF, COUNTIFS.\n4. AVERAGEIF, AVERAGEIFS, dan fungsi pembulatan.\n5. Format angka, tanggal, mata uang, dan persentase.\n6. Kombinasi formula dalam studi kasus', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Microsoft Excel - Logika & Lookup', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel - Logika & Lookup', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat formula berdasarkan kondisi tertentu.\n- Mampu melakukan pencarian dan pengambilan data antar tabel.\n\nMateri Pembelajaran:\n1. IF, Nested IF, IFS, AND, OR, dan IFERROR.\n2. Fungsi teks: LEFT, MID, RIGHT, LEN, TRIM.\n3. CONCAT, TEXTJOIN, dan TEXT.\n4. VLOOKUP, HLOOKUP, INDEX, MATCH.\n5. XLOOKUP.\n6. Kombinasi fungsi Logika dan Lookup.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Microsoft Excel - Formula Lanjutan & Data Cleaning', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel - Formula Lanjutan & Data Cleaning', 'text', 'Sasaran Pembelajaran:\n- Mampu membersihkan dan mempersiapkan data.\n- Mampu menggunakan formula lanjutan untuk pengolahan data.\n\nMateri Pembelajaran:\n1. Data Cleaning dan Remove Duplicates.\n2. Text to Columns dan Flash Fill.\n3. Data Validation dan Conditional Formatting.\n4. Fungsi Date & Time.\n5. UNIQUE, SORT, FILTER, dan SEQUENCE.\n6. Transformasi data menggunakan formula.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Microsoft Excel - Pengolahan & Analisis Data', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel - Pengolahan & Analisis Data', 'text', 'Sasaran Pembelajaran:\n- Mampu mengolah dan mengelompokkan dataset.\n- Mampu melakukan analisis data menggunakan fitur Excel.\n\nMateri Pembelajaran:\n1. Sort, Advanced Filter, dan Subtotal.\n2. Grouping dan Outline.\n3. Conditional Formatting untuk analisis.\n4. Pivot Table tingkat menengah.\n5. Grouping dan Calculated Field.\n6. Studi kasus analisis data.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Microsoft Excel - Dashboard & Visualisasi Data', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel - Dashboard & Visualisasi Data', 'text', 'Sasaran Pembelajaran:\n- Mampu menyajikan hasil analisis dalam bentuk visual.\n- Mampu membuat dashboard data sederhana dan interaktif.\n\nMateri Pembelajaran:\n1. Pivot Chart, Slicer, dan Timeline.\n2. Chart dan Combo Chart.\n3. Dynamic Chart.\n4. KPI dan indikator performa.\n5. Penyusunan dashboard.\n6. Integrasi tabel, grafik, dan filter interaktif.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Microsoft PowerPoint - Presentasi Profesional', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft PowerPoint - Presentasi Profesional', 'text', 'Sasaran Pembelajaran:\n- Mampu menyusun presentasi dengan struktur dan desain profesional\n- Mampu menyajikan data secara visual dan informatif.\n\nMateri Pembelajaran:\n1. Prinsip desain dan struktur presentasi.\n2. Slide Master, Theme, dan Custom Layout.\n3. Typography dan visual hierarchy.\n4. Shapes, SmartArt, Icon, dan gambar.\n5. Integrasi tabel dan grafik Excel.\n6. Animation, Transition, dan navigasi slide.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Microsoft PowerPoint - Advanced Presentation & Project', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft PowerPoint - Advanced Presentation & Project', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat presentasi profesional secara mandiri.\n- Mampu mengintegrasikan Word, Excel, dan PowerPoint dalam project.\n\nMateri Pembelajaran:\n1. Advanced Slide Master dan Custom Layout.\n2. Advanced Animation dan Animation Pane.\n3. Morph Transition dan visual storytelling.\n4. Infografis dan penyajian data.\n5. Linking dan integrasi data Excel.\n6. Project akhir Microsoft Office.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Microsoft Office Reguler
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Microsoft Office Reguler') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Perkantoran') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Microsoft Office Reguler', 'Perkantoran', @cat_id, 'Pelatihan Microsoft Office yang disediakan oleh Elips Computer Academy memberikan materi terkait Microsoft Word, Microsoft Excel, dan Microsoft PowerPoint. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Menguasai dasar-dasar penggunaan Microsoft Word, Excel, dan PowerPoint untuk kebutuhan administrasi perkantoran.\n2. Membuat dokumen resmi (surat, laporan, form) dengan format profesional.\n3. Mengolah data sederhana menggunakan rumus, tabel, dan grafik di Excel.\n4. Membuat presentasi yang menarik, komunikatif, dan profesional dengan PowerPoint.\n5. Mengintegrasikan penggunaan Word, Excel, dan PowerPoint dalam pekerjaan administrasi perkantoran.', NULL, 'draft', 0, 0, '', NULL, 16, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Microsoft Office Reguler') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Microsoft Office Reguler', 'Versi awal kurikulum Microsoft Office Reguler.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Microsoft Word (bagian 1)', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Word (bagian 1)', 'text', 'Sasaran Pembelajaran:\n- Memahami operasi dasar Microsoft Word\n- Mengenal tools dasar Microsoft Word\n- Mengatur format, paragraf, dan halaman Microsoft Word\n\nMateri Pembelajaran:\n1. Penjelasan Operasi dan Tools Dasar Microsoft Word\n2. Memformat Teks/Font\n3. Setting Paragraf\n4. Bullet and Numbering, Multilevel List\n5. Find and Replace, GoTo', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Microsoft Word (bagian 2)', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Word (bagian 2)', 'text', 'Sasaran Pembelajaran:\n- Memahami fungsi setiap Toolbar pada Tab Insert\n- Mampu membuat dan mengatur tabel pada Microsoft Word\n\nMateri Pembelajaran:\n1. Columns dan Drop Cap\n2. Pembuatan dan Pengaturan Tabel\n3. WordArt, Shapes, SmartArt, dan Text Box', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Microsoft Word (bagian 3)', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Word (bagian 3)', 'text', 'Sasaran Pembelajaran:\n- Mampu mendesain halaman pada Microsoft Word\n- Mampu membuat dan mengatur Chart pada Microsoft Word\n- Mampu menggunakan Tab References\n\nMateri Pembelajaran:\n1. Membuat dan Mengatur Chart\n2. Header and Footer, Page Number\n3. Citations & BliBliography, Captions, Table of Contents\n4. Themes,Watermark, dan Page Borders Elips Academy | Sentuhan Pribadi, Layanan Profesional', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Microsoft Word (bagian 4)', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Word (bagian 4)', 'text', 'Sasaran Pembelajaran:\n- Memahami fungsi Tab Mailings pada Microsoft Word\n- Mampu mengatur Page Setup\n\nMateri Pembelajaran:\n1. Membuat dan Mengatur Mailings (Letter dan Envelopes)\n2. Mengatur Paper Size, Margins, Orientation di Page Setup', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Microsoft Excel (bagian 1)', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel (bagian 1)', 'text', 'Sasaran Pembelajaran:\n- Memahami operasi dan tools dasar Microsoft Excel\n- Mengatur halaman pada Microsoft Excel\n- Memahami Arimatika Dasar Microsoft Excel\n- Memahami Penggunaan Rumus Dasar Microsoft Excel\n\nMateri Pembelajaran:\n1. Penjelasan Operasi dan Tools Dasar Microsoft Excel\n2. Arimatika Dasar Excel\n3. Rumus Dasar: SUM (SUM, SUMIF, SUMIFS), COUNT (COUNT, COUNTA, COUNTBLANK, COUNTIF, COUNTIFS), MAX and MIN, AVERAGE (AVERAGE, AVERAGEA, AVERAGEIF)\n4. Mengunci Cell/Range (Sel Absolute)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Microsoft Excel (bagian 2)', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel (bagian 2)', 'text', 'Sasaran Pembelajaran:\n- Memahami penggunaan Fungsi Teks dan Fungsi Logika\n\nMateri Pembelajaran:\n1. Fungsi Teks: LEFT, MID, RIGHT\n2. Fungsi Logical: IF(IF Tunggal, IF Bertingkat), IFS, AND, OR\n3. Kombinasi Fungsi Teks dan Logikal', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Microsoft Excel (bagian 3)', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel (bagian 3)', 'text', 'Sasaran Pembelajaran:\n- Memahami penggunaan Fungsi Lookup and References\n\nMateri Pembelajaran:\n1. Function Lookup: HLOOKUP, VLOOKUP\n2. Kombinasi Fungsi Lookup dan Teks\n3. Kombinasi Fungsi Lookup dan Logikal', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Microsoft Excel (bagian 4)', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel (bagian 4)', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat dan mengatur Chart pada Microsoft Excel\n- Mampu mengelola data\n\nMateri Pembelajaran:\n1. Membuat dan Mengatur Chart.\n2. Mampu menerapkan Paste Spesial, Sort and Filter, Freeze Panes dan Split\n3. Membuat dan Mengatur SubTotal.\n4. Paste Link: Microsoft Excel ke Word dan PowerPoint', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Microsoft Excel (bagian 5)', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel (bagian 5)', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat nama range\n- Mampu penggunaan Fungsi Teks\n- Mampu membagi data per kolom\n\nMateri Pembelajaran:\n1. Fungsi Teks: UPPER, LOWER, PROPER, TRIM\n2. Penggabungkan kata: CONCAT / CONCATENATE dan AMPERSAND\n3. Text to Columns dan Sparklines\n4. Define Name', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Microsoft Excel (bagian 6)', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel (bagian 6)', 'text', 'Sasaran Pembelajaran:\n- Mampu menggunakan Conditional Formatting\n- Memahami kode error di Microsoft Excel\n\nMateri Pembelajaran:\n1. Conditional Formatting\n2. Mengenal kode Error\n3. Fungsi IFERROR', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 11
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 11: Microsoft Excel (bagian 7)', '', 11, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel (bagian 7)', 'text', 'Sasaran Pembelajaran:\n- Mampu menggunakan kombinasi rumus\n- Mampu menggunakan rumus beda file Elips Academy | Sentuhan Pribadi, Layanan Profesional\n\nMateri Pembelajaran:\n1. Kombinasi Fungsi SUM dengan SUMIF\n2. Rumus beda file', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 12
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 12: Microsoft Excel (bagian 8)', '', 12, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel (bagian 8)', 'text', 'Sasaran Pembelajaran:\n- Mampu menggunakan Fungsi Date & Time\n\nMateri Pembelajaran:\n1. Fungsi Date: TODAY, NOW, DATE, DAY, MONTH, YEAR, DAYS, DAYS360, NETWORKDAYS, WORKDAY, DATEDIF\n2. Fungsi Time: TIME, HOUR, MINUTES, SECOND', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 13
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 13: Microsoft Excel (bagian 9)', '', 13, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Excel (bagian 9)', 'text', 'Sasaran Pembelajaran:\n- Mampu menggunakan Data Validation\n- Mampu menggunakan Data Pivot\n- Mampu mengatur Page Setup\n\nMateri Pembelajaran:\n1. Data Validation\n2. Pivot Tabel dan Pivot Chart\n3. Slincer dan Timeline\n4. Page Setup', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 14
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 14: Microsoft Power Point (bagian 1)', '', 14, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Power Point (bagian 1)', 'text', 'Sasaran Pembelajaran:\n- Memahami operasi dan tools dasar Microsoft PowerPoint\n- Mampu mengatur format, paragraf, dan slide Microsoft PowerPoint\n- Mampu memahami fungsi setiap Toolbar pada Tab Insert 1\n\nMateri Pembelajaran:\n1. Penjelasan Operasi dan Tools Dasar Microsoft Powerpoint\n2. Slide Layout, Themes, dan Format Background\n3. Insert Content: Tables, Chart, SmarArt, Images, Ilustrations. dan Text', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 15
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 15: Microsoft Power Point (bagian 2)', '', 15, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Power Point (bagian 2)', 'text', 'Sasaran Pembelajaran:\n- Mampu memahami fungsi setiap Toolbar pada Tab Insert 2\n- Mampu menambahkan Efek Transisi Slide\n- Mampu menambahkan Efek Animation pada Objek presentasi\n\nMateri Pembelajaran:\n1. Insert Link: Hyperlinks dan Action\n2. Insert Media: Video Dan Audio\n3. Add dan Advance Animation\n4. Timing Animation', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 16
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 16: Microsoft Power Point (bagian 3)', '', 16, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Microsoft Power Point (bagian 3)', 'text', 'Sasaran Pembelajaran:\n- Mampu mengatur Slide Size\n- Mampu menggunakan Slide Master\n\nMateri Pembelajaran:\n1. Slide Size\n2. Slide Master Elips Academy | Sentuhan Pribadi, Layanan Profesional', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Microsoft Project
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Microsoft Project') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Perkantoran') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Microsoft Project', 'Perkantoran', @cat_id, 'Pelatihan MICROSOFT PROJECT yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Menggunakan Microsoft Project sebagai alat bantu perencanaan, penjadwalan, penganggaran, dan pengendalian proyek.\n2. Mengelola proyek secara efektif mulai dari tahap perencanaan hingga pelaporan hasil.\n3. Membuat laporan proyek profesional yang dapat digunakan untuk pengambilan keputusan di lingkungan kerja.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Microsoft Project') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Microsoft Project', 'Versi awal kurikulum Microsoft Project.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Microsoft Project dan Konsep Dasar', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Microsoft Project dan Konsep Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami peran MS Project dan navigasi awal\n\nMateri Pembelajaran:\n1. Konsep manajemen proyek (scope, time, cost)\n2. Fungsi Microsoft Project dalam perusahaan\n3. Mengenal tampilan antarmuka (menu, ribbon, view, Gantt chart)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Membuat Project Baru & Mengatur Kalender Proyek', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Project Baru & Mengatur Kalender Proyek', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat membuat file proyek dan menyesuaikan waktu kerja sesuai kebutuhan perusahaan\n\nMateri Pembelajaran:\n1. Membuat project baru\n2. Menentukan tanggal mulai & selesai proyek\n3. Mengatur hari kerja, jam kerja, libur nasional (Project Calendar)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Membuat Daftar Tugas (Task List)', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Daftar Tugas (Task List)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menyusun daftar aktivitas proyek dengan struktur yang benar\n\nMateri Pembelajaran:\n1. Membuat daftar kegiatan (task)\n2. Durasi dan satuan waktu\n3. Membuat hierarchy (summary task, sub-task, milestone)\n4. Tips penyusunan WBS (Work Breakdown Structure)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Mengatur Hubungan antar Tugas (Dependencies &', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Mengatur Hubungan antar Tugas (Dependencies &', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami hubungan antar tugas dan dampaknya pada jadwal\n\nMateri Pembelajaran:\n1. Jenis hubungan tugas: Finish to Start, Start to Start, Finish to Finish, Start to Finish\n2. Lag & lead time\n3. Constraint dan deadline', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Menambahkan & Mengelola Resource (Sumber Daya)', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Menambahkan & Mengelola Resource (Sumber Daya)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menambah dan mengatur sumber daya proyek\n\nMateri Pembelajaran:\n1. Jenis resource: Work, Material, Cost\n2. Membuat daftar resource (Resource Sheet)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Mengelola Biaya Proyek (Cost Management)', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Mengelola Biaya Proyek (Cost Management)', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami cara menghitung biaya proyek secara otomatis\n\nMateri Pembelajaran:\n1. Menentukan rate tenaga kerja, biaya material, dan biaya tetap\n2. Melihat total biaya proyek\n3. Mengidentifikasi kelebihan biaya (cost overrun)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Membuat Baseline dan Menyusun Jadwal Akhir', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Baseline dan Menyusun Jadwal Akhir', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat membuat baseline untuk perbandingan antara rencana dan realisasi\n\nMateri Pembelajaran:\n1. Membuat baseline proyek (rencana awal)\n2. Menampilkan Gantt Chart dan Timeline\n3. Menggunakan Network Diagram', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Update Progress & Tracking Proyek', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Update Progress & Tracking Proyek', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu melakukan monitoring proyek dan membuat update data aktual\n\nMateri Pembelajaran:\n1. Input progress (persentase pekerjaan)\n2. Update start/finish date aktual\n3. Menampilkan perbedaan antara rencana & realisasi\n4. Menganalisis proyek tertunda atau lebih cepat', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Membuat Laporan & Visualisasi Proyek', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Laporan & Visualisasi Proyek', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat membuat laporan proyek yang profesional\n\nMateri Pembelajaran:\n1. Membuat laporan status proyek (Task, Cost, Resource Report)\n2. Grafik kemajuan proyek\n3. Ekspor laporan ke Excel / PDF / PowerPoint', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Studi Kasus & Evaluasi Proyek Akhir', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Studi Kasus & Evaluasi Proyek Akhir', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengaplikasikan seluruh konsep MS Project secara menyeluruh\n\nMateri Pembelajaran:\n1. Penerapan semua materi sebelumnya dalam satu studi kasus proyek lengkap (misal: pembangunan kantor / peluncuran produk)\n2. Review & evaluasi hasil proyek', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: MYOB Accounting
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('MYOB Accounting') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Akuntansi & Keuangan') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'MYOB Accounting', 'Akuntansi & Keuangan', @cat_id, 'Pelatihan ini dirancang khusus untuk memberikan pemahaman mendalam mengenai aplikasi MYOB Accounting. Materi akan disampaikan langsung oleh tentor berpengalaman dan ahli di bidangnya, sehingga peserta dapat belajar secara sistematis dan terarah. Peserta juga akan mendapatkan pengalaman praktik langsung serta tugas rumah (project assignment) untuk menguji dan memperdalam pemahaman. Dengan metode ini, peserta tidak hanya menguasai konsep dasar akuntansi dan pembukuan, tetapi juga mampu menerapkannya dalam pengelolaan data keuangan, pembuatan jurnal transaksi, manajemen persediaan, penggajian, hingga penyusunan laporan keuangan dengan MYOB yang siap digunakan pada kebutuhan bisnis maupun dunia industri.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar MYOB: Mengenal antarmuka, menu utama, serta konsep dasar akuntansi yang diterapkan dalam software MYOB.\n2. Menguasai Fitur dan Tools MYOB: Menggunakan menu dan perintah untuk mencatat transaksi penjualan, pembelian, kas/bank, persediaan, serta penggajian secara benar.\n3. Menerapkan Proses Pembukuan dengan MYOB: Mengelola alur kerja mulai dari set up awal perusahaan, entri transaksi harian, hingga pembuatan laporan keuangan.\n4. Membangun Laporan Keuangan Lengkap: Menghasilkan laporan seperti Buku Besar, Neraca, Laba Rugi, Arus Kas, serta laporan manajemen lain yang siap digunakan dalam dunia bisnis maupun industri.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('MYOB Accounting') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - MYOB Accounting', 'Versi awal kurikulum MYOB Accounting.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan MYOB & Antarmuka', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan MYOB & Antarmuka', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami cara kerja MYOB dan ruang lingkupnya.\n- Peserta mengenali antarmuka dan modul-modul utama.\n\nMateri Pembelajaran:\n1. Pengenalan software MYOB\n2. Modul-modul utama (Banking, Sales, Purchase, Inventory, Payroll)\n3. Setting date & informasi umum perusahaan', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Setup Data Awal Perusahaan', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Setup Data Awal Perusahaan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat file data baru perusahaan.\n- Peserta dapat mengaktifkan data akuntansi awal.\n\nMateri Pembelajaran:\n1. Proses setup data perusahaan\n2. Wizard pembuatan file baru\n3. Aktivasi data akuntansi', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Pembuatan Chart of Account', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pembuatan Chart of Account', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat, mengedit, dan menghapus akun.\n- Peserta memahami penyusunan daftar akun sesuai kebutuhan perusahaan.\n\nMateri Pembelajaran:\n1. Pembuatan rekening baru\n2. Modifikasi dan pengaturan level akun\n3. Menyusun bagan akun (Chart of Account)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Pengaturan Linked Account', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengaturan Linked Account', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep Linked Account.\n- Peserta mampu mengatur akun terkait untuk bank, sales, dan purchase.\n\nMateri Pembelajaran:\n1. Pengertian Linked Account\n2. Setting Linked Accounts (Bank, Sales, Purchase)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Backup & Restore Data', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Backup & Restore Data', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat file backup data perusahaan.\n- Peserta dapat melakukan restore data dengan benar.\n\nMateri Pembelajaran:\n1. Proses backup file data MYOB\n2. Prosedur restore data', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Setting Tax Code', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Setting Tax Code', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat, mengedit, dan menghapus kode pajak.\n- Peserta dapat menghubungkan tax code dengan akun tertentu.\n\nMateri Pembelajaran:\n1. Proses pembuatan tax code\n2. Modifikasi dan penghapusan kode pajak\n3. Linked Tax Accoun', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Pembuatan Buku Pembantu', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pembuatan Buku Pembantu', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat kartu pelanggan, pemasok, dan persediaan.\n- Peserta memahami pengaturan termin pembayaran.\n\nMateri Pembelajaran:\n1. Setting default termin pembayaran\n2. Membuat kartu pelanggan & pemasok\n3. Membuat kartu persediaan (inventory items)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Entri Saldo Awal', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Entri Saldo Awal', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengisi saldo awal akun dan buku pembantu.\n- Peserta dapat melakukan koreksi entri jika terdapat kesalahan.\n\nMateri Pembelajaran:\n1. Prosedur input saldo awal akun\n2. Pengisian saldo awal piutang, hutang, dan persediaan\n3. Koreksi kesalahan input', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Entri Transaksi Perusahaan', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Entri Transaksi Perusahaan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mencatat transaksi perusahaan sesuai modul.\n- Peserta memahami prosedur pencatatan penjualan, pembelian, kas, dan persediaan.\n\nMateri Pembelajaran:\n1. Data transaksi perusahaan\n2. Entri transaksi penjualan & pembelian\n3. Entri transaksi kas/bank\n4. Entri transaksi persediaa', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Rekonsiliasi & Laporan Keuangan', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Rekonsiliasi & Laporan Keuangan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu melakukan rekonsiliasi bank.\n- Peserta dapat membuat laporan keuangan dan menutup periode akuntansi.\n\nMateri Pembelajaran:\n1. Proses rekonsiliasi bank\n2. Pembuatan laporan (Laba Rugi, Neraca, Arus Kas, Buku Besar)\n3. Prosedur tutup buku dan set periode berikutnya UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Perpajakan
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Perpajakan') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Akuntansi & Keuangan') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Perpajakan', 'Akuntansi & Keuangan', @cat_id, 'Pelatihan Program PERPAJAKAN yang disediakan oleh Elips Computer Academy memberikan materi terkait PAJAK. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami konsep Building Information Modeling (BIM)\n2. Mengoperasikan antarmuka Revit Structure dengan benar\n3. Membangun model elemen struktural\n4. Memodelkan tulangan beton bertulang (rebar modeling)\n5. Menyiapkan model analitis untuk kebutuhan analisis struktural dengan mengatur boundary conditions serta ekspor ke perangkat analisis eksternal.\n6. Melakukan modifikasi dan koordinasi model agar sesuai dengan integrasi lintas (arsitektur, MEP).\n7. Menghasilkan dokumen teknis berupa gambar kerja, detail, schedules (tabel material), serta lembar kerja (sheet) sesuai kebutuhan proyek.\n8. Membuat visualisasi 3D dan rendering\n9. Meningkatkan keterampilan profesional dalam pemodelan struktur berbasis BIM, sehingga siap diterapkan di dunia kerja konstruksi maupun konsultansi teknik.', NULL, 'draft', 0, 0, '', NULL, 15, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Perpajakan') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Perpajakan', 'Versi awal kurikulum Perpajakan.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengantar Perpajakan & Dasar Hukum', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengantar Perpajakan & Dasar Hukum', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep dasar pajak, fungsi, sistem pemungutan, dan dasar hukum.\n\nMateri Pembelajaran:\n1. Definisi pajak\n2. sistem pemungutan pajak di Indonesia\n3. UU KUP, UU PPh, UU PPN.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: PPh Pasal 21 (Pajak atas Penghasilan Karyawan)', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'PPh Pasal 21 (Pajak atas Penghasilan Karyawan)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menghitung PPh 21 karyawan tetap maupun tidak tetap.\n\nMateri Pembelajaran:\n1. Mekanisme potong-setor-lapor, PTKP, tarif progresif\n2. Studi kasus perhitungan PPh 21 bulanan dan tahunan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: PPh Pasal 22 (Impor & Perdagangan Tertentu)', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'PPh Pasal 22 (Impor & Perdagangan Tertentu)', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami mekanisme pemungutan PPh 22.\n\nMateri Pembelajaran:\n1. Subjek & objek PPh 22.\n2. Transaksi impor, pembelian barang oleh pemerintah, perhitungan kasus nyata.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: PPh Pasal 15 (Pajak Penghasilan Usaha Tertentu)', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'PPh Pasal 15 (Pajak Penghasilan Usaha Tertentu)', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami perhitungan PPh final untuk bidang usaha khusus.\n\nMateri Pembelajaran:\n1. PPh 15 atas pelayaran, penerbangan, asuransi luar negeri, dan usaha konstruksi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: PPh Pasal 23 (Pajak atas Dividen, Royalti, Bunga, Jasa)', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'PPh Pasal 23 (Pajak atas Dividen, Royalti, Bunga, Jasa)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menghitung dan membuat bukti potong PPh 23.\n\nMateri Pembelajaran:\n1. Objek PPh 23, tarif pajak, pengecualian, studi kasus jasa konsultan & dividen.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: PPh Pasal 24 (Kredit Pajak Luar Negeri)', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'PPh Pasal 24 (Kredit Pajak Luar Negeri)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menghitung kredit pajak luar negeri untuk menghindari pajak berganda.\n\nMateri Pembelajaran:\n1. Tax treaty, contoh kasus Wajib Pajak dalam negeri yang memiliki penghasilan luar negeri.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: PPh Pasal 26 (Pajak atas Wajib Pajak Luar Negeri)', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'PPh Pasal 26 (Pajak atas Wajib Pajak Luar Negeri)', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami pemotongan PPh 26 untuk subjek luar negeri.\n\nMateri Pembelajaran:\n1. Tarif PPh 26, penghasilan yang dipotong, contoh kasus pembayaran royalti, bunga, dividen ke luar negeri', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: PPh Final Pasal 4 Ayat (2)', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'PPh Final Pasal 4 Ayat (2)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menghitung PPh Final atas penghasilan tertentu.\n\nMateri Pembelajaran:\n1. PPh final sewa tanah/bangunan, penjualan saham, UMKM (PP 23/2018).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Rekonsiliasi Pajak Penghasilan', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Rekonsiliasi Pajak Penghasilan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menyusun rekonsiliasi fiskal antara laporan komersial dan laporan pajak.\n\nMateri Pembelajaran:\n1. Koreksi fiskal positif & negatif, perbedaan temporer dan permanen, studi kasus laporan keuangan', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Pajak Pertambahan Nilai (PPN)', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pajak Pertambahan Nilai (PPN)', 'text', 'Sasaran Pembelajaran:\n- Memahami konsep PPN dan cara perhitungannya.\n\nMateri Pembelajaran:\n1. PKP, objek PPN, DPP, tarif PPN 11%, mekanisme faktur pajak.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 11
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 11: Pajak Penjualan Barang Mewah (PPnBM)', '', 11, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pajak Penjualan Barang Mewah (PPnBM)', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami ketentuan PPnBM.\n\nMateri Pembelajaran:\n1. Objek PPnBM, tarif, mekanisme pungutan, contoh: kasus mobil & barang mewah.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 12
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 12: Bukti Pemotongan & Pemungutan Pajak (Formulir 1721)', '', 12, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Bukti Pemotongan & Pemungutan Pajak (Formulir 1721)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengisi dan membuat bukti potong pajak.\n\nMateri Pembelajaran:\n1. Formulir 1721-A1, 1721-A2, 1721-VI.\n2. Prosedur pemotongan PPh 21/23.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 13
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 13: Pengisian SPT Tahunan Orang Pribadi (1770 I, II, III, IV)', '', 13, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengisian SPT Tahunan Orang Pribadi (1770 I, II, III, IV)', 'text', 'Sasaran Pembelajaran:\n- Mampu mengisi SPT Tahunan OP dengan benar.\n\nMateri Pembelajaran:\n1. Studi kasus SPT 1770 (usaha), 1770S (pegawai), 1770SS (penghasilan tunggal), e-Filing.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 14
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 14: Pengisian SPT Tahunan Badan (Formulir 1771)', '', 14, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengisian SPT Tahunan Badan (Formulir 1771)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengisi dan melaporkan SPT Badan.\n\nMateri Pembelajaran:\n1. Formulir 1771, lampiran laporan keuangan fiskal, koreksi fiskal, e-Filing SPT Badan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 15
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 15: Simulasi Project Akhir Perpajakan', '', 15, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Simulasi Project Akhir Perpajakan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu memahami seluruh materi kursus.\n\nMateri Pembelajaran:\n1. Simulasi perhitungan PPh 21, 23, 26, dan PPh Final.\n2. Rekonsiliasi fiskal laporan keuangan.\n3. Pengisian SPT Tahunan OP & Badan.\n4. Pembuatan bukti potong & faktur pajak.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: RAB (Rencana Anggaran Biaya)
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('RAB (Rencana Anggaran Biaya)') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Akuntansi & Keuangan') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'RAB (Rencana Anggaran Biaya)', 'Akuntansi & Keuangan', @cat_id, 'Pelatihan Program RAB yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami konsep dasar RAB, fungsi, serta komponen penyusunnya.\n2. Menyusun Analisa Harga Satuan Pekerjaan (AHSP) untuk pekerjaan konstruksi.\n3. Menghitung volume pekerjaan dari gambar kerja sederhana.\n4. Membuat RAB parsial (pekerjaan tertentu) hingga RAB lengkap bangunan sederhana.\n5. Menyajikan RAB dalam format profesional (Excel / software estimasi biaya).', NULL, 'draft', 0, 0, '', NULL, 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('RAB (Rencana Anggaran Biaya)') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - RAB (Rencana Anggaran Biaya)', 'Versi awal kurikulum RAB (Rencana Anggaran Biaya).', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan RAB dan Dasar-dasarnya', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan RAB dan Dasar-dasarnya', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menjelaskan fungsi RAB, mengenali komponen biaya, serta membaca dokumen pendukung RAB (gambar kerja, RKS, AHSP).\n\nMateri Pembelajaran:\n1. Definisi & fungsi RAB\n2. Komponen RAB (tenaga kerja, material, peralatan, overhead, keuntungan)\n3. Dokumen pendukung RAB (Gambar Kerja, RKS, Analisa Harga Satuan Pekerjaan)\n\nLatihan dan Praktik:\n1. Mengidentifikasi komponen biaya dari sebuah kasus sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Analisa Harga Satuan Pekerjaan (AHSP)', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Analisa Harga Satuan Pekerjaan (AHSP)', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat menghitung kebutuhan material, tenaga kerja, dan peralatan untuk pekerjaan sederhana serta menyusun format AHSP.\n\nMateri Pembelajaran:\n1. Konsep AHSP\n2. Rumus & format AHSP\n3. Studi kasus pekerjaan pasangan bata\n\nLatihan dan Praktik:\n1. Hasil latihan AHSP individu', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Menyusun RAB Sederhana', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Menyusun RAB Sederhana', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat RAB pekerjaan tertentu (contoh: pondasi, pasangan bata) berdasarkan volume dan AHSP.\n\nMateri Pembelajaran:\n1. Struktur tabel RAB\n2. Langkah penyusunan RAB berdasarkan volume & AHSP\n3. Studi kasus pekerjaan pondasi rumah\n\nLatihan dan Praktik:\n1. Membuat RAB pondasi lengkap', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: RAB Lengkap Satu Unit Bangunan', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'RAB Lengkap Satu Unit Bangunan', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat mengintegrasikan beberapa pekerjaan ke dalam satu dokumen RAB lengkap untuk rumah sederhana.\n\nMateri Pembelajaran:\n1. RAB pekerjaan struktur, arsitektur, MEP (dasar)\n2. Integrasi beberapa pekerjaan ke dalam satu RAB\n3. Format laporan RAB\n\nLatihan dan Praktik:\n1. Membuat draft RAB rumah sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Studi Kasus & Presentasi RAB', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Studi Kasus & Presentasi RAB', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menyusun RAB lengkap dari studi kasus nyata dan mempresentasikan hasil perhitungan dengan baik.\n\nMateri Pembelajaran:\n1. Studi kasus proyek nyata (misal: rumah 36/72)\n2. Presentasi & pembahasan hasil RAB\n3. Evaluasi keseluruhan pembelajaran\n\nLatihan dan Praktik:\n1. Penilaian hasil RAB (ketepatan, kerapian, kelengkapan)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Revit Arsitektur
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Revit Arsitektur') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Revit Arsitektur', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program REVIT ARSITEKTUR yang disediakan oleh Elips Computer Academy memberikan materi terkait REVIT. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami konsep Building Information Modeling (BIM)\n2. Mengoperasikan antarmuka Revit Arsitektur dengan lancar, termasuk navigasi, pengaturan tampilan, dan manajemen proyek.\n3. Membangun model arsitektur 3D secara bertahap\n4. Menambahkan detail informasi desain dengan dimensi, anotasi, simbol, dan tag objek secara profesional.\n5. Menyusun laporan kuantitas otomatis (Schedule & Quantity Takeoff).\n6. Menyusun gambar kerja lengkap dengan standar arsitektur.\n7. Membuat presentasi visual proyek melalui rendering sederhana.\n8. Mengintegrasikan elemen desain dalam satu model BIM.\n9. Menghasilkan model arsitektur yang efisien, informatif, dan dapat dipakai dalam praktik nyata', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Revit Arsitektur') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Revit Arsitektur', 'Versi awal kurikulum Revit Arsitektur.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan BIM & Antarmuka Revit', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan BIM & Antarmuka Revit', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep dasar BIM dan mengenali antarmuka Revit Architecture.\n\nMateri Pembelajaran:\n1. Konsep BIM vs CAD.\n2. Area kerja Revit (Menu, Toolbar, Design Bar, Project Browser, View Control).\n3. Navigasi view: zoom, pan, orbit, shading, shadow.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Membuat Level & Grid Proyek', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Level & Grid Proyek', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat level (lantai) dan grid sebagai dasar modeling arsitektur.\n\nMateri Pembelajaran:\n1. Membuat level (lantai dasar, lantai atas, atap).\n2. Membuat grid untuk sumbu bangunan.\n3. Pengaturan properti level dan grid.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Membuat Dinding Eksterior & Interior', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Dinding Eksterior & Interior', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu memodelkan dinding sesuai standar arsitektur.\n\nMateri Pembelajaran:\n1. Perintah Wall (Basic Wall, Generic Wall, Curtain Wall).\n2. Properti dinding (tinggi, ketebalan, material).\n3. Modifikasi dinding eksterior dan interior.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Meletakkan Pintu dan Jendela', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Meletakkan Pintu dan Jendela', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menambahkan pintu dan jendela sesuai kebutuhan desain.\n\nMateri Pembelajaran:\n1. Menambahkan Door dan Window.\n2. Mengatur tipe, ukuran, dan posisi.\n3. Load family pintu/jendela tambahan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Membuat Lantai dan Atap', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Lantai dan Atap', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat lantai dan atap dengan metode sketch.\n\nMateri Pembelajaran:\n1. Membuat lantai dasar & lantai 2.\n2. Membuat atap datar (flat roof) dan atap miring (slope roof).\n3. Modifikasi profil atap.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Membuat Tangga, Railing, dan Ceiling', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Tangga, Railing, dan Ceiling', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat elemen sirkulasi vertikal dan plafon bangunan.\n\nMateri Pembelajaran:\n1. Membuat tangga (Stair) otomatis dan manual.\n2. Membuat railing (Railing) dan modifikasinya.\n3. Membuat plafon (Ceiling).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Membuat Lansekap dan Site (Toposurface)', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Lansekap dan Site (Toposurface)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat lingkungan (site) bangunan.\n\nMateri Pembelajaran:\n1. Membuat Toposurface.\n2. Membuat lantai site, taman, dan jalan masuk.\n3. Menggunakan component (pohon, mobil, dll).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Dimensi, Anotasi, dan Tag', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dimensi, Anotasi, dan Tag', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu memberikan keterangan teknis pada gambar\n\nMateri Pembelajaran:\n1. Memberikan dimensi (horizontal, vertikal, jarak).\n2. Menambahkan teks dan simbol.\n3. Tag pintu, jendela, dan ruangan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Membuat Schedule dan Laporan Kuantitas', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Schedule dan Laporan Kuantitas', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menghasilkan laporan kuantitas bangunan secara otomatis.\n\nMateri Pembelajaran:\n1. Membuat Room Schedule (nama & luas ruang).\n2. Membuat Door & Window Schedule.\n3. Ekspor data ke Excel.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Presentasi & Cetak Gambar', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Presentasi & Cetak Gambar', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menyiapkan gambar kerja dan presentasi.\n\nMateri Pembelajaran:\n1. Membuat sheet gambar (denah, tampak, potongan).\n2. Menambahkan title block dan informasi proyek.\n3. Rendering sederhana untuk presentasi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Revit MEP
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Revit MEP') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Revit MEP', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program REVIT MEP yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami workflow BIM berbasis Revit untuk sistem MEP.\n2. Mampu membuat, mengedit, dan mengelola model MEP secara mandiri.\n3. Mampu menganalisis, mendeteksi, serta menyelesaikan konflik antar sistem MEP.\n4. Mampu menghasilkan output berupa shop drawing, schedule, dan laporan MEP.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Revit MEP') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Revit MEP', 'Versi awal kurikulum Revit MEP.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan BIM & Revit MEP', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan BIM & Revit MEP', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep BIM dan mengenali antarmuka Revit MEP.\n\nMateri Pembelajaran:\n1. Konsep BIM & kelebihan dibanding CAD\n2. Lingkup kerja Revit MEP (HVAC, plumbing, elektrikal)\n3. Navigasi antarmuka: project browser, properties, ribbon, view control\n4. Pengenalan project template MEP', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Project Setup', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Project Setup', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat membuat file proyek baru dengan setting dasar.\n\nMateri Pembelajaran:\n1. Membuat project baru dari template\n2. Setting unit (panjang, area, volume, dll.)\n3. Membuat level (lantai bangunan)\n4. Membuat grid (sumbu bangunan)\n5. Link file arsitektur/struktur', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: HVAC Dasar', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'HVAC Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal dasar sistem mekanikal HVAC.\n\nMateri Pembelajaran:\n1. Komponen HVAC: air terminal, diffuser, AHU\n2. Membuat duct system (supply & return)\n3. Pengaturan duct size otomatis & manual', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: HVAC Lanjutan', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'HVAC Lanjutan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat sistem ducting lanjutan.\n\nMateri Pembelajaran:\n1. Routing ductwork (horizontal & vertikal)\n2. Menambahkan fitting (elbow, transition)\n3. Memberi insulation\n4. Menambahkan tag untuk duct & air terminal', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Plumbing Dasar', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Plumbing Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal sistem plumbing.\n\nMateri Pembelajaran:\n1. Plumbing fixture (toilet, sink, shower, dll.)\n2. Membuat pipa air bersih & air kotor\n3. Menambahkan koneksi plumbing ke fixture', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Plumbing Lanjutan', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Plumbing Lanjutan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat jaringan plumbing lengkap.\n\nMateri Pembelajaran:\n1. Routing pipa dengan slope\n2. Menambahkan valve, pump, dan fitting\n3. Analisis sederhana aliran fluida', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Elektrikal Dasar', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Elektrikal Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal sistem elektrikal.\n\nMateri Pembelajaran:\n1. Menambahkan panel listrik\n2. Peralatan penerangan (lampu) & power (outlet)\n3. Membuat kabel tray dan conduit', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Elektrikal Lanjutan', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Elektrikal Lanjutan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat distribusi daya listrik.\n\nMateri Pembelajaran:\n1. Membuat circuiting & koneksi panel\n2. Distribusi daya & sistem penerangan\n3. Analisis beban listrik sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Koordinasi & Clash Detection', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Koordinasi & Clash Detection', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu melakukan koordinasi antar sistem MEP.\n\nMateri Pembelajaran:\n1. Menggabungkan model HVAC, plumbing, dan elektrikal\n2. Menggunakan clash detection tool\n3. Penyelesaian konflik model', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Dokumentasi & Output', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dokumentasi & Output', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menghasilkan dokumen kerja dari model MEP.\n\nMateri Pembelajaran:\n1. Membuat sheet (layout gambar)\n2. Membuat schedule & legend\n3. Export shop drawing ke CAD/PDF', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Revit Structure
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Revit Structure') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Revit Structure', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program REVIT STRUCTURE yang disediakan oleh Elips Computer Academy memberikan materi terkait REVIT STRUCTURE. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami konsep Building Information Modeling (BIM)\n2. Mengoperasikan antarmuka Revit Structure dengan benar\n3. Membangun model elemen struktural\n4. Memodelkan tulangan beton bertulang (rebar modeling)\n5. Menyiapkan model analitis untuk kebutuhan analisis struktural dengan mengatur boundary conditions serta ekspor ke perangkat analisis eksternal.\n6. Melakukan modifikasi dan koordinasi model agar sesuai dengan integrasi lintas (arsitektur, MEP).\n7. Menghasilkan dokumen teknis berupa gambar kerja, detail, schedules (tabel material), serta lembar kerja (sheet) sesuai kebutuhan proyek.\n8. Membuat visualisasi 3D dan rendering\n9. Meningkatkan keterampilan profesional dalam pemodelan struktur berbasis BIM.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Revit Structure') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Revit Structure', 'Versi awal kurikulum Revit Structure.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan BIM dan Antarmuka Revit Structure', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan BIM dan Antarmuka Revit Structure', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep BIM serta mengenal antarmuka kerja Revit Structure.\n\nMateri Pembelajaran:\n1. Konsep Building Information Modeling (BIM) dan peran Revit Structure.\n2. Pengenalan workspace dan elemen dasar Revit.\n3. Pengaturan unit, level, dan grid sebagai kerangka dasar model struktur.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Pemodelan Elemen Struktural Dasar (Kolom & Balok)', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pemodelan Elemen Struktural Dasar (Kolom & Balok)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat elemen kolom dan balok sesuai standar.\n\nMateri Pembelajaran:\n1. Membuat dan mengatur kolom struktural.\n2. Membuat balok struktural dan memahami koneksi balok- kolom.\n3. Family kolom dan balok standar SNI/AISC.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Pemodelan Lantai dan Dinding Struktural', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pemodelan Lantai dan Dinding Struktural', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat memodelkan elemen pelat lantai dan dinding struktural.\n\nMateri Pembelajaran:\n1. Pembuatan pelat lantai beton bertulang.\n2. Pemodelan dinding geser (shear wall) sebagai elemen penahan gaya lateral.\n3. Konsep constraint dan ketebalan struktur.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Sistem Fondasi', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Sistem Fondasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu memodelkan elemen fondasi bangunan.\n\nMateri Pembelajaran:\n1. Fondasi telapak (isolated footing).\n2. Fondasi memanjang (strip footing).\n3. Hubungan antara kolom dan fondasi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Settings Struktur dan Rebar Modeling', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Settings Struktur dan Rebar Modeling', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep pemodelan tulangan dalam Revit.\n\nMateri Pembelajaran:\n1. Rebar pada kolom dan balok.\n2. Rebar pada pelat dan dinding.\n3. Prinsip detailing berdasarkan SNI 2847:2019.\n4. Membuat penulangan longitudinal dan transversal pada kolom beton bertulang.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Sistem Analisis Struktural dalam Revit', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Sistem Analisis Struktural dalam Revit', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat menyiapkan model untuk analisis struktural.\n\nMateri Pembelajaran:\n1. Analytical model dalam Revit.\n2. Pengaturan boundary conditions.\n3. Ekspor model ke structural analysis software.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Modifikasi, Editing, dan Koordinasi Model', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Modifikasi, Editing, dan Koordinasi Model', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu melakukan modifikasi elemen struktur dan mengoordinasikan model.\n\nMateri Pembelajaran:\n1. Teknik modify tools (align, offset, trim/extend).\n2. Worksharing dan koordinasi antar disiplin (arsitektur, MEP).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Dokumentasi Gambar Kerja Struktur', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dokumentasi Gambar Kerja Struktur', 'text', 'Sasaran Pembelajaran:\n- Peserta dapat menghasilkan dokumen teknis dari model struktur.\n\nMateri Pembelajaran:\n1. Detail views, sections, dan callouts.\n2. Pembuatan schedules (tabel kolom, balok, volume beton).\n3. Pengaturan sheet gambar kerja.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Rendering dan Presentasi Model Struktur', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Rendering dan Presentasi Model Struktur', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menampilkan model struktur secara visual.\n\nMateri Pembelajaran:\n1. Visualisasi model 3D.\n2. Pengaturan material dan rendering.\n3. Ekspor ke format gambar/video presentasi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Proyek Akhir dan Integrasi', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir dan Integrasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengintegrasikan semua materi dalam satu proyek.\n\nMateri Pembelajaran:\n1. Pembuatan model struktur lengkap (pondasi, kolom, balok, pelat, dinding geser).\n2. Penulangan dan dokumentasi teknis.\n3. Persiapan sheet final dan laporan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: SAP2000
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('SAP2000') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'SAP2000', 'Teknik & Desain 3D', @cat_id, 'Pelatihan ini dirancang khusus untuk memberikan pemahaman mendalam mengenai aplikasi SAP2000. Materi akan disampaikan langsung oleh tentor berpengalaman dan ahli di bidangnya, sehingga peserta dapat belajar secara sistematis dan terarah. Peserta juga akan mendapatkan pengalaman praktik langsung serta tugas rumah (project assignment) untuk menguji dan memperdalam pemahaman. Dengan metode ini, peserta tidak hanya menguasai konsep dasar analisis struktur, tetapi juga mampu menerapkannya dalam pemodelan struktur, pembebanan, analisis respon, hingga interpretasi hasil dan pembuatan laporan teknis yang siap digunakan pada kebutuhan perencanaan serta desain struktur di dunia industri.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar SAP2000: Mengenal antarmuka, workspace, serta konsep dasar pemodelan dan analisis struktur.\n2. Menguasai Fitur dan Tools SAP2000: Menggunakan menu dan perintah untuk membuat model struktur, mendefinisikan material, section, beban, serta kombinasi beban secara benar.\n3. Menerapkan Proses Analisis Struktur: Mengelola alur kerja mulai dari pemodelan struktur, pemberian beban, analisis respon, hingga interpretasi hasil analisis.\n4. Membangun Desain dan Dokumentasi Teknis Lengkap: Menghasilkan output analisis, grafik respon struktur, serta laporan teknis yang siap digunakan untuk perencanaan dan desain struktur di dunia industri.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('SAP2000') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - SAP2000', 'Versi awal kurikulum SAP2000.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan SAP2000 & Antarmuka', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan SAP2000 & Antarmuka', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami dasar analisis struktur dan fungsi SAP2000.\n- Peserta mengenali antarmuka, workspace, dan navigasi model.\n\nMateri Pembelajaran:\n1. Konsep dasar analisis struktur dengan SAP2000\n2. Pengenalan tampilan antarmuka & toolbar\n3. Pembuatan model baru dan pengaturan grid', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Definisi Material dan Section', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Definisi Material dan Section', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mendefinisikan material dan section properties.\n- Peserta memahami konsep frame, area, dan joint.\n\nMateri Pembelajaran:\n1. Definisi material (beton, baja, dll.)\n2. Penentuan section properties\n3. Pembuatan frame dan shell element', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Pemodelan Struktur Dasar', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pemodelan Struktur Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat model struktur sederhana.\n- Peserta memahami teknik pemodelan node, elemen, dan boundary.\n\nMateri Pembelajaran:\n1. Pembuatan model balok sederhana\n2. Penerapan joint dan boundary conditions\n3. Pengaturan constraints', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Pemberian Beban', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pemberian Beban', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu memberikan beban pada struktur.\n- Peserta memahami load case dan load combination.\n\nMateri Pembelajaran:\n1. Jenis beban (dead, live, wind, earthquake)\n2. Pemberian beban pada frame & area\n3. Load patterns dan load cases', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Analisis Struktur', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Analisis Struktur', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menjalankan analisis linear.\n- Peserta memahami output gaya dalam & deformasi.\n\nMateri Pembelajaran:\n1. Menjalankan analisis struktur statis\n2. Membaca hasil analisis (gaya dalam, momen, gaya geser, deformasi)\n3. Interpretasi hasil untuk desain awal', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Desain Beton & Baja', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Desain Beton & Baja', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu melakukan desain elemen beton bertulang dan baja.\n\nMateri Pembelajaran:\n1. Perhitungan tulangan pada elemen beton\n2. Desain elemen baja (profil, sambungan)\n3. Penerapan code design (SNI/ACI/AISC)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Analisis Dinamik (Response Spectrum & Time History)', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Analisis Dinamik (Response Spectrum & Time History)', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep analisis dinamik.\n- Peserta mampu menggunakan response spectrum dan time history.\n\nMateri Pembelajaran:\n1. Modal analysis\n2. Response spectrum analysis\n3. Time history analysis', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Analisis Gempa Berdasarkan SNI', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Analisis Gempa Berdasarkan SNI', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menerapkan analisis gempa sesuai standar Indonesia.\n\nMateri Pembelajaran:\n1. Pengenalan SNI 1726:2019\n2. Penentuan parameter gempa\n3. Penerapan beban gempa pada model', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Studi Kasus Pemodelan Struktur Bangunan Gedung', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Studi Kasus Pemodelan Struktur Bangunan Gedung', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat model gedung bertingkat.\n- Peserta dapat melakukan analisis beban kombinasi.\n\nMateri Pembelajaran:\n1. Pemodelan struktur 2D/3D gedung sederhana\n2. Pemberian beban gempa & angin\n3. Analisis dan interpretasi hasil', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Dokumentasi & Laporan Proyek', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dokumentasi & Laporan Proyek', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menyusun laporan analisis struktur.\n- Peserta dapat menyajikan output SAP2000 ke format teknis.\n\nMateri Pembelajaran:\n1. Pembuatan output gaya & deformasi\n2. Export grafik & tabel hasil analisis\n3. Penyusunan laporan proyek akhir UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: SketchUp
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('SketchUp') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'SketchUp', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program SKETCHUP yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Peserta memahami antarmuka SketchUp dan fungsi tools dasar.\n2. Peserta mampu membuat gambar 2D dan model 3D sederhana.\n3. Peserta dapat menerapkan material, layer, dan tag.\n4. Peserta dapat membuat animasi dan rendering dasar.\n5. Peserta mampu menyelesaikan proyek akhir berupa desain interior/eksterior sederhana', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('SketchUp') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - SketchUp', 'Versi awal kurikulum SketchUp.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan SketchUp & Antarmuka', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan SketchUp & Antarmuka', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal fungsi SketchUp dalam dunia desain.\n- Mampu memahami antarmuka, toolbar, dan navigasi dasar.\n\nMateri Pembelajaran:\n1. Pengenalan konsep 2D & 3D.\n2. Mengenal Menu, toolbar utama, orbit, zoom, navigasi, unit.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Membuat Objek Dasar 3D', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Objek Dasar 3D', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat bentuk dasar 3D dari objek 2D.\n\nMateri Pembelajaran:\n1. Tools Push/Pull, Offset, Move, Rotate, Scale.\n2. Membuat bentuk kubus, silinder, prisma, atap sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Pengaturan Group & Component', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengaturan Group & Component', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami perbedaan group dan component.\n- Mampu mengorganisasi model agar lebih rapi.\n\nMateri Pembelajaran:\n1. Grouping objek.\n2. Membuat komponen berulang (kursi, meja, jendela).\n3. Mengedit komponen.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Material & Warna', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Material & Warna', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu memberikan material dan tekstur pada objek.\n\nMateri Pembelajaran:\n1. Pengenalan Material Browser.\n2. Aplikasi material bawaan & impor tekstur gambar.\n3. Editing warna/material.\n4. Mendesain ruang tamu kecil (meja, kursi, lantai, dinding) dengan material berbeda.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Penerapan Layer & Tag', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Penerapan Layer & Tag', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengatur layer untuk manajemen objek.\n\nMateri Pembelajaran:\n1. Membuat layer/tag.\n2. Mengatur visibilitas objek.\n3. Manajemen model besar.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Teknik Modeling Lanjut', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Teknik Modeling Lanjut', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat bentuk organik/kompleks.\n\nMateri Pembelajaran:\n1. Follow Me Tool.\n2. Sandbox (opsional untuk kontur).\n3. Membuat tangga spiral, profil list dinding.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Import & Export Model', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Import & Export Model', 'text', 'Sasaran Pembelajaran:\n- Peserta bisa mengintegrasikan model dari sumber lain.\n\nMateri Pembelajaran:\n1. 3D Warehouse.\n2. Import gambar/foto sebagai acuan.\n3. Export gambar & model ke format lain.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Layout & Presentasi', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Layout & Presentasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat tampilan presentasi desain.\n\nMateri Pembelajaran:\n1. Scene & Camera View.\n2. Section Cut.\n3. Pengaturan style (sketchy, realistis).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Rendering Sederhana (V-Ray/Enscape atau Bawaan)', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Rendering Sederhana (V-Ray/Enscape atau Bawaan)', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal rendering untuk menghasilkan gambar lebih realistis.\n\nMateri Pembelajaran:\n1. Pencahayaan dasar.\n2. Material rendering.\n3. Export gambar hasil render.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Proyek Akhir', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengaplikasikan seluruh kemampuan dari pertemuan sebelumnya.\n\nMateri Pembelajaran:\n1. Merancang 1 proyek lengkap (rumah sederhana/interior ruangan).\n2. Penerapan group, component, material, layer, scene, hingga rendering.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: SketchUp + Enscape
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('SketchUp + Enscape') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'SketchUp + Enscape', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program SketchUp & Enscape yang disediakan oleh Elips Computer Academy memberikan materi terkait pemodelan 3D dan visualisasi rendering. Penyampaian materi akan diberikan oleh tentor pengampu dan ahli di bidangnya. Peserta juga mendapatkan pengalaman belajar melalui praktik langsung serta tugas rumah guna menguji pemahaman.\n\nTujuan pembelajaran:\n1. Memahami dasar-dasar SketchUp dan teknik pemodelan 3D.\n2. Membuat model bangunan eksterior maupun interior.\n3. Mempersiapkan model untuk visualisasi dengan Enscape.\n4. Memahami dasar-dasar Enscape dan integrasinya dengan SketchUp.\n5. Mengatur pencahayaan, material, dan kamera dengan Enscape.\n6. Membuat visualisasi 3D realistis berupa render image, panorama, dan animasi.\n7. Menyusun portofolio dan presentasi profesional untuk klien.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('SketchUp + Enscape') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - SketchUp + Enscape', 'Versi awal kurikulum SketchUp + Enscape.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan SketchUp & Antarmuka', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan SketchUp & Antarmuka', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal fungsi SketchUp dalam desain 3D.\n- Peserta memahami tools dasar (line, rectangle, push/pull, move, rotate).\n- Peserta mampu membuat objek 3D sederhana.\n\nMateri Pembelajaran:\n1. Konsep dasar desain 3D dengan SketchUp.\n2. Interface dan navigasi SketchUp.\n3. Praktik membuat bentuk 3D sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Teknik Modeling Dasar', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Teknik Modeling Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami penggunaan komponen & group.\n- Peserta menggunakan inferencing system (endpoint, midpoint, dll).\n- Peserta membuat denah sederhana dalam 3D.\n\nMateri Pembelajaran:\n1. Komponen & group untuk efisiensi modeling.\n2. Teknik inferensi pada SketchUp.\n3. Latihan membuat denah rumah sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Modeling Bangunan', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Modeling Bangunan', 'text', 'Sasaran Pembelajaran:\n- Peserta membuat dinding, pintu, jendela, dan atap.\n- Peserta menggunakan material dasar SketchUp.\n- Peserta membuat model rumah sederhana.\n\nMateri Pembelajaran:\n1. Teknik extrude & push/pull untuk dinding.\n2. Penerapan material dasar.\n3. Praktik membuat model bangunan rumah sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Modeling Interior & Detail', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Modeling Interior & Detail', 'text', 'Sasaran Pembelajaran:\n- Peserta menambahkan furniture & komponen dari 3D Warehouse.\n- Peserta mengatur skala & posisi objek.\n- Peserta membuat interior ruangan sederhana.\n\nMateri Pembelajaran:\n1. Pemanfaatan 3D Warehouse.\n2. Teknik penempatan & pengaturan skala.\n3. Praktik membuat interior ruang sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Persiapan Model untuk Render', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Persiapan Model untuk Render', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami layer/tag, scene, dan style.\n- Peserta melakukan optimalisasi model sebelum render.\n- Peserta menyiapkan model untuk integrasi dengan Enscape.\n\nMateri Pembelajaran:\n1. Layer/tag dan pengaturan scene.\n2. Optimalisasi model (purge, clean up).\n3. Menyiapkan file untuk Enscape.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Pengenalan Enscape & Setup Awal', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Enscape & Setup Awal', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal Enscape sebagai plugin rendering real- time.\n- Peserta memahami integrasi Enscape dengan SketchUp.\n- Peserta mampu melakukan instalasi, setup, dan navigasi dasar.\n\nMateri Pembelajaran:\n1. Instalasi & integrasi Enscape.\n2. Interface & navigasi dasar.\n3. Praktik eksplorasi model sederhana dengan Enscape.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Material & Lighting dengan Enscape', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Material & Lighting dengan Enscape', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami cara mengatur material agar realistis dengan Enscape Material Editor.\n- Peserta mampu mengatur pencahayaan alami & buatan.\n- Peserta dapat mengatur suasana ruangan (day/night, exposure, white balance).\n\nMateri Pembelajaran:\n1. Penggunaan Enscape Material Editor.\n2. Pengaturan sunlight & artificial light.\n3. Praktik membuat interior sederhana dengan pencahayaan realistis.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Kamera, Rendering & Panorama', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Kamera, Rendering & Panorama', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengatur kamera, angle, dan field of view.\n- Peserta dapat melakukan render still image dengan kualitas tinggi.\n- Peserta dapat membuat panorama 360° untuk presentasi interaktif.\n\nMateri Pembelajaran:\n1. Pengaturan kamera & style visual.\n2. Render still image dengan resolusi tinggi.\n3. Export panorama 360° yang bisa dilihat melalui komputer atau smartphone.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Animasi & Walkthrough', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Animasi & Walkthrough', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat path animasi (flythrough/walkthrough).\n- Peserta dapat mengatur transisi kamera, kecepatan, dan kualitas video.\n- Peserta menghasilkan video presentasi desain.\n\nMateri Pembelajaran:\n1. Membuat path animasi & keyframe kamera.\n2. Efek animasi (time-lapse siang →malam).\n3. Export video presentasi proyek sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Project Akhir & Presentasi', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Project Akhir & Presentasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat project visualisasi lengkap (render + animasi).\n- Peserta dapat menyusun portofolio visualisasi.\n- Peserta dapat mempresentasikan hasil akhir secara profesional.\n\nMateri Pembelajaran:\n1. Workflow: modeling → material → lighting render→ → animasi.\n2. Pembuatan portofolio (render image, video, panorama).\n3. Presentasi project akhir.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: SketchUp + V-Ray
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('SketchUp + V-Ray') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'SketchUp + V-Ray', 'Teknik & Desain 3D', @cat_id, 'Pelatihan ini dirancang khusus untuk memberikan pemahaman mendalam mengenai aplikasi SketchUp dan V-Ray. Materi akan disampaikan langsung oleh tentor berpengalaman dan ahli di bidangnya, sehingga peserta dapat belajar secara sistematis dan terarah. Peserta juga akan mendapatkan pengalaman praktik langsung serta tugas rumah (project assignment) untuk menguji dan memperdalam pemahaman. Dengan metode ini, peserta tidak hanya menguasai konsep dasar pemodelan 3D, tetapi juga mampu menerapkannya dalam pembuatan model arsitektur maupun interior, pengaturan material dan pencahayaan, hingga rendering fotorealistik dengan V-Ray yang siap digunakan pada kebutuhan desain, visualisasi, maupun presentasi proyek di dunia industri.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar SketchUp & V-Ray: Mengenal antarmuka, workspace, serta konsep dasar pemodelan 3D untuk desain arsitektur dan interior.\n2. Menguasai Fitur dan Tools SketchUp & V-Ray: Menggunakan menu dan perintah untuk membuat model 3D, mengatur material, pencahayaan, kamera, serta melakukan rendering realistis dengan V-Ray.\n3. Menerapkan Proses Perancangan Desain 3D: Mengelola alur kerja mulai dari pembuatan sketch 2D, pemodelan 3D, pengaturan material dan lighting, hingga rendering hasil desain.\n4. Membangun Visualisasi dan Dokumentasi Desain Lengkap: Menghasilkan model 3D, gambar presentasi, serta render fotorealistik yang siap digunakan untuk kebutuhan presentasi proyek arsitektur, interior, maupun desain produk di dunia industri.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('SketchUp + V-Ray') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - SketchUp + V-Ray', 'Versi awal kurikulum SketchUp + V-Ray.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan SketchUp & V-Ray', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan SketchUp & V-Ray', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep dasar pemodelan 3D dan visualisasi rendering.\n- Peserta mengenali antarmuka SketchUp & plugin V-Ray.\n\nMateri Pembelajaran:\n1. Pengenalan SketchUp untuk desain 3D\n2. Pengenalan V-Ray sebagai plugin rendering\n3. Navigasi workspace & pengaturan awal', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Sketching dan Pemodelan Dasar di SketchUp', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Sketching dan Pemodelan Dasar di SketchUp', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat objek 2D/3D sederhana.\n- Peserta memahami penggunaan tools dasar SketchUp.\n\nMateri Pembelajaran:\n1. Membuat garis, bentuk dasar, push & pull\n2. Organisasi model dengan groups dan components\n3. Latihan pemodelan sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Pemodelan Lanjutan di SketchUp', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pemodelan Lanjutan di SketchUp', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat model kompleks.\n- Peserta memahami teknik modifikasi dan pengelolaan layer\n\nMateri Pembelajaran:\n1. Follow Me Tool, Offset, Scale\n2. Manajemen layer/tags & scenes\n3. Latihan pemodelan bangunan sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Pengenalan V-Ray & Material Dasar', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan V-Ray & Material Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengenali antarmuka V-Ray.\n- Peserta memahami pengaturan material dasar.\n\nMateri Pembelajaran:\n1. Panel utama V-Ray\n2. Penerapan material standar (glass, metal, wood)\n3. Latihan membuat material realistis', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Pencahayaan (Lighting) dengan V-Ray', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pencahayaan (Lighting) dengan V-Ray', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami teknik pencahayaan dasar & lanjutan.\n- Peserta mampu mengatur cahaya untuk interior & eksterior.\n\nMateri Pembelajaran:\n1. Sunlight & Sky System\n2. Rectangular light, IES light, spot light\n3. Latihan pencahayaan interior & eksterior', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Kamera & Komposisi Visual', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Kamera & Komposisi Visual', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengatur sudut pandang kamera.\n- Peserta memahami prinsip komposisi visual.\n\nMateri Pembelajaran:\n1. Pengaturan kamera di V-Ray\n2. Depth of field, perspektif, field of view\n3. Latihan framing & komposisi render', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Rendering Dasar dengan V-Ray', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Rendering Dasar dengan V-Ray', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu melakukan rendering sederhana.\n- Peserta memahami pengaturan render output.\n\nMateri Pembelajaran:\n1. Render settings dasar\n2. Pengaturan resolusi & kualitas\n3. Latihan rendering draft', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Rendering Lanjutan & Efek Visual', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Rendering Lanjutan & Efek Visual', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu melakukan rendering berkualitas tinggi.\n- Peserta memahami efek visual tambahan.\n\nMateri Pembelajaran:\n1. Global Illumination (GI)\n2. Caustics & Ambient Occlusion\n3. Rendering high-quality interior & eksterior', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Post-Processing dengan V-Ray Frame Buffer', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Post-Processing dengan V-Ray Frame Buffer', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengoptimalkan hasil render.\n- Peserta memahami teknik post-processing dalam V-Ray.\n\nMateri Pembelajaran:\n1. V-Ray Frame Buffer & Layer Editor\n2. Color corrections, exposure, LUT\n3. Export hasil render untuk presentasi', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Proyek Akhir & Presentasi Render', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir & Presentasi Render', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengintegrasikan SketchUp & V-Ray dalam proyek akhir.\n- Peserta dapat menghasilkan render fotorealistik lengkap.\n\nMateri Pembelajaran:\n1. Studi kasus proyek interior/eksterior\n2. Pemodelan, material, lighting, rendering\n3. Presentasi hasil akhir proyek UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: SolidWorks
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('SolidWorks') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'SolidWorks', 'Teknik & Desain 3D', @cat_id, 'Pelatihan ini dirancang khusus untuk memberikan pemahaman mendalam mengenai aplikasi SolidWorks. Materi akan disampaikan langsung oleh tentor berpengalaman dan ahli di bidangnya, sehingga peserta dapat belajar secara sistematis dan terarah. Peserta juga akan mendapatkan pengalaman praktik langsung serta tugas rumah (project assignment) untuk menguji dan memperdalam pemahaman. Dengan metode ini, peserta tidak hanya menguasai konsep dasar perancangan 3D, tetapi juga mampu menerapkannya dalam pembuatan part, assembly, surface design, simulasi, hingga drawing yang siap digunakan pada kebutuhan desain, analisis, maupun manufaktur di dunia industri.\n\nTujuan pembelajaran:\n1. Memahami Dasar-dasar SolidWorks: Mengenal antarmuka, workspace, serta konsep dasar pemodelan 3D untuk desain mekanik.\n2. Menguasai Fitur dan Tools SolidWorks: Menggunakan menu dan perintah untuk membuat sketch, part modeling, assembly, surface design, dan drawing secara benar.\n3. Menerapkan Proses Perancangan Produk: Mengelola alur kerja mulai dari pembuatan sketch 2D, pemodelan part 3D, perakitan (assembly), hingga pembuatan gambar kerja (drafting).\n4. Membangun Desain dan Dokumentasi Teknis Lengkap: Menghasilkan model 3D, assembly, surface design, serta gambar teknik yang siap digunakan dalam proses desain, simulasi, maupun manufaktur di dunia industri.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('SolidWorks') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - SolidWorks', 'Versi awal kurikulum SolidWorks.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan SolidWorks & Antarmuka', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan SolidWorks & Antarmuka', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami dasar-dasar CAD 3D dengan SolidWorks.\n- Peserta mengenali antarmuka, workspace, serta navigasi software.\n\nMateri Pembelajaran:\n1. Pengenalan CAD & SolidWorks\n2. Antarmuka pengguna dan pengaturan awal\n3. Navigasi workspace dan manajemen file', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Sketching Dasar', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Sketching Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat sketch 2D sebagai dasar pemodelan.\n- Peserta memahami penggunaan constraint & dimension.\n\nMateri Pembelajaran:\n1. Pembuatan garis, lingkaran, poligon, spline\n2. Penggunaan relations dan dimension\n3. Latihan membuat sketch sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Pemodelan Struktur Dasar', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pemodelan Struktur Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat model 3D sederhana.\n- Peserta memahami fitur extrude dan revolve.\n\nMateri Pembelajaran:\n1. Extruded Boss/Base\n2. Revolved Boss/Base\n3. Latihan part sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Part Modeling II (Fitur Lanjutan)', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Part Modeling II (Fitur Lanjutan)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menggunakan fitur lanjutan untuk part modeling.\n- Peserta dapat memodifikasi part dengan variasi bentuk.\n\nMateri Pembelajaran:\n1. Cut Extrude, Fillet, Chamfer, Pattern\n2. Loft dan Sweep\n3. Latihan part kompleks', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Assembly Dasar', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Assembly Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu merakit beberapa part menjadi satu produk.\n- Peserta memahami penggunaan mates dalam assembly.\n\nMateri Pembelajaran:\n1. Pembuatan assembly baru\n2. Standard mates (coincident, parallel, concentric)\n3. Latihan assembly sederhana', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Assembly Lanjutan', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Assembly Lanjutan', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat assembly dengan gerakan mekanis.\n- Peserta dapat menganalisis hubungan antar komponen.\n\nMateri Pembelajaran:\n1. Advanced mates (gear, hinge, limit)\n2. Motion analysis dasar\n3. Latihan assembly mekanis', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Surface Modeling', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Surface Modeling', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep surface design.\n- Peserta mampu membuat model dengan teknik surface.\n\nMateri Pembelajaran:\n1. Extruded Surface, Revolved Surface\n2. Trim, Knit, Offset Surface\n3. Latihan surface modeling', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Drawing & Detailing', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Drawing & Detailing', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat gambar kerja 2D dari model 3D.\n- Peserta memahami standar gambar teknik.\n\nMateri Pembelajaran:\n1. Membuat drawing view (standard, section, detail)\n2. Penambahan dimensi & anotasi\n3. Penyusunan format gambar teknik', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Simulation & Analisis Dasar', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Simulation & Analisis Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami dasar simulasi menggunakan SolidWorks.\n- Peserta mampu melakukan analisis sederhana.\n\nMateri Pembelajaran:\n1. Pemodelan struktur 2D/3D gedung sederhana\n2. Pemberian beban gempa & angin\n3. Analisis dan interpretasi hasil', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Proyek Akhir & Presentasi', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir & Presentasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengintegrasikan seluruh fitur SolidWorks dalam proyek akhir.\n- Peserta dapat menyajikan desain 3D, assembly, dan drawing lengkap.\n\nMateri Pembelajaran:\n1. Pengerjaan studi kasus desain produk\n2. Penyusunan assembly lengkap & gambar kerja\n3. Presentasi hasil proyek akhir UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Tekla Structure
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Tekla Structure') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Tekla Structure', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program TEKLA STRUCTURE yang disediakan oleh Elips Computer Academy memberikan materi terkait. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami dasar-dasar penggunaan Tekla Structures.\n2. Membuat dan mengelola model struktur baja & beton.\n3. Membuat gambar kerja (shop drawing) dan laporan.\n4. Melakukan kolaborasi desain dan menyiapkan dokumen proyek.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Tekla Structure') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Tekla Structure', 'Versi awal kurikulum Tekla Structure.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Tekla & Antarmuka', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Tekla & Antarmuka', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal software dan tools dasar\n\nMateri Pembelajaran:\n1. Pengenalan Tekla Structures.\n2. Navigasi dasar (view, toolbar, grid).\n3. Membuat project baru dan mengenal Grid baru', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Modeling/Elemen Dasar Struktur', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Modeling/Elemen Dasar Struktur', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat elemen dasar (kolom, balok, pelat).\n\nMateri Pembelajaran:\n1. Modeling kolom, balok, pelat beton.\n2. Editing elemen (panjang, posisi, orientasi).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Komponen Baja dan Sambungan', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Komponen Baja dan Sambungan', 'text', 'Sasaran Pembelajaran:\n- Peserta mengenal modeling struktur baja dan sambungan.\n\nMateri Pembelajaran:\n1. Pengenalan profile baja.\n2. Membuat kolom & balok baja.\n3. Penerapan sambungan otomatis (bolted, welded).\n4. Membuat struktur baja sederhana dengan sambungan', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Tekla Objects dan Detailing', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Tekla Objects dan Detailing', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengedit detail elemen agar sesuai desain.\n\nMateri Pembelajaran:\n1. Modifikasi properti elemen.\n2. Copy, move, rotate, mirror.\n3. Grouping & assembly.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Pembuatan Komponen Kompleks', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pembuatan Komponen Kompleks', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami cara membuat elemen struktur yang lebih kompleks.\n\nMateri Pembelajaran:\n1. Tangga, railing, shear wall.\n2. Komponen custom (custom component).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Numbering dan Organisasi Model', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Numbering dan Organisasi Model', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengatur model agar siap dibuat gambar.\n\nMateri Pembelajaran:\n1. Pemberian nomor (part/assembly numbering) pada proyek.\n2. Filtering dan organisasi model.\n3. Cek error pada model.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Membuat Drawing (Gambar Kerja)', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Drawing (Gambar Kerja)', 'text', 'Sasaran Pembelajaran:\n- Mampu membuat shop drawing dari model.\n\nMateri Pembelajaran:\n1. Membuat general arrangement drawing (GA).\n2. Membuat detail drawing (shop drawing).\n3. Editing drawing (tulisan, dimensi, simbol).\n4. Layout gambar, view, dimension', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Membuat Laporan & Bill of Material (BOM)', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Membuat Laporan & Bill of Material (BOM)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengekstrak data dari model.\n\nMateri Pembelajaran:\n1. Material list, quantity take-off\n2. Membuat laporan material (BOM).\n3. Export ke Excel.\n4. Membuat report jumlah komponen.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Kolaborasi & Export', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Kolaborasi & Export', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami cara berbagi model.\n\nMateri Pembelajaran:\n1. Export ke format IFC, DWG, PDF.\n2. Kolaborasi dengan software lain.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Proyek Akhir', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Proyek Akhir', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengaplikasikan seluruh kemampuan dari pertemuan sebelumnya.\n\nMateri Pembelajaran:\n1. Merancang 1 proyek lengkap (rumah sederhana/interior ruangan).\n2. Penerapan group, component, material, layer, scene, hingga rendering.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: V-Ray
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('V-Ray') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Teknik & Desain 3D') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'V-Ray', 'Teknik & Desain 3D', @cat_id, 'Pelatihan Program VRAY yang disediakan oleh Elips Computer Academy memberikan materi terkait APLIKASI VRAY. Penyampaian materi akan diberikan oleh Tentor pengampu dan ahli dibidangnya. Serta terdapat pengalaman belajar melalui praktik dan tugas rumah guna menguji pemahaman peserta.\n\nTujuan pembelajaran:\n1. Memahami konsep dasar rendering dan fungsi V-Ray dalam visualisasi arsitektur.\n2. Mengatur kamera V-Ray untuk mendapatkan komposisi gambar yang baik.\n3. Membuat dan mengaplikasikan material standar maupun kompleks.\n4. Mengatur pencahayaan buatan dan alami, serta memadukan dengan HDRI.\n5. Mengoptimalkan render agar efisien dan berkualitas tinggi.\n6. Melakukan post-processing langsung di V-Ray Frame Buffer.\n7. Menghasilkan visualisasi arsitektur interior dan eksterior yang realistis.\n8. Menyusun proyek akhir berupa rendering arsitektur profesional siap presentasi.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('V-Ray') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - V-Ray', 'Versi awal kurikulum V-Ray.', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan V-Ray & Antarmuka', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan V-Ray & Antarmuka', 'text', 'Sasaran Pembelajaran:\n- Memahami konsep rendering dan mengenal antarmuka V-Ray.\n\nMateri Pembelajaran:\n1. Apa itu rendering & fungsi V-Ray.\n2. Instalasi dan integrasi dengan SketchUp/3ds Max.\n3. Tampilan antarmuka V-Ray.\n4. Pengaturan render pertama (quick render).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Dasar Rendering & Setting Kamera', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dasar Rendering & Setting Kamera', 'text', 'Sasaran Pembelajaran:\n- Menguasai dasar kamera V-Ray untuk komposisi render.\n\nMateri Pembelajaran:\n1. Konsep kamera fisik.\n2. Exposure, depth of field, white balance.\n3. Perspektif & framing dalam visualisasi arsitektur.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Material Dasar', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Material Dasar', 'text', 'Sasaran Pembelajaran:\n- Memahami material standar V-Ray.\n\nMateri Pembelajaran:\n1. Pengenalan editor material.\n2. Material standar (diffuse, reflection, refraction).\n3. Aplikasi material dasar pada objek sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Material Lanjutan', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Material Lanjutan', 'text', 'Sasaran Pembelajaran:\n- Menerapkan material kompleks untuk realisme.\n\nMateri Pembelajaran:\n1. Material kaca, logam, kayu, beton, keramik.\n2. Bump map, displacement, normal map.\n3. Multi-material untuk objek gabungan.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Pencahayaan Dasar', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pencahayaan Dasar', 'text', 'Sasaran Pembelajaran:\n- Mengatur pencahayaan buatan & alami.\n\nMateri Pembelajaran:\n1. V-Ray Sun & Sky system.\n2. Rectangular light, omni light, spot light.\n3. Dasar Global Illumination (GI).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Pencahayaan Lanjutan', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pencahayaan Lanjutan', 'text', 'Sasaran Pembelajaran:\n- Menciptakan suasana interior & eksterior yang realistis.\n\nMateri Pembelajaran:\n1. Dome light & HDRI environment.\n2. Skylight portals.\n3. Kombinasi pencahayaan interior-eksterior.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Pengaturan Render & Optimasi', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengaturan Render & Optimasi', 'text', 'Sasaran Pembelajaran:\n- Mengoptimalkan kualitas dan kecepatan render.\n\nMateri Pembelajaran:\n1. Render settings (GI, sampling, noise threshold).\n2. Output render (size, format).\n3. Optimasi render cepat vs kualitas tinggi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Post-Processing di V-Ray Frame Buffer', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Post-Processing di V-Ray Frame Buffer', 'text', 'Sasaran Pembelajaran:\n- Memahami koreksi render langsung di V-Ray.\n\nMateri Pembelajaran:\n1. Exposure control.\n2. Color balance, curve, LUT.\n3. Render element & layer.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Studi Kasus Interior & Eksterior', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Studi Kasus Interior & Eksterior', 'text', 'Sasaran Pembelajaran:\n- Menerapkan seluruh teknik pada proyek nyata.\n\nMateri Pembelajaran:\n1. Studi kasus rendering interior (ruang tamu/kamar).\n2. Studi kasus rendering eksterior (rumah 2 lantai).\n3. Workflow lighting + material + camera.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Project Akhir & Presentasi', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Project Akhir & Presentasi', 'text', 'Sasaran Pembelajaran:\n- Mengintegrasikan seluruh keterampilan ke dalam satu proyek final.\n\nMateri Pembelajaran:\n1. Proyek akhir: visualisasi interior atau eksterior lengkap.\n2. Setting material, lighting, camera, render final.\n3. Post-processing hasil render untuk presentasi. UJIAN AKHIR KOMPETENSI (FINAL TEST)', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Web Programming (Back End)
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Web Programming (Back End)') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Pemrograman') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Web Programming (Back End)', 'Pemrograman', @cat_id, 'Pelatihan WEB PROGRAMMING BACK-END yang disediakan oleh Elips Academy memberikan materi terkait pembuatan dan pengembangan sistem website menggunakan PHP, MySQL, dan Database. Peserta akan mempelajari pengelolaan database, pembuatan fitur CRUD, sistem login, serta integrasi website dengan database. Penyampaian materi akan diberikan oleh Tentor pengampu yang berpengalaman dan ahli di bidang web development. Selain itu, peserta juga akan mendapatkan pengalaman belajar melalui praktik langsung dan tugas project guna menguji pemahaman serta kemampuan dalam membangun aplikasi web dinamis berbasis database.\n\nTujuan pembelajaran:\n1. Memahami konsep dasar back-end development dan arsitektur aplikasi web.\n2. Menguasai dasar pemrograman PHP untuk membangun logika aplikasi.\n3. Memahami konsep database relasional dan pengelolaan data menggunakan MySQL.\n4. Membuat serta mengelola database, tabel, relasi, dan query SQL.\n5. Menghubungkan aplikasi PHP dengan database MySQL.\n6. Mengembangkan aplikasi web dinamis yang mampu menyimpan, menampilkan, mengubah, dan menghapus data.\n7. Membuat sistem login dan autentikasi pengguna sederhana.\n8. Mengembangkan project aplikasi web berbasis database sebagai bekal karier di bidang web development dan teknologi informasi.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Web Programming (Back End)') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Web Programming (Back End)', 'Versi awal kurikulum Web Programming (Back End).', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Web Programming Back-End', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Web Programming Back-End', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep dasar back-end development dan peran server dalam aplikasi web.\n\nMateri Pembelajaran:\n1. Pengenalan web programming back-end.\n2. Arsitektur client-server.\n3. Pengenalan PHP, MySQL, dan Database.\n4. Instalasi XAMPP/Laragon dan Visual Studio Code.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Dasar Pemrograman PHP', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dasar Pemrograman PHP', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat program sederhana menggunakan PHP.\n\nMateri Pembelajaran:\n1. Struktur dasar PHP.\n2. Variabel dan tipe data.\n3. Operator dan percabangan.\n4. Latihan program sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Struktur Kontrol dan Function PHP', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Struktur Kontrol dan Function PHP', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat logika program menggunakan PHP.\n\nMateri Pembelajaran:\n1. Perulangan (for, while, foreach).\n2. Function dan parameter.\n3. Array dasar.\n4. Studi kasus sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Pengenalan Database dan MySQL', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Database dan MySQL', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami konsep database relasional dan penggunaan MySQL.\n\nMateri Pembelajaran:\n1. Konsep database dan DBMS.\n2. Tabel, field, record, dan primary key.\n3. Instalasi dan penggunaan phpMyAdmin.\n4. Membuat database dan tabel.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Query SQL Dasar', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Query SQL Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mengelola data menggunakan SQL.\n\nMateri Pembelajaran:\n1. Perintah SELECT.\n2. INSERT data.\n3. UPDATE data.\n4. DELETE data.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Koneksi PHP dengan MySQL', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Koneksi PHP dengan MySQL', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menghubungkan aplikasi PHP dengan database MySQL.\n\nMateri Pembelajaran:\n1. Konsep koneksi database.\n2. Koneksi menggunakan MySQLi.\n3. Menampilkan data dari database.\n4. Praktik koneksi PHP dan MySQL.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: CRUD (Create, Read, Update, Delete)', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'CRUD (Create, Read, Update, Delete)', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat aplikasi pengolahan data sederhana.\n\nMateri Pembelajaran:\n1. Menambah data (Create).\n2. Menampilkan data (Read).\n3. Mengubah data (Update).\n4. Menghapus data (Delete).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Sistem Login dan Autentikasi', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Sistem Login dan Autentikasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat sistem login sederhana.\n\nMateri Pembelajaran:\n1. Konsep autentikasi pengguna.\n2. Form login dan registrasi.\n3. Session dan logout.\n4. Keamanan dasar login.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Pembuatan Project Aplikasi Web', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pembuatan Project Aplikasi Web', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membangun aplikasi web berbasis database secara mandiri.\n\nMateri Pembelajaran:\n1. Perencanaan project aplikasi.\n2. Pembuatan database project.\n3. Implementasi fitur CRUD.\n4. Penyempurnaan tampilan dan fungsi.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Final Project & Presentasi', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Final Project & Presentasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menyelesaikan dan mempresentasikan aplikasi web yang telah dibuat.\n\nMateri Pembelajaran:\n1. Finalisasi project aplikasi.\n2. Review coding dan database.\n3. Presentasi hasil project.\n4. Evaluasi pembelajaran.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- ============================================================
-- Kursus: Web Programming (Front End)
SET @course_exists := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Web Programming (Front End)') LIMIT 1);
SET @cat_id := (SELECT id FROM categories WHERE LOWER(name) = LOWER('Pemrograman') LIMIT 1);
INSERT INTO courses (title, category, category_id, description, instructor_id, status, price, discount_price, location, start_date, meetings, created_at)
SELECT 'Web Programming (Front End)', 'Pemrograman', @cat_id, 'Pelatihan WEB PROGRAMMING FRONT-END yang disediakan oleh Elips Computer Academy memberikan materi terkait pembuatan dan pengembangan tampilan website menggunakan HTML, CSS, JavaScript, serta framework pendukung front-end. Penyampaian materi akan diberikan oleh Tentor pengampu yang berpengalaman dan ahli di bidang web development. Selain itu, peserta juga akan mendapatkan pengalaman belajar melalui praktik langsung dan tugas project guna menguji pemahaman serta kemampuan dalam membuat website yang interaktif dan responsif.\n\nTujuan pembelajaran:\n1. Memahami dasar-dasar front-end web development serta struktur dan alur pembuatan website modern.\n2. Mengoperasikan HTML dan CSS untuk membuat tampilan website yang rapi, menarik, dan responsif.\n3. Menggunakan JavaScript untuk membuat website interaktif seperti menu dinamis, validasi form, dan animasi sederhana.\n4. Mengimplementasikan framework front-end seperti Bootstrap atau Tailwind CSS untuk mempercepat proses desain website.\n5. Membuat tampilan website yang responsive dan optimal di berbagai perangkat seperti desktop, tablet, dan smartphone.\n6. Mengembangkan project website modern sebagai bekal karier di bidang web development, digital creative, dan industri teknologi.', NULL, 'draft', 0, 0, '', NULL, 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL;
SET @course_id := (SELECT id FROM courses WHERE LOWER(title) = LOWER('Web Programming (Front End)') LIMIT 1);

-- Curriculum version (default)
INSERT INTO curriculum_versions (course_id, code, name, description, status, effective_date, notes, created_by, updated_by, created_at)
SELECT @course_id, '1.0', 'Kurikulum 1.0 - Web Programming (Front End)', 'Versi awal kurikulum Web Programming (Front End).', 'draft', CURDATE(), 'Dibuat otomatis dari silabus-kursus.json.', NULL, NULL, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM curriculum_versions WHERE course_id = @course_id AND code = '1.0' LIMIT 1);
SET @version_id := (SELECT id FROM curriculum_versions WHERE course_id = @course_id ORDER BY id ASC LIMIT 1);

-- Pertemuan 1
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 1: Pengenalan Web Design & Front-End', '', 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pengenalan Web Design & Front-End', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami dasar web design dan front-end development serta mengenal struktur dasar website.\n\nMateri Pembelajaran:\n1. Pengenalan web design dan front-end.\n2. Struktur dasar website.\n3. Pengenalan HTML, CSS, dan JavaScript.\n4. Instalasi tools (VS Code & browser).', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 2
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 2: Dasar HTML', '', 2, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dasar HTML', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat struktur halaman website menggunakan HTML dasar.\n\nMateri Pembelajaran:\n1. Struktur dokumen HTML.\n2. Heading, paragraf, list, dan link.\n3. Menambahkan gambar dan tabel.\n4. Membuat form sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 3
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 3: Dasar CSS', '', 3, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dasar CSS', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu mempercantik tampilan website menggunakan CSS.\n\nMateri Pembelajaran:\n1. Pengenalan CSS dan cara penggunaannya.\n2. Pengaturan warna, font, dan background.\n3. Margin, padding, dan border.\n4. Styling teks dan tombol.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 4
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 4: Layout Website', '', 4, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Layout Website', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat layout website yang rapi dan terstruktur.\n\nMateri Pembelajaran:\n1. Konsep layout website.\n2. Flexbox dasar.\n3. CSS Grid dasar.\n4. Membuat header, sidebar, dan footer.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 5
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 5: Responsive Web Design', '', 5, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Responsive Web Design', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat website yang responsif di berbagai perangkat.\n\nMateri Pembelajaran:\n1. Pengertian responsive design.\n2. Media query.\n3. Pengaturan tampilan mobile dan desktop.\n4. Praktik responsive layout.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 6
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 6: Dasar JavaScript', '', 6, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Dasar JavaScript', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami dasar pemrograman JavaScript untuk website interaktif.\n\nMateri Pembelajaran:\n1. Variabel dan tipe data.\n2. Function dan event.\n3. Input dan output sederhana.\n4. Manipulasi elemen website dasar.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 7
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 7: Interaktivitas Website', '', 7, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Interaktivitas Website', 'text', 'Sasaran Pembelajaran:\n- PPeserta mampu menambahkan fitur interaktif pada website.\n\nMateri Pembelajaran:\n1. DOM manipulation.\n2. Event click dan hover.\n3. Validasi form sederhana.\n4. Membuat menu interaktif.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 8
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 8: Framework CSS Dasar', '', 8, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Framework CSS Dasar', 'text', 'Sasaran Pembelajaran:\n- Peserta memahami penggunaan framework CSS untuk mempercepat desain website.\n\nMateri Pembelajaran:\n1. Pengenalan Bootstrap / Tailwind CSS.\n2. Grid system.\n3. Components dasar.\n4. Membuat landing page sederhana.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 9
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 9: Pembuatan Project Website', '', 9, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Pembuatan Project Website', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu membuat project website sederhana secara mandiri.\n\nMateri Pembelajaran:\n1. Perencanaan project website.\n2. Pembuatan halaman utama.\n3. Styling dan responsive design.\n4. Penyempurnaan tampilan website.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

-- Pertemuan 10
INSERT INTO modules (course_id, curriculum_version_id, instructor_id, title, description, sort_order, created_at)
SELECT @course_id, @version_id, NULL, 'Pertemuan 10: Final Project & Presentasi', '', 10, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL;
SET @module_id := LAST_INSERT_ID();
INSERT INTO lessons (module_id, course_id, curriculum_version_id, instructor_id, title, type, content, auto_generated, sort_order, created_at)
SELECT @module_id, @course_id, @version_id, NULL, 'Final Project & Presentasi', 'text', 'Sasaran Pembelajaran:\n- Peserta mampu menyelesaikan dan mempresentasikan hasil project website.\n\nMateri Pembelajaran:\n1. Finalisasi project website.\n2. Review coding dan tampilan.\n3. Presentasi hasil project.\n4. Evaluasi pembelajaran.', 1, 1, UTC_TIMESTAMP()
WHERE @course_exists IS NULL AND @course_id IS NOT NULL AND @version_id IS NOT NULL AND @module_id IS NOT NULL AND @module_id <> 0;

COMMIT;

-- Selesai. Kursus dibuat sebagai Draft (status draft, harga 0).