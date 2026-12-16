<?php
// Direktori: api/presensi_db.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - lokasi tabel absensi karyawan
//
// Empat tabel absensi karyawan dapat dipindah ke database terpisah di server
// MySQL yang sama (mis. u403525286_elips_lms_presensi) tanpa mengubah perilaku aplikasi:
//   staff_attendances, staff_shifts, staff_leave_requests, staff_overtime_requests
//
// Lokasi dibaca dari config['presensi']['db'] (env ELIPS_PRESENSI_DB).
//   kosong -> tabel tetap di database utama (perilaku lama)
//   terisi -> tabel dibaca dan ditulis di database itu lewat koneksi PDO yang sama,
//             sehingga JOIN ke users/branches dan transaksi tetap berjalan.
//
// Semua query ke keempat tabel WAJIB memakai elips_pt('nama_tabel').
// Tidak ada foreign key lintas database; penjagaan hapus akun ada di
// elips_purge_staff_presensi().
// ============================================================

const ELIPS_PRESENSI_TABLES = [
    'staff_attendances',
    'staff_shifts',
    'staff_leave_requests',
    'staff_overtime_requests',
];

/** Nama database presensi, '' bila tidak dipakai. Divalidasi agar aman dipakai di SQL. */
function elips_presensi_db_name(): string
{
    $name = trim((string) (elips_config()['presensi']['db'] ?? ''));
    if ($name !== '' && !preg_match('/^[A-Za-z0-9_]{1,64}$/', $name)) {
        throw new RuntimeException('ELIPS_PRESENSI_DB hanya boleh berisi huruf, angka, dan garis bawah (maks. 64 karakter).');
    }
    return $name;
}

function elips_presensi_enabled(): bool
{
    return elips_presensi_db_name() !== '';
}

/** Nama tabel absensi karyawan untuk dipakai di SQL, mis. `u403525286_elips_lms_presensi`.`staff_shifts`. */
function elips_pt(string $table): string
{
    if (!in_array($table, ELIPS_PRESENSI_TABLES, true)) {
        throw new LogicException('Bukan tabel absensi karyawan: ' . $table);
    }
    $db = elips_presensi_db_name();
    return $db === '' ? '`' . $table . '`' : '`' . $db . '`.`' . $table . '`';
}

/** Seperti elips_pt() untuk tabel absensi, dan `nama` biasa untuk tabel lain (seed, reset data). */
function elips_table_ref(string $table): string
{
    return in_array($table, ELIPS_PRESENSI_TABLES, true) ? elips_pt($table) : '`' . $table . '`';
}

/** Ekspresi SQL nama skema tempat tabel absensi berada, untuk information_schema. */
function elips_presensi_schema_sql(): string
{
    $db = elips_presensi_db_name();
    return $db === '' ? 'DATABASE()' : elips_db()->quote($db);
}

/**
 * Membuat database presensi dan keempat tabelnya (idempoten). Dipakai installer.
 * Butuh hak CREATE DATABASE; bila ditolak, buat database kosongnya lebih dulu.
 */
function elips_presensi_install_schema(PDO $server): string
{
    $name = elips_presensi_db_name();
    if ($name === '') {
        return '';
    }
    $sql = file_get_contents(__DIR__ . '/schema-presensi.sql');
    if ($sql === false) {
        throw new RuntimeException('schema-presensi.sql tidak ditemukan.');
    }
    $sql = (string) preg_replace('/^\s*--.*$/m', '', $sql);
    $sql = str_replace('`u403525286_elips_lms_presensi`', '`' . $name . '`', $sql);
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $statement) {
        $server->exec($statement);
    }
    return $name;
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
    return elips_fail('Data absensi sedang dipindahkan ke database baru. Coba lagi dalam beberapa menit.');
}

// ---------- Penjagaan pengganti foreign key ----------

/**
 * Menghapus data absensi milik satu akun, menggantikan ON DELETE CASCADE / SET NULL
 * yang tidak berlaku lintas database. Panggil di transaksi yang sama dengan
 * DELETE FROM users. Tidak berbuat apa-apa bila database presensi tidak dipakai
 * (foreign key lama masih bekerja).
 *
 * @return array<string,int> jumlah baris terhapus per tabel
 */
function elips_purge_staff_presensi(int $userId): array
{
    if (!elips_presensi_enabled()) {
        return [];
    }
    $db = elips_db();
    $out = [];
    foreach (['staff_attendances', 'staff_shifts', 'staff_leave_requests', 'staff_overtime_requests'] as $table) {
        $stmt = $db->prepare('DELETE FROM ' . elips_pt($table) . ' WHERE user_id = ?');
        $stmt->execute([$userId]);
        $out[$table] = $stmt->rowCount();
    }
    $stmt = $db->prepare('UPDATE ' . elips_pt('staff_shifts') . ' SET created_by = NULL WHERE created_by = ?');
    $stmt->execute([$userId]);
    return $out;
}

/**
 * Sama dengan elips_purge_staff_presensi() untuk semua akun ber-role tertentu.
 * Dipakai reset data yang menghapus akun per role (mengandalkan CASCADE sebelumnya).
 */
function elips_purge_staff_presensi_by_role(string $role): void
{
    if (!elips_presensi_enabled()) {
        return;
    }
    $db = elips_db();
    foreach (['staff_attendances', 'staff_shifts', 'staff_leave_requests', 'staff_overtime_requests'] as $table) {
        $stmt = $db->prepare('DELETE FROM ' . elips_pt($table) . ' WHERE user_id IN (SELECT id FROM users WHERE role = ?)');
        $stmt->execute([$role]);
    }
    $stmt = $db->prepare('UPDATE ' . elips_pt('staff_shifts') . ' SET created_by = NULL WHERE created_by IN (SELECT id FROM users WHERE role = ?)');
    $stmt->execute([$role]);
}
