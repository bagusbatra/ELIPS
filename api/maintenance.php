<?php
// Direktori: api/maintenance.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - FUNGSI SEMENTARA: reset data (selektif per kelompok)
//
// Admin memilih kelompok data yang dihapus. Kelompok yang bergantung pada
// kelompok lain (mis. Kursus -> Kelas -> Pendaftaran kelas -> Nilai) ikut
// terpilih otomatis (closure dari 'requires'), sehingga tidak ada data yatim.
// Akun admin tidak pernah dihapus. Penghapusan berjalan dalam satu transaksi:
// gagal di tengah = tidak ada yang berubah.
//
// Aksi: system.resetPreview (hitung data per kelompok), system.resetData (hapus).
// Cara menonaktifkan: set ELIPS_ALLOW_DATA_RESET=0, atau hapus file ini beserta
// baris require dan case 'system.resetPreview' / 'system.resetData' di api/actions.php.
// ============================================================

const ELIPS_RESET_CONFIRM_PHRASE = 'HAPUS SEMUA DATA';
const ELIPS_RESET_PARTIAL_PHRASE = 'HAPUS DATA TERPILIH';

function elips_reset_is_enabled(): bool
{
    return getenv('ELIPS_ALLOW_DATA_RESET') !== '0';
}

/**
 * Kelompok data, diurutkan sesuai urutan penghapusan (anak sebelum induk, agar
 * relasi RESTRICT aman). 'tables' ditulis anak lebih dulu. 'where' membatasi baris
 * per tabel, 'role' menghapus akun ber-role itu, 'dirs' folder berkas unggahan.
 * 'requires' = kelompok yang harus ikut terhapus bila kelompok ini dihapus.
 */
function elips_reset_groups(): array
{
    $nonAdmin = "user_id IN (SELECT id FROM users WHERE role <> 'admin')";
    return [
        'audit' => ['section' => 'Sistem', 'label' => 'Log audit', 'hint' => 'Riwayat Audit Trail. Satu entri baru mencatat reset ini.',
            'tables' => ['audit_logs'], 'requires' => []],
        'notif' => ['section' => 'Sistem', 'label' => 'Notifikasi', 'hint' => 'Outbox notifikasi email simulasi.',
            'tables' => ['notifications'], 'requires' => []],
        'sesi' => ['section' => 'Sistem', 'label' => 'Perangkat, token, dan permintaan sandi', 'hint' => 'Perangkat "ingat saya", link aktivasi, dan permintaan reset sandi milik non-admin.',
            'tables' => ['password_reset_requests', 'account_tokens', 'user_devices', 'user_last_login'],
            'where' => ['password_reset_requests' => $nonAdmin, 'account_tokens' => $nonAdmin, 'user_devices' => $nonAdmin, 'user_last_login' => $nonAdmin], 'requires' => []],
        'surat' => ['section' => 'Karyawan dan marketing', 'label' => 'Surat menyurat', 'hint' => 'Arsip surat masuk dan surat keluar.',
            'tables' => ['letters'], 'requires' => []],
        'marketing' => ['section' => 'Karyawan dan marketing', 'label' => 'Data marketing', 'hint' => 'Campaign, lead, follow-up, target, task, dan klien.',
            'tables' => ['marketing_followups', 'marketing_tasks', 'marketing_clients', 'marketing_leads', 'marketing_targets', 'marketing_campaigns'], 'requires' => []],
        'absensi_karyawan' => ['section' => 'Karyawan dan marketing', 'label' => 'Absensi, shift, cuti, dan lembur karyawan', 'hint' => 'Termasuk foto absensi yang tersimpan di database.',
            'tables' => ['staff_attendances', 'staff_shifts', 'staff_leave_requests', 'staff_overtime_requests'], 'requires' => []],
        'pembayaran' => ['section' => 'Keuangan', 'label' => 'Tagihan dan pembayaran', 'hint' => 'Invoice, pembayaran, dan berkas bukti bayar.',
            'tables' => ['payments', 'invoices'], 'dirs' => ['storage/payment-proofs'], 'requires' => []],
        'pendaftaran' => ['section' => 'Akademik', 'label' => 'Pendaftaran publik', 'hint' => 'Data calon siswa dari formulir "Daftar Sekarang".',
            'tables' => ['course_registrations'], 'requires' => []],
        'sertifikat' => ['section' => 'Penilaian dan sertifikat', 'label' => 'Sertifikat', 'hint' => 'Sertifikat dan nomor urut penerbitan (kembali ke awal).',
            'tables' => ['certificates'], 'requires' => []],
        'nilai' => ['section' => 'Penilaian dan sertifikat', 'label' => 'Nilai dan rapor', 'hint' => 'Nilai akhir, komponen nilai, koreksi, dan pengiriman rapor.',
            'tables' => ['grade_corrections', 'grade_component_scores', 'grades', 'final_dispatches', 'final_grades'], 'requires' => []],
        'tugas_ujian' => ['section' => 'Penilaian dan sertifikat', 'label' => 'Tugas dan ujian', 'hint' => 'Tugas, pengumpulan, penilaian tugas, ujian, dan hasilnya.',
            'tables' => ['submission_reviews', 'submission_files', 'submissions', 'assignment_rubrics', 'assignment_files', 'assignments', 'exam_results', 'exam_participants', 'exams'], 'requires' => []],
        'presensi' => ['section' => 'Akademik', 'label' => 'Presensi kelas', 'hint' => 'Kehadiran siswa dan koreksinya.',
            'tables' => ['attendance_corrections', 'attendances'], 'requires' => []],
        'progres' => ['section' => 'Akademik', 'label' => 'Progres belajar', 'hint' => 'Materi yang sudah ditandai selesai.',
            'tables' => ['class_lesson_progress', 'class_material_progress', 'completed_lessons'], 'requires' => []],
        'enrollments' => ['section' => 'Akademik', 'label' => 'Pendaftaran kelas (enrollment)', 'hint' => 'Siswa yang terdaftar di kelas.',
            'tables' => ['enrollments'], 'requires' => ['nilai', 'tugas_ujian', 'presensi', 'progres', 'sertifikat']],
        'kelas' => ['section' => 'Akademik', 'label' => 'Kelas dan angkatan', 'hint' => 'Kelas, sesi, materi tambahan, skema penilaian kelas, dan riwayat tentor.',
            'tables' => ['class_instructor_histories', 'class_materials', 'class_material_settings', 'grade_scheme_components', 'grade_schemes', 'class_sessions', 'classes'],
            'requires' => ['enrollments']],
        'kursus' => ['section' => 'Akademik', 'label' => 'Kursus dan kurikulum', 'hint' => 'Kursus, versi kurikulum, modul, materi, dan gambar kursus.',
            'tables' => ['curriculum_change_log', 'final_templates', 'lesson_details', 'lesson_materials', 'lesson_tasks', 'lessons', 'modules', 'curriculum_versions', 'courses'],
            'dirs' => ['assets/uploads/courses'], 'requires' => ['kelas', 'pendaftaran', 'progres', 'sertifikat', 'nilai', 'tugas_ujian']],
        'akun_siswa' => ['section' => 'Akun', 'label' => 'Akun siswa', 'hint' => 'Akun peserta dan biodatanya. Nomor induk mulai dari awal.',
            'tables' => ['student_profiles'], 'role' => 'peserta', 'unit' => 'akun', 'requires' => ['enrollments', 'pembayaran', 'progres']],
        'akun_tentor' => ['section' => 'Akun', 'label' => 'Akun tentor', 'hint' => 'Akun tentor, profil, dan dokumennya. Kelas yang diampu kehilangan tentor.',
            'tables' => ['tutor_documents', 'tutor_profiles'], 'role' => 'instruktur', 'dirs' => ['storage/tutor-docs'], 'unit' => 'akun', 'requires' => []],
        'akun_karyawan' => ['section' => 'Akun', 'label' => 'Akun karyawan', 'hint' => 'Akun karyawan beserta absensi dan data marketing miliknya.',
            'tables' => [], 'role' => 'karyawan', 'unit' => 'akun', 'requires' => ['absensi_karyawan', 'marketing']],
        'pengaturan' => ['section' => 'Pengaturan', 'label' => 'Pengaturan aplikasi', 'hint' => 'Identitas dan logo, rekening bank, target, cabang, kategori, dan predikat nilai. Biasanya dipertahankan.',
            'tables' => ['app_settings', 'categories', 'branches', 'predicate_ranges'], 'requires' => []],
    ];
}

/** Kelompok terpilih + semua kelompok yang bergantung padanya (transitif). */
function elips_reset_closure(array $keys, array $groups): array
{
    $seen = [];
    $stack = array_values(array_intersect($keys, array_keys($groups)));
    while ($stack) {
        $key = array_pop($stack);
        if (isset($seen[$key])) {
            continue;
        }
        $seen[$key] = true;
        foreach ($groups[$key]['requires'] as $dep) {
            $stack[] = $dep;
        }
    }
    // Urutan eksekusi mengikuti urutan definisi kelompok.
    return array_values(array_filter(array_keys($groups), static function ($k) use ($seen) { return isset($seen[$k]); }));
}

function elips_reset_existing_tables(PDO $db): array
{
    $rows = $db->query(
        "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE'"
    )->fetchAll(PDO::FETCH_COLUMN);
    $existing = array_fill_keys(array_map('strval', $rows), true);
    // Tabel absensi karyawan dapat berada di database presensi: yang dihitung adalah yang dipakai aplikasi.
    if (elips_presensi_enabled()) {
        foreach (ELIPS_PRESENSI_TABLES as $table) {
            unset($existing[$table]);
        }
        $stmt = $db->prepare("SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'");
        $stmt->execute([elips_presensi_db_name()]);
        foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $table) {
            if (in_array((string) $table, ELIPS_PRESENSI_TABLES, true)) {
                $existing[(string) $table] = true;
            }
        }
    }
    return $existing;
}

function elips_reset_count_dir(string $dir): int
{
    if (!is_dir($dir)) {
        return 0;
    }
    $count = 0;
    foreach (scandir($dir) ?: [] as $name) {
        if ($name !== '.' && $name !== '..' && $name !== '.htaccess' && $name !== '.gitkeep' && is_file($dir . '/' . $name)) {
            $count++;
        }
    }
    return $count;
}

/** Hapus isi folder unggahan (kecuali .htaccess). Mengembalikan jumlah berkas terhapus. */
function elips_reset_clear_dir(string $dir): int
{
    if (!is_dir($dir)) {
        return 0;
    }
    $count = 0;
    foreach (scandir($dir) ?: [] as $name) {
        if ($name === '.' || $name === '..' || $name === '.htaccess' || $name === '.gitkeep') {
            continue;
        }
        $path = $dir . '/' . $name;
        if (is_file($path) && @unlink($path)) {
            $count++;
        }
    }
    return $count;
}

/** @return array{0:int,1:int} [jumlah baris/akun, jumlah berkas] */
function elips_reset_count_group(PDO $db, array $group, array $existing): array
{
    $rows = 0;
    if (!empty($group['role'])) {
        $stmt = $db->prepare('SELECT COUNT(*) FROM users WHERE role = ?');
        $stmt->execute([$group['role']]);
        $rows = (int) $stmt->fetchColumn();
    } else {
        foreach ($group['tables'] as $table) {
            if (!isset($existing[$table])) {
                continue;
            }
            $where = $group['where'][$table] ?? '';
            $rows += (int) $db->query("SELECT COUNT(*) FROM " . elips_table_ref($table) . ($where !== '' ? " WHERE $where" : ''))->fetchColumn();
        }
    }
    $files = 0;
    foreach ($group['dirs'] ?? [] as $dir) {
        $files += elips_reset_count_dir(dirname(__DIR__) . '/' . $dir);
    }
    return [$rows, $files];
}

/** Daftar kelompok + jumlah data saat ini, untuk halaman Reset. */
function elips_action_system_reset_preview(array $p): array
{
    elips_require_admin();
    $db = elips_db();
    $groups = elips_reset_groups();
    $existing = elips_reset_existing_tables($db);

    $list = [];
    foreach ($groups as $key => $group) {
        [$rows, $files] = elips_reset_count_group($db, $group, $existing);
        $requires = array_values(array_diff(elips_reset_closure([$key], $groups), [$key]));
        $list[] = [
            'key' => $key,
            'section' => $group['section'],
            'label' => $group['label'],
            'hint' => $group['hint'],
            'count' => $rows,
            'unit' => $group['unit'] ?? 'baris',
            'files' => $files,
            'requires' => $requires,
        ];
    }

    $groupIndex = [];
    foreach ($list as $g) {
        $groupIndex[$g['key']] = ['label' => $g['label'], 'requires' => $g['requires'], 'count' => $g['count'], 'files' => $g['files'], 'unit' => $g['unit']];
    }
    $page = max(1, (int) ($p['page'] ?? 1));
    $pageSize = (int) ($p['pageSize'] ?? 20);
    if ($pageSize < 1) $pageSize = 20;
    if ($pageSize > 20) $pageSize = 20;
    $all = !empty($p['all']);
    $total = count($list);
    $totalPages = max(1, (int) ceil($total / $pageSize));
    if ($page > $totalPages) $page = $totalPages;
    $paged = $all ? $list : array_slice($list, ($page - 1) * $pageSize, $pageSize);

    $last = null;
    if (isset($existing['audit_logs'])) {
        $row = $db->query("SELECT actor_name, created_at FROM audit_logs WHERE action = 'reset' AND entity = 'system' ORDER BY id DESC LIMIT 1")->fetch();
        if ($row) {
            $last = ['actor' => (string) $row['actor_name'], 'at' => elips_iso($row['created_at'])];
        }
    }

    return elips_ok('', [
        'enabled' => elips_reset_is_enabled(),
        'phraseAll' => ELIPS_RESET_CONFIRM_PHRASE,
        'phrasePartial' => ELIPS_RESET_PARTIAL_PHRASE,
        'admins' => (int) $db->query("SELECT COUNT(*) FROM users WHERE role = 'admin'")->fetchColumn(),
        'last' => $last,
        'groups' => $paged,
        'groupIndex' => $groupIndex,
        'pagination' => [
            'page' => $all ? 1 : $page,
            'pageSize' => $all ? max(1, $total) : $pageSize,
            'total' => $total,
            'totalPages' => $all ? 1 : $totalPages,
            'hasPrev' => !$all && $page > 1,
            'hasNext' => !$all && $page < $totalPages,
        ],
    ]);
}

function elips_action_system_reset_data(array $p): array
{
    $actor = elips_require_admin();
    if (!elips_reset_is_enabled()) {
        return elips_fail('Fitur reset data dinonaktifkan di server ini.');
    }

    $key = (string) $actor['id'];
    $wait = elips_rate_limit_blocked('reset_data', $key, 5, 600);
    if ($wait > 0) {
        return elips_fail('Terlalu banyak percobaan. Coba lagi dalam ' . ceil($wait / 60) . ' menit.');
    }

    $groups = elips_reset_groups();
    if (isset($p['groups']) && is_array($p['groups'])) {
        $picked = array_map('strval', $p['groups']);
    } else {
        // Kompatibel dengan versi lama: semua data, opsional mempertahankan pengaturan.
        $picked = array_keys($groups);
        if (!empty($p['keepSettings'])) {
            $picked = array_values(array_diff($picked, ['pengaturan']));
        }
    }
    $effective = elips_reset_closure($picked, $groups);
    if (!$effective) {
        return elips_fail('Pilih minimal satu kelompok data.');
    }

    $isAll = count($effective) === count($groups);
    $phrase = $isAll ? ELIPS_RESET_CONFIRM_PHRASE : ELIPS_RESET_PARTIAL_PHRASE;
    if (trim((string) ($p['confirm'] ?? '')) !== $phrase) {
        return elips_fail('Ketik "' . $phrase . '" persis untuk melanjutkan.');
    }

    $db = elips_db();
    $stmt = $db->prepare('SELECT password_hash FROM users WHERE id = ? AND role = \'admin\'');
    $stmt->execute([(int) $actor['id']]);
    $hash = (string) $stmt->fetchColumn();
    if ($hash === '' || !password_verify((string) ($p['password'] ?? ''), $hash)) {
        elips_rate_limit_hit('reset_data', $key, 600);
        return elips_fail('Kata sandi admin salah.');
    }
    elips_rate_limit_clear('reset_data', $key);

    $existing = elips_reset_existing_tables($db);
    $summary = ['groups' => count($effective), 'rows' => 0, 'users' => 0, 'files' => 0];
    foreach ($effective as $k) {
        [$rows] = elips_reset_count_group($db, $groups[$k], $existing);
        if (empty($groups[$k]['role'])) {
            $summary['rows'] += $rows;
        } else {
            $summary['users'] += $rows;
        }
    }

    $touched = [];
    $db->beginTransaction();
    try {
        foreach ($effective as $k) {
            $group = $groups[$k];
            foreach ($group['tables'] as $table) {
                if (!isset($existing[$table])) {
                    continue;
                }
                $where = $group['where'][$table] ?? '';
                $db->exec("DELETE FROM " . elips_table_ref($table) . ($where !== '' ? " WHERE $where" : ''));
                $touched[] = $table;
            }
            if (!empty($group['role'])) {
                // CASCADE tidak berlaku lintas database: bersihkan absensi akun-akun ini lebih dulu.
                elips_purge_staff_presensi_by_role((string) $group['role']);
                $del = $db->prepare('DELETE FROM users WHERE role = ?');
                $del->execute([$group['role']]);
                $touched[] = 'users';
            }
        }
        // Penomoran dimulai dari awal hanya bila datanya memang habis.
        if (in_array('akun_siswa', $effective, true) && isset($existing['counters'])) {
            $db->exec("UPDATE counters SET value = 0 WHERE name = 'student_number'");
        }
        if (in_array('sertifikat', $effective, true) && isset($existing['certificate_seq'])) {
            $db->exec('UPDATE certificate_seq SET `last_value` = 0 WHERE id = 1');
        }
        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        error_log('[ELIPS] reset data dibatalkan: ' . $e->getMessage());
        return elips_fail('Reset dibatalkan dan tidak ada data yang berubah. Penyebab: ' . $e->getMessage());
    }

    // Verifikasi: kelompok terpilih harus kosong.
    $left = 0;
    foreach ($effective as $k) {
        [$rows] = elips_reset_count_group($db, $groups[$k], $existing);
        $left += $rows;
    }
    // Penomoran ID kembali ke awal untuk tabel yang kosong (MySQL menyesuaikan sendiri bila masih ada baris).
    foreach (array_unique($touched) as $table) {
        try {
            $db->exec("ALTER TABLE `$table` AUTO_INCREMENT = 1");
        } catch (Throwable $e) {
            // tabel tanpa AUTO_INCREMENT; abaikan
        }
    }
    if ($left > 0) {
        return elips_fail('Reset belum bersih: masih ada ' . $left . ' baris tersisa. Jalankan ulang.');
    }

    $root = dirname(__DIR__);
    foreach ($effective as $k) {
        foreach ($groups[$k]['dirs'] ?? [] as $dir) {
            $summary['files'] += elips_reset_clear_dir($root . '/' . $dir);
        }
    }

    $labels = array_map(static function ($k) use ($groups) { return $groups[$k]['label']; }, $effective);
    elips_audit(
        'reset', 'system', null, $isAll ? 'Reset semua data' : 'Reset data terpilih',
        'Menghapus ' . $summary['rows'] . ' baris, ' . $summary['users'] . ' akun, dan ' . $summary['files']
            . ' berkas. Kelompok: ' . implode(', ', $labels) . '.',
        $actor
    );

    return elips_ok(
        'Data terpilih dihapus: ' . $summary['users'] . ' akun dan ' . $summary['rows'] . ' baris data.',
        $summary
    );
}