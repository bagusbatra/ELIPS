<?php
// Direktori: api/admin_shortcuts.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - shortcut alur utama di dashboard admin (baca saja)
//   dashboard.shortcuts        : pendaftar, jadwal, sertifikat, bukti bayar
//   dashboard.sessionStudents  : daftar hadir untuk pop-up tandai selesai / akhiri kursus
// Semua perubahan data tetap lewat aksi yang sudah ada:
//   registration.sendActivation, attendance.saveBulk, session.status,
//   session.update, class.close, cert.issue, certificate.approve.
// ============================================================

const ELIPS_SHORTCUT_LIMIT = 50;

function elips_action_dashboard_shortcuts(array $p): array
{
    $actor = elips_require_admin();
    elips_registrations_expire_stale();
    elips_ensure_cert_schema();

    $now = new DateTimeImmutable('now', new DateTimeZone(elips_attendance_timezone()));

    // Karyawan hanya menerima bagian yang boleh dilihatnya.
    $can = static fn (string $feature): bool => elips_can($actor, $feature);
    $none = ['count' => 0, 'items' => []];

    return elips_ok('', [
        'today' => $now->format('Y-m-d'),
        'time' => $now->format('H:i'),
        'students' => $can('users_peserta') ? elips_shortcut_students() : ['new' => $none, 'waiting' => $none, 'active' => $none],
        'schedule' => $can('schedule') ? elips_shortcut_schedule($now) : ['pending' => [], 'today' => [], 'upcoming' => []],
        'certificates' => $can('certificates') ? elips_shortcut_certificates() : ['ready' => $none, 'held' => $none, 'draft' => $none, 'grading' => $none],
        'payments' => $can('payments') ? elips_shortcut_payments() : $none,
        'instructors' => !$can('schedule') ? [] : array_map(
            static fn (array $r): array => ['id' => (int) $r['id'], 'name' => (string) $r['name']],
            elips_db()->query("SELECT id, name FROM users WHERE role = 'instruktur' AND status = 'aktif' ORDER BY name")->fetchAll()
        ),
    ]);
}

/** Jumlah baris dan daftar (dibatasi) untuk satu kelompok shortcut. */
function elips_shortcut_list(string $select, string $from, string $order, callable $map): array
{
    $db = elips_db();
    $count = (int) $db->query('SELECT COUNT(*) ' . $from)->fetchColumn();
    $rows = $db->query($select . ' ' . $from . ' ORDER BY ' . $order . ' LIMIT ' . ELIPS_SHORTCUT_LIMIT)->fetchAll();

    return ['count' => $count, 'items' => array_map($map, $rows)];
}

function elips_shortcut_students(): array
{
    $registration = static fn (array $r): array => [
        'id' => (int) $r['id'],
        'name' => (string) $r['name'],
        'course' => (string) $r['course_title'],
        'className' => (string) $r['class_name'],
        'email' => (string) $r['email'],
        'phone' => (string) $r['phone'],
        'createdAt' => elips_iso($r['created_at']),
        'sentAt' => elips_iso($r['activation_sent_at']),
    ];
    $columns = 'SELECT id, name, course_title, class_name, email, phone, created_at, activation_sent_at';

    return [
        'new' => elips_shortcut_list($columns, "FROM course_registrations WHERE status IN ('baru', 'dihubungi')", 'created_at DESC, id DESC', $registration),
        'waiting' => elips_shortcut_list($columns, "FROM course_registrations WHERE status = 'menunggu'", 'activation_sent_at ASC, id ASC', $registration),
        // Akun sudah aktif dan kelasnya belum mulai: tidak ada tindakan, hanya dipantau.
        'active' => elips_shortcut_list(
            'SELECT u.name, c.name AS class_name, co.title AS course_title, c.period_start',
            "FROM enrollments e
             JOIN users u ON u.id = e.student_id
             JOIN classes c ON c.id = e.class_id
             JOIN courses co ON co.id = c.course_id
             WHERE e.status IN ('active', 'pending') AND u.role = 'peserta' AND u.status = 'aktif'
               AND c.status IN ('draft', 'open', 'ready')",
            'c.period_start IS NULL, c.period_start, u.name',
            static fn (array $r): array => [
                'name' => (string) $r['name'],
                'course' => (string) $r['course_title'],
                'className' => (string) $r['class_name'],
                'startDate' => elips_date_only($r['period_start']),
            ]
        ),
    ];
}

/**
 * Tiga kelompok jadwal dari angkatan yang belum ditutup:
 *   pending  : jamnya sudah lewat tetapi masih 'scheduled' (perlu ditandai), atau semua
 *              sesi sudah selesai dan angkatan tinggal diakhiri
 *   today    : sesi hari ini yang lain
 *   upcoming : besok dan lusa
 * Sesi terakhir = sesi aktif paling akhir, dan jumlah sesinya sudah mencapai
 * jumlah pertemuan kursus (bila jumlah pertemuan diisi).
 */
function elips_shortcut_schedule(DateTimeImmutable $now): array
{
    $today = $now->format('Y-m-d');
    $time = $now->format('H:i');
    $lastDay = $now->modify('+2 day')->format('Y-m-d');

    $rows = elips_db()->query(
        "SELECT s.id, s.class_id, s.session_number, s.session_date, s.start_time, s.end_time, s.room, s.location,
                s.status, COALESCE(s.instructor_id, c.instructor_id) AS tutor_id,
                c.name AS class_name, c.status AS class_status, co.meetings, u.name AS tutor_name
         FROM class_sessions s
         JOIN classes c ON c.id = s.class_id
         JOIN courses co ON co.id = c.course_id
         LEFT JOIN users u ON u.id = COALESCE(s.instructor_id, c.instructor_id)
         WHERE c.status NOT IN ('completed', 'cancelled', 'archived')
           AND s.status IN ('scheduled', 'confirmed', 'completed')
         ORDER BY s.class_id, s.session_date, s.start_time, s.id"
    )->fetchAll();

    $byClass = [];
    foreach ($rows as $row) {
        $byClass[(int) $row['class_id']][] = $row;
    }

    $groups = ['pending' => [], 'today' => [], 'upcoming' => []];
    foreach ($byClass as $sessions) {
        $count = count($sessions);
        $meetings = (int) $sessions[0]['meetings'];
        $ongoing = $sessions[0]['class_status'] === 'ongoing';
        $complete = $meetings <= 0 || $count >= $meetings;
        $open = array_filter($sessions, static fn (array $s): bool => $s['status'] === 'scheduled');

        foreach ($sessions as $index => $s) {
            $date = (string) $s['session_date'];
            $start = (string) (elips_time_short($s['start_time']) ?? '');
            $end = (string) (elips_time_short($s['end_time']) ?? '');
            $ended = $date < $today || ($date === $today && $end !== '' && $end <= $time);
            $isLast = $ongoing && $complete && $index === $count - 1;

            $item = [
                'id' => (int) $s['id'],
                'classId' => (int) $s['class_id'],
                'className' => (string) $s['class_name'],
                'number' => (int) $s['session_number'],
                'total' => $meetings,
                'date' => $date,
                'start' => $start,
                'end' => $end,
                'room' => (string) $s['room'],
                'location' => (string) $s['location'],
                'instructorId' => (int) ($s['tutor_id'] ?? 0),
                'instructorName' => (string) ($s['tutor_name'] ?? ''),
                'marked' => $s['status'] !== 'scheduled',
                'last' => $isLast,
                'live' => $date === $today && !$ended && $start !== '' && $start <= $time,
            ];

            if ($ended && ($s['status'] === 'scheduled' || ($isLast && !$open && $meetings > 0))) {
                $groups['pending'][] = $item;
            } elseif ($date === $today) {
                $groups['today'][] = $item;
            } elseif ($date > $today && $date <= $lastDay) {
                $groups['upcoming'][] = $item;
            }
        }
    }

    $key = static fn (array $s): string => $s['date'] . ' ' . $s['start'];
    usort($groups['pending'], static fn (array $a, array $b): int => strcmp($key($b), $key($a)));
    usort($groups['today'], static fn (array $a, array $b): int => strcmp($key($a), $key($b)));
    usort($groups['upcoming'], static fn (array $a, array $b): int => strcmp($key($a), $key($b)));

    return $groups;
}

function elips_shortcut_certificates(): array
{
    $final = "FROM final_grades g
         JOIN (SELECT class_id, MAX(sent_at) AS sent_at FROM final_dispatches GROUP BY class_id) d ON d.class_id = g.class_id
         JOIN classes c ON c.id = g.class_id
         JOIN courses co ON co.id = c.course_id
         JOIN users u ON u.id = g.student_id
         WHERE g.status = 'complete' AND g.average IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM certificates ce WHERE ce.enrollment_id = g.enrollment_id
                           AND (ce.status = 'draft' OR ce.certificate_number <> ''))";
    $unpaid = "EXISTS (SELECT 1 FROM invoices i WHERE i.student_id = g.student_id AND i.course_id = c.course_id AND i.status <> 'paid')";
    $columns = 'SELECT g.enrollment_id, g.class_id, g.student_id, c.course_id, u.name, co.title AS course_title, c.name AS class_name';
    $student = static fn (array $r): array => [
        'enrollmentId' => (int) $r['enrollment_id'],
        'classId' => (int) $r['class_id'],
        'name' => (string) $r['name'],
        'course' => (string) $r['course_title'],
        'className' => (string) $r['class_name'],
    ];

    return [
        'ready' => elips_shortcut_list($columns, "$final AND NOT $unpaid", 'd.sent_at DESC, u.name', $student),
        'held' => elips_shortcut_list($columns, "$final AND $unpaid", 'd.sent_at DESC, u.name', static function (array $r) use ($student): array {
            return $student($r) + ['reason' => elips_certificate_payment_block((int) $r['student_id'], (int) $r['course_id'])];
        }),
        'draft' => elips_shortcut_list(
            'SELECT ce.id, ce.student_id, ce.course_id, u.name, co.title AS course_title',
            "FROM certificates ce JOIN users u ON u.id = ce.student_id JOIN courses co ON co.id = ce.course_id WHERE ce.status = 'draft'",
            'ce.created_at DESC, ce.id DESC',
            static fn (array $r): array => [
                'id' => (int) $r['id'],
                'name' => (string) $r['name'],
                'course' => (string) $r['course_title'],
                'reason' => elips_certificate_payment_block((int) $r['student_id'], (int) $r['course_id']),
            ]
        ),
        // Sudah diakhiri, tetapi tentor belum mengirim nilai akhir.
        'grading' => elips_shortcut_list(
            'SELECT c.name, u.name AS tutor_name, c.completed_at',
            "FROM classes c LEFT JOIN users u ON u.id = c.instructor_id
             WHERE c.status = 'completed' AND c.completed_at IS NOT NULL
               AND NOT EXISTS (SELECT 1 FROM final_dispatches d WHERE d.class_id = c.id)",
            'c.completed_at DESC',
            static fn (array $r): array => [
                'className' => (string) $r['name'],
                'instructorName' => (string) ($r['tutor_name'] ?? ''),
                'completedAt' => elips_iso($r['completed_at']),
            ]
        ),
    ];
}

function elips_shortcut_payments(): array
{
    return elips_shortcut_list(
        'SELECT p.amount, u.name, i.course_title',
        "FROM payments p JOIN invoices i ON i.id = p.invoice_id JOIN users u ON u.id = i.student_id WHERE p.status = 'pending'",
        'p.created_at DESC, p.id DESC',
        static fn (array $r): array => [
            'name' => (string) $r['name'],
            'course' => (string) $r['course_title'],
            'amount' => (float) $r['amount'],
        ]
    );
}

function elips_action_dashboard_session_students(array $p): array
{
    elips_require_admin();
    $sessionId = (int) ($p['sessionId'] ?? 0);
    $session = elips_session_row($sessionId);
    if (!$session) {
        return elips_fail('Sesi tidak ditemukan.');
    }

    // Peserta aktif, ditambah siapa pun yang sudah punya presensi pada sesi ini.
    $stmt = elips_db()->prepare(
        "SELECT e.id AS enrollment_id, u.name, a.status
         FROM enrollments e
         JOIN users u ON u.id = e.student_id
         LEFT JOIN attendances a ON a.enrollment_id = e.id AND a.session_id = ?
         WHERE e.class_id = ? AND (e.status IN ('active', 'pending') OR a.id IS NOT NULL)
         ORDER BY u.name, e.id"
    );
    $stmt->execute([$sessionId, (int) $session['class_id']]);

    return elips_ok('', [
        'students' => array_map(static fn (array $r): array => [
            'enrollmentId' => (int) $r['enrollment_id'],
            'name' => (string) $r['name'],
            'status' => (string) ($r['status'] ?? ''),
        ], $stmt->fetchAll()),
        'warnings' => elips_class_close_warnings((int) $session['class_id'], $sessionId),
    ]);
}