<?php
// Direktori: api/self_service.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - layanan mandiri akun staf
//   account.password         ubah sandi sendiri (wajib sandi lama)
//   request.leave.list|create|cancel      pengajuan cuti
//   request.overtime.list|create|cancel   pengajuan lembur
//
// Setiap pengguna hanya melihat dan mengubah pengajuannya sendiri.
// Pengajuan baru berstatus 'pending'. Tabel dibuat otomatis bila belum ada
// (aman dijalankan berulang), jadi database lama tidak perlu migrasi manual.
// ============================================================

require_once __DIR__ . '/activation.php';

const ELIPS_LEAVE_TYPES = [
    'tahunan' => 'Cuti tahunan',
    'sakit' => 'Cuti sakit',
    'izin' => 'Izin khusus',
    'lainnya' => 'Lainnya',
];

function elips_self_service_schema(): void
{
    static $done = false;
    if ($done) {
        return;
    }
    $db = elips_db();
    // Foreign key ke users hanya bila satu database; lintas database dijaga kode.
    $userFk = static function (string $name): string {
        return elips_presensi_enabled()
            ? ''
            : ",\n            CONSTRAINT `$name` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE";
    };
    $db->exec(
        "CREATE TABLE IF NOT EXISTS " . elips_pt('staff_leave_requests') . " (
            `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
            `user_id` INT UNSIGNED NOT NULL,
            `leave_type` VARCHAR(20) NOT NULL,
            `start_date` DATE NOT NULL,
            `end_date` DATE NOT NULL,
            `days` INT UNSIGNED NOT NULL,
            `reason` TEXT NOT NULL,
            `status` ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
            `decided_by` INT UNSIGNED NULL,
            `decided_at` DATETIME NULL,
            `decision_note` VARCHAR(500) NOT NULL DEFAULT '',
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` DATETIME NULL,
            PRIMARY KEY (`id`),
            KEY `idx_leave_user_date` (`user_id`, `start_date`),
            KEY `idx_leave_status` (`status`)" . $userFk('fk_leave_user') . "
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );
    $db->exec(
        "CREATE TABLE IF NOT EXISTS " . elips_pt('staff_overtime_requests') . " (
            `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
            `user_id` INT UNSIGNED NOT NULL,
            `work_date` DATE NOT NULL,
            `start_time` TIME NOT NULL,
            `end_time` TIME NOT NULL,
            `minutes` INT UNSIGNED NOT NULL,
            `reason` TEXT NOT NULL,
            `status` ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
            `decided_by` INT UNSIGNED NULL,
            `decided_at` DATETIME NULL,
            `decision_note` VARCHAR(500) NOT NULL DEFAULT '',
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` DATETIME NULL,
            PRIMARY KEY (`id`),
            KEY `idx_overtime_user_date` (`user_id`, `work_date`),
            KEY `idx_overtime_status` (`status`)" . $userFk('fk_overtime_user') . "
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );
    $done = true;
}

/** Pengajuan hanya untuk staf (admin, karyawan, tentor), bukan peserta. */
function elips_self_service_user(): array
{
    $user = elips_require_login();
    if (!in_array($user['role'], ['admin', 'karyawan', 'instruktur'], true)) {
        throw new ElipsError('Fitur ini hanya untuk staf.');
    }
    elips_self_service_schema();
    return $user;
}

function elips_self_today(): DateTimeImmutable
{
    return new DateTimeImmutable('today', new DateTimeZone('Asia/Jakarta'));
}

function elips_self_date(string $value): ?DateTimeImmutable
{
    if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $value, $m) || !checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
        return null;
    }
    return new DateTimeImmutable($value, new DateTimeZone('Asia/Jakarta'));
}

function elips_self_time(string $value): ?int
{
    if (!preg_match('/^([01]\d|2[0-3]):([0-5]\d)$/', $value, $m)) {
        return null;
    }
    return (int) $m[1] * 60 + (int) $m[2];
}

function elips_self_reason(array $p): string
{
    $reason = trim((string) ($p['reason'] ?? ''));
    $length = function_exists('mb_strlen') ? mb_strlen($reason) : strlen($reason);
    if ($length < 5) {
        throw new ElipsError('Alasan wajib diisi (minimal 5 karakter).');
    }
    if ($length > 1000) {
        throw new ElipsError('Alasan terlalu panjang (maksimal 1000 karakter).');
    }
    return $reason;
}

function elips_leave_public(array $r): array
{
    return [
        'id' => (int) $r['id'],
        'type' => $r['leave_type'],
        'typeLabel' => ELIPS_LEAVE_TYPES[$r['leave_type']] ?? $r['leave_type'],
        'startDate' => $r['start_date'],
        'endDate' => $r['end_date'],
        'days' => (int) $r['days'],
        'reason' => $r['reason'],
        'status' => $r['status'],
        'decisionNote' => $r['decision_note'],
        'decidedAt' => $r['decided_at'],
        'createdAt' => $r['created_at'],
    ];
}

function elips_overtime_public(array $r): array
{
    return [
        'id' => (int) $r['id'],
        'workDate' => $r['work_date'],
        'startTime' => substr((string) $r['start_time'], 0, 5),
        'endTime' => substr((string) $r['end_time'], 0, 5),
        'minutes' => (int) $r['minutes'],
        'reason' => $r['reason'],
        'status' => $r['status'],
        'decisionNote' => $r['decision_note'],
        'decidedAt' => $r['decided_at'],
        'createdAt' => $r['created_at'],
    ];
}

function elips_action_leave_list(): array
{
    $user = elips_self_service_user();
    $stmt = elips_db()->prepare('SELECT * FROM ' . elips_pt('staff_leave_requests') . ' WHERE user_id = ? ORDER BY id DESC LIMIT 200');
    $stmt->execute([(int) $user['id']]);
    return elips_ok('', array_map('elips_leave_public', $stmt->fetchAll()));
}

function elips_action_leave_create(array $p): array
{
    $user = elips_self_service_user();
    if ($frozen = elips_presensi_freeze_error()) {
        return $frozen;
    }
    $type = (string) ($p['leaveType'] ?? '');
    if (!isset(ELIPS_LEAVE_TYPES[$type])) {
        return elips_fail('Jenis cuti tidak valid.');
    }
    $start = elips_self_date((string) ($p['startDate'] ?? ''));
    $end = elips_self_date((string) ($p['endDate'] ?? ''));
    if (!$start || !$end) {
        return elips_fail('Tanggal mulai dan selesai wajib diisi dengan benar.');
    }
    if ($end < $start) {
        return elips_fail('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    }
    $today = elips_self_today();
    if ($start < $today->modify('-30 days')) {
        return elips_fail('Tanggal mulai tidak boleh lebih dari 30 hari ke belakang.');
    }
    $days = (int) $start->diff($end)->days + 1;
    if ($days > 90) {
        return elips_fail('Satu pengajuan maksimal 90 hari kalender.');
    }
    $reason = elips_self_reason($p);

    $db = elips_db();
    $stmt = $db->prepare(
        "SELECT COUNT(*) FROM " . elips_pt('staff_leave_requests') . "
         WHERE user_id = ? AND status IN ('pending', 'approved') AND start_date <= ? AND end_date >= ?"
    );
    $stmt->execute([(int) $user['id'], $end->format('Y-m-d'), $start->format('Y-m-d')]);
    if ((int) $stmt->fetchColumn() > 0) {
        return elips_fail('Tanggal ini bertumpuk dengan pengajuan cuti lain yang masih berlaku.');
    }

    $stmt = $db->prepare(
        'INSERT INTO ' . elips_pt('staff_leave_requests') . ' (user_id, leave_type, start_date, end_date, days, reason) VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([(int) $user['id'], $type, $start->format('Y-m-d'), $end->format('Y-m-d'), $days, $reason]);
    $id = (int) $db->lastInsertId();
    elips_audit('create', 'leave_request', $id, $user['name'], 'Mengajukan ' . ELIPS_LEAVE_TYPES[$type] . ' ' . $days . ' hari (' . $start->format('Y-m-d') . ' s.d. ' . $end->format('Y-m-d') . ').', $user);
    $row = $db->query('SELECT * FROM ' . elips_pt('staff_leave_requests') . ' WHERE id = ' . $id)->fetch();
    return elips_ok('Pengajuan cuti terkirim dan menunggu persetujuan.', elips_leave_public($row));
}

function elips_action_leave_cancel(array $p): array
{
    $user = elips_self_service_user();
    if ($frozen = elips_presensi_freeze_error()) {
        return $frozen;
    }
    $id = (int) ($p['id'] ?? 0);
    $db = elips_db();
    $stmt = $db->prepare("UPDATE " . elips_pt('staff_leave_requests') . " SET status = 'cancelled', updated_at = UTC_TIMESTAMP() WHERE id = ? AND user_id = ? AND status = 'pending'");
    $stmt->execute([$id, (int) $user['id']]);
    if ($stmt->rowCount() < 1) {
        return elips_fail('Pengajuan tidak ditemukan atau sudah diproses, sehingga tidak bisa dibatalkan.');
    }
    elips_audit('update', 'leave_request', $id, $user['name'], 'Membatalkan pengajuan cuti.', $user);
    return elips_ok('Pengajuan cuti dibatalkan.');
}

function elips_action_overtime_list(): array
{
    $user = elips_self_service_user();
    $stmt = elips_db()->prepare('SELECT * FROM ' . elips_pt('staff_overtime_requests') . ' WHERE user_id = ? ORDER BY id DESC LIMIT 200');
    $stmt->execute([(int) $user['id']]);
    return elips_ok('', array_map('elips_overtime_public', $stmt->fetchAll()));
}

function elips_action_overtime_create(array $p): array
{
    $user = elips_self_service_user();
    if ($frozen = elips_presensi_freeze_error()) {
        return $frozen;
    }
    $date = elips_self_date((string) ($p['workDate'] ?? ''));
    if (!$date) {
        return elips_fail('Tanggal lembur wajib diisi dengan benar.');
    }
    $today = elips_self_today();
    if ($date < $today->modify('-30 days') || $date > $today->modify('+30 days')) {
        return elips_fail('Tanggal lembur harus dalam rentang 30 hari ke belakang sampai 30 hari ke depan.');
    }
    $from = elips_self_time((string) ($p['startTime'] ?? ''));
    $to = elips_self_time((string) ($p['endTime'] ?? ''));
    if ($from === null || $to === null) {
        return elips_fail('Jam mulai dan selesai wajib diisi (format JJ:MM).');
    }
    if ($to <= $from) {
        return elips_fail('Jam selesai harus setelah jam mulai pada hari yang sama.');
    }
    $minutes = $to - $from;
    if ($minutes < 15) {
        return elips_fail('Durasi lembur minimal 15 menit.');
    }
    if ($minutes > 720) {
        return elips_fail('Durasi lembur maksimal 12 jam per pengajuan.');
    }
    $reason = elips_self_reason($p);
    $startText = sprintf('%02d:%02d:00', intdiv($from, 60), $from % 60);
    $endText = sprintf('%02d:%02d:00', intdiv($to, 60), $to % 60);

    $db = elips_db();
    $stmt = $db->prepare(
        "SELECT COUNT(*) FROM " . elips_pt('staff_overtime_requests') . "
         WHERE user_id = ? AND work_date = ? AND status IN ('pending', 'approved') AND start_time < ? AND end_time > ?"
    );
    $stmt->execute([(int) $user['id'], $date->format('Y-m-d'), $endText, $startText]);
    if ((int) $stmt->fetchColumn() > 0) {
        return elips_fail('Jam ini bertumpuk dengan pengajuan lembur lain pada tanggal yang sama.');
    }

    $stmt = $db->prepare(
        'INSERT INTO ' . elips_pt('staff_overtime_requests') . ' (user_id, work_date, start_time, end_time, minutes, reason) VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([(int) $user['id'], $date->format('Y-m-d'), $startText, $endText, $minutes, $reason]);
    $id = (int) $db->lastInsertId();
    elips_audit('create', 'overtime_request', $id, $user['name'], 'Mengajukan lembur ' . $minutes . ' menit pada ' . $date->format('Y-m-d') . '.', $user);
    $row = $db->query('SELECT * FROM ' . elips_pt('staff_overtime_requests') . ' WHERE id = ' . $id)->fetch();
    return elips_ok('Pengajuan lembur terkirim dan menunggu persetujuan.', elips_overtime_public($row));
}

function elips_action_overtime_cancel(array $p): array
{
    $user = elips_self_service_user();
    if ($frozen = elips_presensi_freeze_error()) {
        return $frozen;
    }
    $id = (int) ($p['id'] ?? 0);
    $stmt = elips_db()->prepare("UPDATE " . elips_pt('staff_overtime_requests') . " SET status = 'cancelled', updated_at = UTC_TIMESTAMP() WHERE id = ? AND user_id = ? AND status = 'pending'");
    $stmt->execute([$id, (int) $user['id']]);
    if ($stmt->rowCount() < 1) {
        return elips_fail('Pengajuan tidak ditemukan atau sudah diproses, sehingga tidak bisa dibatalkan.');
    }
    elips_audit('update', 'overtime_request', $id, $user['name'], 'Membatalkan pengajuan lembur.', $user);
    return elips_ok('Pengajuan lembur dibatalkan.');
}

/** Ubah sandi sendiri. Semua perangkat lain keluar; perangkat ini tetap masuk. */
function elips_action_account_password(array $p): array
{
    $user = elips_require_login();
    $current = (string) ($p['currentPassword'] ?? '');
    $next = (string) ($p['newPassword'] ?? '');
    if ($current === '' || $next === '') {
        return elips_fail('Sandi lama dan sandi baru wajib diisi.');
    }
    if (!password_verify($current, (string) $user['password_hash'])) {
        return elips_fail('Sandi lama tidak sesuai.');
    }
    $problem = elips_password_policy_error($next);
    if ($problem !== '') {
        return elips_fail($problem);
    }
    if ($next === $current) {
        return elips_fail('Sandi baru harus berbeda dari sandi lama.');
    }
    $db = elips_db();
    $id = (int) $user['id'];
    $db->prepare('UPDATE users SET password_hash = ?, session_version = session_version + 1, updated_at = UTC_TIMESTAMP() WHERE id = ?')
        ->execute([password_hash($next, PASSWORD_DEFAULT), $id]);
    $revoked = elips_remember_revoke_all($id, 'Password diubah.', $user, true, 'security');
    $fresh = elips_user_row($id);
    $_SESSION['session_version'] = $fresh ? (int) $fresh['session_version'] : 0;
    elips_audit('update', 'user', $id, $user['name'], 'Mengubah sandi sendiri.' . ($revoked > 0 ? ' Sesi perangkat dicabut (' . $revoked . ').' : ''), $user);
    return elips_ok('Sandi berhasil diubah.');
}

/** Pintu masuk dari api/index.php. Mengembalikan null bila aksi bukan milik modul ini. */
function elips_self_service_dispatch(string $action, array $payload): ?array
{
    switch ($action) {
        case 'account.password':
            return elips_action_account_password($payload);
        case 'request.leave.list':
            return elips_action_leave_list();
        case 'request.leave.create':
            return elips_action_leave_create($payload);
        case 'request.leave.cancel':
            return elips_action_leave_cancel($payload);
        case 'request.overtime.list':
            return elips_action_overtime_list();
        case 'request.overtime.create':
            return elips_action_overtime_create($payload);
        case 'request.overtime.cancel':
            return elips_action_overtime_cancel($payload);
    }
    return null;
}