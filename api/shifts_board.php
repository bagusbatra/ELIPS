<?php
// Direktori: api/shifts_board.php
// Papan shift per cabang (halaman admin/shifts.php).
//   shift.board -> semua cabang aktif, shift pada rentang tanggal, daftar staf, dan ringkasan kelengkapan
//   shift.copy  -> salin shift satu hari / satu pekan dari rentang sumber ke rentang tujuan
//
// Aturan: staf tidak terikat cabang. Admin menempatkan staf mana pun di cabang mana pun per tanggal;
// satu staf tetap hanya punya satu shift per tanggal. Setiap tanggal di setiap cabang wajib memiliki
// minimal satu shift Pagi dan satu shift Sore (malam). Shift Custom tidak memenuhi syarat itu.

const ELIPS_SHIFT_MIN_PAGI = 1;
const ELIPS_SHIFT_MIN_SORE = 1;
const ELIPS_SHIFT_BOARD_MAX_DAYS = 62;
const ELIPS_SHIFT_COPY_MAX_DAYS = 31;

/** Menambah kolom branch_id pada staff_shifts untuk database yang dibuat sebelum fitur cabang. */
function elips_ensure_shift_branch_schema(): void
{
    static $done = false;
    if ($done) {
        return;
    }
    $db = elips_db();
    // Pastikan tabel ada dulu (mode 1 DB; migrasi one-off mungkin belum dijalankan).
    $tableExists = (int) $db->query(
        "SELECT COUNT(*) FROM information_schema.TABLES
         WHERE TABLE_SCHEMA = " . elips_presensi_schema_sql() . " AND TABLE_NAME = 'staff_shifts'"
    )->fetchColumn();
    if ($tableExists === 0) {
        $done = true;
        return;
    }
    $has = (int) $db->query(
        "SELECT COUNT(*) FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = " . elips_presensi_schema_sql() . " AND TABLE_NAME = 'staff_shifts' AND COLUMN_NAME = 'branch_id'"
    )->fetchColumn();
    if ($has === 0) {
        $db->exec('ALTER TABLE ' . elips_pt('staff_shifts') . ' ADD COLUMN `branch_id` INT UNSIGNED NULL AFTER `user_id`');
        try {
            $db->exec('ALTER TABLE ' . elips_pt('staff_shifts') . ' ADD KEY `idx_staff_shifts_branch` (`branch_id`, `shift_date`)');
            // Foreign key hanya bila satu database; lintas database dijaga kode.
            if (!elips_presensi_enabled()) {
                $db->exec(
                    'ALTER TABLE ' . elips_pt('staff_shifts') . ' ADD CONSTRAINT `fk_staff_shifts_branch`
                     FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE SET NULL'
                );
            }
        } catch (Throwable $e) {
            error_log('[ELIPS] shift cabang: indeks/FK gagal: ' . $e->getMessage());
        }
    }
    $done = true;
}

/**
 * Membaca branchId dari payload. Hasil: [diberikan?, id|null, pesan galat|null].
 * Tidak diberikan -> baris lama tetap, baris baru tanpa cabang. 0 atau kosong -> tanpa cabang.
 */
function elips_shift_branch_input(array $p): array
{
    if (!array_key_exists('branchId', $p)) {
        return [false, null, null];
    }
    $id = (int) $p['branchId'];
    if ($id <= 0) {
        return [true, null, null];
    }
    $stmt = elips_db()->prepare('SELECT id, name, status FROM branches WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $branch = $stmt->fetch();
    if (!$branch) {
        return [true, null, 'Cabang tidak ditemukan.'];
    }
    if ($branch['status'] !== 'active') {
        return [true, null, 'Cabang nonaktif tidak dapat diberi jadwal shift.'];
    }
    return [true, $id, null];
}

function elips_shift_week_bounds(string $anchor): array
{
    $d = new DateTimeImmutable($anchor, new DateTimeZone('UTC'));
    $dow = (int) $d->format('N'); // 1 = Senin
    $from = $d->modify('-' . ($dow - 1) . ' days');
    return [$from->format('Y-m-d'), $from->modify('+6 days')->format('Y-m-d')];
}

function elips_shift_dates(string $from, string $to): array
{
    $out = [];
    $d = new DateTimeImmutable($from, new DateTimeZone('UTC'));
    $end = new DateTimeImmutable($to, new DateTimeZone('UTC'));
    while ($d <= $end) {
        $out[] = $d->format('Y-m-d');
        $d = $d->modify('+1 day');
    }
    return $out;
}

function elips_action_shift_board(array $p): array
{
    elips_require_admin_or_operasional();
    elips_ensure_shift_branch_schema();
    $db = elips_db();

    $today = (new DateTimeImmutable('now', new DateTimeZone(elips_attendance_timezone())))->format('Y-m-d');
    $from = elips_normalize_date($p['from'] ?? '');
    $to = elips_normalize_date($p['to'] ?? '');
    if ($from === null || $to === null) {
        [$from, $to] = elips_shift_week_bounds($today);
    }
    if ($from > $to) {
        return elips_fail('Tanggal awal tidak boleh setelah tanggal akhir.');
    }
    $dates = elips_shift_dates($from, $to);
    if (count($dates) > ELIPS_SHIFT_BOARD_MAX_DAYS) {
        return elips_fail('Rentang papan shift maksimal ' . ELIPS_SHIFT_BOARD_MAX_DAYS . ' hari.');
    }

    // Cabang berasal dari tabel `branches` (CRUD di Pengaturan). Cabang aktif selalu tampil; cabang
    // nonaktif hanya tampil bila masih punya shift pada rentang ini agar shift tidak hilang diam-diam.
    $bq = $db->prepare(
        "SELECT id, code, name, city, manager, status FROM branches
         WHERE status = 'active'
            OR id IN (SELECT DISTINCT branch_id FROM " . elips_pt('staff_shifts') . "
                      WHERE branch_id IS NOT NULL AND shift_date BETWEEN ? AND ?)
         ORDER BY name ASC, id ASC"
    );
    $bq->execute([$from, $to]);
    $branches = [];
    foreach ($bq->fetchAll() as $b) {
        $branches[] = [
            'id' => (int) $b['id'],
            'code' => $b['code'],
            'name' => $b['name'],
            'city' => $b['city'],
            'manager' => $b['manager'],
            'status' => $b['status'],
        ];
    }

    $stmt = $db->prepare(
        'SELECT ss.id, ss.user_id, ss.branch_id, ss.shift_date, ss.shift_type, ss.start_time, ss.end_time, ss.note,
                u.name AS user_name
         FROM ' . elips_pt('staff_shifts') . ' ss
         LEFT JOIN users u ON u.id = ss.user_id
         WHERE ss.shift_date BETWEEN ? AND ?
         ORDER BY ss.shift_date ASC, u.name ASC, ss.id ASC'
    );
    $stmt->execute([$from, $to]);
    $shifts = [];
    foreach ($stmt->fetchAll() as $r) {
        $shifts[] = [
            'id' => (int) $r['id'],
            'userId' => (int) $r['user_id'],
            'userName' => (string) ($r['user_name'] ?? ''),
            'branchId' => $r['branch_id'] === null ? 0 : (int) $r['branch_id'],
            'date' => elips_date_only($r['shift_date']),
            'type' => $r['shift_type'],
            'start' => substr((string) $r['start_time'], 0, 5),
            'end' => substr((string) $r['end_time'], 0, 5),
            'note' => (string) $r['note'],
        ];
    }

    $staff = [];
    foreach ($db->query(
        "SELECT id, name, division, role FROM users
         WHERE role IN ('admin', 'karyawan') AND status = 'aktif' ORDER BY name ASC, id ASC"
    )->fetchAll() as $u) {
        $staff[] = [
            'id' => (int) $u['id'],
            'name' => $u['name'],
            'division' => (string) $u['division'],
            'role' => $u['role'],
        ];
    }

    // Ringkasan kelengkapan per cabang aktif (+ baris "Tanpa cabang" bila ada shift lama tanpa cabang).
    $count = [];
    foreach ($shifts as $s) {
        $count[$s['branchId']][$s['date']][$s['type']] = ($count[$s['branchId']][$s['date']][$s['type']] ?? 0) + 1;
    }
    $summary = [];
    $inactive = [];
    foreach ($branches as $b) {
        if ($b['status'] !== 'active') {
            $inactive[$b['id']] = true;
        }
    }
    $keys = array_map(static fn($b) => $b['id'], $branches);
    if (isset($count[0])) {
        $keys[] = 0;
    }
    $totals = ['complete' => 0, 'partial' => 0, 'empty' => 0, 'cells' => 0];
    foreach ($keys as $bid) {
        $row = ['complete' => 0, 'partial' => 0, 'empty' => 0, 'days' => count($dates)];
        foreach ($dates as $d) {
            $c = $count[$bid][$d] ?? [];
            $hasP = ($c['pagi'] ?? 0) >= ELIPS_SHIFT_MIN_PAGI;
            $hasS = ($c['sore'] ?? 0) >= ELIPS_SHIFT_MIN_SORE;
            $k = ($hasP && $hasS) ? 'complete' : (($hasP || $hasS) ? 'partial' : 'empty');
            $row[$k]++;
            if ($bid !== 0 && !isset($inactive[$bid])) {
                $totals[$k]++;
                $totals['cells']++;
            }
        }
        $summary[(string) $bid] = $row;
    }

    return elips_ok('Papan shift dimuat.', [
        'from' => $from,
        'to' => $to,
        'today' => $today,
        'dates' => $dates,
        'rule' => ['pagi' => ELIPS_SHIFT_MIN_PAGI, 'sore' => ELIPS_SHIFT_MIN_SORE],
        'branches' => $branches,
        'shifts' => $shifts,
        'staff' => $staff,
        'summary' => $summary,
        'totals' => $totals,
    ]);
}

function elips_action_shift_copy(array $p): array
{
    $actor = elips_require_admin_or_operasional();
    if ($frozen = elips_presensi_freeze_error()) {
        return $frozen;
    }
    elips_ensure_shift_branch_schema();
    $db = elips_db();

    $from = elips_normalize_date($p['from'] ?? '');
    $to = elips_normalize_date($p['to'] ?? '');
    $days = (int) ($p['days'] ?? 1);
    if ($from === null || $to === null) {
        return elips_fail('Tanggal sumber dan tujuan wajib diisi dengan format yang valid.');
    }
    if ($days < 1 || $days > ELIPS_SHIFT_COPY_MAX_DAYS) {
        return elips_fail('Jumlah hari salinan harus 1 sampai ' . ELIPS_SHIFT_COPY_MAX_DAYS . '.');
    }
    if ($from === $to) {
        return elips_fail('Tanggal sumber dan tujuan tidak boleh sama.');
    }

    [$given, $branchId, $err] = elips_shift_branch_input($p);
    if ($err !== null) {
        return elips_fail($err);
    }
    // branchId tidak diberikan atau 0 = semua cabang (termasuk shift lama tanpa cabang).
    $branchId = $given ? $branchId : null;

    $utc = new DateTimeZone('UTC');
    $srcEnd = (new DateTimeImmutable($from, $utc))->modify('+' . ($days - 1) . ' days')->format('Y-m-d');
    $dstEnd = (new DateTimeImmutable($to, $utc))->modify('+' . ($days - 1) . ' days')->format('Y-m-d');

    $sql = "SELECT ss.user_id, ss.branch_id, ss.shift_date, ss.shift_type, ss.start_time, ss.end_time, ss.note
            FROM " . elips_pt('staff_shifts') . " ss JOIN users u ON u.id = ss.user_id
            WHERE ss.shift_date BETWEEN ? AND ? AND u.status = 'aktif'";
    $args = [$from, $srcEnd];
    if ($branchId !== null) {
        $sql .= ' AND ss.branch_id = ?';
        $args[] = $branchId;
    }
    $sql .= ' ORDER BY ss.shift_date ASC, ss.id ASC';
    $src = $db->prepare($sql);
    $src->execute($args);
    $rows = $src->fetchAll();

    // Pasangan (staf, tanggal) yang sudah terisi di rentang tujuan dilewati.
    $busy = [];
    $dst = $db->prepare('SELECT user_id, shift_date FROM ' . elips_pt('staff_shifts') . ' WHERE shift_date BETWEEN ? AND ?');
    $dst->execute([$to, $dstEnd]);
    foreach ($dst->fetchAll() as $r) {
        $busy[(int) $r['user_id'] . '|' . elips_date_only($r['shift_date'])] = true;
    }

    $ins = $db->prepare(
        'INSERT INTO ' . elips_pt('staff_shifts') . '
            (user_id, branch_id, shift_date, shift_type, start_time, end_time, note, created_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())'
    );
    $copied = 0;
    $skipped = 0;
    $db->beginTransaction();
    try {
        foreach ($rows as $r) {
            $offset = (new DateTimeImmutable(elips_date_only($r['shift_date']), $utc))
                ->diff(new DateTimeImmutable($from, $utc))->days;
            $target = (new DateTimeImmutable($to, $utc))->modify('+' . $offset . ' days')->format('Y-m-d');
            $key = (int) $r['user_id'] . '|' . $target;
            if (isset($busy[$key])) {
                $skipped++;
                continue;
            }
            $ins->execute([
                (int) $r['user_id'],
                $r['branch_id'] === null ? null : (int) $r['branch_id'],
                $target,
                $r['shift_type'],
                $r['start_time'],
                $r['end_time'],
                $r['note'],
                (int) $actor['id'],
            ]);
            $busy[$key] = true;
            $copied++;
        }
        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }

    $scope = 'semua cabang';
    if ($branchId !== null) {
        $q = $db->prepare('SELECT name FROM branches WHERE id = ?');
        $q->execute([$branchId]);
        $scope = (string) ($q->fetchColumn() ?: 'cabang #' . $branchId);
    }
    if ($copied > 0) {
        elips_audit(
            'create',
            'staff_shift',
            null,
            'Salin shift — ' . $to,
            'Menyalin ' . $copied . ' shift (' . $scope . ') dari ' . $from . ' ke ' . $to
                . ($days > 1 ? ' selama ' . $days . ' hari' : '') . '.'
                . ($skipped > 0 ? ' ' . $skipped . ' dilewati karena staf sudah punya shift pada tanggal tujuan.' : ''),
            $actor
        );
    }

    return elips_ok(
        $copied > 0 ? $copied . ' shift disalin.' : 'Tidak ada shift yang disalin.',
        ['copied' => $copied, 'skipped' => $skipped, 'from' => $from, 'to' => $to, 'days' => $days]
    );
}

function elips_shift_branch_name(int $branchId): string
{
    $stmt = elips_db()->prepare('SELECT name FROM branches WHERE id = ?');
    $stmt->execute([$branchId]);
    return (string) ($stmt->fetchColumn() ?: 'cabang #' . $branchId);
}