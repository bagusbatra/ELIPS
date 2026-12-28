<?php
// Direktori: api/certificate_issue.php
// ============================================================
// Penerbitan e-sertifikat dari nilai akhir tentor.
// Alur: tentor mengirim nilai (final_dispatches) -> admin / operasional
// meninjau & menerbitkan -> peserta mengunduh PDF / JPG / PNG.
// Verifikasi keaslian lewat QR (halaman publik, tanpa login).
// ============================================================

require_once __DIR__ . '/qr.php';
require_once __DIR__ . '/certificate_render.php';

function elips_ensure_cert_schema(): void
{
    static $done = false;
    if ($done) {
        return;
    }
    $db = elips_db();
    elips_ensure_tp_schema();
    $have = [];
    foreach ($db->query(
        "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'certificates'"
    )->fetchAll(PDO::FETCH_COLUMN) as $c) {
        $have[$c] = true;
    }
    $add = [
        'class_id' => 'INT UNSIGNED NULL',
        'cert_seq' => 'INT UNSIGNED NULL',
        'public_token' => 'CHAR(24) NULL',
        'snapshot' => 'LONGTEXT NULL',
        'issued_at' => 'DATETIME NULL',
        'valid_until' => 'DATE NULL',
        'picked_up_at' => 'DATETIME NULL',
        'picked_up_by' => 'INT UNSIGNED NULL',
        'picked_up_note' => 'VARCHAR(255) NULL',
        'pickup_photo_path' => 'VARCHAR(255) NULL',
    ];
    foreach ($add as $col => $def) {
        if (!isset($have[$col])) {
            $db->exec("ALTER TABLE certificates ADD COLUMN `$col` $def");
        }
    }
    if (!isset($have['public_token'])) {
        $db->exec('ALTER TABLE certificates ADD UNIQUE KEY `uq_certificates_token` (`public_token`)');
    }
    $db->exec(
        'CREATE TABLE IF NOT EXISTS `certificate_seq` (
            `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY, `last_value` INT UNSIGNED NOT NULL DEFAULT 0
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
    );
    $db->exec('INSERT IGNORE INTO certificate_seq (id, `last_value`) VALUES (1, 0)');
    $done = true;
}

function elips_cert_next_seq(): int
{
    $db = elips_db();
    $db->exec('UPDATE certificate_seq SET `last_value` = LAST_INSERT_ID(`last_value` + 1) WHERE id = 1');
    return (int) $db->query('SELECT LAST_INSERT_ID()')->fetchColumn();
}

function elips_cert_roman(int $month): string
{
    return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][max(1, min(12, $month))];
}

/** Singkatan kursus: huruf awal tiap kata (kata sambung dilewati), maks 5. */
function elips_cert_course_code(string $title): string
{
    $skip = ['dan', 'dengan', 'untuk', 'di', 'ke', 'yang', 'of', 'and', '&', '-'];
    $code = '';
    foreach (preg_split('/[\s\-\/]+/u', trim($title)) ?: [] as $word) {
        if ($word === '' || in_array(mb_strtolower($word), $skip, true)) {
            continue;
        }
        $first = mb_substr($word, 0, 1);
        if (preg_match('/[\p{L}\p{N}]/u', $first)) {
            $code .= mb_strtoupper($first);
        }
    }
    return mb_substr($code !== '' ? $code : 'KRS', 0, 5);
}

function elips_cert_months_id(): array
{
    return ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
}

function elips_cert_date_id(DateTimeInterface $d): string
{
    return $d->format('j') . ' ' . elips_cert_months_id()[(int) $d->format('n')] . ' ' . $d->format('Y');
}

function elips_cert_predicate_label(string $letter): string
{
    foreach (elips_predicate_ranges(false) as $r) {
        if ($r['letter'] === $letter) {
            return (string) $r['label'];
        }
    }
    return $letter;
}

function elips_cert_base_url(): string
{
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    $host = (string) ($_SERVER['HTTP_HOST'] ?? 'localhost');
    $dir = rtrim(str_replace('\\', '/', dirname(dirname((string) ($_SERVER['SCRIPT_NAME'] ?? '/api/index.php')))), '/');
    return ($https ? 'https' : 'http') . '://' . $host . $dir;
}

/** Data untuk perender dari baris sertifikat terbit. */
function elips_cert_render_data(array $row): array
{
    $snap = json_decode((string) $row['snapshot'], true) ?: [];
    $snap['number'] = 'NO: ' . $row['certificate_number'];
    $snap['url'] = elips_cert_base_url() . '/verify-certificate?c=' . $row['public_token'];
    return $snap;
}

function elips_cert_row(int $id): ?array
{
    $stmt = elips_db()->prepare('SELECT * FROM certificates WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    return $stmt->fetch() ?: null;
}

function elips_cert_public_info(array $row): array
{
    $snap = json_decode((string) $row['snapshot'], true) ?: [];
    $until = $row['valid_until'] ? new DateTimeImmutable($row['valid_until']) : null;
    return [
        'id' => (int) $row['id'],
        'number' => $row['certificate_number'],
        'token' => $row['public_token'],
        'name' => $snap['name'] ?? '',
        'course' => $snap['course'] ?? '',
        'predicateLabel' => $snap['predicateLabel'] ?? '',
        'average' => $snap['average'] ?? null,
        'averageLetter' => $snap['averageLetter'] ?? '',
        'totalJp' => $snap['totalJp'] ?? 0,
        'groups' => $snap['groups'] ?? [],
        'issuedAt' => elips_iso($row['issued_at']),
        'validUntil' => $row['valid_until'],
        'validText' => $snap['validText'] ?? '',
        'expired' => $until ? $until < new DateTimeImmutable('today') : false,
    ];
}

// ---------- Aksi staf ----------

/** Antrean: angkatan yang nilainya sudah dikirim tentor + status sertifikat tiap peserta. */
function elips_action_cert_queue(array $p): array
{
    elips_require_academic_access();
    elips_ensure_cert_schema();
    $db = elips_db();
    $classes = $db->query(
        "SELECT c.id, c.code, c.name, co.title AS course_title, d.sent_at
         FROM final_dispatches d JOIN classes c ON c.id = d.class_id JOIN courses co ON co.id = c.course_id
         ORDER BY d.sent_at DESC"
    )->fetchAll();
    $out = [];
    foreach ($classes as $c) {
        $stmt = $db->prepare(
            "SELECT g.enrollment_id, g.student_id, g.average, g.predicate, g.total_jp, g.status, u.name,
                    ce.id AS cert_id, ce.certificate_number, ce.status AS cert_status
             FROM final_grades g JOIN users u ON u.id = g.student_id
             LEFT JOIN certificates ce ON ce.enrollment_id = g.enrollment_id
             WHERE g.class_id = ? ORDER BY u.name"
        );
        $stmt->execute([(int) $c['id']]);
        $students = [];
        foreach ($stmt->fetchAll() as $r) {
            $issued = $r['cert_status'] === 'publish' && $r['certificate_number'] !== '';
            $students[] = [
                'enrollmentId' => (int) $r['enrollment_id'],
                'studentId' => (int) $r['student_id'],
                'name' => $r['name'],
                'average' => $r['average'] === null ? null : (float) $r['average'],
                'predicate' => $r['predicate'],
                'predicateLabel' => $r['predicate'] ? elips_cert_predicate_label($r['predicate']) : '',
                'totalJp' => (float) $r['total_jp'],
                'ready' => $r['status'] === 'complete',
                'issued' => $issued,
                'certificateId' => $issued ? (int) $r['cert_id'] : null,
                'certificateNumber' => $issued ? $r['certificate_number'] : '',
            ];
        }
        $out[] = [
            'classId' => (int) $c['id'], 'code' => $c['code'], 'name' => $c['name'],
            'course' => $c['course_title'], 'sentAt' => elips_iso($c['sent_at']),
            'students' => $students,
        ];
    }
    return elips_ok('', ['classes' => $out]);
}

/**
 * Registri semua sertifikat untuk halaman Sertifikat (admin): peserta dari nilai akhir
 * (siap / tertahan / terbit), draft lama yang menunggu persetujuan, dan sertifikat lama.
 * `expiring` = sertifikat terbit lebih dari 2 tahun lalu (masa berlaku 3 tahun),
 * diurutkan dari tanggal kedaluwarsa paling dekat (yang sudah lewat paling atas).
 */
function elips_action_cert_registry(array $p): array
{
    elips_require_academic_access();
    elips_ensure_cert_schema();
    $db = elips_db();
    $today = new DateTimeImmutable('today', new DateTimeZone('Asia/Jakarta'));
    $warnDays = elips_cert_settings()['warnDays'];
    $rows = [];
    $seenEnrollments = [];

    $status = trim((string) ($p['status'] ?? 'all'));
    if (!in_array($status, ['all', 'ready', 'hold', 'draft', 'done'], true)) $status = 'all';
    $classId = (int) ($p['classId'] ?? 0);
    $q = mb_strtolower(trim((string) ($p['q'] ?? ($p['search'] ?? ''))));
    $pickup = trim((string) ($p['pickup'] ?? 'all'));
    if (!in_array($pickup, ['all', 'picked', 'not_picked'], true)) $pickup = 'all';
    $page = max(1, (int) ($p['page'] ?? 1));
    $pageSize = (int) ($p['pageSize'] ?? 20);
    if ($pageSize < 1) $pageSize = 20;
    if ($pageSize > 20) $pageSize = 20;

    $finalRows = $db->query(
        "SELECT g.enrollment_id, g.student_id, g.class_id, g.average, g.predicate, g.total_jp, g.status AS gstatus,
                u.name, u.email, c.name AS class_name, c.code AS class_code, c.course_id, co.title AS course_title,
                b.name AS branch_name, ce.id AS cert_id, ce.certificate_number, ce.status AS cstatus, ce.public_token,
                ce.issued_at, ce.valid_until, ce.approved_at,
                ce.picked_up_at, ce.picked_up_by, ce.picked_up_note, ce.pickup_photo_path,
                pu.name AS picked_up_by_name
         FROM final_grades g
         JOIN (SELECT class_id, MAX(sent_at) AS sent_at FROM final_dispatches GROUP BY class_id) d ON d.class_id = g.class_id
         JOIN classes c ON c.id = g.class_id
         JOIN courses co ON co.id = c.course_id
         JOIN users u ON u.id = g.student_id
         LEFT JOIN branches b ON b.id = c.branch_id
         LEFT JOIN certificates ce ON ce.enrollment_id = g.enrollment_id
         LEFT JOIN users pu ON pu.id = ce.picked_up_by
         ORDER BY d.sent_at DESC, u.name
         LIMIT 3000"
    )->fetchAll();
    foreach ($finalRows as $r) {
        $seenEnrollments[(int) $r['enrollment_id']] = true;
        $issued = $r['cstatus'] === 'publish' && (string) $r['certificate_number'] !== '';
        $note = '';
        if ($issued) {
            $state = 'done';
        } elseif ($r['gstatus'] !== 'complete' || $r['average'] === null) {
            $state = 'nilai';
            $note = 'Nilai peserta belum lengkap';
        } else {
            $block = elips_certificate_payment_block((int) $r['student_id'], (int) $r['course_id']);
            if ($block !== '') {
                $state = 'bayar';
                $note = preg_match('/sisa Rp [\d.]+/', $block, $m) ? 'Belum lunas, ' . $m[0] : 'Pembayaran belum lunas';
            } else {
                $state = 'ready';
            }
        }
        $rows[] = [
            'key' => 'e' . (int) $r['enrollment_id'], 'kind' => 'final', 'state' => $state, 'note' => $note,
            'enrollmentId' => (int) $r['enrollment_id'], 'classId' => (int) $r['class_id'],
            'className' => (string) $r['class_name'], 'branchName' => (string) ($r['branch_name'] ?? ''),
            'course' => (string) $r['course_title'], 'name' => (string) $r['name'], 'email' => (string) $r['email'],
            'average' => $r['average'] === null ? null : (float) $r['average'],
            'predicate' => (string) $r['predicate'],
            'predicateLabel' => $r['predicate'] ? elips_cert_predicate_label((string) $r['predicate']) : '',
            'totalJp' => (float) $r['total_jp'],
            'certificateId' => $issued ? (int) $r['cert_id'] : null,
            'number' => $issued ? (string) $r['certificate_number'] : '',
            'hasFiles' => $issued && !empty($r['public_token']),
            'token' => $issued ? (string) ($r['public_token'] ?? '') : '',
            'issuedAt' => $issued ? elips_iso($r['issued_at'] ?: $r['approved_at']) : null,
            'validUntil' => $issued ? $r['valid_until'] : null,
            'pickedUp' => $issued && !empty($r['picked_up_at']),
            'pickedUpAt' => $issued && !empty($r['picked_up_at']) ? elips_iso($r['picked_up_at']) : null,
            'pickedUpBy' => $issued ? (string) ($r['picked_up_by_name'] ?? '') : '',
            'pickupNote' => $issued ? (string) ($r['picked_up_note'] ?? '') : '',
            'pickupPhoto' => $issued && !empty($r['pickup_photo_path']),
            'pickupPhotoUrl' => ($issued && !empty($r['pickup_photo_path']) && !empty($r['cert_id'])) ? ('api/index.php?action=certificate.pickup_photo&id=' . (int) $r['cert_id']) : '',
        ];
    }

    $certRows = $db->query(
        "SELECT ce.*, u.name, u.email, co.title AS course_title, pu.name AS picked_up_by_name
         FROM certificates ce
         JOIN users u ON u.id = ce.student_id
         JOIN courses co ON co.id = ce.course_id
         LEFT JOIN users pu ON pu.id = ce.picked_up_by
         ORDER BY ce.id DESC LIMIT 3000"
    )->fetchAll();
    foreach ($certRows as $r) {
        if ($r['enrollment_id'] !== null && isset($seenEnrollments[(int) $r['enrollment_id']])) {
            continue;
        }
        $issued = $r['status'] === 'publish';
        $rows[] = [
            'key' => 'c' . (int) $r['id'], 'kind' => 'cert', 'state' => $issued ? 'done' : 'draft', 'note' => '',
            'enrollmentId' => $r['enrollment_id'] === null ? null : (int) $r['enrollment_id'], 'classId' => $r['class_id'] === null ? null : (int) $r['class_id'],
            'className' => '', 'branchName' => '', 'course' => (string) $r['course_title'],
            'name' => (string) $r['name'], 'email' => (string) $r['email'],
            'average' => $r['score'] === null ? null : (float) $r['score'], 'predicate' => (string) ($r['grade'] ?? ''),
            'predicateLabel' => '', 'totalJp' => 0.0,
            'certificateId' => (int) $r['id'], 'number' => $issued ? (string) $r['certificate_number'] : '',
            'hasFiles' => $issued && !empty($r['public_token']), 'token' => $issued ? (string) ($r['public_token'] ?? '') : '',
            'issuedAt' => $issued ? elips_iso($r['issued_at'] ?: $r['approved_at']) : elips_iso($r['issued_by_instructor_at'] ?: $r['created_at']),
            'validUntil' => $issued ? $r['valid_until'] : null,
            'pickedUp' => $issued && !empty($r['picked_up_at']),
            'pickedUpAt' => $issued && !empty($r['picked_up_at']) ? elips_iso($r['picked_up_at']) : null,
            'pickedUpBy' => $issued ? (string) ($r['picked_up_by_name'] ?? '') : '',
            'pickupNote' => $issued ? (string) ($r['picked_up_note'] ?? '') : '',
            'pickupPhoto' => $issued && !empty($r['pickup_photo_path']),
            'pickupPhotoUrl' => ($issued && !empty($r['pickup_photo_path'])) ? ('api/index.php?action=certificate.pickup_photo&id=' . (int) $r['id']) : '',
        ];
    }

    // enrich + compute base fields
    foreach ($rows as $i => $r) {
        $rows[$i]['expired'] = false;
        $rows[$i]['daysLeft'] = null;
        $rows[$i]['_group'] = ($r['state'] === 'nilai' || $r['state'] === 'bayar') ? 'hold' : $r['state'];
        if ($r['state'] === 'done' && $r['validUntil']) {
            $until = new DateTimeImmutable($r['validUntil'], new DateTimeZone('Asia/Jakarta'));
            $days = (int) $today->diff($until)->format('%r%a');
            $rows[$i]['daysLeft'] = $days;
            $rows[$i]['expired'] = $days < 0;
        }
    }

    // class options (from full set)
    $classMap = [];
    foreach ($rows as $r) {
        if (!empty($r['classId']) && !isset($classMap[(int)$r['classId']])) {
            $classMap[(int)$r['classId']] = ['id' => (int)$r['classId'], 'name' => (string)($r['className'] ?: $r['course'])];
        }
    }
    $classes = array_values($classMap);

    // scoped filters (class/search/pickup) - same semantics as previous JS
    $scoped = [];
    foreach ($rows as $r) {
        if ($classId > 0 && (int)($r['classId'] ?? 0) !== $classId) continue;
        if ($pickup === 'picked' && !($r['state'] === 'done' && !empty($r['pickedUp']))) continue;
        if ($pickup === 'not_picked' && !($r['state'] === 'done' && empty($r['pickedUp']))) continue;
        if ($q !== '') {
            $hay = mb_strtolower(($r['name'] ?? '') . ' ' . ($r['email'] ?? '') . ' ' . ($r['course'] ?? '') . ' ' . ($r['className'] ?? '') . ' ' . ($r['number'] ?? ''));
            if (strpos($hay, $q) === false) continue;
        }
        $scoped[] = $r;
    }

    $counts = ['all' => count($scoped), 'ready' => 0, 'hold' => 0, 'draft' => 0, 'done' => 0];
    foreach ($scoped as $r) {
        $g = $r['_group'];
        if (isset($counts[$g])) $counts[$g]++;
    }

    // expiring from scoped done certs (before status tab filter)
    $expiring = [];
    foreach ($scoped as $r) {
        if ($r['state'] === 'done' && !empty($r['validUntil']) && $r['daysLeft'] !== null && (int)$r['daysLeft'] <= $warnDays) {
            $item = $r;
            $item['until'] = $r['validUntil'];
            unset($item['_group']);
            $expiring[] = $item;
        }
    }
    usort($expiring, static fn ($a, $b) => strcmp($a['until'], $b['until']) ?: strcmp($a['key'], $b['key']));

    // status tab filter
    $filtered = [];
    foreach ($scoped as $r) {
        if ($status === 'all' || $r['_group'] === $status) $filtered[] = $r;
    }

    $total = count($filtered);
    $totalPages = max(1, (int) ceil($total / $pageSize));
    if ($page > $totalPages) $page = $totalPages;
    $offset = ($page - 1) * $pageSize;
    $paged = array_slice($filtered, $offset, $pageSize);
    foreach ($paged as &$r) { unset($r['_group']); }
    unset($r);

    return elips_ok('', [
        'rows' => $paged,
        'counts' => $counts,
        'expiring' => array_values($expiring), // lengkap: halaman memotongnya per 20 di browser
        'expiringTotal' => count($expiring),
        'classes' => $classes,
        'today' => $today->format('Y-m-d'),
        'pagination' => [
            'page' => $page,
            'pageSize' => $pageSize,
            'total' => $total,
            'totalPages' => $totalPages,
            'hasPrev' => $page > 1,
            'hasNext' => $page < $totalPages,
        ],
    ]);
}

/** Terbitkan sertifikat untuk satu peserta; mengembalikan id sertifikat. */
function elips_cert_issue_one(int $classId, int $enrollmentId, array $actor): int
{
    $db = elips_db();
    $stmt = $db->prepare(
        'SELECT g.*, c.course_id FROM final_grades g JOIN classes c ON c.id = g.class_id
         WHERE g.class_id = ? AND g.enrollment_id = ? LIMIT 1'
    );
    $stmt->execute([$classId, $enrollmentId]);
    $g = $stmt->fetch();
    if (!$g) {
        throw new ElipsError('Nilai akhir peserta tidak ditemukan.');
    }
    $sent = $db->prepare('SELECT 1 FROM final_dispatches WHERE class_id = ?');
    $sent->execute([$classId]);
    if (!$sent->fetchColumn()) {
        throw new ElipsError('Tentor belum mengirim nilai angkatan ini.');
    }
    if ($g['status'] !== 'complete' || $g['average'] === null) {
        throw new ElipsError('Nilai peserta belum lengkap.');
    }
    $existing = $db->prepare('SELECT * FROM certificates WHERE enrollment_id = ? LIMIT 1');
    $existing->execute([$enrollmentId]);
    $cert = $existing->fetch() ?: null;
    if ($cert && $cert['status'] === 'publish' && !empty($cert['public_token'])) {
        throw new ElipsError('Sertifikat peserta ini sudah terbit.');
    }

    $student = elips_user_row((int) $g['student_id']);
    $course = elips_course_row((int) $g['course_id']);
    if (!$student || !$course) {
        throw new ElipsError('Data peserta atau kursus tidak ditemukan.');
    }
    $payBlock = elips_certificate_payment_block((int) $g['student_id'], (int) $g['course_id']);
    if ($payBlock !== '') {
        throw new ElipsError($payBlock);
    }
    $structure = json_decode((string) $g['structure'], true) ?: [];
    $groups = [];
    foreach ($structure as $grp) {
        $items = [];
        foreach ($grp['items'] as $it) {
            $score = (float) ($it['score'] ?? 0);
            $items[] = [
                'title' => (string) $it['title'], 'score' => $score,
                'letter' => elips_predicate_letter($score), 'jp' => (float) $it['jp'],
            ];
        }
        $groups[] = ['title' => (string) $grp['title'], 'items' => $items];
    }
    $average = (float) $g['average'];
    $letter = $g['predicate'] !== '' ? (string) $g['predicate'] : elips_predicate_letter($average);

    $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Jakarta'));
    $cs = elips_cert_settings();
    $until = $now->modify('+' . $cs['validityYears'] . ' years');
    $seq = elips_cert_next_seq();
    $number = elips_cert_format_number(
        $seq, elips_cert_course_code((string) $course['title']), (int) $now->format('n'), $now->format('Y'), $cs
    );
    $snapshot = [
        'name' => $student['name'], 'course' => $course['title'],
        'predicateLabel' => elips_cert_predicate_label($letter), 'totalJp' => (float) $g['total_jp'],
        'validText' => elips_cert_date_id($until), 'validYears' => $cs['validityYears'], 'groups' => $groups,
        'average' => $average, 'averageLetter' => $letter,
    ];
    $token = bin2hex(random_bytes(12));
    $json = json_encode($snapshot, JSON_UNESCAPED_UNICODE);

    if ($cert) {
        $db->prepare(
            "UPDATE certificates SET status = 'publish', class_id = ?, cert_seq = ?, certificate_number = ?, public_token = ?,
                    snapshot = ?, issued_at = UTC_TIMESTAMP(), valid_until = ?, grade = ?, score = ?,
                    approved_by_admin_id = ?, approved_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP() WHERE id = ?"
        )->execute([
            $classId, $seq, $number, $token, $json, $until->format('Y-m-d'), $letter, (int) round($average),
            $actor['role'] === 'admin' ? (int) $actor['id'] : null, (int) $cert['id'],
        ]);
        $id = (int) $cert['id'];
    } else {
        $db->prepare(
            "INSERT INTO certificates (student_id, course_id, enrollment_id, class_id, cert_seq, certificate_number, public_token,
                    status, snapshot, issued_at, valid_until, grade, score, approved_by_admin_id, approved_at, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'publish', ?, UTC_TIMESTAMP(), ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())"
        )->execute([
            (int) $g['student_id'], (int) $g['course_id'], $enrollmentId, $classId, $seq, $number, $token, $json,
            $until->format('Y-m-d'), $letter, (int) round($average),
            $actor['role'] === 'admin' ? (int) $actor['id'] : null,
        ]);
        $id = (int) $db->lastInsertId();
    }
    elips_audit(
        'approve', 'certificate', $id, $number,
        'Menerbitkan e-sertifikat ' . $number . ' untuk ' . $student['name'] . ' (' . $course['title'] . ').', $actor
    );
    elips_notify_certificate_published($id);
    return $id;
}

function elips_action_cert_issue(array $p): array
{
    $actor = elips_require_academic_access();
    elips_ensure_cert_schema();
    $classId = (int) ($p['classId'] ?? 0);
    $ids = array_values(array_unique(array_map('intval', (array) ($p['enrollmentIds'] ?? []))));
    if ($classId <= 0 || !$ids) {
        return elips_fail('Pilih minimal satu peserta.');
    }
    $issued = 0;
    $errors = [];
    foreach ($ids as $enrollmentId) {
        try {
            elips_cert_issue_one($classId, $enrollmentId, $actor);
            $issued++;
        } catch (ElipsError $e) {
            $errors[] = $e->getMessage();
        }
    }
    if ($issued === 0) {
        return elips_fail($errors[0] ?? 'Tidak ada sertifikat yang diterbitkan.');
    }
    $msg = $issued . ' sertifikat berhasil diterbitkan.' . ($errors ? ' ' . count($errors) . ' dilewati.' : '');
    return elips_ok($msg, ['issued' => $issued, 'skipped' => count($errors)]);
}

// ---------- Peserta & publik ----------

function elips_action_cert_mine(array $p): array
{
    $user = elips_require_login();
    elips_ensure_cert_schema();
    $stmt = elips_db()->prepare(
        "SELECT * FROM certificates WHERE student_id = ? AND status = 'publish' AND public_token IS NOT NULL ORDER BY issued_at DESC"
    );
    $stmt->execute([(int) $user['id']]);
    return elips_ok('', ['certificates' => array_map('elips_cert_public_info', $stmt->fetchAll())]);
}

/** Publik (tanpa login): cek keaslian lewat token QR atau nomor sertifikat. */
function elips_action_cert_verify(array $p): array
{
    elips_ensure_cert_schema();
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? 'x');
    if (elips_rate_limit_blocked('cert_verify', $ip, 40, 60) > 0) {
        return elips_fail('Terlalu banyak percobaan. Coba lagi sebentar lagi.');
    }
    elips_rate_limit_hit('cert_verify', $ip, 60);
    $token = preg_replace('/[^a-f0-9]/', '', strtolower((string) ($p['token'] ?? '')));
    $number = trim((string) ($p['number'] ?? ''));
    if ($token !== '') {
        $stmt = elips_db()->prepare("SELECT * FROM certificates WHERE public_token = ? AND status = 'publish' LIMIT 1");
        $stmt->execute([$token]);
    } elseif ($number !== '') {
        $stmt = elips_db()->prepare("SELECT * FROM certificates WHERE certificate_number = ? AND status = 'publish' AND public_token IS NOT NULL LIMIT 1");
        $stmt->execute([preg_replace('/\s*\/\s*/', ' / ', $number)]);
    } else {
        return elips_fail('Masukkan nomor sertifikat.');
    }
    $row = $stmt->fetch();
    if (!$row) {
        return elips_fail('Sertifikat tidak ditemukan atau tidak valid.');
    }
    return elips_ok('', ['certificate' => elips_cert_public_info($row)]);
}

// ---------- Ambil Sertifikat (Pickup) ----------

function elips_cert_normalize_code(string $raw): array
{
    $value = trim($raw);
    if ($value === '') {
        return ['token' => '', 'number' => ''];
    }
    // URL verifikasi: ...verify-certificate.php?c=<token> atau ?no=<number>
    $parts = [];
    parse_str((string) parse_url($value, PHP_URL_QUERY), $parts);
    if (!empty($parts['c'])) {
        $token = preg_replace('/[^a-f0-9]/', '', strtolower((string) $parts['c']));
        if ($token !== '') return ['token' => $token, 'number' => ''];
    }
    if (!empty($parts['no'])) {
        $value = (string) $parts['no'];
    }
    $token = preg_replace('/[^a-f0-9]/', '', strtolower($value));
    if ($token !== '' && strlen($token) >= 16 && !preg_match('/\//', $value)) {
        return ['token' => $token, 'number' => ''];
    }
    $number = preg_replace('/\s*\/\s*/', ' / ', trim($value));
    return ['token' => '', 'number' => $number];
}

function elips_cert_pickup_public(?array $row): ?array
{
    if (!$row || empty($row['picked_up_at'])) return null;
    $name = '';
    if (!empty($row['picked_up_by'])) {
        $u = elips_user_row((int) $row['picked_up_by']);
        $name = $u ? (string) $u['name'] : '';
    }
    return [
        'pickedUpAt' => elips_iso($row['picked_up_at']),
        'pickedUpBy' => $name,
        'pickedUpById' => $row['picked_up_by'] ? (int) $row['picked_up_by'] : null,
        'note' => (string) ($row['picked_up_note'] ?? ''),
        'hasPhoto' => !empty($row['pickup_photo_path']),
    ];
}

function elips_cert_pickup_payload(array $row): array
{
    $snap = json_decode((string) ($row['snapshot'] ?? ''), true) ?: [];
    $course = (string) ($snap['course'] ?? '');
    $student = (string) ($snap['name'] ?? '');
    if ($course === '' || $student === '') {
        $db = elips_db();
        if ($student === '' && !empty($row['student_id'])) {
            $u = elips_user_row((int) $row['student_id']);
            $student = $u ? (string) $u['name'] : $student;
        }
        if ($course === '' && !empty($row['course_id'])) {
            $c = elips_course_row((int) $row['course_id']);
            $course = $c ? (string) $c['title'] : $course;
        }
    }
    $className = '';
    if (!empty($row['class_id'])) {
        $stmt = elips_db()->prepare('SELECT name, code FROM classes WHERE id = ? LIMIT 1');
        $stmt->execute([(int) $row['class_id']]);
        $cl = $stmt->fetch();
        if ($cl) $className = (string) ($cl['name'] ?: $cl['code']);
    }
    $isIssued = ($row['status'] ?? '') === 'publish' && !empty($row['public_token']);
    return [
        'id' => (int) $row['id'],
        'number' => (string) ($row['certificate_number'] ?? ''),
        'token' => (string) ($row['public_token'] ?? ''),
        'name' => $student,
        'course' => $course,
        'className' => $className,
        'issuedAt' => elips_iso($row['issued_at'] ?? null),
        'validUntil' => $row['valid_until'] ?? null,
        'isIssued' => $isIssued,
        'isPickedUp' => !empty($row['picked_up_at']),
        'pickup' => elips_cert_pickup_public($row),
    ];
}

function elips_action_cert_pickup_lookup(array $p): array
{
    elips_require_academic_access();
    elips_ensure_cert_schema();
    $code = (string) ($p['code'] ?? $p['token'] ?? $p['number'] ?? '');
    $norm = elips_cert_normalize_code($code);
    if ($norm['token'] === '' && $norm['number'] === '') {
        return elips_fail('Kode sertifikat tidak valid. Scan QR atau masukkan nomor sertifikat.');
    }
    $db = elips_db();
    if ($norm['token'] !== '') {
        $stmt = $db->prepare('SELECT * FROM certificates WHERE public_token = ? LIMIT 1');
        $stmt->execute([$norm['token']]);
    } else {
        $stmt = $db->prepare('SELECT * FROM certificates WHERE certificate_number = ? LIMIT 1');
        $stmt->execute([$norm['number']]);
    }
    $row = $stmt->fetch();
    if (!$row) {
        return elips_fail('Sertifikat tidak ditemukan. Pastikan QR/nomor sertifikat benar.');
    }
    $payload = elips_cert_pickup_payload($row);
    $msg = '';
    if (!$payload['isIssued']) {
        $msg = 'Sertifikat ditemukan tetapi belum diterbitkan.';
    } elseif ($payload['isPickedUp']) {
        $msg = 'Sertifikat ini sudah tercatat diambil.';
    } else {
        $msg = 'Sertifikat ditemukan. Lanjutkan foto bukti pengambilan.';
    }
    return elips_ok($msg, ['certificate' => $payload]);
}

function elips_action_cert_pickup_confirm(array $p): array
{
    $actor = elips_require_academic_access();
    elips_ensure_cert_schema();
    $id = (int) ($p['id'] ?? 0);
    $code = (string) ($p['code'] ?? '');
    $note = trim((string) ($p['note'] ?? ''));
    if (mb_strlen($note) > 255) $note = mb_substr($note, 0, 255);

    $row = null;
    if ($id > 0) {
        $row = elips_cert_row($id);
    }
    if (!$row && $code !== '') {
        $norm = elips_cert_normalize_code($code);
        $db = elips_db();
        if ($norm['token'] !== '') {
            $stmt = $db->prepare('SELECT * FROM certificates WHERE public_token = ? LIMIT 1');
            $stmt->execute([$norm['token']]);
            $row = $stmt->fetch() ?: null;
        } elseif ($norm['number'] !== '') {
            $stmt = $db->prepare('SELECT * FROM certificates WHERE certificate_number = ? LIMIT 1');
            $stmt->execute([$norm['number']]);
            $row = $stmt->fetch() ?: null;
        }
    }
    if (!$row) return elips_fail('Sertifikat tidak ditemukan.');
    if (($row['status'] ?? '') !== 'publish' || empty($row['public_token'])) {
        return elips_fail('Sertifikat belum diterbitkan, sehingga belum bisa diambil.');
    }
    if (!empty($row['picked_up_at'])) {
        $when = $row['picked_up_at'];
        $ts = strtotime((string) $when);
        $whenText = $ts ? date('d M Y H:i', $ts) . ' UTC' : (string) $when;
        return elips_fail('Sertifikat ini sudah tercatat diambil pada ' . $whenText . '.');
    }

    $photoRaw = trim((string) ($p['photo'] ?? ''));
    if ($photoRaw === '') {
        return elips_fail('Foto bukti pengambilan wajib diisi.');
    }
    if (strlen($photoRaw) > 4000000) {
        return elips_fail('Foto bukti terlalu besar. Ambil ulang dengan resolusi lebih kecil.');
    }
    if (!preg_match('#^data:(image/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\r\n]+)$#i', $photoRaw, $m)) {
        return elips_fail('Format foto bukti tidak valid.');
    }
    $mime = strtolower($m[1]);
    $binary = base64_decode(preg_replace('/\s+/', '', $m[2]) ?? '', true);
    if ($binary === false || $binary === '') {
        return elips_fail('Data foto bukti tidak dapat dibaca.');
    }
    $imageInfo = @getimagesizefromstring($binary);
    $detectedMime = $imageInfo['mime'] ?? '';
    $allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!in_array($detectedMime, $allowed, true)) {
        return elips_fail('File foto bukti harus berupa gambar asli (JPG/PNG/WebP).');
    }
    $mime = $detectedMime;
    $ext = $mime === 'image/png' ? 'png' : ($mime === 'image/webp' ? 'webp' : 'jpg');
    $dir = dirname(__DIR__) . '/storage/certificate-pickups';
    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
    $name = 'pickup_' . (int) $row['id'] . '_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    $path = $dir . '/' . $name;
    if (file_put_contents($path, $binary) === false) {
        return elips_fail('Foto bukti gagal disimpan. Coba lagi.');
    }
    $rel = 'storage/certificate-pickups/' . $name;

    $stmt = elips_db()->prepare(
        "UPDATE certificates
         SET picked_up_at = UTC_TIMESTAMP(), picked_up_by = ?, picked_up_note = ?, pickup_photo_path = ?, updated_at = UTC_TIMESTAMP()
         WHERE id = ? AND picked_up_at IS NULL AND status = 'publish'"
    );
    $stmt->execute([(int) $actor['id'], $note, $rel, (int) $row['id']]);
    if ($stmt->rowCount() < 1) {
        @unlink($path);
        $fresh = elips_cert_row((int) $row['id']);
        if ($fresh && !empty($fresh['picked_up_at'])) {
            return elips_fail('Sertifikat ini sudah tercatat diambil.');
        }
        return elips_fail('Status pengambilan sertifikat gagal disimpan.');
    }

    $fresh = elips_cert_row((int) $row['id']);
    $student = elips_user_row((int) $row['student_id']);
    $label = (string) ($row['certificate_number'] ?? ('#' . $row['id']));
    $detail = 'Mencatat pengambilan sertifikat ' . $label . ' oleh ' . ($student['name'] ?? 'peserta') . '.';
    if ($note !== '') $detail .= ' Catatan: ' . $note;
    elips_audit('pickup', 'certificate', (int) $row['id'], $label, $detail, $actor);

    return elips_ok('Pengambilan sertifikat berhasil dicatat.', ['certificate' => $fresh ? elips_cert_pickup_payload($fresh) : null]);
}

/** Riwayat pengambilan sertifikat (khusus admin), pengambilan terbaru di atas. */
function elips_action_cert_pickup_history(array $p): array
{
    elips_require_admin();
    elips_ensure_cert_schema();
    $db = elips_db();

    $page = max(1, (int) ($p['page'] ?? 1));
    $pageSize = (int) ($p['pageSize'] ?? 20);
    if ($pageSize < 1) $pageSize = 20;
    if ($pageSize > 20) $pageSize = 20;
    $q = trim((string) ($p['q'] ?? ($p['search'] ?? '')));
    $from = trim((string) ($p['from'] ?? ''));
    $to = trim((string) ($p['to'] ?? ''));

    $where = ['ce.picked_up_at IS NOT NULL'];
    $args = [];
    if ($from !== '') { $where[] = 'date(ce.picked_up_at) >= date(?)'; $args[] = $from; }
    if ($to !== '') { $where[] = 'date(ce.picked_up_at) <= date(?)'; $args[] = $to; }
    if ($q !== '') {
        $like = '%' . $q . '%';
        $where[] = '(ce.certificate_number LIKE ? OR ce.picked_up_note LIKE ? OR u.name LIKE ? OR co.title LIKE ? OR c.name LIKE ? OR c.code LIKE ? OR pu.name LIKE ?)';
        array_push($args, $like, $like, $like, $like, $like, $like, $like);
    }
    $whereSql = ' WHERE ' . implode(' AND ', $where);

    $totalAll = (int) $db->query('SELECT COUNT(*) FROM certificates WHERE picked_up_at IS NOT NULL')->fetchColumn();
    $stmt = $db->prepare('SELECT COUNT(*) FROM certificates ce
         LEFT JOIN users u ON u.id = ce.student_id
         LEFT JOIN courses co ON co.id = ce.course_id
         LEFT JOIN classes c ON c.id = ce.class_id
         LEFT JOIN users pu ON pu.id = ce.picked_up_by' . $whereSql);
    $stmt->execute($args);
    $total = (int) $stmt->fetchColumn();

    $totalPages = max(1, (int) ceil($total / $pageSize));
    if ($page > $totalPages) $page = $totalPages;
    $offset = ($page - 1) * $pageSize;

    $stmt = $db->prepare(
        "SELECT ce.id, ce.certificate_number, ce.snapshot, ce.issued_at, ce.approved_at,
                ce.picked_up_at, ce.picked_up_note, ce.pickup_photo_path,
                u.name AS student_name, co.title AS course_title, c.name AS class_name, c.code AS class_code,
                pu.name AS picked_up_by_name
         FROM certificates ce
         LEFT JOIN users u ON u.id = ce.student_id
         LEFT JOIN courses co ON co.id = ce.course_id
         LEFT JOIN classes c ON c.id = ce.class_id
         LEFT JOIN users pu ON pu.id = ce.picked_up_by" . $whereSql . "
         ORDER BY ce.picked_up_at DESC, ce.id DESC
         LIMIT " . (int) $pageSize . " OFFSET " . (int) $offset
    );
    $stmt->execute($args);
    $rows = [];
    foreach ($stmt->fetchAll() as $r) {
        // Utamakan nama dan kursus yang tercetak pada sertifikat (snapshot saat terbit).
        $snap = json_decode((string) ($r['snapshot'] ?? ''), true) ?: [];
        $rows[] = [
            'id' => (int) $r['id'],
            'number' => (string) ($r['certificate_number'] ?? ''),
            'name' => (string) (($snap['name'] ?? '') ?: ($r['student_name'] ?? '')),
            'course' => (string) (($snap['course'] ?? '') ?: ($r['course_title'] ?? '')),
            'className' => (string) (($r['class_name'] ?? '') ?: ($r['class_code'] ?? '')),
            'issuedAt' => elips_iso($r['issued_at'] ?: $r['approved_at']),
            'pickedUpAt' => elips_iso($r['picked_up_at']),
            'pickedUpBy' => (string) ($r['picked_up_by_name'] ?? ''),
            'note' => (string) ($r['picked_up_note'] ?? ''),
            'hasPhoto' => !empty($r['pickup_photo_path']),
        ];
    }
    return elips_ok('', [
        'rows' => $rows,
        'total' => $total,
        'totalAll' => $totalAll,
        'pagination' => [
            'page' => $page,
            'pageSize' => $pageSize,
            'total' => $total,
            'totalPages' => $totalPages,
            'hasPrev' => $page > 1,
            'hasNext' => $page < $totalPages,
        ],
    ]);
}

function elips_certificate_pickup_photo_send(int $id): void
{
    $deny = static function (int $code): void {
        http_response_code($code);
        header('Content-Type: text/plain; charset=utf-8');
        echo $code === 404 ? 'Foto bukti tidak ditemukan.' : 'Tidak diizinkan.';
        exit;
    };
    $user = elips_session_user();
    if (!$user || $user['status'] !== 'aktif') $deny(403);
    $isStaff = $user['role'] === 'admin' || ($user['role'] === 'karyawan' && elips_access_granted());
    if (!$isStaff) $deny(403);
    elips_ensure_cert_schema();
    $row = elips_cert_row($id);
    if (!$row || empty($row['pickup_photo_path'])) $deny(404);
    $rel = str_replace('\\', '/', (string) $row['pickup_photo_path']);
    if (strpos($rel, 'storage/certificate-pickups/') !== 0) $deny(404);
    $full = dirname(__DIR__) . '/' . $rel;
    if (!is_file($full)) $deny(404);
    $mime = @mime_content_type($full) ?: 'image/jpeg';
    header('Content-Type: ' . $mime);
    header('Content-Length: ' . filesize($full));
    header('Content-Disposition: inline; filename="bukti-ambil-' . (int) $id . '"');
    header('Cache-Control: private, max-age=300');
    readfile($full);
    exit;
}

// ---------- Berkas (GET) ----------

function elips_certificate_file_send(int $id, string $format, string $side): void
{
    $deny = static function (int $code): void {
        http_response_code($code);
        header('Content-Type: text/plain; charset=utf-8');
        echo $code === 404 ? 'Sertifikat tidak ditemukan.' : 'Tidak diizinkan.';
        exit;
    };
    $user = elips_session_user();
    if (!$user || $user['status'] !== 'aktif') {
        $deny(403);
    }
    elips_ensure_cert_schema();
    $row = elips_cert_row($id);
    if (!$row || $row['status'] !== 'publish' || empty($row['public_token'])) {
        $deny(404);
    }
    $isStaff = $user['role'] === 'admin' || ($user['role'] === 'karyawan' && elips_access_granted());
    if (!$isStaff && !($user['role'] === 'peserta' && (int) $user['id'] === (int) $row['student_id'])) {
        $deny(403);
    }
    $format = in_array($format, ['pdf', 'jpg', 'png'], true) ? $format : 'pdf';
    $side = $side === 'back' ? 'back' : 'front';
    $d = elips_cert_render_data($row);
    $base = 'Sertifikat-' . preg_replace('/[^A-Za-z0-9]+/', '-', (string) $d['name']);
    if ($format === 'pdf') {
        $bytes = elips_cert_pdf(
            elips_cert_image($d, 'front', 'jpg'), elips_cert_image($d, 'back', 'jpg'),
            'Sertifikat ' . $d['name']
        );
        $mime = 'application/pdf';
        $file = $base . '.pdf';
    } else {
        $bytes = elips_cert_image($d, $side, $format);
        $mime = $format === 'png' ? 'image/png' : 'image/jpeg';
        $file = $base . '-' . ($side === 'back' ? 'belakang' : 'depan') . '.' . $format;
    }
    header('Content-Type: ' . $mime);
    header('Content-Length: ' . strlen($bytes));
    header('Content-Disposition: ' . (isset($_GET['inline']) ? 'inline' : 'attachment') . '; filename="' . $file . '"');
    header('Cache-Control: private, max-age=300');
    echo $bytes;
    exit;
}