<?php
// Direktori: api/reports.php
// Laporan Operasional admin: rekap harian (utama), pekan, dan bulan dari data yang sama.
//   report.daily  -> ringkasan enam domain + butir perlu perhatian + rincian tiap domain
//   report.log    -> log aktivitas sistem (audit_logs) pada rentang yang sama, terfilter & berhalaman
// Tiap domain adalah satu "penyedia" (elips_report_section_*) dengan bentuk keluaran yang sama,
// sehingga domain baru (tugas luar, MOU) cukup mengisi penyedianya tanpa mengubah layar.
// Zona waktu acuan: Asia/Jakarta; kolom DATETIME di database disimpan UTC.

const ELIPS_REPORT_DOMAINS = ['peserta', 'kursus', 'karyawan', 'keuangan', 'marketing', 'ops'];
const ELIPS_REPORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function elips_report_tz(): DateTimeZone
{
    return new DateTimeZone(elips_attendance_timezone());
}

/** Jendela waktu: tanggal lokal (from..to, inklusif) dan batas UTC untuk kolom DATETIME. */
function elips_report_window(string $from, string $to): array
{
    $tz = elips_report_tz();
    $utc = new DateTimeZone('UTC');
    $uf = (new DateTimeImmutable($from . ' 00:00:00', $tz))->setTimezone($utc)->format('Y-m-d H:i:s');
    $ut = (new DateTimeImmutable($to . ' 00:00:00', $tz))->modify('+1 day')->setTimezone($utc)->format('Y-m-d H:i:s');
    return ['from' => $from, 'to' => $to, 'uf' => $uf, 'ut' => $ut];
}

function elips_report_today(): string
{
    return (new DateTimeImmutable('now', elips_report_tz()))->format('Y-m-d');
}

function elips_report_range(array $p): array
{
    $tz = elips_report_tz();
    $today = elips_report_today();
    $date = (string) ($p['date'] ?? '');
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', $date, $tz);
    if (!$d || $d->format('Y-m-d') !== $date) {
        $date = $today;
        $d = new DateTimeImmutable($today, $tz);
    }
    $mode = (string) ($p['range'] ?? 'day');
    if (!in_array($mode, ['day', 'week', 'month'], true)) {
        $mode = 'day';
    }
    if ($mode === 'week') {
        $from = $d->modify('monday this week');
        $to = $from->modify('+6 days');
        $prevFrom = $from->modify('-7 days');
        $prevTo = $to->modify('-7 days');
    } elseif ($mode === 'month') {
        $from = $d->modify('first day of this month');
        $to = $d->modify('last day of this month');
        $prevFrom = $from->modify('-1 month');
        $prevTo = $prevFrom->modify('last day of this month');
    } else {
        $from = $d;
        $to = $d;
        $prevFrom = $d->modify('-1 day');
        $prevTo = $prevFrom;
    }
    $w = elips_report_window($from->format('Y-m-d'), $to->format('Y-m-d'));
    $w['mode'] = $mode;
    $w['date'] = $date;
    $w['today'] = $today;
    $w['includesToday'] = $today >= $w['from'] && $today <= $w['to'];
    $w['prev'] = elips_report_window($prevFrom->format('Y-m-d'), $prevTo->format('Y-m-d'));
    $w['week'] = (int) $from->format('W');
    return $w;
}

function elips_report_local(?string $utc, string $mode): string
{
    if (!$utc) {
        return '-';
    }
    $d = new DateTimeImmutable($utc, new DateTimeZone('UTC'));
    $d = $d->setTimezone(elips_report_tz());
    if ($mode === 'day') {
        return $d->format('H.i');
    }
    return $d->format('j') . ' ' . ELIPS_REPORT_MONTHS[(int) $d->format('n') - 1] . ' ' . $d->format('H.i');
}

function elips_report_dlabel(?string $date): string
{
    if (!$date) {
        return '-';
    }
    $d = new DateTimeImmutable($date);
    return $d->format('j') . ' ' . ELIPS_REPORT_MONTHS[(int) $d->format('n') - 1];
}

function elips_report_rp(float $n): string
{
    if ($n >= 1000000) {
        return 'Rp ' . rtrim(rtrim(number_format($n / 1000000, 1, ',', '.'), '0'), ',') . ' jt';
    }
    return 'Rp ' . number_format($n, 0, ',', '.');
}

function elips_report_rp_full(float $n): string
{
    return 'Rp ' . number_format($n, 0, ',', '.');
}

function elips_report_val(string $sql, array $args = [])
{
    $stmt = elips_db()->prepare($sql);
    $stmt->execute($args);
    return $stmt->fetchColumn();
}

function elips_report_all(string $sql, array $args = []): array
{
    $stmt = elips_db()->prepare($sql);
    $stmt->execute($args);
    return $stmt->fetchAll();
}

/** Potongan filter cabang untuk tabel kelas dengan alias $alias; menambah argumen bila perlu. */
function elips_report_bf(string $alias, ?int $bf, array &$args): string
{
    if ($bf === null) {
        return '';
    }
    $args[] = $bf;
    return " AND $alias.branch_id = ?";
}

/** Halaman tabel rincian laporan (server-side, 20 baris/halaman). */
function elips_report_page(array $w): array
{
    $page = max(1, (int) ($w['tablePage'] ?? 1));
    return [$page, 20, ($page - 1) * 20];
}

function elips_report_limit(array $w): string
{
    [, $size, $offset] = elips_report_page($w);
    return ' LIMIT ' . $size . ' OFFSET ' . $offset;
}

function elips_report_pagination(int $total, array $w): array
{
    [$page, $size] = elips_report_page($w);
    $totalPages = max(1, (int) ceil($total / $size));
    if ($page > $totalPages) $page = $totalPages;
    return [
        'page' => $page, 'pageSize' => $size, 'total' => $total, 'totalPages' => $totalPages,
        'hasPrev' => $page > 1, 'hasNext' => $page < $totalPages,
    ];
}

function elips_report_section(string $key, string $title, string $big, string $label, array $lines, array $extra = []): array
{
    return array_merge([
        'key' => $key,
        'title' => $title,
        'status' => 'live',
        'big' => $big,
        'label' => $label,
        'num' => 0,
        'lines' => $lines,
        'soon' => [],
        'attention' => [],
        'branches' => null,
        'table' => ['columns' => [], 'rows' => []],
        'branchBound' => true,
    ], $extra);
}

// ---------- Peserta ----------

function elips_report_section_peserta(array $w, ?int $bf, bool $detail): array
{
    elips_user_activity_schema();
    $mode = $w['mode'];
    $t = [$w['uf'], $w['ut']];

    $args = $t;
    $reg = (int) elips_report_val(
        'SELECT COUNT(*) FROM course_registrations r LEFT JOIN classes c ON c.id = r.class_id
         WHERE r.created_at >= ? AND r.created_at < ?' . elips_report_bf('c', $bf, $args),
        $args
    );

    $args = $t;
    $lessons = (int) elips_report_val(
        'SELECT COUNT(*) FROM class_lesson_progress p JOIN classes c ON c.id = p.class_id
         WHERE p.completed_at >= ? AND p.completed_at < ?' . elips_report_bf('c', $bf, $args),
        $args
    );
    $args = $t;
    $materials = (int) elips_report_val(
        'SELECT COUNT(*) FROM class_material_progress p JOIN classes c ON c.id = p.class_id
         WHERE p.completed_at >= ? AND p.completed_at < ?' . elips_report_bf('c', $bf, $args),
        $args
    );

    // Peserta aktif: ada aktivitas belajar atau masuk sistem dalam rentang.
    $args = [];
    $parts = [];
    $parts[] = 'SELECT p.student_id AS sid FROM class_lesson_progress p JOIN classes c ON c.id = p.class_id
                WHERE p.completed_at >= ? AND p.completed_at < ?' ;
    $args = array_merge($args, $t);
    $parts[0] .= elips_report_bf('c', $bf, $args);
    $sql2 = 'SELECT p.student_id FROM class_material_progress p JOIN classes c ON c.id = p.class_id
             WHERE p.completed_at >= ? AND p.completed_at < ?';
    $args = array_merge($args, $t);
    $sql2 .= elips_report_bf('c', $bf, $args);
    $parts[] = $sql2;
    $sql3 = "SELECT a.student_id FROM attendances a JOIN class_sessions s ON s.id = a.session_id JOIN classes c ON c.id = s.class_id
             WHERE a.status IN ('present', 'late') AND a.recorded_at >= ? AND a.recorded_at < ?";
    $args = array_merge($args, $t);
    $sql3 .= elips_report_bf('c', $bf, $args);
    $parts[] = $sql3;
    $sql4 = "SELECT l.user_id FROM user_last_login l JOIN users u ON u.id = l.user_id AND u.role = 'peserta'
             WHERE l.last_login_at >= ? AND l.last_login_at < ?";
    $args = array_merge($args, $t);
    if ($bf !== null) {
        $sql4 .= ' AND l.user_id IN (SELECT e.student_id FROM enrollments e JOIN classes c ON c.id = e.class_id WHERE c.branch_id = ?)';
        $args[] = $bf;
    }
    $parts[] = $sql4;
    $active = (int) elips_report_val('SELECT COUNT(DISTINCT sid) FROM (' . implode(' UNION ', $parts) . ') x', $args);

    $args = $t;
    $certs = (int) elips_report_val(
        "SELECT COUNT(*) FROM certificates ce LEFT JOIN enrollments e ON e.id = ce.enrollment_id
         LEFT JOIN classes c ON c.id = COALESCE(ce.class_id, e.class_id)
         WHERE ce.status = 'publish' AND ce.issued_at >= ? AND ce.issued_at < ?" . elips_report_bf('c', $bf, $args),
        $args
    );

    $s = elips_report_section('peserta', 'Peserta', (string) $active, 'peserta aktif belajar', [
        ['Pendaftar baru', (string) $reg],
        ['Materi diselesaikan', (string) ($lessons + $materials)],
        ['Lulus / bersertifikat', (string) $certs],
    ], ['num' => $active]);
    if (!$detail) {
        return $s;
    }

    if ($w['includesToday']) {
        $cut = (new DateTimeImmutable($w['ut'], new DateTimeZone('UTC')))->modify('-8 days')->format('Y-m-d H:i:s');
        $args = [$cut];
        $idle = (int) elips_report_val(
            "SELECT COUNT(DISTINCT e.student_id) FROM enrollments e JOIN classes c ON c.id = e.class_id
             LEFT JOIN user_last_login l ON l.user_id = e.student_id
             WHERE e.status = 'active' AND c.status IN ('open', 'ready', 'ongoing')
               AND (l.last_login_at IS NULL OR l.last_login_at < ?)" . elips_report_bf('c', $bf, $args),
            $args
        );
        if ($idle > 0) {
            $s['attention'][] = ['title' => $idle . ' peserta tidak aktif 7 hari+', 'sub' => 'Belum masuk sistem dalam sepekan terakhir', 'link' => 'users'];
        }
    }

    $args = $t;
    $sqlA = 'SELECT r.created_at AS sort, r.id AS rid, r.name, r.course_title, r.class_name, b.name AS branch, \'Pendaftaran\' AS kind
         FROM course_registrations r LEFT JOIN classes c ON c.id = r.class_id LEFT JOIN branches b ON b.id = c.branch_id
         WHERE r.created_at >= ? AND r.created_at < ?' . elips_report_bf('c', $bf, $args);
    $argsB = $t;
    $sqlB = "SELECT ce.issued_at AS sort, ce.id AS rid, u.name, co.title AS course_title, '' AS class_name, b.name AS branch, 'Sertifikat terbit' AS kind
         FROM certificates ce JOIN users u ON u.id = ce.student_id LEFT JOIN courses co ON co.id = ce.course_id
         LEFT JOIN enrollments e ON e.id = ce.enrollment_id LEFT JOIN classes c ON c.id = COALESCE(ce.class_id, e.class_id)
         LEFT JOIN branches b ON b.id = c.branch_id
         WHERE ce.status = 'publish' AND ce.issued_at >= ? AND ce.issued_at < ?" . elips_report_bf('c', $bf, $argsB);
    $union = '(' . $sqlA . ') UNION ALL (' . $sqlB . ')';
    $allArgs = array_merge($args, $argsB);
    $total = (int) elips_report_val('SELECT COUNT(*) FROM (' . $union . ') x', $allArgs);
    $rows = [];
    foreach (elips_report_all('SELECT * FROM (' . $union . ') x ORDER BY sort DESC, kind DESC, rid DESC' . elips_report_limit($w), $allArgs) as $r) {
        $course = trim((string) $r['course_title'] . ($r['class_name'] !== '' ? ' · ' . $r['class_name'] : ''));
        $rows[] = [elips_report_local($r['sort'], $mode), $r['name'], $course, $r['branch'] ?: 'Pusat', $r['kind']];
    }
    $s['table'] = [
        'columns' => ['Waktu', 'Peserta', 'Kursus / kelas', 'Cabang', 'Kejadian'],
        'rows' => $rows,
        'pagination' => elips_report_pagination($total, $w),
    ];
    $s['note'] = 'Aktif = menyelesaikan materi, hadir di pertemuan, atau masuk sistem. Data masuk hanya menyimpan login terakhir, sehingga hari lampau lebih mengandalkan aktivitas belajar.';
    return $s;
}

// ---------- Kursus ----------

function elips_report_section_kursus(array $w, ?int $bf, bool $detail): array
{
    $mode = $w['mode'];
    $t = [$w['uf'], $w['ut']];
    $d = [$w['from'], $w['to']];

    $args = $d;
    $done = (int) elips_report_val(
        "SELECT COUNT(*) FROM class_sessions s JOIN classes c ON c.id = s.class_id
         WHERE s.session_date BETWEEN ? AND ? AND s.status = 'completed'" . elips_report_bf('c', $bf, $args),
        $args
    );
    $args = $d;
    $total = (int) elips_report_val(
        "SELECT COUNT(*) FROM class_sessions s JOIN classes c ON c.id = s.class_id
         WHERE s.session_date BETWEEN ? AND ? AND s.status IN ('scheduled', 'confirmed', 'completed', 'no_show')" . elips_report_bf('c', $bf, $args),
        $args
    );
    $args = $t;
    $moved = (int) elips_report_val(
        "SELECT COUNT(*) FROM class_sessions s JOIN classes c ON c.id = s.class_id
         WHERE s.status = 'rescheduled' AND s.updated_at >= ? AND s.updated_at < ?" . elips_report_bf('c', $bf, $args),
        $args
    );
    $args = $d;
    $exams = (int) elips_report_val(
        "SELECT COUNT(*) FROM exams x JOIN classes c ON c.id = x.class_id
         WHERE x.exam_date BETWEEN ? AND ? AND x.status <> 'draft'" . elips_report_bf('c', $bf, $args),
        $args
    );
    $args = $t;
    $graded = (int) elips_report_val(
        "SELECT COUNT(*) FROM exam_results r JOIN exams x ON x.id = r.exam_id JOIN classes c ON c.id = x.class_id
         WHERE r.status = 'graded' AND r.graded_at >= ? AND r.graded_at < ?" . elips_report_bf('c', $bf, $args),
        $args
    );
    $args = $t;
    $att = (int) elips_report_val(
        'SELECT COUNT(DISTINCT a.session_id) FROM attendances a JOIN class_sessions s ON s.id = a.session_id JOIN classes c ON c.id = s.class_id
         WHERE a.recorded_at >= ? AND a.recorded_at < ?' . elips_report_bf('c', $bf, $args),
        $args
    );

    $s = elips_report_section('kursus', 'Kursus', $done . ' / ' . $total, 'pertemuan terlaksana', [
        ['Jadwal berubah', (string) $moved],
        ['Ujian terjadwal', (string) $exams],
        ['Nilai ujian dikirim', (string) $graded],
    ], ['num' => $done]);
    if (!$detail) {
        return $s;
    }
    $s['lines'][] = ['Presensi dicatat (pertemuan)', (string) $att];

    if ($moved > 0) {
        $args = $t;
        $ex = elips_report_all(
            "SELECT c.name AS class_name, s.session_number FROM class_sessions s JOIN classes c ON c.id = s.class_id
             WHERE s.status = 'rescheduled' AND s.updated_at >= ? AND s.updated_at < ?" . elips_report_bf('c', $bf, $args) . ' ORDER BY s.updated_at DESC LIMIT 1',
            $args
        );
        $sub = $ex ? ($ex[0]['class_name'] . ' · pertemuan ' . $ex[0]['session_number']) : '';
        $s['attention'][] = ['title' => $moved . ' jadwal berubah', 'sub' => $sub, 'link' => 'schedule'];
    }
    if ($w['includesToday']) {
        $args = [$w['today']];
        $overdue = (int) elips_report_val(
            "SELECT COUNT(*) FROM class_sessions s JOIN classes c ON c.id = s.class_id
             WHERE s.session_date < ? AND s.status IN ('scheduled', 'confirmed')" . elips_report_bf('c', $bf, $args),
            $args
        );
        if ($overdue > 0) {
            $s['attention'][] = ['title' => $overdue . ' pertemuan lewat tanggal belum ditutup', 'sub' => 'Status masih terjadwal atau dikonfirmasi', 'link' => 'schedule'];
        }
    }

    $labels = ['scheduled' => 'Terjadwal', 'confirmed' => 'Dikonfirmasi', 'completed' => 'Selesai', 'rescheduled' => 'Dijadwal ulang', 'cancelled' => 'Dibatalkan', 'no_show' => 'Tidak hadir'];
    $args = $d;
    $where = ' FROM class_sessions s JOIN classes c ON c.id = s.class_id LEFT JOIN branches b ON b.id = c.branch_id
         WHERE s.session_date BETWEEN ? AND ?' . elips_report_bf('c', $bf, $args);
    $total = (int) elips_report_val('SELECT COUNT(*)' . $where, $args);
    $rows = [];
    foreach (elips_report_all(
        'SELECT s.session_date, s.start_time, s.end_time, s.session_number, s.title, s.status, c.name AS class_name, b.name AS branch'
        . $where . ' ORDER BY s.session_date, s.start_time, c.name, s.id' . elips_report_limit($w),
        $args
    ) as $r) {
        $when = ($mode === 'day' ? '' : elips_report_dlabel($r['session_date']) . ' ') . substr((string) $r['start_time'], 0, 5) . '–' . substr((string) $r['end_time'], 0, 5);
        $rows[] = [$when, $r['class_name'], 'Pertemuan ' . $r['session_number'] . ($r['title'] ? ' · ' . $r['title'] : ''), $r['branch'] ?: 'Pusat', $labels[$r['status']] ?? $r['status']];
    }
    $s['table'] = ['columns' => ['Waktu', 'Kelas', 'Pertemuan', 'Cabang', 'Status'], 'rows' => $rows, 'pagination' => elips_report_pagination($total, $w)];
    return $s;
}

// ---------- Karyawan ----------

function elips_report_staff_ids(): array
{
    return array_map('intval', array_column(elips_report_all("SELECT id FROM users WHERE role IN ('admin', 'karyawan') AND status = 'aktif'"), 'id'));
}

function elips_report_section_karyawan(array $w, ?int $bf, bool $detail): array
{
    elips_self_service_schema();
    $mode = $w['mode'];
    $d = [$w['from'], $w['to']];
    $staff = count(elips_report_staff_ids());

    $present = (int) elips_report_val("SELECT COUNT(DISTINCT user_id) FROM " . elips_pt('staff_attendances') . " WHERE kind = 'in' AND attendance_date BETWEEN ? AND ?", $d);
    $rowsIn = (int) elips_report_val("SELECT COUNT(*) FROM " . elips_pt('staff_attendances') . " WHERE kind = 'in' AND attendance_date BETWEEN ? AND ?", $d);
    $late = (int) elips_report_val("SELECT COUNT(*) FROM " . elips_pt('staff_attendances') . " WHERE kind = 'in' AND status = 'late' AND attendance_date BETWEEN ? AND ?", $d);
    $leave = (int) elips_report_val(
        "SELECT COUNT(DISTINCT user_id) FROM " . elips_pt('staff_leave_requests') . " WHERE status = 'approved' AND start_date <= ? AND end_date >= ?",
        [$w['to'], $w['from']]
    );
    $ot = (int) elips_report_val("SELECT COUNT(*) FROM " . elips_pt('staff_overtime_requests') . " WHERE status = 'approved' AND work_date BETWEEN ? AND ?", $d);

    $isDay = $mode === 'day';
    $s = elips_report_section(
        'karyawan', 'Karyawan',
        $isDay ? $present . ' / ' . $staff : (string) $rowsIn,
        $isDay ? 'karyawan hadir' : 'absen masuk tercatat',
        [['Terlambat', (string) $late], ['Izin / cuti disetujui', (string) $leave], ['Lembur disetujui', (string) $ot]],
        ['num' => $isDay ? $present : $rowsIn, 'branchBound' => false, 'soon' => [['title' => 'Tugas luar', 'sub' => 'Pengajuan dan realisasi tugas luar karyawan']]]
    );
    if (!$detail) {
        return $s;
    }

    $weekday = (int) (new DateTimeImmutable($w['to']))->format('N') <= 5;
    $nowH = (int) (new DateTimeImmutable('now', elips_report_tz()))->format('G');
    if ($isDay && $weekday && ($w['to'] < $w['today'] || ($w['to'] === $w['today'] && $nowH >= 9))) {
        $ids = elips_report_staff_ids();
        $have = array_map('intval', array_column(elips_report_all("SELECT DISTINCT user_id FROM " . elips_pt('staff_attendances') . " WHERE kind = 'in' AND attendance_date = ?", [$w['to']]), 'user_id'));
        $onLeave = array_map('intval', array_column(elips_report_all(
            "SELECT DISTINCT user_id FROM " . elips_pt('staff_leave_requests') . " WHERE status = 'approved' AND start_date <= ? AND end_date >= ?",
            [$w['to'], $w['to']]
        ), 'user_id'));
        $missing = array_values(array_diff($ids, $have, $onLeave));
        if ($missing) {
            $in = implode(',', array_map('intval', array_slice($missing, 0, 3)));
            $names = array_column(elips_report_all("SELECT name FROM users WHERE id IN ($in) ORDER BY name"), 'name');
            $s['attention'][] = ['title' => count($missing) . ' karyawan belum absen masuk', 'sub' => implode(', ', $names) . (count($missing) > 3 ? ', dst.' : ''), 'link' => 'attendance-recap'];
        }
    }

    $where = " FROM " . elips_pt('staff_attendances') . " a JOIN users u ON u.id = a.user_id
         WHERE a.kind = 'in' AND a.attendance_date BETWEEN ? AND ?";
    $total = (int) elips_report_val('SELECT COUNT(*)' . $where, $d);
    $rows = [];
    foreach (elips_report_all(
        'SELECT a.taken_at, a.status, a.late_minutes, a.location_label, a.geofence_name, u.name, u.division'
        . $where . ' ORDER BY a.taken_at DESC, a.id DESC' . elips_report_limit($w),
        $d
    ) as $r) {
        $st = $r['status'] === 'late' ? 'Terlambat ' . (int) $r['late_minutes'] . ' menit' : 'Tepat waktu';
        $rows[] = [elips_report_local($r['taken_at'], $mode), $r['name'], $r['division'] !== '' ? ucfirst($r['division']) : 'Admin', $st, $r['geofence_name'] ?: ($r['location_label'] ?: '-')];
    }
    $s['table'] = ['columns' => ['Waktu', 'Karyawan', 'Divisi', 'Status', 'Lokasi'], 'rows' => $rows, 'pagination' => elips_report_pagination($total, $w)];
    $s['note'] = 'Absensi karyawan belum terikat cabang, sehingga tidak ikut tersaring oleh filter cabang.';
    return $s;
}

// ---------- Keuangan ----------

function elips_report_section_keuangan(array $w, ?int $bf, bool $detail): array
{
    elips_migrate_activation_schema();
    $mode = $w['mode'];
    $t = [$w['uf'], $w['ut']];
    $d = [$w['from'], $w['to']];

    $args = $d;
    $in = (float) elips_report_val(
        "SELECT COALESCE(SUM(p.amount), 0) FROM payments p JOIN invoices i ON i.id = p.invoice_id LEFT JOIN classes c ON c.id = i.class_id
         WHERE p.status = 'verified' AND p.paid_date BETWEEN ? AND ?" . elips_report_bf('c', $bf, $args),
        $args
    );
    $args = $t;
    $issued = elips_report_all(
        'SELECT COUNT(*) AS n, COALESCE(SUM(i.amount_due), 0) AS total FROM invoices i LEFT JOIN classes c ON c.id = i.class_id
         WHERE i.created_at >= ? AND i.created_at < ?' . elips_report_bf('c', $bf, $args),
        $args
    )[0];
    $args = $t;
    $paidOff = (int) elips_report_val(
        "SELECT COUNT(*) FROM invoices i LEFT JOIN classes c ON c.id = i.class_id
         WHERE i.status = 'paid' AND i.paid_at >= ? AND i.paid_at < ?" . elips_report_bf('c', $bf, $args),
        $args
    );
    $args = [];
    $pend = elips_report_all(
        "SELECT COUNT(*) AS n, MIN(p.created_at) AS oldest FROM payments p JOIN invoices i ON i.id = p.invoice_id LEFT JOIN classes c ON c.id = i.class_id
         WHERE p.status = 'pending'" . elips_report_bf('c', $bf, $args),
        $args
    )[0];

    $s = elips_report_section('keuangan', 'Keuangan', elips_report_rp($in), 'uang masuk', [
        ['Tagihan terbit', $issued['n'] . ' · ' . elips_report_rp((float) $issued['total'])],
        ['Pelunasan', (string) $paidOff],
        ['Menunggu verifikasi', (string) $pend['n']],
    ], ['num' => $in]);
    if (!$detail) {
        return $s;
    }

    if ((int) $pend['n'] > 0) {
        $age = max(0, (int) floor((time() - strtotime($pend['oldest'] . ' UTC')) / 86400));
        $s['attention'][] = ['title' => $pend['n'] . ' pembayaran menunggu verifikasi', 'sub' => $age > 0 ? 'Yang tertua sudah ' . $age . ' hari' : 'Masuk hari ini', 'link' => 'payments'];
    }

    // Per cabang: uang masuk, lunas, menunggu.
    $args = array_merge($d);
    $branchRows = elips_report_all(
        "SELECT COALESCE(c.branch_id, 0) AS bid, COALESCE(b.name, 'Tanpa cabang') AS name, COALESCE(SUM(p.amount), 0) AS total, COUNT(*) AS n
         FROM payments p JOIN invoices i ON i.id = p.invoice_id LEFT JOIN classes c ON c.id = i.class_id LEFT JOIN branches b ON b.id = c.branch_id
         WHERE p.status = 'verified' AND p.paid_date BETWEEN ? AND ?" . elips_report_bf('c', $bf, $args) . ' GROUP BY COALESCE(c.branch_id, 0), COALESCE(b.name, \'Tanpa cabang\') ORDER BY total DESC',
        $args
    );
    $args = [];
    $pendBy = [];
    foreach (elips_report_all(
        "SELECT COALESCE(c.branch_id, 0) AS bid, COUNT(*) AS n FROM payments p JOIN invoices i ON i.id = p.invoice_id LEFT JOIN classes c ON c.id = i.class_id
         WHERE p.status = 'pending'" . elips_report_bf('c', $bf, $args) . ' GROUP BY COALESCE(c.branch_id, 0)',
        $args
    ) as $r) {
        $pendBy[(int) $r['bid']] = (int) $r['n'];
    }
    $sum = array_sum(array_map(fn($r) => (float) $r['total'], $branchRows)) ?: 1;
    $s['branches'] = array_map(fn($r) => [
        'name' => $r['name'], 'amount' => (float) $r['total'], 'amountLabel' => elips_report_rp((float) $r['total']),
        'share' => (int) round((float) $r['total'] / $sum * 100),
        'sub' => $r['n'] . ' pembayaran · ' . ($pendBy[(int) $r['bid']] ?? 0) . ' menunggu',
    ], $branchRows);

    $labels = ['pending' => 'Menunggu', 'verified' => 'Terverifikasi', 'rejected' => 'Ditolak', 'void' => 'Dibatalkan'];
    $args = [$w['uf'], $w['ut'], $w['from'], $w['to']];
    $where = ' FROM payments p JOIN invoices i ON i.id = p.invoice_id JOIN users u ON u.id = i.student_id
         LEFT JOIN classes c ON c.id = i.class_id LEFT JOIN branches b ON b.id = c.branch_id
         WHERE ((p.created_at >= ? AND p.created_at < ?) OR p.paid_date BETWEEN ? AND ?)' . elips_report_bf('c', $bf, $args);
    $total = (int) elips_report_val('SELECT COUNT(*)' . $where, $args);
    $rows = [];
    foreach (elips_report_all(
        'SELECT p.created_at, p.amount, p.status, u.name, i.course_title, i.class_name, b.name AS branch'
        . $where . ' ORDER BY p.created_at DESC, p.id DESC' . elips_report_limit($w),
        $args
    ) as $r) {
        $rows[] = [elips_report_local($r['created_at'], $mode), $r['name'], trim($r['course_title'] . ($r['class_name'] !== '' ? ' · ' . $r['class_name'] : '')), $r['branch'] ?: 'Pusat', elips_report_rp_full((float) $r['amount']), $labels[$r['status']] ?? $r['status']];
    }
    $s['table'] = ['columns' => ['Waktu', 'Peserta', 'Tagihan', 'Cabang', 'Jumlah', 'Status'], 'rows' => $rows, 'pagination' => elips_report_pagination($total, $w)];
    return $s;
}

// ---------- Marketing ----------

function elips_report_section_marketing(array $w, ?int $bf, bool $detail): array
{
    $mode = $w['mode'];
    $t = [$w['uf'], $w['ut']];
    $d = [$w['from'], $w['to']];
    $fu = (int) elips_report_val('SELECT COUNT(*) FROM marketing_followups WHERE followup_date BETWEEN ? AND ?', $d);
    $newLeads = (int) elips_report_val('SELECT COUNT(*) FROM marketing_leads WHERE created_at >= ? AND created_at < ?', $t);
    $conv = (int) elips_report_val('SELECT COUNT(*) FROM marketing_leads WHERE converted_at >= ? AND converted_at < ?', $t);

    $s = elips_report_section('marketing', 'Marketing', (string) $fu, 'follow-up dikerjakan', [
        ['Lead baru', (string) $newLeads],
        ['Lead jadi peserta', (string) $conv],
    ], ['num' => $fu, 'branchBound' => false, 'soon' => [['title' => 'MOU / kerja sama', 'sub' => 'Pencatatan MOU dan status kerja sama']]]);
    if (!$detail) {
        return $s;
    }

    $cut = (new DateTimeImmutable($w['to']))->modify('-3 days')->format('Y-m-d');
    $cold = (int) elips_report_val(
        "SELECT COUNT(*) FROM marketing_leads l WHERE l.status IN ('baru', 'dihubungi', 'prospek') AND DATE(l.created_at) < ?
           AND NOT EXISTS (SELECT 1 FROM marketing_followups f WHERE f.lead_id = l.id AND f.followup_date >= ?)",
        [$cut, $cut]
    );
    if ($cold > 0) {
        $s['attention'][] = ['title' => $cold . ' lead belum di-follow-up 3 hari+', 'sub' => 'Lead aktif tanpa follow-up dalam 3 hari terakhir', 'link' => '../employee/marketing/campaigns'];
    }

    $where = ' FROM marketing_followups f JOIN marketing_leads l ON l.id = f.lead_id LEFT JOIN users u ON u.id = f.owner_id
         WHERE f.followup_date BETWEEN ? AND ?';
    $total = (int) elips_report_val('SELECT COUNT(*)' . $where, $d);
    $rows = [];
    foreach (elips_report_all(
        'SELECT f.followup_date, f.channel, f.note, f.outcome, l.name AS lead_name, u.name AS owner_name'
        . $where . ' ORDER BY f.followup_date DESC, f.id DESC' . elips_report_limit($w),
        $d
    ) as $r) {
        $rows[] = [elips_report_dlabel($r['followup_date']), $r['lead_name'], (string) $r['channel'], trim((string) $r['outcome'] . ($r['note'] !== '' ? ' · ' . $r['note'] : ''), ' ·'), (string) ($r['owner_name'] ?? '-')];
    }
    $s['table'] = ['columns' => ['Tanggal', 'Lead', 'Kanal', 'Hasil / catatan', 'Petugas'], 'rows' => $rows, 'pagination' => elips_report_pagination($total, $w)];
    $s['note'] = 'Data marketing belum terikat cabang, sehingga tidak ikut tersaring oleh filter cabang.';
    return $s;
}

// ---------- Operasional ----------

function elips_report_section_ops(array $w, ?int $bf, bool $detail): array
{
    if (function_exists('elips_ensure_tp_schema')) {
        elips_ensure_tp_schema();
    }
    $mode = $w['mode'];
    $t = [$w['uf'], $w['ut']];
    $d = [$w['from'], $w['to']];
    $live = "('open', 'ready', 'ongoing', 'completed')";

    $args = $d;
    $started = elips_report_all(
        "SELECT c.name, b.name AS branch, (SELECT COUNT(*) FROM enrollments e WHERE e.class_id = c.id AND e.status IN ('active', 'completed')) AS n, c.period_start AS d
         FROM classes c LEFT JOIN branches b ON b.id = c.branch_id
         WHERE c.period_start BETWEEN ? AND ? AND c.status IN $live" . elips_report_bf('c', $bf, $args) . ' ORDER BY c.period_start, c.name',
        $args
    );
    $args = $d;
    $ended = elips_report_all(
        "SELECT c.name, b.name AS branch, (SELECT COUNT(*) FROM enrollments e WHERE e.class_id = c.id AND e.status IN ('active', 'completed')) AS n, c.period_end AS d
         FROM classes c LEFT JOIN branches b ON b.id = c.branch_id
         WHERE c.period_end BETWEEN ? AND ? AND c.status IN ('ongoing', 'completed')" . elips_report_bf('c', $bf, $args) . ' ORDER BY c.period_end, c.name',
        $args
    );
    $audit = (int) elips_report_val('SELECT COUNT(*) FROM audit_logs WHERE created_at >= ? AND created_at < ?', $t);

    $first = fn(array $rows) => $rows ? $rows[0]['name'] . (count($rows) > 1 ? ' +' . (count($rows) - 1) : '') : '-';
    $s = elips_report_section('ops', 'Operasional', count($started) . ' mulai · ' . count($ended) . ' selesai', 'program pada rentang ini', [
        ['Program mulai', $first($started)],
        ['Program selesai', $first($ended)],
        ['Aktivitas tercatat', (string) $audit],
    ], ['num' => count($started) + count($ended)]);
    if (!$detail) {
        return $s;
    }

    if ($w['includesToday']) {
        $args = [$w['today'], (new DateTimeImmutable($w['today']))->modify('+3 days')->format('Y-m-d')];
        $open = elips_report_all(
            "SELECT c.name FROM classes c
             WHERE c.status = 'ongoing' AND c.period_end BETWEEN ? AND ?" . elips_report_bf('c', $bf, $args) . "
               AND (SELECT COUNT(*) FROM enrollments e WHERE e.class_id = c.id AND e.status = 'active')
                   > (SELECT COUNT(*) FROM final_grades g WHERE g.class_id = c.id AND g.status = 'complete')
             ORDER BY c.period_end",
            $args
        );
        if ($open) {
            $s['attention'][] = ['title' => count($open) . ' program segera selesai, nilai akhir belum lengkap', 'sub' => $open[0]['name'], 'link' => 'academic'];
        }
    }

    $rows = [];
    foreach ($started as $r) {
        $rows[] = [elips_report_dlabel($r['d']), $r['name'], $r['branch'] ?: 'Pusat', 'Program mulai', $r['n'] . ' peserta'];
    }
    foreach ($ended as $r) {
        $rows[] = [elips_report_dlabel($r['d']), $r['name'], $r['branch'] ?: 'Pusat', 'Program selesai', $r['n'] . ' peserta'];
    }
    $total = count($rows);
    [, $size, $offset] = elips_report_page($w);
    $s['table'] = ['columns' => ['Tanggal', 'Program', 'Cabang', 'Kejadian', 'Peserta'], 'rows' => array_slice($rows, $offset, $size), 'pagination' => elips_report_pagination($total, $w)];
    $s['note'] = 'Penutupan hari (potret tetap) akan dikerjakan di bagian admin operasional; saat ini semua angka adalah data langsung.';
    return $s;
}

// ---------- Aksi ----------

/**
 * Tabel/kolom yang dibuat malas (saat fitur pertama kali dipakai) dipastikan ada dulu,
 * sehingga laporan tetap berjalan di database yang belum pernah membuka halaman terkait.
 */
function elips_report_boot(): void
{
    foreach ([
        'elips_migrate_activation_schema',
        'elips_ensure_cert_schema',
        'elips_user_activity_schema',
        'elips_self_service_schema',
        'elips_ensure_tp_schema',
    ] as $fn) {
        if (!function_exists($fn)) {
            continue;
        }
        try {
            $fn();
        } catch (Throwable $e) {
            error_log('[ELIPS] laporan: ' . $fn . ' gagal: ' . $e->getMessage());
        }
    }
}

/** Satu domain yang gagal tidak boleh menjatuhkan seluruh laporan. */
function elips_report_safe(string $key, callable $fn, array $w, ?int $bf, bool $detail): array
{
    try {
        return $fn($w, $bf, $detail);
    } catch (Throwable $e) {
        error_log('[ELIPS] laporan ' . $key . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
        $title = ['peserta' => 'Peserta', 'kursus' => 'Kursus', 'karyawan' => 'Karyawan', 'keuangan' => 'Keuangan', 'marketing' => 'Marketing', 'ops' => 'Operasional'][$key] ?? $key;
        return elips_report_section($key, $title, '-', 'data belum dapat dimuat', [], [
            'status' => 'error',
            'error' => mb_substr($e->getMessage(), 0, 300),
            'num' => null,
        ]);
    }
}

function elips_report_branch_param(array $p): ?int
{
    $b = (int) ($p['branch'] ?? 0);
    return $b > 0 ? $b : null;
}

/** Bagian laporan yang boleh dilihat: semua untuk admin, sesuai hak akses untuk karyawan. */
function elips_report_domains_for(array $actor): array
{
    if (($actor['role'] ?? '') !== 'karyawan') return ELIPS_REPORT_DOMAINS;
    $needs = [
        'peserta' => ['users_peserta'], 'kursus' => ['courses', 'curriculum'], 'karyawan' => ['attendance_recap'],
        'keuangan' => ['finance_report'], 'marketing' => ['marketing_reports'], 'ops' => ['audit'],
    ];
    return array_values(array_filter(ELIPS_REPORT_DOMAINS, static function (string $d) use ($actor, $needs): bool {
        return elips_can_view_any($actor, $needs[$d] ?? []);
    }));
}

function elips_action_report_daily(array $p): array
{
    $actor = elips_require_admin_or_operasional();
    elips_report_boot();
    $w = elips_report_range($p);
    $w['tablePage'] = 1;
    $w['tablePageSize'] = 20;
    $bf = elips_report_branch_param($p);
    $prev = $w['prev'] + ['mode' => $w['mode'], 'includesToday' => false];

    $domains = elips_report_domains_for($actor);
    $sections = [];
    $deltas = [];
    foreach ($domains as $key) {
        $fn = 'elips_report_section_' . $key;
        $cur = elips_report_safe($key, $fn, $w, $bf, true);
        $old = $cur['status'] === 'error' ? $cur : elips_report_safe($key, $fn, $prev, $bf, false);
        $cur['delta'] = null;
        if ($key !== 'ops' && $cur['status'] !== 'error' && is_numeric($cur['num']) && is_numeric($old['num'])) {
            $diff = $cur['num'] - $old['num'];
            if ($key === 'keuangan') {
                $cur['delta'] = $old['num'] > 0 ? ($diff >= 0 ? '+' : '-') . (int) round(abs($diff) / $old['num'] * 100) . '%' : null;
            } else {
                $cur['delta'] = ($diff >= 0 ? '+' : '') . (int) $diff;
            }
            $cur['deltaUp'] = $diff >= 0;
        }
        $sections[] = $cur;
    }

    $attention = [];
    foreach ($sections as $s) {
        foreach ($s['attention'] as $a) {
            $attention[] = $a + ['domain' => $s['key']];
        }
    }

    $branches = [];
    foreach (elips_report_all("SELECT id, name FROM branches WHERE status = 'active' ORDER BY name") as $b) {
        $branches[] = ['id' => (int) $b['id'], 'name' => $b['name']];
    }

    $labelFrom = elips_report_dlabel($w['from']);
    $labelTo = elips_report_dlabel($w['to']);
    return ['ok' => true, 'message' => 'OK', 'data' => [
        'range' => [
            'mode' => $w['mode'], 'date' => $w['date'], 'from' => $w['from'], 'to' => $w['to'], 'today' => $w['today'],
            'includesToday' => $w['includesToday'], 'week' => $w['week'],
            'label' => $w['from'] === $w['to'] ? $labelFrom : $labelFrom . ' – ' . $labelTo,
        ],
        'branch' => $bf,
        'branches' => $branches,
        'sections' => $sections,
        'attention' => $attention,
        'closed' => false,
        'dataUntil' => (new DateTimeImmutable('now', elips_report_tz()))->format('H.i'),
    ]];
}

/** Tabel rincian satu domain laporan, server-side 20 baris/halaman. */
function elips_action_report_table(array $p): array
{
    $actor = elips_require_admin_or_operasional();
    elips_report_boot();
    $w = elips_report_range($p);
    $w['tablePage'] = max(1, (int) ($p['page'] ?? 1));
    $w['tablePageSize'] = 20;
    $bf = elips_report_branch_param($p);
    $domain = trim((string) ($p['domain'] ?? ''));
    if (!in_array($domain, elips_report_domains_for($actor), true)) {
        return elips_fail('Domain laporan tidak valid.');
    }
    $fn = 'elips_report_section_' . $domain;
    $section = elips_report_safe($domain, $fn, $w, $bf, true);
    return elips_ok('', ['domain' => $domain, 'table' => $section['table']]);
}

const ELIPS_REPORT_ENTITY_DOMAIN = [
    'course_registration' => 'peserta', 'enrollment' => 'peserta', 'certificate' => 'peserta',
    'course' => 'kursus', 'curriculum' => 'kursus', 'curriculum_session' => 'kursus', 'class' => 'kursus', 'class_material' => 'kursus',
    'lesson' => 'kursus', 'module' => 'kursus', 'session' => 'kursus', 'assignment' => 'kursus', 'exam' => 'kursus', 'exam_result' => 'kursus',
    'grade' => 'kursus', 'grade_component' => 'kursus', 'grade_scheme' => 'kursus', 'final_grade' => 'kursus', 'predicate' => 'kursus',
    'material_settings' => 'kursus', 'submission' => 'kursus', 'attendance' => 'kursus',
    'staff_attendance' => 'karyawan', 'staff_shift' => 'karyawan', 'leave_request' => 'karyawan', 'overtime_request' => 'karyawan',
    'payment' => 'keuangan', 'invoice' => 'keuangan', 'payment_settings' => 'keuangan',
    'marketing_campaign' => 'marketing', 'marketing_client' => 'marketing', 'marketing_followup' => 'marketing',
    'marketing_lead' => 'marketing', 'marketing_task' => 'marketing',
];

function elips_report_log_domain(string $entity): string
{
    return ELIPS_REPORT_ENTITY_DOMAIN[$entity] ?? 'ops';
}

function elips_report_log_kind(string $action): string
{
    if (in_array($action, ['create', 'submit'], true)) {
        return 'Buat';
    }
    if (in_array($action, ['delete', 'revoke', 'reset'], true)) {
        return 'Hapus';
    }
    if (in_array($action, ['approve', 'finalize'], true)) {
        return 'Verifikasi';
    }
    return 'Ubah';
}

function elips_action_report_log(array $p): array
{
    $actor = elips_require_admin_or_operasional();
    $isKaryawan = (($actor['role'] ?? '') === 'karyawan');
    elips_report_boot();
    if ($isKaryawan) {
        $p['_domains'] = elips_report_domains_for($actor);
        // Tanpa hak melihat Audit Trail, karyawan hanya melihat aktivitas akunnya sendiri.
        if (!elips_can($actor, 'audit')) {
            $p['actor'] = (int) ($actor['id'] ?? 0);
            $p['_self_only'] = true;
        }
    }
    try {
        return elips_report_log_run($p);
    } catch (ElipsError $e) {
        throw $e;
    } catch (Throwable $e) {
        error_log('[ELIPS] laporan log: ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
        throw new ElipsError('Log aktivitas belum dapat dimuat: ' . mb_substr($e->getMessage(), 0, 200));
    }
}

function elips_report_log_run(array $p): array
{
    $w = elips_report_range($p);
    $bf = elips_report_branch_param($p);
    $domain = (string) ($p['domain'] ?? '');
    $kind = (string) ($p['kind'] ?? '');
    $q = trim((string) ($p['q'] ?? ''));
    $actor = (int) ($p['actor'] ?? 0);
    $perPage = max(5, min(50, (int) ($p['perPage'] ?? 20)));
    $page = max(1, (int) ($p['page'] ?? 1));

    $where = ['a.created_at >= ?', 'a.created_at < ?'];
    $args = [$w['uf'], $w['ut']];

    // Karyawan dibatasi ke bagian yang boleh dilihatnya.
    $opsOnly = isset($p['_domains']);
    $allowedDomains = $opsOnly ? (array) $p['_domains'] : ELIPS_REPORT_DOMAINS;
    if ($opsOnly && !in_array($domain, $allowedDomains, true)) {
        $domain = '';
    }
    if (in_array($domain, $allowedDomains, true)) {
        $in = [];
        foreach (ELIPS_REPORT_ENTITY_DOMAIN as $ent => $dom) {
            if ($dom === $domain) {
                $in[] = $ent;
            }
        }
        $where[] = 'a.entity IN (' . implode(',', array_map(fn($e) => elips_db()->quote($e), $in ?: ['__none__'])) . ')';
    } elseif ($opsOnly) {
        $in = [];
        foreach (ELIPS_REPORT_ENTITY_DOMAIN as $ent => $dom) {
            if (in_array($dom, $allowedDomains, true)) $in[] = $ent;
        }
        $where[] = 'a.entity IN (' . implode(',', array_map(fn($e) => elips_db()->quote($e), $in ?: ['__none__'])) . ')';
    }
    $kinds = [
        'Buat' => ['create', 'submit'],
        'Hapus' => ['delete', 'revoke', 'reset'],
        'Verifikasi' => ['approve', 'finalize'],
    ];
    if (isset($kinds[$kind])) {
        $where[] = 'a.action IN (' . implode(',', array_map(fn($e) => elips_db()->quote($e), $kinds[$kind])) . ')';
    } elseif ($kind === 'Ubah') {
        $all = array_merge(...array_values($kinds));
        $where[] = 'a.action NOT IN (' . implode(',', array_map(fn($e) => elips_db()->quote($e), $all)) . ')';
    }
    if ($actor > 0) {
        $where[] = 'a.actor_id = ?';
        $args[] = $actor;
    }
    if ($q !== '') {
        $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $q) . '%';
        $where[] = '(a.entity_label LIKE ? OR a.actor_name LIKE ? OR a.detail LIKE ?)';
        array_push($args, $like, $like, $like);
    }

    // Cabang diturunkan dari objek yang dicatat; tanpa kaitan cabang dianggap "Pusat".
    $join = "LEFT JOIN classes cl ON a.entity = 'class' AND cl.id = a.entity_id
        LEFT JOIN class_sessions cs ON a.entity IN ('session', 'curriculum_session') AND cs.id = a.entity_id
        LEFT JOIN classes cl2 ON cl2.id = cs.class_id
        LEFT JOIN enrollments en ON a.entity = 'enrollment' AND en.id = a.entity_id
        LEFT JOIN classes cl3 ON cl3.id = en.class_id
        LEFT JOIN payments pay ON a.entity = 'payment' AND pay.id = a.entity_id
        LEFT JOIN invoices inv ON (a.entity = 'invoice' AND inv.id = a.entity_id) OR (a.entity = 'payment' AND inv.id = pay.invoice_id)
        LEFT JOIN classes cl4 ON cl4.id = inv.class_id
        LEFT JOIN course_registrations rg ON a.entity = 'course_registration' AND rg.id = a.entity_id
        LEFT JOIN classes cl5 ON cl5.id = rg.class_id
        LEFT JOIN branches br ON br.id = COALESCE(cl.branch_id, cl2.branch_id, cl3.branch_id, cl4.branch_id, cl5.branch_id)";
    if ($bf !== null) {
        $where[] = '(br.id = ? OR br.id IS NULL)';
        $args[] = $bf;
    }
    $whereSql = implode(' AND ', $where);

    $total = (int) elips_report_val("SELECT COUNT(*) FROM audit_logs a $join WHERE $whereSql", $args);
    $pages = max(1, (int) ceil($total / $perPage));
    $page = min($page, $pages);
    $offset = ($page - 1) * $perPage;
    $rows = elips_report_all(
        "SELECT a.id, a.action, a.entity, a.entity_label, a.actor_id, a.actor_name, a.actor_role, a.detail, a.created_at, br.name AS branch
         FROM audit_logs a $join WHERE $whereSql ORDER BY a.id DESC LIMIT $perPage OFFSET $offset",
        $args
    );
    $roles = ['admin' => 'Admin', 'instruktur' => 'Tentor', 'karyawan' => 'Karyawan', 'peserta' => 'Peserta', 'sistem' => 'Otomatis'];
    $out = [];
    foreach ($rows as $r) {
        $out[] = [
            'id' => (int) $r['id'],
            'time' => elips_report_local($r['created_at'], $w['mode']),
            'iso' => elips_iso($r['created_at']),
            'actor' => $r['actor_name'],
            'role' => $roles[$r['actor_role']] ?? ucfirst((string) $r['actor_role']),
            'kind' => elips_report_log_kind((string) $r['action']),
            'action' => $r['action'],
            'entity' => $r['entity'],
            'label' => $r['entity_label'],
            'detail' => $r['detail'],
            'domain' => elips_report_log_domain((string) $r['entity']),
            'branch' => $r['branch'] ?: 'Pusat',
        ];
    }

    $actors = [];
    if (!empty($p['_self_only'])) {
        $selfId = (int) ($p['actor'] ?? 0);
        if ($selfId > 0) {
            foreach (elips_report_all(
                'SELECT DISTINCT actor_id, actor_name FROM audit_logs WHERE actor_id = ? AND created_at >= ? AND created_at < ? ORDER BY actor_name LIMIT 1',
                [$selfId, $w['uf'], $w['ut']]
            ) as $a) {
                $actors[] = ['id' => (int) $a['actor_id'], 'name' => $a['actor_name']];
            }
            if (!$actors) {
                $self = function_exists('elips_current_user') ? elips_current_user() : null;
                $actors[] = ['id' => $selfId, 'name' => (string) (($self['name'] ?? '') ?: 'Saya')];
            }
        }
    } else {
        foreach (elips_report_all(
            'SELECT DISTINCT actor_id, actor_name FROM audit_logs WHERE actor_id IS NOT NULL AND created_at >= ? AND created_at < ? ORDER BY actor_name LIMIT 100',
            [$w['uf'], $w['ut']]
        ) as $a) {
            $actors[] = ['id' => (int) $a['actor_id'], 'name' => $a['actor_name']];
        }
    }

    return ['ok' => true, 'message' => 'OK', 'data' => [
        'rows' => $out, 'total' => $total, 'page' => $page, 'pages' => $pages, 'perPage' => $perPage, 'actors' => $actors, 'selfOnly' => !empty($p['_self_only']),
    ]];
}