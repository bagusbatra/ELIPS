<?php
// Direktori: api/attendance_board.php
// Rekap Absensi admin (halaman admin/attendance-recap.php).
//   attendance.board -> ringkasan per karyawan + status harian + jam masuk vs jadwal
//
// Aturan (sama dengan api/attendance_rules.php):
//  - Jadwal = shift pada tanggal itu; tanpa shift dipakai jam default (08:00-16:00).
//  - Toleransi terlambat dan pulang cepat mengikuti konfigurasi (default 10 menit).
//  - Alpa hanya bila ada shift, harinya sudah lewat (atau hari ini sudah melewati jam mulai).
//  - Lupa absen pulang: ada absen masuk, tanpa absen pulang, pada hari yang sudah lewat.
//  - Izin: tanggal yang tercakup cuti berstatus 'approved' pada hari bershift tanpa absen masuk.
//    Hari izin tidak dihitung alpa dan tidak masuk penyebut persentase kehadiran.
//  - Cabang bertugas pada suatu hari = branch_id pada shift hari itu. Hari tanpa shift tidak punya cabang.

const ELIPS_ATT_BOARD_MAX_DAYS = 62;

/** Status harian: ok | late | early | missing_out | open | absent | leave | scheduled | none. */
function elips_att_board_clock(?string $utc, DateTimeZone $tz): ?array
{
    if (!$utc) {
        return null;
    }
    $dt = (new DateTimeImmutable($utc, new DateTimeZone('UTC')))->setTimezone($tz);
    return ['hm' => $dt->format('H:i'), 'min' => (int) $dt->format('G') * 60 + (int) $dt->format('i')];
}

function elips_att_board_minutes(string $hm): int
{
    $p = explode(':', $hm);
    return ((int) $p[0]) * 60 + (int) ($p[1] ?? 0);
}

function elips_action_attendance_board(array $p): array
{
    $actor = elips_require_attendance_access();
    if (($actor['role'] ?? '') !== 'admin' && !elips_access_granted()) {
        return elips_fail('Hanya administrator yang dapat melihat rekap absensi karyawan.');
    }
    elips_ensure_shift_branch_schema();
    elips_self_service_schema();

    $tz = new DateTimeZone(elips_attendance_timezone());
    $now = new DateTimeImmutable('now', $tz);
    $today = $now->format('Y-m-d');
    $from = elips_normalize_date($p['from'] ?? '') ?? $now->modify('first day of this month')->format('Y-m-d');
    $to = elips_normalize_date($p['to'] ?? '') ?? $now->modify('last day of this month')->format('Y-m-d');
    if ($from > $to) {
        return elips_fail('Tanggal awal tidak boleh setelah tanggal akhir.');
    }
    $utc = new DateTimeZone('UTC');
    $span = (new DateTimeImmutable($from, $utc))->diff(new DateTimeImmutable($to, $utc))->days + 1;
    if ($span > ELIPS_ATT_BOARD_MAX_DAYS) {
        return elips_fail('Rentang rekap maksimal ' . ELIPS_ATT_BOARD_MAX_DAYS . ' hari.');
    }
    $role = strtolower(trim((string) ($p['role'] ?? '')));
    if ($role !== '' && !in_array($role, ['admin', 'karyawan'], true)) {
        return elips_fail('Filter role rekap tidak valid.');
    }
    $branchFilter = (int) ($p['branchId'] ?? 0);
    $userFilter = (int) ($p['userId'] ?? 0);
    $q = mb_strtolower(trim((string) ($p['q'] ?? '')));
    $issue = strtolower(trim((string) ($p['issue'] ?? '')));
    if ($issue !== '' && !in_array($issue, ['late', 'early', 'missingOut', 'absent'], true)) $issue = '';
    $sort = strtolower(trim((string) ($p['sort'] ?? 'name')));
    if (!in_array($sort, ['name', 'issue', 'pct'], true)) $sort = 'name';
    $page = max(1, (int) ($p['page'] ?? 1));
    $pageSize = (int) ($p['pageSize'] ?? 20);
    if ($pageSize < 1) $pageSize = 20;
    if ($pageSize > 20) $pageSize = 20;
    $all = !empty($p['all']);

    $db = elips_db();
    $cfg = elips_attendance_cfg();
    $defStart = (string) $cfg['default_start'];
    $defEnd = (string) $cfg['default_end'];

    $dates = [];
    for ($d = new DateTimeImmutable($from, $utc); $d->format('Y-m-d') <= $to; $d = $d->modify('+1 day')) {
        $dates[] = $d->format('Y-m-d');
    }

    // Cabang (dari Pengaturan)
    $branches = [];
    foreach ($db->query('SELECT id, name, status FROM branches ORDER BY name')->fetchAll() as $b) {
        $branches[(int) $b['id']] = ['id' => (int) $b['id'], 'name' => (string) $b['name'], 'status' => (string) $b['status']];
    }

    // Staf
    $where = "u.role IN ('admin','karyawan') AND u.status = 'aktif'";
    $args = [];
    if ($role !== '') {
        $where .= ' AND u.role = ?';
        $args[] = $role;
    }
    if ($userFilter > 0) {
        $where .= ' AND u.id = ?';
        $args[] = $userFilter;
    }
    $stmt = $db->prepare("SELECT u.id, u.name, u.email, u.role, u.division FROM users u WHERE $where ORDER BY u.name");
    $stmt->execute($args);
    $staff = [];
    foreach ($stmt->fetchAll() as $u) {
        $staff[(int) $u['id']] = [
            'id' => (int) $u['id'], 'name' => (string) $u['name'], 'email' => (string) $u['email'],
            'role' => (string) $u['role'], 'division' => (string) ($u['division'] ?? ''),
        ];
    }

    // Absensi
    $att = [];
    $stmt = $db->prepare(
        'SELECT user_id, kind, attendance_date, taken_at, status, late_minutes, location_label
         FROM ' . elips_pt('staff_attendances') . ' WHERE attendance_date BETWEEN ? AND ? ORDER BY taken_at'
    );
    $stmt->execute([$from, $to]);
    foreach ($stmt->fetchAll() as $r) {
        $att[(int) $r['user_id']][$r['attendance_date']][$r['kind']] = $r;
    }

    // Shift
    $shifts = [];
    $stmt = $db->prepare('SELECT user_id, shift_date, shift_type, start_time, end_time, branch_id FROM ' . elips_pt('staff_shifts') . ' WHERE shift_date BETWEEN ? AND ?');
    $stmt->execute([$from, $to]);
    foreach ($stmt->fetchAll() as $s) {
        $shifts[(int) $s['user_id']][$s['shift_date']] = $s;
    }

    // Cuti disetujui
    $leave = [];
    $stmt = $db->prepare("SELECT user_id, start_date, end_date FROM " . elips_pt('staff_leave_requests') . " WHERE status = 'approved' AND start_date <= ? AND end_date >= ?");
    $stmt->execute([$to, $from]);
    foreach ($stmt->fetchAll() as $l) {
        foreach ($dates as $d) {
            if ($d >= $l['start_date'] && $d <= $l['end_date']) {
                $leave[(int) $l['user_id']][$d] = true;
            }
        }
    }

    $lateGrace = (int) $cfg['late_grace_minutes'];
    $totals = ['present' => 0, 'late' => 0, 'early' => 0, 'missingOut' => 0, 'absent' => 0, 'leave' => 0, 'workMinutes' => 0, 'scheduled' => 0];
    $rows = [];

    foreach ($staff as $uid => $u) {
        $row = $u + [
            'present' => 0, 'late' => 0, 'lateMinutes' => 0, 'early' => 0, 'missingOut' => 0,
            'absent' => 0, 'leave' => 0, 'workMinutes' => 0, 'scheduled' => 0, 'pct' => null,
            'branchIds' => [], 'mainBranchId' => 0, 'days' => [],
        ];
        $branchDays = [];
        foreach ($dates as $date) {
            $sh = $shifts[$uid][$date] ?? null;
            $sb = $sh && $sh['branch_id'] !== null ? (int) $sh['branch_id'] : 0;
            if ($branchFilter > 0 && $sb !== $branchFilter) {
                continue; // dengan filter cabang hanya hari bertugas di cabang itu
            }
            if ($branchFilter < 0 && $sb !== 0) {
                continue; // -1 = hanya hari tanpa cabang
            }
            $in = $att[$uid][$date]['in'] ?? null;
            $out = $att[$uid][$date]['out'] ?? null;
            $start = $sh ? substr((string) $sh['start_time'], 0, 5) : $defStart;
            $end = $sh ? substr((string) $sh['end_time'], 0, 5) : $defEnd;
            $day = null;

            if ($in) {
                $ci = elips_att_board_clock((string) $in['taken_at'], $tz);
                $co = $out ? elips_att_board_clock((string) $out['taken_at'], $tz) : null;
                $status = 'ok';
                $row['present']++;
                $lateMin = 0;
                $earlyFlag = false;
                if (($in['status'] ?? '') === 'late') {
                    $status = 'late';
                    $lateMin = (int) $in['late_minutes'];
                    $row['late']++;
                    $row['lateMinutes'] += $lateMin;
                }
                $work = 0;
                if ($out) {
                    $work = max(0, (int) floor((strtotime($out['taken_at'] . ' UTC') - strtotime($in['taken_at'] . ' UTC')) / 60));
                    $row['workMinutes'] += $work;
                    if (($out['status'] ?? '') === 'early_leave') {
                        $earlyFlag = true;
                        $row['early']++;
                        if ($status === 'ok') {
                            $status = 'early';
                        }
                    }
                } elseif ($date < $today) {
                    $status = $status === 'late' ? 'late' : 'missing_out';
                    $row['missingOut']++;
                }
                $day = [
                    's' => $status, 'in' => $ci['hm'], 'inMin' => $ci['min'], 'out' => $co['hm'] ?? null,
                    'late' => $lateMin, 'early' => $earlyFlag, 'missOut' => !$out && $date < $today,
                    'open' => !$out && $date >= $today, 'work' => $work, 'loc' => (string) ($in['location_label'] ?? ''),
                ];
            } elseif ($sh) {
                $started = $date < $today || ($date === $today && $now >= new DateTimeImmutable($date . ' ' . $start, $tz));
                if (!empty($leave[$uid][$date])) {
                    $row['leave']++;
                    $day = ['s' => 'leave'];
                } elseif ($started) {
                    $row['absent']++;
                    $day = ['s' => 'absent'];
                } else {
                    $day = ['s' => 'scheduled'];
                }
            }
            if ($sh) {
                $row['scheduled']++;
            }
            if ($day !== null) {
                $day['st'] = $start;
                $day['en'] = $end;
                $day['shift'] = $sh ? (string) $sh['shift_type'] : '';
                $day['b'] = $sb;
                $row['days'][$date] = $day;
                if ($sb > 0) {
                    $branchDays[$sb] = ($branchDays[$sb] ?? 0) + 1;
                }
            }
        }
        if (!$row['days'] && $branchFilter !== 0) {
            continue;
        }
        arsort($branchDays);
        $row['branchIds'] = array_keys($branchDays);
        $row['mainBranchId'] = $row['branchIds'][0] ?? 0;
        $den = $row['present'] + $row['absent'];
        $row['pct'] = $den > 0 ? (int) round($row['present'] * 100 / $den) : null;
        $rows[] = $row;

        $totals['present'] += $row['present'];
        $totals['late'] += $row['late'];
        $totals['early'] += $row['early'];
        $totals['missingOut'] += $row['missingOut'];
        $totals['absent'] += $row['absent'];
        $totals['leave'] += $row['leave'];
        $totals['workMinutes'] += $row['workMinutes'];
        $totals['scheduled'] += $row['scheduled'];
    }
    $den = $totals['present'] + $totals['absent'];
    $totals['pct'] = $den > 0 ? (int) round($totals['present'] * 100 / $den) : null;

    $staffTotal = count($rows);

    // Filter pencarian & "perlu perhatian" (sebelum sorting/paginasi).
    $filtered = [];
    foreach ($rows as $r) {
        if ($q !== '') {
            $hay = mb_strtolower((string) $r['name'] . ' ' . (string) $r['email'] . ' ' . (string) $r['division']);
            if (mb_strpos($hay, $q) === false) continue;
        }
        if ($issue !== '' && (int) ($r[$issue] ?? 0) <= 0) continue;
        $filtered[] = $r;
    }

    usort($filtered, static function ($a, $b) use ($sort) {
        if ($sort === 'issue') {
            $ia = (int) $a['late'] + (int) $a['early'] + (int) $a['missingOut'] + (int) $a['absent'];
            $ib = (int) $b['late'] + (int) $b['early'] + (int) $b['missingOut'] + (int) $b['absent'];
            $cmp = $ib <=> $ia;
        } elseif ($sort === 'pct') {
            $pa = $a['pct'] === null ? 101 : (int) $a['pct'];
            $pb = $b['pct'] === null ? 101 : (int) $b['pct'];
            $cmp = $pa <=> $pb;
        } else {
            $cmp = 0;
        }
        $name = strcasecmp((string) $a['name'], (string) $b['name']);
        return $cmp !== 0 ? $cmp : ($name !== 0 ? $name : ((int) $a['id'] <=> (int) $b['id']));
    });

    $total = count($filtered);
    $totalPages = max(1, (int) ceil($total / $pageSize));
    if ($page > $totalPages) $page = $totalPages;
    $offset = ($page - 1) * $pageSize;
    $paged = $all ? $filtered : array_slice($filtered, $offset, $pageSize);

    return elips_ok('Rekap absensi dimuat.', [
        'from' => $from, 'to' => $to, 'today' => $today, 'dates' => $dates,
        'rule' => ['lateGrace' => $lateGrace, 'earlyGrace' => (int) $cfg['early_grace_minutes'], 'defaultStart' => $defStart, 'defaultEnd' => $defEnd],
        'branches' => array_values($branches),
        'totals' => $totals,
        'staff' => $paged,
        'staffTotal' => $staffTotal,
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