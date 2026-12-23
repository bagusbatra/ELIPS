<?php
// Direktori: api/alerts.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - pemberitahuan ikon mengambang (khusus admin)
// Hanya tiga hal yang perlu ditindak admin:
//   1. siswa baru       : pendaftar berstatus "baru"
//   2. bukti bayar      : pembayaran siswa berstatus "pending" (perlu diverifikasi)
//   3. sertifikat       : siap terbit (nilai lengkap + lunas, belum terbit)
//                         dan draft lama yang menunggu persetujuan
// Dipanggil lewat GET ?action=alerts (ringan, tanpa snapshot).
// ============================================================

const ELIPS_ALERT_LIMIT = 6;

function elips_admin_alerts(?array $user): array
{
    if (!$user || ($user['status'] ?? '') !== 'aktif' || !in_array($user['role'] ?? '', ['admin', 'karyawan'], true)) {
        return [];
    }
    $show = [
        'students' => elips_can($user, 'users_peserta'),
        'payments' => elips_can($user, 'payments'),
        'certificates' => elips_can($user, 'certificates'),
    ];
    if (!array_filter($show)) {
        return [];
    }
    elips_migrate_activation_schema();
    elips_ensure_cert_schema();
    $db = elips_db();
    $limit = ELIPS_ALERT_LIMIT;

    // 1. Siswa baru
    $studentTotal = (int) $db->query("SELECT COUNT(*) FROM course_registrations WHERE status = 'baru'")->fetchColumn();
    $students = [];
    foreach ($db->query(
        "SELECT id, name, course_title, class_name, created_at FROM course_registrations
         WHERE status = 'baru' ORDER BY created_at DESC, id DESC LIMIT $limit"
    ) as $r) {
        $students[] = [
            'id' => (int) $r['id'],
            'title' => (string) $r['name'],
            'meta' => trim((string) $r['course_title'] . ((string) $r['class_name'] !== '' ? ' · ' . $r['class_name'] : '')),
            'at' => elips_iso($r['created_at']),
        ];
    }

    // 2. Bukti bayar yang perlu diverifikasi
    $paymentTotal = (int) $db->query("SELECT COUNT(*) FROM payments WHERE status = 'pending'")->fetchColumn();
    $payments = [];
    foreach ($db->query(
        "SELECT p.id, p.amount, p.method, p.created_at, u.name, i.course_title
         FROM payments p
         JOIN invoices i ON i.id = p.invoice_id
         JOIN users u ON u.id = i.student_id
         WHERE p.status = 'pending' ORDER BY p.created_at DESC, p.id DESC LIMIT $limit"
    ) as $r) {
        $payments[] = [
            'id' => (int) $r['id'],
            'title' => (string) $r['name'],
            'meta' => (string) $r['course_title'],
            'amount' => (float) $r['amount'],
            'at' => elips_iso($r['created_at']),
        ];
    }

    // 3. Sertifikat: siap terbit + draft menunggu persetujuan
    $readyFrom = "FROM final_grades g
         JOIN (SELECT class_id, MAX(sent_at) AS sent_at FROM final_dispatches GROUP BY class_id) d ON d.class_id = g.class_id
         JOIN classes c ON c.id = g.class_id
         JOIN courses co ON co.id = c.course_id
         JOIN users u ON u.id = g.student_id
         WHERE g.status = 'complete' AND g.average IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM certificates ce WHERE ce.enrollment_id = g.enrollment_id AND ce.status = 'publish' AND ce.certificate_number <> '')
           AND NOT EXISTS (SELECT 1 FROM invoices i WHERE i.student_id = g.student_id AND i.course_id = c.course_id AND i.status <> 'paid')";
    $readyTotal = (int) $db->query('SELECT COUNT(*) ' . $readyFrom)->fetchColumn();
    $draftTotal = (int) $db->query("SELECT COUNT(*) FROM certificates WHERE status = 'draft'")->fetchColumn();
    $certs = [];
    foreach ($db->query(
        "SELECT g.enrollment_id AS id, u.name, co.title AS course_title, d.sent_at AS at $readyFrom
         ORDER BY d.sent_at DESC, u.name LIMIT $limit"
    ) as $r) {
        $certs[] = [
            'id' => (int) $r['id'],
            'title' => (string) $r['name'],
            'meta' => (string) $r['course_title'],
            'tag' => 'Siap terbit',
            'at' => elips_iso($r['at']),
        ];
    }
    foreach ($db->query(
        "SELECT ce.id, u.name, co.title AS course_title, COALESCE(ce.issued_by_instructor_at, ce.created_at) AS at
         FROM certificates ce JOIN users u ON u.id = ce.student_id JOIN courses co ON co.id = ce.course_id
         WHERE ce.status = 'draft' ORDER BY at DESC, ce.id DESC LIMIT $limit"
    ) as $r) {
        if (count($certs) >= $limit) {
            break;
        }
        $certs[] = [
            'id' => (int) $r['id'],
            'title' => (string) $r['name'],
            'meta' => (string) $r['course_title'],
            'tag' => 'Menunggu persetujuan',
            'at' => elips_iso($r['at']),
        ];
    }

    if (!$show['students']) { $studentTotal = 0; $students = []; }
    if (!$show['payments']) { $paymentTotal = 0; $payments = []; }
    if (!$show['certificates']) { $readyTotal = 0; $draftTotal = 0; $certs = []; }

    return [
        'hidden' => array_keys(array_filter($show, static fn (bool $ok): bool => !$ok)),
        'total' => $studentTotal + $paymentTotal + $readyTotal + $draftTotal,
        'students' => ['count' => $studentTotal, 'items' => $students],
        'payments' => ['count' => $paymentTotal, 'items' => $payments],
        'certificates' => ['count' => $readyTotal + $draftTotal, 'ready' => $readyTotal, 'draft' => $draftTotal, 'items' => $certs],
    ];
}