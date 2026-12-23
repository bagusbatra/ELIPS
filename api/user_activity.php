<?php
// Direktori: api/user_activity.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - aktivitas masuk pengguna
//   Mencatat waktu masuk terakhir dan jumlah masuk tiap akun, lalu
//   menyediakannya untuk admin lewat aksi user.activity.
//
// Tabel user_last_login dibuat otomatis (CREATE TABLE IF NOT EXISTS), jadi
// database lama tidak perlu migrasi manual. Pencatatan dipanggil dari
// elips_session_apply() dan tidak pernah menggagalkan proses masuk.
// ============================================================

function elips_user_activity_schema(): void
{
    static $done = false;
    if ($done) {
        return;
    }
    elips_db()->exec(
        'CREATE TABLE IF NOT EXISTS `user_last_login` (
            `user_id` INT UNSIGNED NOT NULL,
            `last_login_at` DATETIME NOT NULL,
            `login_count` INT UNSIGNED NOT NULL DEFAULT 1,
            PRIMARY KEY (`user_id`),
            CONSTRAINT `fk_user_last_login_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $done = true;
}

/** Catat satu kali masuk. Kegagalan hanya dilog, tidak dilempar. */
function elips_record_login(int $userId): void
{
    try {
        elips_user_activity_schema();
        $stmt = elips_db()->prepare(
            'INSERT INTO user_last_login (user_id, last_login_at, login_count)
             VALUES (?, UTC_TIMESTAMP(), 1)
             ON DUPLICATE KEY UPDATE last_login_at = UTC_TIMESTAMP(), login_count = login_count + 1'
        );
        $stmt->execute([$userId]);
    } catch (Throwable $e) {
        error_log('[ELIPS activity] ' . $e->getMessage());
    }
}

/** user.activity: peta id pengguna -> waktu masuk terakhir (ISO UTC) dan jumlah masuk. Hanya admin. */
function elips_action_user_activity(): array
{
    $actor = elips_require_admin();
    elips_user_activity_schema();
    $rows = elips_db()->query('SELECT user_id, last_login_at, login_count FROM user_last_login')->fetchAll();
    $map = [];
    $visible = null;
    if ($actor['role'] === 'karyawan') {
        $visible = [];
        foreach (elips_db()->query('SELECT id, role FROM users')->fetchAll() as $u) {
            $feature = ELIPS_ACCESS_ROLE_FEATURE[$u['role']] ?? null;
            if ($feature && elips_can($actor, $feature)) $visible[(int) $u['id']] = true;
        }
    }
    foreach ($rows as $row) {
        if ($visible !== null && !isset($visible[(int) $row['user_id']])) continue;
        $map[(string) (int) $row['user_id']] = [
            'lastLoginAt' => elips_iso((string) $row['last_login_at']),
            'loginCount' => (int) $row['login_count'],
        ];
    }
    return elips_ok('Aktivitas masuk dimuat.', $map);
}

function elips_user_activity_dispatch(string $action, array $payload): ?array
{
    if ($action === 'user.activity') {
        return elips_action_user_activity();
    }
    return null;
}