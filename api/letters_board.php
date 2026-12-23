<?php
// Direktori: api/letters_board.php
// Pendukung halaman Surat Menyurat (admin/letters.php).
//   letter.stats        -> jumlah surat masuk/keluar per bulan dalam setahun + ringkasan status
//   letter.certificates -> register nomor sertifikat (hanya baca) beserta masa berlaku
//
// Daftar, tambah, ubah, dan hapus surat tetap memakai letter.list / letter.save / letter.delete.
// Nomor sertifikat dibuat otomatis saat sertifikat terbit (halaman Sertifikat); di sini tidak diubah.

const ELIPS_CERT_SOON_DAYS = 60;

function elips_action_letter_stats(array $p): array
{
    elips_require_admin_or_operasional();
    $db = elips_db();
    $tz = new DateTimeZone(elips_attendance_timezone());
    $thisYear = (int) (new DateTimeImmutable('now', $tz))->format('Y');
    $year = (int) ($p['year'] ?? 0);
    if ($year === 0) {
        $year = $thisYear;
    }
    if ($year < 2000 || $year > 2100) {
        return elips_fail('Tahun tidak valid.');
    }

    $months = [];
    for ($m = 1; $m <= 12; $m++) {
        $months[$m] = ['month' => $m, 'masuk' => 0, 'keluar' => 0];
    }
    $stmt = $db->prepare(
        'SELECT MONTH(letter_date) AS m, direction, COUNT(*) AS n FROM letters
         WHERE letter_date BETWEEN ? AND ? GROUP BY MONTH(letter_date), direction'
    );
    $stmt->execute([$year . '-01-01', $year . '-12-31']);
    foreach ($stmt->fetchAll() as $r) {
        $months[(int) $r['m']][(string) $r['direction']] = (int) $r['n'];
    }

    $status = ['masuk' => ['baru' => 0, 'diproses' => 0, 'selesai' => 0, 'arsip' => 0], 'keluar' => ['baru' => 0, 'diproses' => 0, 'selesai' => 0, 'arsip' => 0]];
    $stmt = $db->prepare('SELECT direction, status, COUNT(*) AS n FROM letters WHERE letter_date BETWEEN ? AND ? GROUP BY direction, status');
    $stmt->execute([$year . '-01-01', $year . '-12-31']);
    foreach ($stmt->fetchAll() as $r) {
        $status[(string) $r['direction']][(string) $r['status']] = (int) $r['n'];
    }

    $years = array_map('intval', $db->query('SELECT DISTINCT YEAR(letter_date) FROM letters ORDER BY 1 DESC')->fetchAll(PDO::FETCH_COLUMN));
    if (!in_array($thisYear, $years, true)) {
        $years[] = $thisYear;
    }
    if (!in_array($year, $years, true)) {
        $years[] = $year;
    }
    rsort($years);

    $certTotal = (int) $db->query("SELECT COUNT(*) FROM certificates WHERE status = 'publish' AND certificate_number <> ''")->fetchColumn();

    return elips_ok('Statistik surat dimuat.', [
        'year' => $year,
        'years' => $years,
        'months' => array_values($months),
        'status' => $status,
        'totals' => [
            'masuk' => array_sum(array_column($months, 'masuk')),
            'keluar' => array_sum(array_column($months, 'keluar')),
            'certificates' => $certTotal,
        ],
    ]);
}

function elips_action_letter_certificates(array $p): array
{
    elips_require_admin_or_operasional();
    $db = elips_db();
    $tz = new DateTimeZone('Asia/Jakarta');
    $today = new DateTimeImmutable('today', $tz);
    $state = strtolower(trim((string) ($p['state'] ?? '')));
    if ($state !== '' && !in_array($state, ['ok', 'soon', 'exp'], true)) {
        return elips_fail('Filter masa berlaku tidak valid.');
    }
    $search = trim((string) ($p['search'] ?? ''));
    if (mb_strlen($search) > 100) {
        return elips_fail('Kata kunci pencarian maksimal 100 karakter.');
    }

    $page = max(1, (int) ($p['page'] ?? 1));
    $pageSize = (int) ($p['pageSize'] ?? 20);
    if ($pageSize < 1) $pageSize = 20;
    if ($pageSize > 20) $pageSize = 20;
    $all = !empty($p['all']);

    $where = ["ce.status = 'publish'", "ce.certificate_number <> ''"];
    $args = [];
    if ($search !== '') {
        $like = '%' . $search . '%';
        $where[] = '(ce.certificate_number LIKE ? OR u.name LIKE ? OR co.title LIKE ?)';
        array_push($args, $like, $like, $like);
    }
    $sql = 'FROM certificates ce
         JOIN users u ON u.id = ce.student_id
         JOIN courses co ON co.id = ce.course_id
         LEFT JOIN final_grades g ON g.enrollment_id = ce.enrollment_id
         LEFT JOIN classes c ON c.id = g.class_id
         LEFT JOIN branches b ON b.id = c.branch_id
         WHERE ' . implode(' AND ', $where);

    $stmt = $db->prepare('SELECT ce.id, ce.certificate_number, ce.public_token, ce.issued_at, ce.approved_at, ce.valid_until,
                u.name, u.email, co.title AS course_title, c.name AS class_name, b.name AS branch_name ' . $sql . '
         ORDER BY COALESCE(ce.issued_at, ce.approved_at, ce.created_at) DESC, ce.id DESC');
    $stmt->execute($args);

    $counts = ['all' => 0, 'ok' => 0, 'soon' => 0, 'exp' => 0];
    $filtered = [];
    foreach ($stmt->fetchAll() as $r) {
        $days = null;
        $st = 'ok';
        if ($r['valid_until']) {
            $until = new DateTimeImmutable((string) $r['valid_until'], $tz);
            $days = (int) $today->diff($until)->format('%r%a');
            $st = $days < 0 ? 'exp' : ($days <= ELIPS_CERT_SOON_DAYS ? 'soon' : 'ok');
        }
        $counts['all']++;
        $counts[$st]++;
        if ($state !== '' && $st !== $state) {
            continue;
        }
        $filtered[] = [
            'id' => (int) $r['id'],
            'number' => (string) $r['certificate_number'],
            'name' => (string) $r['name'],
            'email' => (string) $r['email'],
            'course' => (string) $r['course_title'],
            'className' => (string) ($r['class_name'] ?? ''),
            'branchName' => (string) ($r['branch_name'] ?? ''),
            'issuedAt' => elips_iso($r['issued_at'] ?: $r['approved_at']),
            'validUntil' => $r['valid_until'],
            'daysLeft' => $days,
            'state' => $st,
            'token' => (string) ($r['public_token'] ?? ''),
        ];
    }

    $total = count($filtered);
    $totalPages = max(1, (int) ceil($total / $pageSize));
    if ($page > $totalPages) $page = $totalPages;
    $offset = ($page - 1) * $pageSize;
    $rows = $all ? $filtered : array_slice($filtered, $offset, $pageSize);

    $metaPage = $all ? 1 : $page;
    $metaPages = $all ? 1 : $totalPages;
    return elips_ok('Register sertifikat dimuat.', [
        'rows' => $rows,
        'counts' => $counts,
        'today' => $today->format('Y-m-d'),
        'soonDays' => ELIPS_CERT_SOON_DAYS,
        'pagination' => [
            'page' => $metaPage,
            'pageSize' => $all ? max(1, $total) : $pageSize,
            'total' => $total,
            'totalPages' => $metaPages,
            'hasPrev' => !$all && $metaPage > 1,
            'hasNext' => !$all && $metaPage < $metaPages,
        ],
    ]);
}
