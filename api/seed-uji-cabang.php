<?php
declare(strict_types=1);

// Direktori: api/seed-uji.php
// ============================================================
// ELIPS LMS - data dummy PENGUJIAN untuk role Admin, Tentor, Siswa
// Pelengkap api/seed-all.php. Menambah data yang tidak ada di sana:
// pendaftar + link aktivasi, tentor belum aktif, permintaan reset sandi,
// tagihan + semua status pembayaran, kelas dengan setiap status,
// sesi/presensi/tugas/ujian/materi dengan setiap status, nilai akhir,
// sertifikat siap/tertahan, dan pengaturan sistem.
//
// Urutan:  php api/install.php && php api/seed-all.php && php api/seed-uji.php
// Opsi:    --base=http://localhost:8080   (awalan URL untuk link aktivasi/reset)
// Idempoten: aman dijalankan berulang (kunci alami). Link aktivasi dan link
// reset dibuat ulang di setiap eksekusi, jadi selalu ada link yang berlaku.
// Hanya CLI; ditolak bila ELIPS_ENV=production.
// ============================================================

require __DIR__ . '/db.php';
require __DIR__ . '/setup-guard.php';
elips_setup_guard('seed');
require __DIR__ . '/helpers.php';
require_once __DIR__ . '/billing.php';
require_once __DIR__ . '/activation.php';
require_once __DIR__ . '/tutors.php';
require_once __DIR__ . '/tutor_portal.php';

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$db = elips_db();
$config = elips_config();
$password = (string) ($config['demo_password'] ?? 'elips123');
$hash = password_hash($password, PASSWORD_DEFAULT);
$tz = new DateTimeZone('Asia/Jakarta');
$base = 'http://localhost:8080';
foreach ($argv ?? [] as $arg) {
    if (strpos($arg, '--base=') === 0) {
        $base = rtrim(substr($arg, 7), '/');
    }
}

$report = [];
$links = [];

function uji_out(string $m): void { echo $m . "\n"; }
function uji_bump(string $t, int $n = 1): void { global $report; if ($n > 0) { $report[$t] = ($report[$t] ?? 0) + $n; } }
function uji_day(int $offset): string
{
    return (new DateTimeImmutable('now', new DateTimeZone('Asia/Jakarta')))->modify(($offset >= 0 ? '+' : '') . $offset . ' days')->format('Y-m-d');
}
function uji_find(PDO $db, string $table, array $where): ?array
{
    $c = []; $p = [];
    foreach ($where as $k => $v) {
        if ($v === null) { $c[] = "`$k` IS NULL"; } else { $c[] = "`$k` = ?"; $p[] = $v; }
    }
    $s = $db->prepare('SELECT * FROM `' . $table . '` WHERE ' . implode(' AND ', $c) . ' LIMIT 1');
    $s->execute($p);
    $r = $s->fetch();
    return $r === false ? null : $r;
}
function uji_insert(PDO $db, string $table, array $d): int
{
    $cols = array_keys($d);
    $db->prepare('INSERT INTO `' . $table . '` (`' . implode('`,`', $cols) . '`) VALUES (' . implode(',', array_fill(0, count($cols), '?')) . ')')
        ->execute(array_values($d));
    return (int) $db->lastInsertId();
}
/** @return array{0:int,1:bool} */
function uji_ensure(PDO $db, string $table, array $where, array $data): array
{
    $r = uji_find($db, $table, $where);
    if ($r !== null) { return [(int) $r['id'], false]; }
    $id = uji_insert($db, $table, array_merge($where, $data));
    uji_bump($table);
    return [$id, true];
}
function uji_audit(PDO $db, string $action, string $entity, int $id, string $label, string $detail): void
{
    if (uji_find($db, 'audit_logs', ['action' => $action, 'entity' => $entity, 'entity_id' => $id, 'detail' => $detail]) !== null) { return; }
    uji_insert($db, 'audit_logs', [
        'action' => $action, 'entity' => $entity, 'entity_id' => $id, 'entity_label' => $label,
        'actor_id' => 1, 'actor_name' => 'Administrator', 'actor_role' => 'admin', 'detail' => $detail,
        'created_at' => gmdate('Y-m-d H:i:s'),
    ]);
    uji_bump('audit_logs');
}

$admin = uji_find($db, 'users', ['email' => 'admin@example.com']);
if ($admin === null || uji_find($db, 'classes', ['code' => 'ANG-2026-MNJ-01']) === null) {
    uji_out('Data dasar belum ada. Jalankan dulu: php api/install.php && php api/seed-all.php');
    exit(1);
}
$adminId = (int) $admin['id'];

    // Ambil ID cabang berdasarkan kode, jangan mengandalkan ID numerik database.
    $ujiBranches = [];
    foreach (['01', '02', '03'] as $branchCode) {
        $branchRow = uji_find($db, 'branches', ['code' => $branchCode]);
        if ($branchRow === null) {
            uji_out('Cabang ' . $branchCode . ' belum tersedia. Jalankan php api/seed-all.php terlebih dahulu.');
            exit(1);
        }
        $ujiBranches[$branchCode] = (int) $branchRow['id'];
    }
// Peta nomor kursus seed -> ID asli di database (ID bisa berbeda bila DB sudah berisi kursus lain).
$CID = [];
foreach ([1 => 'ANG-2026-MNJ-01', 2 => 'ANG-2026-KOM-01', 3 => 'ANG-2026-ADM-01', 4 => 'ANG-2026-MSO-01'] as $n => $code) {
    $CID[$n] = (int) uji_find($db, 'classes', ['code' => $code])['course_id'];
}
foreach ([5 => 'Kursus Server Mode', 6 => 'Program Unggulan Teknologi Informasi', 7 => 'Program Unggulan Desain Grafis'] as $n => $title) {
    $r = $db->prepare("SELECT id FROM courses WHERE title = ? ORDER BY (status = 'published') DESC, id LIMIT 1");
    $r->execute([$title]);
    $CID[$n] = (int) $r->fetchColumn();
    if ($CID[$n] === 0) { uji_out('Kursus "' . $title . '" tidak ditemukan. Jalankan dulu php api/seed-all.php'); exit(1); }
}
elips_ensure_tutor_schema();
elips_ensure_tp_schema();

$db->beginTransaction();
try {
    // ============================================================
    // 1. PENGATURAN SISTEM (hanya bila belum pernah diatur)
    // ============================================================
    $settings = [
        'payment_bank' => ['bankName' => 'Bank Central Asia (BCA)', 'accountNumber' => '8201234567', 'accountHolder' => 'PT ELIPS Edukasi Nusantara', 'note' => 'Cantumkan nama siswa pada berita transfer.'],
        'payment_target' => ['monthly' => 25000000],
        'cert_settings' => ['validityYears' => 3, 'warnDays' => 365, 'numberPrefix' => 'EC', 'numberDigits' => 6, 'autoIssue' => false, 'selfRegistration' => true],
    ];
    foreach ($settings as $name => $value) {
        $db->prepare('INSERT IGNORE INTO app_settings (name, value, updated_at) VALUES (?, ?, UTC_TIMESTAMP())')
            ->execute([$name, json_encode($value, JSON_UNESCAPED_UNICODE)]);
        uji_bump('app_settings', (int) ($db->query('SELECT ROW_COUNT()')->fetchColumn() > 0));
    }
    uji_out('Pengaturan sistem siap');

    // ============================================================
    // 2. PENGGUNA
    // ============================================================
    $mkUser = static function (string $name, string $email, string $phone, string $role, string $status = 'aktif', string $division = '') use ($db, $hash): int {
        $r = uji_find($db, 'users', ['email' => $email]);
        if ($r !== null) { return (int) $r['id']; }
        $id = uji_insert($db, 'users', [
            'name' => $name, 'email' => $email, 'phone' => $phone, 'phone_norm' => elips_normalize_phone($phone),
            'password_hash' => $hash, 'role' => $role, 'division' => $division, 'status' => $status,
            'created_at' => uji_day(-30),
        ]);
        uji_bump('users');
        return $id;
    };

    $adminDua = $mkUser('Admin Kedua (Uji)', 'admin.dua@uji.elips.test', '085710000001', 'admin');
    $t1 = $mkUser('Hendri Kusuma, M.Pd.', 'tentor.uji1@uji.elips.test', '085710000011', 'instruktur');
    $t2 = $mkUser('Maya Anggraini, S.Kom.', 'tentor.uji2@uji.elips.test', '085710000012', 'instruktur');
    $tBaru = $mkUser('Taufik Hidayat', 'tentor.baru@uji.elips.test', '085710000013', 'instruktur', 'menunggu');
    $tOff = $mkUser('Rosa Melati, S.E.', 'tentor.nonaktif@uji.elips.test', '085710000014', 'instruktur', 'nonaktif');

    $names = ['Aditya Rahman', 'Bunga Citra', 'Cahyo Wibowo', 'Dinda Safitri', 'Eko Prasetyo', 'Farah Nabila', 'Gilang Ramadhan', 'Hana Pertiwi',
              'Irfan Maulana', 'Jihan Aulia', 'Kevin Anggara', 'Laras Sekar', 'Mulyadi Hasan', 'Nadia Putri', 'Oka Wirawan', 'Putri Ayu',
              'Qori Ananda', 'Reza Pahlevi', 'Salsa Amelia', 'Tegar Saputra', 'Umi Kalsum', 'Vino Bastian', 'Wulan Sari', 'Yusuf Habibi'];
    $students = [];
    foreach ($names as $i => $n) {
        $no = sprintf('%02d', $i + 1);
        $students[$i + 1] = $mkUser($n, 'siswa' . $no . '@uji.elips.test', '08572000' . sprintf('%04d', $i + 1), 'peserta');
    }
    $sBaru = $mkUser('Zaki Firmansyah (siswa baru, belum kursus)', 'siswa.baru@uji.elips.test', '085720009001', 'peserta');
    $sOff = $mkUser('Anisa Nonaktif', 'siswa.nonaktif@uji.elips.test', '085720009002', 'peserta', 'nonaktif');
    $sMenunggu = [
        $mkUser('Calon Siswa Satu', 'calon1@uji.elips.test', '085720009011', 'peserta', 'menunggu'),
        $mkUser('Calon Siswa Dua', 'calon2@uji.elips.test', '085720009012', 'peserta', 'menunggu'),
        $mkUser('Calon Siswa Tiga', 'calon3@uji.elips.test', '085720009013', 'peserta', 'menunggu'),
    ];
    uji_out('Pengguna siap');

    // Biodata siswa aktif (kolom user_id = PK, jadi memakai INSERT IGNORE).
    $allStudentIds = array_merge(array_values($students), [$sBaru, $sOff]);
    foreach (uji_rows($db, "SELECT id, name, phone FROM users WHERE role = 'peserta' AND status IN ('aktif','nonaktif')") as $u) {
        $db->prepare(
            "INSERT IGNORE INTO student_profiles (user_id, full_name, address, phone, birth_place, birth_date, religion, education_level,
                education_institution, education_major, education_year, occupation, completed_at, created_at)
             VALUES (?, ?, ?, ?, 'Bandung', ?, 'Islam', 'S1', 'Universitas Contoh', 'Manajemen', 2022, 'Karyawan Swasta', UTC_TIMESTAMP(), UTC_TIMESTAMP())"
        )->execute([(int) $u['id'], $u['name'], 'Jl. Contoh No. ' . (int) $u['id'] . ', Bandung', $u['phone'], '1999-0' . (1 + (int) $u['id'] % 9) . '-1' . ((int) $u['id'] % 9)]);
        uji_bump('student_profiles', (int) ($db->query('SELECT ROW_COUNT()')->fetchColumn() > 0));
    }

    // Biodata + berkas tentor (supaya "Lihat data dan berkas" admin terisi).
    $docDir = dirname(__DIR__) . '/storage/tutor-docs';
    $pdf = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
        . "3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 160]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n"
        . "4 0 obj<</Length 52>>stream\nBT /F1 14 Tf 20 80 Td (DOKUMEN CONTOH ELIPS) Tj ET\nendstream endobj\n"
        . "5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n";
    foreach (uji_rows($db, "SELECT id, name, email, phone FROM users WHERE role = 'instruktur' AND status IN ('aktif','nonaktif')") as $t) {
        $db->prepare(
            "INSERT IGNORE INTO tutor_profiles (user_id, full_name, birth_place, birth_date, address, phone, email, completed_at, created_at)
             VALUES (?, ?, 'Jakarta', '1990-05-17', ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())"
        )->execute([(int) $t['id'], $t['name'], 'Jl. Pengajar No. ' . (int) $t['id'] . ', Jakarta', $t['phone'], $t['email']]);
        uji_bump('tutor_profiles', (int) ($db->query('SELECT ROW_COUNT()')->fetchColumn() > 0));
        foreach ([['sertifikat', 'Sertifikat Pelatihan Pengajar'], ['ijazah', 'Ijazah S1'], ['cv', 'Curriculum Vitae']] as [$kind, $label]) {
            $stored = 'uji-' . md5($t['email'] . $kind) . '.pdf';
            if (!is_dir($docDir)) { @mkdir($docDir, 0775, true); }
            if (!is_file($docDir . '/' . $stored)) { @file_put_contents($docDir . '/' . $stored, $pdf); }
            uji_ensure($db, 'tutor_documents', ['user_id' => (int) $t['id'], 'kind' => $kind, 'label' => $label], [
                'original_name' => $label . '.pdf', 'stored_name' => $stored, 'mime' => 'application/pdf', 'size_bytes' => strlen($pdf),
            ]);
        }
    }
    uji_out('Biodata siswa dan tentor siap');

    // ============================================================
    // 3. PENDAFTAR (course_registrations) + LINK AKTIVASI
    // ============================================================
    $mkReg = static function (array $d) use ($db): int {
        $phone = (string) $d['phone'];
        [$id] = uji_ensure($db, 'course_registrations', ['email' => $d['email'], 'course_id' => $d['course_id']], [
            'course_title' => $d['course_title'], 'class_id' => $d['class_id'] ?? null, 'class_name' => $d['class_name'] ?? '',
            'amount_due' => $d['amount_due'], 'name' => $d['name'], 'birth_place' => 'Bandung', 'birth_date' => '1998-03-14',
            'address' => 'Jl. Pendaftar No. ' . random_int(1, 99), 'phone' => $phone, 'phone_norm' => elips_normalize_phone($phone),
            'status' => $d['status'], 'student_id' => $d['student_id'] ?? null,
            'activation_sent_at' => $d['activation_sent_at'] ?? null, 'notes' => $d['notes'] ?? '',
            'created_at' => gmdate('Y-m-d H:i:s', time() - $d['age_days'] * 86400),
        ]);
        return $id;
    };
    $course = static function (int $id) use ($db): array { return uji_find($db, 'courses', ['id' => $id]); };
    $regs = [];
    // baru
    foreach ([[$CID[1], 'Pendaftar Baru A'], [$CID[3], 'Pendaftar Baru B'], [$CID[6], 'Pendaftar Baru C']] as $k => [$cid, $nm]) {
        $c = $course($cid);
        $regs['baru' . $k] = $mkReg(['course_id' => $cid, 'course_title' => $c['title'], 'amount_due' => $c['price'], 'name' => $nm,
            'email' => 'pendaftar.baru' . ($k + 1) . '@uji.elips.test', 'phone' => '08573000010' . $k, 'status' => 'baru', 'age_days' => 1 + $k]);
    }
    // dihubungi
    foreach ([[$CID[2], 'Pendaftar Dihubungi A'], [$CID[4], 'Pendaftar Dihubungi B']] as $k => [$cid, $nm]) {
        $c = $course($cid);
        $regs['hub' . $k] = $mkReg(['course_id' => $cid, 'course_title' => $c['title'], 'amount_due' => $c['price'], 'name' => $nm,
            'email' => 'pendaftar.hubungi' . ($k + 1) . '@uji.elips.test', 'phone' => '08573000020' . $k, 'status' => 'dihubungi',
            'notes' => 'Sudah dihubungi lewat WhatsApp, menunggu konfirmasi jadwal.', 'age_days' => 3 + $k]);
    }
    // menunggu aktivasi (akun status menunggu + link aktivasi)
    foreach ($sMenunggu as $k => $uid) {
        $cid = [$CID[1], $CID[2], $CID[7]][$k];
        $c = $course($cid);
        $u = uji_find($db, 'users', ['id' => $uid]);
        $regId = $mkReg(['course_id' => $cid, 'course_title' => $c['title'], 'amount_due' => $c['price'], 'name' => $u['name'],
            'email' => $u['email'], 'phone' => $u['phone'], 'status' => 'menunggu', 'student_id' => $uid,
            'activation_sent_at' => gmdate('Y-m-d H:i:s', time() - 86400), 'age_days' => 2 + $k]);
        $tok = elips_token_issue($uid, 'activation', $regId, null, ELIPS_ACTIVATION_TOKEN_DAYS . ' DAY', $adminId);
        $links[] = ['Aktivasi siswa (' . $u['email'] . ')', $base . '/activate.php?token=' . $tok['token']];
    }
    // batal
    foreach ([[$CID[1], 'Pendaftar Batal A', 'Calon siswa mengundurkan diri.'], [$CID[3], 'Pendaftar Batal B', 'Nomor tidak dapat dihubungi.']] as $k => [$cid, $nm, $why]) {
        $c = $course($cid);
        $regs['batal' . $k] = $mkReg(['course_id' => $cid, 'course_title' => $c['title'], 'amount_due' => $c['price'], 'name' => $nm,
            'email' => 'pendaftar.batal' . ($k + 1) . '@uji.elips.test', 'phone' => '08573000040' . $k, 'status' => 'batal', 'notes' => $why, 'age_days' => 9 + $k]);
    }
    uji_out('Pendaftar siap (baru, dihubungi, menunggu, terdaftar, batal)');

    // Tentor belum aktivasi: link aktivasi tentor
    $tok = elips_token_issue($tBaru, 'tutor_activation', null, null, ELIPS_ACTIVATION_TOKEN_DAYS . ' DAY', $adminId);
    $links[] = ['Aktivasi tentor (tentor.baru@uji.elips.test)', $base . '/activate-tentor.php?token=' . $tok['token']];

    // ============================================================
    // 4. PERMINTAAN RESET SANDI
    // ============================================================
    $resets = [[$students[1], 'pending'], [$students[2], 'sent'], [$students[3], 'done'], [$students[4], 'cancelled'], [$students[5], 'pending']];
    foreach ($resets as [$uid, $st]) {
        $req = uji_find($db, 'password_reset_requests', ['user_id' => $uid, 'status' => $st]);
        if ($req === null) {
            $rid = uji_insert($db, 'password_reset_requests', [
                'user_id' => $uid, 'status' => $st, 'requested_at' => gmdate('Y-m-d H:i:s', time() - 3600 * (2 + $uid)),
                'requested_ip' => '127.0.0.1', 'handled_by' => in_array($st, ['sent', 'done', 'cancelled'], true) ? $adminId : null,
                'handled_at' => in_array($st, ['sent', 'done', 'cancelled'], true) ? gmdate('Y-m-d H:i:s') : null,
            ]);
            uji_bump('password_reset_requests');
        } else {
            $rid = (int) $req['id'];
        }
        if ($st === 'sent') {
            $tok = elips_token_issue($uid, 'reset', null, $rid, ELIPS_RESET_TOKEN_HOURS . ' HOUR', $adminId);
            $u = uji_find($db, 'users', ['id' => $uid]);
            $links[] = ['Reset sandi (' . $u['email'] . ')', $base . '/reset-password.php?token=' . $tok['token']];
        }
    }
    uji_out('Permintaan reset sandi siap (pending, sent, done, cancelled)');

    // ============================================================
    // 5. KELAS DENGAN SETIAP STATUS
    // ============================================================
    $versionOf = static function (int $courseId) use ($db): int {
        $r = $db->prepare("SELECT id FROM curriculum_versions WHERE course_id = ? ORDER BY (status = 'locked') DESC, id LIMIT 1");
        $r->execute([$courseId]);
        return (int) $r->fetchColumn();
    };
    $mkClass = static function (string $code, string $name, int $courseId, int $branch, ?int $tutor, string $start, string $end, int $quota, string $status, string $sched, string $note = '') use ($db, $versionOf, $adminId): int {
        [$id, $new] = uji_ensure($db, 'classes', ['code' => $code], [
            'name' => $name, 'course_id' => $courseId, 'curriculum_version_id' => $versionOf($courseId), 'branch_id' => $branch,
            'instructor_id' => $tutor, 'period_start' => $start, 'period_end' => $end, 'quota' => $quota,
            'location' => 'Kampus Uji', 'room' => 'R-UJI', 'schedule_note' => $sched, 'planned_jp' => 24, 'status' => $status,
            'notes' => $note, 'created_by' => $adminId,
        ]);
        // Perbarui cabang pada kelas uji yang sudah pernah dibuat.
        $db->prepare('UPDATE classes SET branch_id = ? WHERE id = ?')->execute([$branch, $id]);
        if ($new && $tutor !== null) {
            uji_insert($db, 'class_instructor_histories', ['class_id' => $id, 'instructor_id' => $tutor, 'started_at' => $start, 'reason' => 'Penugasan awal (data uji).', 'actor_id' => $adminId]);
            uji_bump('class_instructor_histories');
        }
        return $id;
    };
    // Catatan: aplikasi otomatis mengubah kelas draft/ready yang belum mulai menjadi "Pendaftaran" (open),
    // jadi kelas-kelas ini disemai langsung sebagai open.
    $cDraft = $mkClass('ANG-UJI-BUKA', 'Angkatan Uji: Pendaftaran (belum ada tentor)', $CID[6], $ujiBranches['01'], null, uji_day(30), uji_day(110), 20, 'open', 'Belum dijadwalkan', 'Kelas pendaftaran tanpa tentor, untuk uji ubah/hapus/tetapkan tentor.');
    $cReady = $mkClass('ANG-UJI-JADWAL', 'Angkatan Uji: Pendaftaran (sesi sudah terjadwal)', $CID[7], $ujiBranches['02'], $t2, uji_day(5), uji_day(60), 15, 'open', 'Sabtu, 09.00-12.00', 'Belum mulai; sesi sudah dibuat dan ada yang confirmed.');
    $cCancel = $mkClass('ANG-UJI-BATAL', 'Angkatan Uji: Dibatalkan', $CID[5], $ujiBranches['03'], $t1, uji_day(-20), uji_day(40), 15, 'cancelled', 'Jumat, 13.00-15.00', 'Dibatalkan karena peserta kurang.');
    $cArsip = $mkClass('ANG-UJI-ARSIP', 'Angkatan Uji: Arsip', $CID[2], $ujiBranches['01'], $t1, uji_day(-200), uji_day(-120), 15, 'archived', 'Senin, 10.00-12.00', 'Angkatan lama yang sudah diarsipkan.');
    $cLengkap = $mkClass('ANG-UJI-LENGKAP', 'Angkatan Uji: Lengkap (semua status)', $CID[2], $ujiBranches['01'], $t1, uji_day(-50), uji_day(40), 30, 'ongoing', 'Selasa & Kamis, 09.00-11.00', 'Mencakup semua status sesi, presensi, tugas, ujian, materi.');
    $cNilai = $mkClass('ANG-UJI-NILAI', 'Angkatan Uji: Penilaian Akhir', $CID[3], $ujiBranches['03'], $t2, uji_day(-60), uji_day(14), 20, 'ongoing', 'Rabu, 13.00-16.00', 'Untuk uji nilai akhir dan kirim ke operasional.');
    $cTutup = $mkClass('ANG-UJI-TUTUP', 'Angkatan Uji: Siap Ditutup (alur nilai akhir penuh)', $CID[6], $ujiBranches['01'], $t2, uji_day(-60), uji_day(-1), 20, 'ongoing', 'Jumat, 09.00-11.00', 'Semua materi terkonfirmasi, semua sesi selesai: tutup sebagai admin, lalu tentor isi dan kirim nilai akhir.');
    $cSelesai = $mkClass('ANG-UJI-SELESAI', 'Angkatan Uji: Selesai (sertifikat siap/tertahan)', $CID[5], $ujiBranches['02'], $t2, uji_day(-110), uji_day(-30), 15, 'completed', 'Kamis, 09.00-11.00', 'Nilai sudah dikirim; sertifikat belum diterbitkan.');
    foreach ([[$cLengkap, 'conditional', 1], [$cReady, 'scheduled', 0], [$cNilai, 'sequential', 0]] as [$cid, $mode, $appr]) {
        uji_ensure($db, 'class_material_settings', ['class_id' => $cid], ['access_mode' => $mode, 'require_instructor_approval' => $appr, 'notes' => 'Data uji.', 'updated_by' => $adminId]);
    }
    uji_out('Kelas uji siap (pendaftaran x2, batal, arsip, lengkap, nilai, siap-tutup, selesai)');

    // ============================================================
    // 6. ENROLLMENT
    // ============================================================
    $enroll = static function (int $sid, int $cid, string $status = 'active') use ($db): int {
        $c = uji_find($db, 'classes', ['id' => $cid]);
        [$id] = uji_ensure($db, 'enrollments', ['student_id' => $sid, 'class_id' => $cid], [
            'course_id' => (int) $c['course_id'], 'enrolled_by' => 'admin', 'enrolled_at' => $c['period_start'], 'status' => $status,
        ]);
        return $id;
    };
    $en = [];
    foreach (range(1, 12) as $n) { $en['L'][$n] = $enroll($students[$n], $cLengkap); }
    foreach (range(13, 20) as $n) { $en['N'][$n] = $enroll($students[$n], $cNilai); }
    foreach ([21, 22, 23] as $n) { $en['R'][$n] = $enroll($students[$n], $cReady); }
    foreach (range(19, 24) as $n) { $en['T'][$n] = $enroll($students[$n], $cTutup); }
    $en['A'][24] = $enroll($students[24], $cArsip, 'completed');
    $en['A']['off'] = $enroll($sOff, $cArsip, 'dihentikan');
    foreach (range(13, 17) as $n) { $en['S'][$n] = $enroll($students[$n], $cSelesai, 'completed'); }
    $en['S'][18] = $enroll($students[18], $cSelesai, 'completed');
    $enroll($students[19], $cCancel, 'cancelled');
    // dua pendaftar berstatus "terdaftar" (sudah jadi siswa aktif)
    foreach ([[$CID[1], 'Pendaftar Terdaftar A', $students[7], 1], [$CID[2], 'Pendaftar Terdaftar B', $students[8], 2]] as $k => [$cid, $nm, $uid, $classNo]) {
        $c = $course($cid);
        $cls = uji_find($db, 'classes', ['code' => $classNo === 1 ? 'ANG-2026-MNJ-01' : 'ANG-2026-KOM-01']);
        $u = uji_find($db, 'users', ['id' => $uid]);
        $eid = $enroll($uid, (int) $cls['id']);
        $rid = $mkReg(['course_id' => $cid, 'course_title' => $c['title'], 'class_id' => (int) $cls['id'], 'class_name' => $cls['name'], 'amount_due' => $c['price'],
            'name' => $u['name'], 'email' => 'terdaftar' . ($k + 1) . '@uji.elips.test', 'phone' => '08573000050' . $k, 'status' => 'terdaftar',
            'student_id' => $uid, 'age_days' => 15 + $k]);
        $db->prepare('UPDATE course_registrations SET enrollment_id = ?, converted_at = UTC_TIMESTAMP() WHERE id = ? AND enrollment_id IS NULL')->execute([$eid, $rid]);
        $regs['terdaftar' . $k] = [$rid, $eid];
    }
    uji_out('Enrollment siap');

    // ============================================================
    // 7. SESI (semua status), PRESENSI (semua status), KOREKSI
    // ============================================================
    $modules = array_column(uji_rows($db, 'SELECT id FROM modules WHERE course_id = ' . $CID[2] . ' ORDER BY sort_order, id'), 'id');
    $mkSession = static function (int $classId, int $no, string $title, int $offset, string $status, ?int $tutor, ?int $module, ?int $from = null, string $note = '') use ($db, $adminId): int {
        [$id] = uji_ensure($db, 'class_sessions', ['class_id' => $classId, 'session_number' => $no], [
            'title' => $title, 'module_id' => $module, 'session_date' => uji_day($offset), 'start_time' => '09:00:00', 'end_time' => '11:00:00',
            'location' => 'Kampus Uji', 'room' => 'R-UJI', 'instructor_id' => $tutor, 'planned_jp' => 2, 'actual_jp' => $status === 'completed' ? 2 : 0,
            'status' => $status, 'rescheduled_from_id' => $from, 'notes' => $note, 'created_by' => $adminId,
        ]);
        return $id;
    };
    $sess = [];
    $plan = [ // no, judul, offset hari, status
        [1, 'Pengantar & Kontrak Belajar', -35, 'completed'], [2, 'Komunikasi Verbal', -28, 'completed'], [3, 'Komunikasi Non-Verbal', -21, 'completed'],
        [4, 'Mendengarkan Aktif (tentor tidak hadir)', -14, 'no_show'], [5, 'Komunikasi Tim (dibatalkan)', -10, 'cancelled'],
        [6, 'Menangani Konflik (dijadwalkan ulang)', -7, 'rescheduled'], [8, 'Presentasi (hari ini)', 0, 'confirmed'],
        [9, 'Negosiasi', 7, 'scheduled'], [10, 'Evaluasi Akhir', 14, 'scheduled'],
    ];
    foreach ($plan as $i => [$no, $title, $off, $st]) {
        $sess[$no] = $mkSession($cLengkap, $no, $title, $off, $st, $t1, $modules[$i % max(1, count($modules))] ?? null, null, $st === 'cancelled' ? 'Dibatalkan: tentor sakit.' : '');
    }
    $sess[7] = $mkSession($cLengkap, 7, 'Menangani Konflik (jadwal baru)', 3, 'scheduled', $t1, $modules[5] ?? null, $sess[6], 'Hasil jadwal ulang sesi 6.');
    // sesi kelas lain
    foreach ([1, 2, 3, 4] as $k) { $mkSession($cReady, $k, 'Sesi Ready ' . $k, 5 + 7 * ($k - 1), $k <= 2 ? 'confirmed' : 'scheduled', $t2, null); }
    foreach ([1, 2, 3, 4, 5, 6] as $k) { $mkSession($cNilai, $k, 'Sesi Nilai ' . $k, -55 + 8 * $k, 'completed', $t2, null); }
    foreach ([1, 2, 3, 4] as $k) { $mkSession($cTutup, $k, 'Sesi Tutup ' . $k, -55 + 12 * $k, 'completed', $t2, null); }
    foreach ([1, 2, 3] as $k) { $mkSession($cSelesai, $k, 'Sesi Selesai ' . $k, -100 + 14 * $k, 'completed', $t2, null); }
    $mkSession($cArsip, 1, 'Sesi Arsip 1', -190, 'completed', $t1, null);
    uji_out('Sesi siap (scheduled, confirmed, completed, rescheduled, cancelled, no_show)');

    $attStatuses = ['present', 'late', 'permission', 'sick', 'absent', 'excused'];
    $attIndex = 0;
    foreach ([1, 2, 3, 8] as $sn) {
        foreach ($en['L'] as $n => $eid) {
            $st = $attStatuses[($n + $sn) % 6];
            [$aid, $new] = uji_ensure($db, 'attendances', ['session_id' => $sess[$sn], 'enrollment_id' => $eid], [
                'student_id' => $students[$n], 'status' => $st, 'recorded_by' => $t1, 'recorded_at' => gmdate('Y-m-d H:i:s'),
                'note' => $st === 'sick' ? 'Surat dokter dilampirkan.' : '', 'correction_reason' => '',
            ]);
            if ($new && $attIndex++ < 3) {
                $db->prepare("UPDATE attendances SET status = 'present', corrected_at = UTC_TIMESTAMP(), correction_reason = ? WHERE id = ?")
                    ->execute(['Koreksi: siswa hadir, salah input saat sesi.', $aid]);
                uji_ensure($db, 'attendance_corrections', ['attendance_id' => $aid], [
                    'session_id' => $sess[$sn], 'enrollment_id' => $eid, 'old_status' => $st, 'new_status' => 'present',
                    'reason' => 'Koreksi: siswa hadir, salah input saat sesi.', 'actor_id' => $adminId, 'actor_name' => 'Administrator', 'actor_role' => 'admin',
                ]);
            }
        }
    }
    foreach ([1, 2, 3, 4, 5, 6] as $sn) { // kelas nilai: hadir hampir semua
        $sid = (int) uji_find($db, 'class_sessions', ['class_id' => $cNilai, 'session_number' => $sn])['id'];
        foreach ($en['N'] as $n => $eid) {
            uji_ensure($db, 'attendances', ['session_id' => $sid, 'enrollment_id' => $eid], [
                'student_id' => $students[$n], 'status' => ($n + $sn) % 7 === 0 ? 'absent' : 'present', 'recorded_by' => $t2, 'recorded_at' => gmdate('Y-m-d H:i:s'), 'note' => '', 'correction_reason' => '',
            ]);
        }
    }
    uji_out('Presensi siap (present, late, permission, sick, absent, excused) + koreksi');

    // ============================================================
    // 8. MATERI TAMBAHAN KELAS (semua tipe & akses)
    // ============================================================
    $materials = [
        ['Ringkasan Komunikasi Efektif', 'text', 'required', 'active', 'Isi ringkasan materi dalam bentuk teks.'],
        ['Modul PDF Komunikasi', 'document', 'required', 'active', ''],
        ['Video: Teknik Mendengarkan', 'video', 'optional', 'active', 'https://example.com/video/mendengarkan'],
        ['Artikel Pendukung', 'link', 'reference', 'active', 'https://example.com/artikel'],
        ['Template Notulen', 'file', 'optional', 'active', ''],
        ['Studi Kasus Konflik', 'text', 'required', 'active', 'Studi kasus yang akan dibahas di kelas.'],
        ['Slide Presentasi (disembunyikan)', 'document', 'reference', 'hidden', ''],
        ['Video Negosiasi', 'video', 'required', 'active', 'https://example.com/video/negosiasi'],
    ];
    $matIds = [];
    foreach ($materials as $i => [$title, $type, $access, $status, $content]) {
        [$matIds[$i]] = uji_ensure($db, 'class_materials', ['class_id' => $cLengkap, 'title' => $title], [
            'description' => 'Data uji.', 'type' => $type, 'content' => $content,
            'file_name' => in_array($type, ['document', 'file'], true) ? strtolower(str_replace(' ', '-', $title)) . '.pdf' : '',
            'file_path' => '', 'file_size' => in_array($type, ['document', 'file'], true) ? 120000 : null,
            'mime_type' => in_array($type, ['document', 'file'], true) ? 'application/pdf' : '',
            'access_level' => $access, 'available_from' => $i === 7 ? uji_day(7) : null, 'status' => $status, 'reason' => '',
            'sort_order' => $i + 1, 'created_by' => $t1,
        ]);
    }
    // progres: sebagian dikonfirmasi tentor, sebagian ditandai siswa sendiri (menunggu konfirmasi)
    foreach ([1, 2, 3, 4, 5, 6] as $n) {
        foreach ([0, 1, 2] as $m) {
            if ($m > $n % 3) { continue; }
            uji_ensure($db, 'class_material_progress', ['enrollment_id' => $en['L'][$n], 'material_id' => $matIds[$m]], [
                'class_id' => $cLengkap, 'student_id' => $students[$n], 'completed_by' => $n % 2 === 0 ? $students[$n] : $t1,
            ]);
        }
    }
    uji_out('Materi kelas siap (text, document, video, link, file; wajib/opsional/referensi; aktif/disembunyikan)');

    // ============================================================
    // 9. TUGAS (4 tipe, 4 status) + PENGUMPULAN (6 status)
    // ============================================================
    $versionL = $versionOf($CID[2]);
    $assign = [
        ['Tugas 1: Ringkasan Bacaan', 'file_upload', 'closed', -20, 100, 1, 'pdf,docx'],
        ['Tugas 2: Refleksi Komunikasi', 'text_submission', 'published', 6, 100, 0, ''],
        ['Tugas 3: Praktik Presentasi di Kelas', 'in_class_practice', 'published', 3, 100, 0, ''],
        ['Tugas 4: Referensi Studi Kasus', 'external_reference', 'published', 10, 100, 0, ''],
        ['Tugas 5: Draf (belum terbit)', 'text_submission', 'draft', 20, 100, 0, ''],
        ['Tugas 6: Diarsipkan', 'file_upload', 'archived', -60, 100, 1, 'pdf'],
    ];
    $aid = [];
    foreach ($assign as $i => [$title, $type, $status, $due, $max, $reqFile, $allowed]) {
        [$aid[$i]] = uji_ensure($db, 'assignments', ['class_id' => $cLengkap, 'title' => $title], [
            'curriculum_version_id' => $versionL, 'module_id' => $modules[$i % max(1, count($modules))] ?? null, 'lesson_id' => null,
            'instructions' => 'Instruksi tugas contoh untuk pengujian.', 'type' => $type, 'open_at' => uji_day($due - 14) . ' 08:00:00',
            'due_at' => uji_day($due) . ' 23:59:00', 'max_score' => $max, 'weight' => 20, 'require_file' => $reqFile,
            'allowed_types' => $allowed, 'max_file_size' => 2097152, 'status' => $status, 'created_by' => $t1,
        ]);
    }
    $subStatuses = ['submitted', 'late', 'reviewed', 'revision_requested', 'resubmitted', 'accepted'];
    $actionOf = ['submitted' => 'submit', 'late' => 'submit', 'reviewed' => 'score', 'revision_requested' => 'revision', 'resubmitted' => 'submit', 'accepted' => 'accept'];
    foreach (range(1, 10) as $n) { // siswa 11-12 sengaja belum mengumpulkan
        $st = $subStatuses[($n - 1) % 6];
        $scored = in_array($st, ['reviewed', 'accepted'], true);
        [$sid, $new] = uji_ensure($db, 'submissions', ['assignment_id' => $aid[0], 'enrollment_id' => $en['L'][$n]], [
            'student_id' => $students[$n], 'status' => $st, 'text_answer' => 'Ringkasan bacaan oleh siswa ' . $n . '.',
            'submitted_at' => uji_day(-22) . ' 10:00:00', 'is_late' => $st === 'late' ? 1 : 0, 'score' => $scored ? 70 + $n * 2 : null,
            'feedback' => $st === 'revision_requested' ? 'Tambahkan kesimpulan dan sumber rujukan.' : ($scored ? 'Sudah baik.' : ''),
            'reviewed_by' => in_array($st, ['submitted', 'late'], true) ? null : $t1,
            'reviewed_at' => in_array($st, ['submitted', 'late'], true) ? null : gmdate('Y-m-d H:i:s'),
            'revision_count' => in_array($st, ['revision_requested', 'resubmitted'], true) ? 1 : 0,
        ]);
        if ($new) {
            uji_insert($db, 'submission_reviews', ['submission_id' => $sid, 'reviewer_id' => in_array($st, ['submitted', 'late', 'resubmitted'], true) ? $students[$n] : $t1,
                'action' => $actionOf[$st], 'score' => $scored ? 70 + $n * 2 : null, 'note' => '', 'created_at' => gmdate('Y-m-d H:i:s')]);
            uji_bump('submission_reviews');
        }
    }
    foreach (range(1, 6) as $n) { // tugas teks: sebagian sudah, sebagian belum
        uji_ensure($db, 'submissions', ['assignment_id' => $aid[1], 'enrollment_id' => $en['L'][$n]], [
            'student_id' => $students[$n], 'status' => 'submitted', 'text_answer' => 'Refleksi: komunikasi efektif membutuhkan empati. (siswa ' . $n . ')',
            'submitted_at' => uji_day(-1) . ' 15:00:00', 'is_late' => 0, 'score' => null, 'feedback' => '', 'reviewed_by' => null, 'reviewed_at' => null, 'revision_count' => 0,
        ]);
    }
    uji_out('Tugas siap (4 tipe) + pengumpulan (submitted, late, reviewed, revision_requested, resubmitted, accepted)');

    // ============================================================
    // 10. UJIAN (5 tipe, 4 status) + PESERTA (4 status) + HASIL (4 status)
    // ============================================================
    $exams = [
        ['UTS Tertulis', 'written', 'published', -10], ['Ujian Praktik Presentasi', 'practical', 'published', 5],
        ['Ujian Lisan Negosiasi', 'oral', 'closed', -3], ['Proyek Akhir Tim', 'project', 'draft', 25], ['Ujian Lainnya (arsip)', 'other', 'archived', -40],
    ];
    $eid2 = [];
    foreach ($exams as $i => [$title, $type, $status, $off]) {
        [$eid2[$i]] = uji_ensure($db, 'exams', ['class_id' => $cLengkap, 'title' => $title], [
            'curriculum_version_id' => $versionL, 'description' => 'Ujian contoh.', 'type' => $type, 'exam_date' => uji_day($off),
            'start_time' => '09:00:00', 'duration_minutes' => 90, 'max_score' => 100, 'weight' => 20, 'instructions' => 'Bawa alat tulis.',
            'status' => $status, 'created_by' => $t1,
        ]);
    }
    $partSt = ['registered', 'attended', 'absent', 'excused'];
    $resSt = ['graded', 'not_assessed', 'missing', 'excused'];
    foreach ([0, 1, 2] as $i) {
        foreach ($en['L'] as $n => $eid) {
            $ps = $partSt[($n + $i) % 4];
            uji_ensure($db, 'exam_participants', ['exam_id' => $eid2[$i], 'enrollment_id' => $eid], ['student_id' => $students[$n], 'status' => $ps, 'note' => '']);
            if ($i !== 1) {
                $rs = $resSt[($n + $i) % 4];
                uji_ensure($db, 'exam_results', ['exam_id' => $eid2[$i], 'enrollment_id' => $eid], [
                    'student_id' => $students[$n], 'score' => $rs === 'graded' ? 60 + ($n * 3) % 40 : null, 'status' => $rs,
                    'graded_by' => $rs === 'graded' ? $t1 : null, 'graded_at' => $rs === 'graded' ? gmdate('Y-m-d H:i:s') : null, 'note' => '',
                ]);
            }
        }
    }
    uji_out('Ujian siap (written, practical, oral, project, other) + peserta + hasil');

    // ============================================================
    // 11. KELAS NILAI AKHIR: progres materi + nilai akhir (lengkap/draf/kosong)
    // ============================================================
    $lessonsN = array_column(uji_rows($db, 'SELECT id FROM lessons WHERE curriculum_version_id = ' . $versionOf($CID[3])), 'id');
    foreach ($en['N'] as $n => $eid) {
        $doneAll = $n <= 18; // siswa 19-20 materinya belum lengkap (uji tolak "belum dikonfirmasi")
        foreach ($lessonsN as $k => $lid) {
            if (!$doneAll && $k >= 5) { continue; }
            uji_ensure($db, 'class_lesson_progress', ['enrollment_id' => $eid, 'lesson_id' => $lid], ['class_id' => $cNilai, 'student_id' => $students[$n], 'completed_by' => $t2]);
        }
    }
    $mkFinal = static function (int $classId, int $eid, int $sid, string $mode, int $seed) use ($db, $t2): void {
        if (uji_find($db, 'final_grades', ['class_id' => $classId, 'enrollment_id' => $eid]) !== null) { return; }
        $structure = [
            ['title' => 'Materi 1: Dasar Administrasi', 'items' => [['title' => 'Pengantar', 'jp' => 4], ['title' => 'Kearsipan', 'jp' => 6]]],
            ['title' => 'Materi 2: Praktik Perkantoran', 'items' => [['title' => 'Surat Menyurat', 'jp' => 6], ['title' => 'Aplikasi Perkantoran', 'jp' => 8]]],
        ];
        $k = 0;
        foreach ($structure as $g => $group) {
            foreach ($group['items'] as $i => $item) {
                $fill = $mode === 'complete' || ($mode === 'draft' && $k < 2);
                $structure[$g]['items'][$i]['score'] = $fill ? 70 + (($seed * 7 + $k * 5) % 28) : null;
                $k++;
            }
        }
        $m = elips_tp_final_metrics($structure);
        uji_insert($db, 'final_grades', [
            'class_id' => $classId, 'enrollment_id' => $eid, 'student_id' => $sid, 'structure' => json_encode($structure, JSON_UNESCAPED_UNICODE),
            'average' => $m['average'], 'predicate' => $m['predicate'], 'total_jp' => $m['jp'], 'item_count' => $m['count'], 'filled_count' => $m['filled'],
            'status' => $mode === 'complete' ? 'complete' : 'draft', 'updated_by' => $t2, 'updated_at' => gmdate('Y-m-d H:i:s'),
        ]);
        uji_bump('final_grades');
    };
    foreach ($en['N'] as $n => $eid) {
        $mode = $n <= 17 ? 'complete' : ($n <= 19 ? 'draft' : 'none');
        if ($mode !== 'none') { $mkFinal($cNilai, $eid, $students[$n], $mode, $n); }
    }
    // kelas "siap ditutup": seluruh materi terkonfirmasi, nilai akhir belum diisi
    $lessonsT = array_column(uji_rows($db, 'SELECT id FROM lessons WHERE curriculum_version_id = ' . $versionOf($CID[6])), 'id');
    foreach ($en['T'] as $n => $eid) {
        foreach ($lessonsT as $lid) {
            uji_ensure($db, 'class_lesson_progress', ['enrollment_id' => $eid, 'lesson_id' => $lid], ['class_id' => $cTutup, 'student_id' => $students[$n], 'completed_by' => $t2]);
        }
    }
    // kelas selesai: seluruh nilai lengkap + sudah dikirim ke operasional
    $lessonsS = array_column(uji_rows($db, 'SELECT id FROM lessons WHERE curriculum_version_id = ' . $versionOf($CID[5])), 'id');
    foreach ($en['S'] as $n => $eid) {
        $mkFinal($cSelesai, $eid, $students[$n], 'complete', $n);
        foreach ($lessonsS as $lid) {
            uji_ensure($db, 'class_lesson_progress', ['enrollment_id' => $eid, 'lesson_id' => $lid], ['class_id' => $cSelesai, 'student_id' => $students[$n], 'completed_by' => $t2]);
        }
    }
    if (uji_find($db, 'final_dispatches', ['class_id' => $cSelesai]) === null) {
        uji_insert($db, 'final_dispatches', ['class_id' => $cSelesai, 'sent_by' => $t2, 'sent_at' => gmdate('Y-m-d H:i:s'), 'student_count' => count($en['S'])]);
        uji_bump('final_dispatches');
    }
    uji_out('Nilai akhir siap (lengkap, draf, kosong; satu kelas sudah dikirim)');

    // ============================================================
    // 12. TAGIHAN + PEMBAYARAN (semua status)
    // ============================================================
    // Penghitung nomor siswa: pastikan barisnya ada dan tidak di bawah nomor yang sudah terpakai.
    $db->exec("INSERT IGNORE INTO counters (name, value) VALUES ('student_number', 0)");
    $db->exec("UPDATE counters SET value = GREATEST(value, COALESCE((SELECT MAX(number_seq) FROM invoices), 0)) WHERE name = 'student_number'");
    $proofDir = dirname(__DIR__) . '/storage/payment-proofs';
    if (!is_dir($proofDir)) { @mkdir($proofDir, 0775, true); }
    if (!is_file($proofDir . '/.htaccess')) { @file_put_contents($proofDir . '/.htaccess', "Require all denied\nDeny from all\n"); }
    $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');
    $mkPay = static function (int $invId, string $key, float $amount, string $method, string $status, string $source, int $daysAgo, array $x = []) use ($db, $adminId, $png, $proofDir): void {
        $note = '[uji] ' . $key;
        if (uji_find($db, 'payments', ['invoice_id' => $invId, 'note' => $note]) !== null) { return; }
        $proof = null; $mime = '';
        if ($source === 'student' && $method !== 'tunai') {
            $proof = 'uji-' . md5($invId . $key) . '.png'; $mime = 'image/png';
            if (!is_file($proofDir . '/' . $proof)) { @file_put_contents($proofDir . '/' . $proof, $png); }
        }
        $at = gmdate('Y-m-d H:i:s', time() - $daysAgo * 86400);
        uji_insert($db, 'payments', [
            'invoice_id' => $invId, 'amount' => $amount, 'method' => $method, 'paid_date' => gmdate('Y-m-d', time() - $daysAgo * 86400), 'note' => $note,
            'proof_file' => $proof, 'proof_mime' => $mime, 'status' => $status, 'source' => $source, 'submitted_by' => $source === 'admin' ? $adminId : ($x['by'] ?? null),
            'verified_by' => in_array($status, ['verified', 'rejected'], true) ? $adminId : null,
            'verified_at' => in_array($status, ['verified', 'rejected'], true) ? $at : null,
            'reject_reason' => $status === 'rejected' ? 'Nominal pada bukti tidak sesuai dengan mutasi rekening.' : '',
            'void_reason' => $status === 'void' ? 'Bukti ganda, dibatalkan admin.' : '',
            'voided_by' => $status === 'void' ? $adminId : null, 'voided_at' => $status === 'void' ? $at : null, 'created_at' => $at,
        ]);
        uji_bump('payments');
    };
    $enrs = uji_rows($db, "SELECT e.id, e.student_id, e.class_id, e.course_id, c.title AS course_title, c.price, k.name AS class_name
                           FROM enrollments e JOIN courses c ON c.id = e.course_id LEFT JOIN classes k ON k.id = e.class_id
                           WHERE e.status IN ('active','completed') AND e.class_id IS NOT NULL ORDER BY e.id");
    $regByEnr = [];
    foreach ([$regs['terdaftar0'] ?? null, $regs['terdaftar1'] ?? null] as $pair) { if ($pair) { $regByEnr[$pair[1]] = $pair[0]; } }
    $sEnr = array_flip($en['S']);
    foreach ($enrs as $i => $e) {
        $inv = uji_find($db, 'invoices', ['enrollment_id' => (int) $e['id']]);
        if ($inv === null) {
            $invId = uji_insert($db, 'invoices', [
                'registration_id' => $regByEnr[(int) $e['id']] ?? null, 'student_id' => (int) $e['student_id'], 'enrollment_id' => (int) $e['id'],
                'course_id' => (int) $e['course_id'], 'class_id' => (int) $e['class_id'], 'course_title' => $e['course_title'],
                'class_name' => (string) $e['class_name'], 'amount_due' => $e['price'], 'status' => 'unpaid', 'created_at' => gmdate('Y-m-d H:i:s', time() - (30 + $i) * 86400),
            ]);
            uji_bump('invoices');
        } else {
            $invId = (int) $inv['id'];
        }
        $due = (float) $e['price'];
        $sid = (int) $e['student_id'];
        if (isset($sEnr[(int) $e['id']])) { // kelas selesai: 15 ke bawah lunas (siap terbit), sisanya belum (tertahan)
            if ($sEnr[(int) $e['id']] <= 15) {
                $mkPay($invId, 'pelunasan kelas selesai', $due, 'transfer', 'verified', 'student', 40, ['by' => $sid]);
            }
            elips_invoice_recalc($invId);
            continue;
        }
        switch ($i % 8) {
            case 0: $mkPay($invId, 'lunas transfer', $due, 'transfer', 'verified', 'student', 6, ['by' => $sid]); break;
            case 1: $mkPay($invId, 'cicilan 1', round($due * 0.5, 2), 'transfer', 'verified', 'student', 25, ['by' => $sid]);
                    $mkPay($invId, 'cicilan 2', round($due * 0.5, 2), 'e-wallet', 'verified', 'student', 10, ['by' => $sid]); break;
            case 2: $mkPay($invId, 'dp 40 persen', round($due * 0.4, 2), 'transfer', 'verified', 'student', 4, ['by' => $sid]); break;
            case 3: break; // belum bayar sama sekali
            case 4: $mkPay($invId, 'menunggu verifikasi', round($due * 0.5, 2), 'transfer', 'pending', 'student', 1, ['by' => $sid]); break;
            case 5: $mkPay($invId, 'dp 30 persen', round($due * 0.3, 2), 'transfer', 'verified', 'student', 18, ['by' => $sid]);
                    $mkPay($invId, 'pelunasan menunggu', round($due * 0.7, 2), 'e-wallet', 'pending', 'student', 2, ['by' => $sid]); break;
            case 6: $mkPay($invId, 'ditolak', $due, 'transfer', 'rejected', 'student', 6, ['by' => $sid]); break;
            case 7: $mkPay($invId, 'ganda dibatalkan', $due, 'transfer', 'void', 'student', 15, ['by' => $sid]);
                    $mkPay($invId, 'tunai di kasir', $due, 'tunai', 'verified', 'admin', 3); break;
        }
        elips_invoice_recalc($invId);
    }
    uji_audit($db, 'create', 'payment', 1, 'Data uji', 'Data pembayaran uji dimasukkan oleh seed-uji.php.');
    uji_out('Tagihan dan pembayaran siap (lunas, cicilan, sebagian, belum bayar, pending, ditolak, void, tunai)');

    // ============================================================
    // 13. SERTIFIKAT (draft dari tentor; "siap" dan "tertahan" dari kelas selesai)
    // ============================================================
    foreach ([[$en['L'][1] ?? 0, 'draft']] as [$eid, $st]) { /* kelas lengkap belum selesai: tidak ada sertifikat */ }
    $draftEnr = $en['S'][18] ?? 0;
    if ($draftEnr && uji_find($db, 'certificates', ['enrollment_id' => $draftEnr]) === null) {
        uji_insert($db, 'certificates', [
            'student_id' => $students[18], 'course_id' => $CID[5], 'enrollment_id' => $draftEnr, 'certificate_number' => 'CERT-' . gmdate('Y') . '-UJI018',
            'status' => 'draft', 'grade' => 'B', 'score' => 82, 'issued_by_instructor_at' => gmdate('Y-m-d H:i:s'),
        ]);
        uji_bump('certificates');
    }
    uji_out('Sertifikat uji siap (draft tentor; kelas selesai untuk uji Siap/Tertahan)');

    $db->commit();
} catch (Throwable $e) {
    if ($db->inTransaction()) { $db->rollBack(); }
    uji_out('Seed uji gagal: ' . $e->getMessage() . ' (' . basename($e->getFile()) . ':' . $e->getLine() . ')');
    exit(1);
}

function uji_rows(PDO $db, string $sql): array { return $db->query($sql)->fetchAll(); }

uji_out('');
uji_out('=== RINGKASAN SEED UJI ===');
if ($report) { ksort($report); foreach ($report as $t => $n) { printf("%-30s +%d\n", $t, $n); } } else { uji_out('Tidak ada baris baru (data sudah lengkap).'); }
uji_out('');
uji_out('=== AKUN UJI (kata sandi semua akun: ' . $password . ') ===');
uji_out('Admin   : admin@example.com, admin.dua@uji.elips.test');
uji_out('Tentor  : tentor.uji1@uji.elips.test, tentor.uji2@uji.elips.test, ahmad@example.com, siti@example.com, budi@example.com');
uji_out('Tentor khusus: tentor.baru@... (belum aktivasi), tentor.nonaktif@... (nonaktif)');
uji_out('Siswa   : siswa01..siswa24@uji.elips.test, budi.student@example.com, ani@example.com');
uji_out('Siswa khusus: siswa.baru@... (tanpa kursus), siswa.nonaktif@... (nonaktif), calon1..3@... (belum aktivasi)');
uji_out('');
uji_out('=== LINK AKTIVASI / RESET (berlaku; awalan URL ' . $base . ') ===');
foreach ($links as [$label, $url]) { uji_out($label . "\n  " . $url); }