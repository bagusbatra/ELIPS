<?php
// Direktori: migrate-presensi-single-db-once.php
// Skrip sekali jalan: satukan tabel presensi ke database utama (1 DB).
// Cara pakai: upload ke root project hosting, buka sekali di browser, lalu HAPUS file ini.
declare(strict_types=1);

require_once __DIR__ . '/api/db.php';

header('Content-Type: text/plain; charset=utf-8');

$mainDb = (string) (elips_config()['db']['name'] ?? '');
if ($mainDb === '') {
    http_response_code(500);
    echo "Config DB utama tidak ditemukan.\n";
    exit;
}

$tables = ['staff_attendances', 'staff_shifts', 'staff_leave_requests', 'staff_overtime_requests'];

// Sumber DB presensi lama (opsional). Bisa override: ?from=nama_db
$from = trim((string) ($_GET['from'] ?? ''));
$candidates = $from !== '' ? [$from] : ['u403525286_elips_presensi', 'u403525286_elips_lms_presensi'];
$sourceDb = '';
foreach ($candidates as $cand) {
    if (!preg_match('/^[A-Za-z0-9_]{1,64}$/', $cand)) continue;
    try {
        $stmt = elips_db()->prepare("SELECT SCHEMA_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ? LIMIT 1");
        $stmt->execute([$cand]);
        if ($stmt->fetchColumn()) {
            $sourceDb = $cand;
            break;
        }
    } catch (Throwable $e) {
        // abaikan, lanjut deteksi
    }
}

try {
    $db = elips_db();

    // 1) Pastikan tabel presensi ada di DB utama (idempotent).
    $sql = file_get_contents(__DIR__ . '/api/schema-presensi.sql');
    if ($sql === false) {
        throw new RuntimeException('api/schema-presensi.sql tidak ditemukan.');
    }
    $sql = (string) preg_replace('/^\s*--.*$/m', '', $sql);
    $sql = (string) preg_replace('/^\s*CREATE\s+DATABASE\b[^;]*;/mi', '', $sql);
    $sql = (string) preg_replace('/^\s*USE\b[^;]*;/mi', '', $sql);
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $statement) {
        if ($statement !== '') {
            $db->exec($statement);
        }
    }
    echo "OK. Tabel presensi dipastikan ada di DB utama: {$mainDb}\n";

    // 2) Salin data dari DB presensi lama jika ada.
    if ($sourceDb !== '' && $sourceDb !== $mainDb) {
        echo "Sumber DB presensi ditemukan: {$sourceDb}\n";
        foreach ($tables as $table) {
            // pastikan tabel sumber ada
            $stmt = $db->prepare("SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?");
            $stmt->execute([$sourceDb, $table]);
            if ((int) $stmt->fetchColumn() === 0) {
                echo "- Lewati {$table}: tidak ada di sumber.\n";
                continue;
            }

            // ambil kolom yang sama-sama ada (aman bila skema sedikit beda)
            $colsMain = [];
            $q = $db->prepare("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION");
            $q->execute([$table]);
            foreach ($q->fetchAll(PDO::FETCH_COLUMN) as $c) $colsMain[(string)$c] = true;

            $colsSrc = [];
            $q = $db->prepare("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION");
            $q->execute([$sourceDb, $table]);
            foreach ($q->fetchAll(PDO::FETCH_COLUMN) as $c) $colsSrc[] = (string)$c;

            $cols = array_values(array_filter($colsSrc, static fn($c) => isset($colsMain[$c])));
            if (!$cols) {
                echo "- Lewati {$table}: tidak ada kolom yang cocok.\n";
                continue;
            }
            $colSql = implode(', ', array_map(static fn($c) => "`{$c}`", $cols));
            $sqlCopy = "INSERT IGNORE INTO `{$table}` ({$colSql}) SELECT {$colSql} FROM `{$sourceDb}`.`{$table}`";
            $affected = $db->exec($sqlCopy);
            echo "- {$table}: disalin (rows affected/inserted: {$affected}).\n";
        }
    } else {
        echo "Tidak ada DB presensi terpisah yang ditemukan (atau sama dengan DB utama). Tidak ada penyalinan data.\n";
    }

    // 3) Ringkasan jumlah baris di DB utama.
    echo "\nRingkasan tabel presensi di DB utama ({$mainDb}):\n";
    foreach ($tables as $table) {
        try {
            $count = (int) $db->query("SELECT COUNT(*) FROM `{$table}`")->fetchColumn();
            echo "- {$table}: {$count} baris\n";
        } catch (Throwable $e) {
            echo "- {$table}: ERROR cek ({$e->getMessage()})\n";
        }
    }

    echo "\nSELESAI. HAPUS file ini sekarang (migrate-presensi-single-db-once.php).\n";
} catch (Throwable $e) {
    http_response_code(500);
    echo "GAGAL: " . $e->getMessage() . "\n";
    echo "Lokasi: " . $e->getFile() . ':' . $e->getLine() . "\n";
}
