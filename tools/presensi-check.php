<?php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - verifikasi absensi karyawan antara dua database
//
//   php tools/presensi-check.php [--presensi-db=NAMA] [--orphans-only]
//
// 1. Membandingkan jumlah baris, MAX(id), dan checksum isi tiap tabel (kolom bersama)
//    antara database utama dan database presensi.
// 2. Mencari baris yatim di database presensi: user_id / created_by yang tidak ada di
//    users, dan branch_id yang tidak ada di branches.
// Kode keluar 0 = semuanya cocok dan tidak ada yatim; 1 = ada selisih atau yatim.
// ============================================================

require __DIR__ . '/presensi-lib.php';

$opts = presensi_parse_args($argv);
$db = elips_db();
[$main, $pres] = presensi_names($opts);
$bad = 0;

if (!isset($opts['orphans-only'])) {
    echo "Perbandingan $main <-> $pres\n";
    printf("%-26s %8s %8s %8s %8s  %s\n", 'tabel', 'baris-A', 'baris-B', 'maxid-A', 'maxid-B', 'isi');
    foreach (PRESENSI_COPY_ORDER as $t) {
        if (!presensi_table_exists($db, $main, $t) || !presensi_table_exists($db, $pres, $t)) {
            printf("%-26s tabel tidak ada di salah satu database\n", $t);
            $bad++;
            continue;
        }
        $cols = presensi_shared_columns($db, $main, $pres, $t);
        $parts = array_map(static fn($c) => "COALESCE(CAST(`$c` AS CHAR), '~NULL~')", $cols);
        $expr = "SUM(CRC32(CONCAT_WS('|', " . implode(', ', $parts) . ')))';
        $stat = static function (string $schema) use ($db, $t, $expr): array {
            $row = $db->query("SELECT COUNT(*), COALESCE(MAX(id), 0), COALESCE($expr, 0) FROM " . presensi_q($schema, $t))->fetch(PDO::FETCH_NUM);
            return [(int) $row[0], (int) $row[1], (string) $row[2]];
        };
        $a = $stat($main);
        $b = $stat($pres);
        $same = $a === $b;
        $bad += $same ? 0 : 1;
        printf("%-26s %8d %8d %8d %8d  %s\n", $t, $a[0], $b[0], $a[1], $b[1], $same ? 'sama' : 'BEDA');
    }
}

echo "\nBaris yatim di $pres (rujukan ke $main yang tidak ada)\n";
$checks = [
    ['staff_attendances', 'user_id', 'users', false],
    ['staff_shifts', 'user_id', 'users', false],
    ['staff_shifts', 'created_by', 'users', true],
    ['staff_shifts', 'branch_id', 'branches', true],
    ['staff_leave_requests', 'user_id', 'users', false],
    ['staff_overtime_requests', 'user_id', 'users', false],
];
foreach ($checks as [$t, $col, $ref, $nullable]) {
    if (!presensi_table_exists($db, $pres, $t)) {
        printf("%-26s %-12s tabel tidak ada\n", $t, $col);
        $bad++;
        continue;
    }
    $sql = 'SELECT COUNT(*) FROM ' . presensi_q($pres, $t) . " x WHERE " . ($nullable ? "x.`$col` IS NOT NULL AND " : '')
        . "x.`$col` NOT IN (SELECT id FROM " . presensi_q($main, $ref) . ')';
    $n = (int) $db->query($sql)->fetchColumn();
    $bad += $n > 0 ? 1 : 0;
    printf("%-26s %-12s %d%s\n", $t, $col, $n, $n > 0 ? '  <-- YATIM' : '');
}

echo $bad === 0 ? "\nSEMUA COCOK.\n" : "\nADA MASALAH ($bad).\n";
exit($bad === 0 ? 0 : 1);
