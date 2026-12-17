<?php
// Direktori: api/presensi_db.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - tabel absensi karyawan (mode 1 database)
//
// Semua tabel absensi karyawan disimpan di database utama aplikasi:
//   staff_attendances, staff_shifts, staff_leave_requests, staff_overtime_requests
//
// Mode database presensi terpisah sudah dihapus. Fungsi-fungsi di bawah
// dipertahankan sebagai kompatibilitas agar pemanggil lama tetap aman.
// ============================================================

const ELIPS_PRESENSI_TABLES = [
    'staff_attendances',
    'staff_shifts',
    'staff_leave_requests',
    'staff_overtime_requests',
];

/** Selalu kosong: tidak ada database presensi terpisah. */
function elips_presensi_db_name(): string
{
    return '';
}

/** Selalu false: mode database terpisah sudah tidak dipakai. */
function elips_presensi_enabled(): bool
{
    return false;
}

/** Nama tabel absensi karyawan di database utama. */
function elips_pt(string $table): string
{
    if (!in_array($table, ELIPS_PRESENSI_TABLES, true)) {
        throw new LogicException('Bukan tabel absensi karyawan: ' . $table);
    }
    return '`' . $table . '`';
}

/** Referensi tabel (absensi maupun tabel lain) di database utama. */
function elips_table_ref(string $table): string
{
    return '`' . $table . '`';
}

/** Skema aktif untuk information_schema (selalu database utama). */
function elips_presensi_schema_sql(): string
{
    return 'DATABASE()';
}

/**
 * Memastikan tabel presensi ada di database utama (idempoten).
 * Dipakai installer dan skrip migrasi satu-kali.
 */
function elips_presensi_install_schema(PDO $server): string
{
    $sql = file_get_contents(__DIR__ . '/schema-presensi.sql');
    if ($sql === false) {
        throw new RuntimeException('schema-presensi.sql tidak ditemukan.');
    }
    // Buang komentar dan perintah CREATE DATABASE/USE (mode 1 DB).
    $sql = (string) preg_replace('/^\s*--.*$/m', '', $sql);
    $sql = (string) preg_replace('/^\s*CREATE\s+DATABASE\b[^;]*;/mi', '', $sql);
    $sql = (string) preg_replace('/^\s*USE\b[^;]*;/mi', '', $sql);
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $statement) {
        if ($statement === '') {
            continue;
        }
        $server->exec($statement);
    }
    return '';
}

// ---------- Tulis-beku saat cutover ----------

function elips_presensi_frozen(): bool
{
    try {
        $stmt = elips_db()->prepare("SELECT value FROM app_settings WHERE name = 'presensi_freeze' LIMIT 1");
        $stmt->execute();
        return (string) $stmt->fetchColumn() === '1';
    } catch (Throwable $e) {
        return false;
    }
}

/** Dipanggil di awal aksi yang menulis ke tabel absensi. Mengembalikan galat siap kirim, atau null. */
function elips_presensi_freeze_error(): ?array
{
    if (!elips_presensi_frozen()) {
        return null;
    }
    return elips_fail('Data absensi sedang dipindahkan. Coba lagi dalam beberapa menit.');
}

// ---------- Penjagaan pengganti foreign key (kompatibilitas) ----------

/**
 * Pada mode 1 DB, FK/cascade database utama yang menangani. Fungsi dipertahankan
 * agar pemanggil lama tidak error.
 *
 * @return array<string,int>
 */
function elips_purge_staff_presensi(int $userId): array
{
    return [];
}

function elips_purge_staff_presensi_by_role(string $role): void
{
    // no-op: single DB
}
