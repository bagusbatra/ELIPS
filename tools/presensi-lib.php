<?php
declare(strict_types=1);

// Pustaka bersama tools/presensi-copy.php dan tools/presensi-check.php.
// Hanya untuk CLI. Memakai nama database eksplisit (bukan elips_pt()), karena alat ini
// bekerja di antara dua database sekaligus.

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/../api/db.php';

/** Tabel menurut urutan salin: yang kecil dulu, foto (staff_attendances) terakhir. */
const PRESENSI_COPY_ORDER = ['staff_shifts', 'staff_leave_requests', 'staff_overtime_requests', 'staff_attendances'];

/** @return array{0:string,1:string} [database utama, database presensi] */
function presensi_names(array $opts): array
{
    $main = (string) elips_config()['db']['name'];
    $pres = (string) ($opts['presensi-db'] ?? elips_presensi_db_name());
    if (!preg_match('/^[A-Za-z0-9_]{1,64}$/', $pres) || $pres === '') {
        fwrite(STDERR, "Nama database presensi belum diberikan. Set ELIPS_PRESENSI_DB atau gunakan --presensi-db=NAMA.\n");
        exit(2);
    }
    if ($pres === $main) {
        fwrite(STDERR, "Database presensi tidak boleh sama dengan database utama.\n");
        exit(2);
    }
    return [$main, $pres];
}

function presensi_parse_args(array $argv): array
{
    $opts = [];
    foreach (array_slice($argv, 1) as $arg) {
        if (strpos($arg, '--') !== 0) {
            continue;
        }
        $parts = explode('=', substr($arg, 2), 2);
        $opts[$parts[0]] = $parts[1] ?? true;
    }
    return $opts;
}

function presensi_table_exists(PDO $db, string $schema, string $table): bool
{
    $stmt = $db->prepare('SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?');
    $stmt->execute([$schema, $table]);
    return (int) $stmt->fetchColumn() > 0;
}

/** @return string[] kolom bersama, urut seperti di tabel sumber */
function presensi_shared_columns(PDO $db, string $srcSchema, string $dstSchema, string $table): array
{
    $cols = function (string $schema) use ($db, $table): array {
        $stmt = $db->prepare('SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION');
        $stmt->execute([$schema, $table]);
        return array_map('strval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    };
    $dst = $cols($dstSchema);
    return array_values(array_filter($cols($srcSchema), static fn($c) => in_array($c, $dst, true)));
}

function presensi_q(string $schema, string $table): string
{
    return '`' . $schema . '`.`' . $table . '`';
}
