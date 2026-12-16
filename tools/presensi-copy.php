<?php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - salin absensi karyawan antara database utama dan database presensi
//
//   php tools/presensi-copy.php --status
//   php tools/presensi-copy.php --freeze | --unfreeze
//   php tools/presensi-copy.php --direction=forward [--tables=a,b] [--chunk=N] [--dry-run]
//   php tools/presensi-copy.php --direction=reverse --sync-deletes     (rollback)
//
// forward  = u403525286_elips_lms -> u403525286_elips_lms_presensi (cutover)
// reverse  = u403525286_elips_lms_presensi -> u403525286_elips_lms (rollback)
// --sync-deletes  hapus baris tujuan yang sudah tidak ada di sumber (wajib untuk rollback
//                 dan untuk salinan selisih akhir sebelum cutover)
// Aman dijalankan berulang: baris yang sudah ada diperbarui, id asli dipertahankan.
// Penyalinan memakai INSERT ... SELECT di dalam server, jadi foto tidak lewat PHP.
// Nama database presensi: env ELIPS_PRESENSI_DB atau --presensi-db=NAMA.
// ============================================================

require __DIR__ . '/presensi-lib.php';

$opts = presensi_parse_args($argv);
$db = elips_db();
[$main, $pres] = presensi_names($opts);

if (isset($opts['freeze']) || isset($opts['unfreeze'])) {
    $value = isset($opts['freeze']) ? '1' : '0';
    $db->prepare(
        "INSERT INTO app_settings (name, value, updated_at) VALUES ('presensi_freeze', ?, UTC_TIMESTAMP())
         ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = UTC_TIMESTAMP()"
    )->execute([$value]);
    echo $value === '1'
        ? "Tulis-beku AKTIF: absensi, shift, cuti, dan lembur menolak tulisan baru.\n"
        : "Tulis-beku dicabut.\n";
    exit(0);
}

$tables = PRESENSI_COPY_ORDER;
if (!empty($opts['tables']) && is_string($opts['tables'])) {
    $tables = array_values(array_intersect(PRESENSI_COPY_ORDER, explode(',', $opts['tables'])));
}

if (isset($opts['status'])) {
    $frozen = $db->query("SELECT value FROM app_settings WHERE name = 'presensi_freeze'")->fetchColumn();
    echo 'Tulis-beku: ' . ((string) $frozen === '1' ? 'AKTIF' : 'mati') . "\n";
    printf("%-26s %12s %12s\n", 'tabel', $main, $pres);
    foreach (PRESENSI_COPY_ORDER as $t) {
        $a = presensi_table_exists($db, $main, $t) ? (int) $db->query('SELECT COUNT(*) FROM ' . presensi_q($main, $t))->fetchColumn() : -1;
        $b = presensi_table_exists($db, $pres, $t) ? (int) $db->query('SELECT COUNT(*) FROM ' . presensi_q($pres, $t))->fetchColumn() : -1;
        printf("%-26s %12s %12s\n", $t, $a < 0 ? '(tidak ada)' : $a, $b < 0 ? '(tidak ada)' : $b);
    }
    exit(0);
}

$direction = (string) ($opts['direction'] ?? '');
if (!in_array($direction, ['forward', 'reverse'], true)) {
    fwrite(STDERR, "Gunakan --direction=forward atau --direction=reverse (atau --status, --freeze, --unfreeze).\n");
    exit(2);
}
[$srcSchema, $dstSchema] = $direction === 'forward' ? [$main, $pres] : [$pres, $main];
$dry = isset($opts['dry-run']);
$syncDeletes = isset($opts['sync-deletes']);
echo ($dry ? '[DRY RUN] ' : '') . "Salin $direction: $srcSchema -> $dstSchema\n";

$exit = 0;
foreach ($tables as $table) {
    if (!presensi_table_exists($db, $srcSchema, $table) || !presensi_table_exists($db, $dstSchema, $table)) {
        fwrite(STDERR, "  $table: tabel tidak ada di salah satu database. Lewati.\n");
        $exit = 1;
        continue;
    }
    $src = presensi_q($srcSchema, $table);
    $dst = presensi_q($dstSchema, $table);
    $cols = presensi_shared_columns($db, $srcSchema, $dstSchema, $table);
    if (!in_array('id', $cols, true)) {
        fwrite(STDERR, "  $table: kolom id tidak ada. Lewati.\n");
        $exit = 1;
        continue;
    }
    $list = implode(', ', array_map(static fn($c) => '`' . $c . '`', $cols));
    $update = implode(', ', array_map(static fn($c) => '`' . $c . '` = VALUES(`' . $c . '`)', array_values(array_diff($cols, ['id']))));

    $range = $db->query("SELECT MIN(id), MAX(id), COUNT(*) FROM $src")->fetch(PDO::FETCH_NUM);
    [$min, $max, $count] = [(int) $range[0], (int) $range[1], (int) $range[2]];
    $chunk = (int) ($opts['chunk'] ?? ($table === 'staff_attendances' ? 100 : 2000));
    $chunk = max(1, $chunk);
    echo sprintf("  %-24s sumber %d baris", $table, $count);

    if ($dry) {
        echo "\n";
        continue;
    }
    $copied = 0;
    if ($count > 0) {
        $stmt = $db->prepare("INSERT INTO $dst ($list) SELECT $list FROM $src WHERE id BETWEEN ? AND ? ON DUPLICATE KEY UPDATE $update");
        for ($from = $min; $from <= $max; $from += $chunk) {
            $stmt->execute([$from, $from + $chunk - 1]);
            $copied += $stmt->rowCount() > 0 ? 1 : 0;
        }
    }
    $deleted = 0;
    if ($syncDeletes) {
        $deleted = (int) $db->exec("DELETE d FROM $dst d LEFT JOIN $src s ON s.id = d.id WHERE s.id IS NULL");
    }
    $dstCount = (int) $db->query("SELECT COUNT(*) FROM $dst")->fetchColumn();
    echo sprintf(", tujuan %d baris%s\n", $dstCount, $syncDeletes ? ", $deleted dihapus dari tujuan" : '');
    if (($syncDeletes || $count === 0) && $dstCount !== $count) {
        fwrite(STDERR, "    PERINGATAN: jumlah baris tidak sama.\n");
        $exit = 1;
    } elseif (!$syncDeletes && $dstCount < $count) {
        fwrite(STDERR, "    PERINGATAN: tujuan lebih sedikit dari sumber.\n");
        $exit = 1;
    }
}
echo $exit === 0 ? "Selesai. Jalankan tools/presensi-check.php untuk verifikasi.\n" : "Selesai dengan peringatan.\n";
exit($exit);
