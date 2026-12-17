<?php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - aktivasi akun karyawan (dibuat admin, dilengkapi karyawan lewat link)
// ============================================================

const ELIPS_EMPLOYEE_ACTIVATION_DAYS = 7;

function elips_employee_rate_guard(): ?array
{
    $ip = elips_request_ip();
    $wait = elips_rate_limit_blocked('employee_activation', $ip);
    if ($wait > 0) {
        return elips_fail('Terlalu banyak percobaan. Coba lagi dalam ' . $wait . ' detik.');
    }
    elips_rate_limit_hit('employee_activation', $ip);
    return null;
}

function elips_employee_token_context(string $rawToken, bool $forUpdate = false): array
{
    $token = trim($rawToken);
    if ($token === '') return ['token' => null, 'user' => null, 'error' => 'Token aktivasi tidak valid.'];
    $found = elips_token_find($token, 'employee_activation', $forUpdate);
    if (!$found['row']) {
        $err = $found['error'] === 'expired'
            ? 'Link aktivasi sudah kedaluwarsa. Minta admin mengirim link baru.'
            : 'Link aktivasi tidak valid atau sudah dipakai.';
        return ['token' => null, 'user' => null, 'error' => $err];
    }
    $user = elips_user_row((int) $found['row']['user_id']);
    if (!$user || $user['role'] !== 'karyawan' || $user['status'] !== 'menunggu') {
        return ['token' => null, 'user' => null, 'error' => 'Akun ini sudah diaktifkan. Silakan masuk.'];
    }
    return ['token' => $found['row'], 'user' => $user, 'error' => ''];
}

// ---------- Admin ----------

function elips_action_employee_create(array $p): array
{
    $actor = elips_require_admin();
    $name = trim((string) ($p['name'] ?? ''));
    $division = trim((string) ($p['division'] ?? ''));
    if ($name === '') return elips_fail('Nama karyawan wajib diisi.');
    if (mb_strlen($name) > 150) return elips_fail('Nama karyawan maksimal 150 karakter.');
    $allowed = ['marketing', 'operasional', 'keuangan'];
    if (!in_array($division, $allowed, true)) return elips_fail('Divisi karyawan tidak valid.');

    // Email placeholder (unik) sampai karyawan mengisi data lewat link aktivasi.
    $placeholder = 'karyawan-' . bin2hex(random_bytes(6)) . '@pending.invalid';
    elips_db()->prepare(
        "INSERT INTO users (name, email, phone, phone_norm, password_hash, role, division, status, created_at)
         VALUES (?, ?, '', NULL, ?, 'karyawan', ?, 'menunggu', UTC_TIMESTAMP())"
    )->execute([$name, $placeholder, password_hash(bin2hex(random_bytes(24)), PASSWORD_DEFAULT), $division]);
    $id = (int) elips_db()->lastInsertId();

    elips_audit('create', 'user', $id, $name, 'Menambahkan akun karyawan "' . $name . '" (' . $division . ', menunggu aktivasi).', $actor);
    return elips_ok('Akun karyawan dibuat. Kirim link aktivasi agar karyawan bisa melengkapi data.', elips_public_user($id));
}

function elips_action_employee_send_activation(array $p): array
{
    $actor = elips_require_admin();
    $userId = (int) ($p['userId'] ?? 0);
    $user = elips_user_row($userId);
    if (!$user || $user['role'] !== 'karyawan') return elips_fail('Akun karyawan tidak ditemukan.');
    if ($user['status'] !== 'menunggu') return elips_fail('Akun karyawan ini sudah aktif, link aktivasi tidak diperlukan.');

    $divisionLabels = ['marketing' => 'Marketing', 'operasional' => 'Operasional', 'keuangan' => 'Keuangan'];
    $divisionLabel = $divisionLabels[(string) ($user['division'] ?? '')] ?? (string) ($user['division'] ?? '-');

    $token = elips_token_issue($userId, 'employee_activation', null, null, ELIPS_EMPLOYEE_ACTIVATION_DAYS . ' DAY', (int) $actor['id']);
    $link = elips_public_base_url() . '/activate-karyawan.php?token=' . $token['token'];
    $message = 'Halo ' . $user['name'] . ', kamu diundang sebagai karyawan ' . $divisionLabel . ' di ELIPS LMS.' . "\n\n"
        . 'Silakan lengkapi data dan buat sandi lewat link berikut:' . "\n" . $link . "\n\n"
        . 'Link berlaku ' . ELIPS_EMPLOYEE_ACTIVATION_DAYS . ' hari dan hanya bisa dipakai sekali.';

    elips_audit('update', 'user', $userId, (string) $user['name'], 'Membuat link aktivasi karyawan.', $actor);
    return elips_ok('Link aktivasi dibuat.', [
        'link' => $link,
        'message' => $message,
        'waUrl' => 'https://wa.me/?text=' . rawurlencode($message),
        'expiresAt' => elips_iso($token['expiresAt']),
    ]);
}

// ---------- Publik (lewat link) ----------

function elips_action_employee_activation_info(array $p): array
{
    if ($blocked = elips_employee_rate_guard()) return $blocked;
    $ctx = elips_employee_token_context((string) ($p['token'] ?? ''));
    if (!$ctx['user']) return elips_fail($ctx['error']);
    $user = $ctx['user'];

    $divisionLabels = ['marketing' => 'Marketing', 'operasional' => 'Operasional', 'keuangan' => 'Keuangan'];
    $division = (string) ($user['division'] ?? '');
    return elips_ok('', [
        'name' => (string) $user['name'],
        'division' => $division,
        'divisionLabel' => $divisionLabels[$division] ?? $division,
        'prefill' => [
            'fullName' => (string) $user['name'],
            'phone' => (string) ($user['phone'] ?? ''),
        ],
        'expiresAt' => elips_iso($ctx['token']['expires_at']),
    ]);
}

function elips_action_employee_activation_complete(array $p): array
{
    if ($blocked = elips_employee_rate_guard()) return $blocked;

    $fullName = trim((string) ($p['fullName'] ?? ''));
    $phone = trim((string) ($p['phone'] ?? ''));
    $password = (string) ($p['password'] ?? '');
    $confirm = (string) ($p['passwordConfirm'] ?? '');

    if ($fullName === '') return elips_fail('Nama lengkap wajib diisi.');
    if (mb_strlen($fullName) > 150) return elips_fail('Nama lengkap maksimal 150 karakter.');
    if ($phone === '') return elips_fail('No. telepon wajib diisi.');
    if (mb_strlen($phone) > 40) return elips_fail('No. telepon terlalu panjang.');
    $phoneNorm = elips_normalize_phone($phone);
    if ($phoneNorm === '' || strlen($phoneNorm) < 8) return elips_fail('No. telepon tidak valid.');
    if ($error = elips_password_policy_error($password)) return elips_fail($error);
    if ($password !== $confirm) return elips_fail('Konfirmasi sandi tidak sama.');

    $db = elips_db();
    $db->beginTransaction();
    try {
        $ctx = elips_employee_token_context((string) ($p['token'] ?? ''), true);
        if (!$ctx['user']) {
            $db->rollBack();
            return elips_fail($ctx['error']);
        }
        $userId = (int) $ctx['user']['id'];

        $phoneCheck = elips_user_phone_norm_check($phone, $userId);
        if ($phoneCheck['error'] !== '') {
            $db->rollBack();
            return elips_fail($phoneCheck['error']);
        }

        $db->prepare(
            "UPDATE users SET name = ?, phone = ?, phone_norm = ?, password_hash = ?, status = 'aktif',
                    session_version = session_version + 1, updated_at = UTC_TIMESTAMP()
             WHERE id = ?"
        )->execute([$fullName, $phone, $phoneCheck['norm'], password_hash($password, PASSWORD_DEFAULT), $userId]);

        $db->prepare('UPDATE account_tokens SET used_at = UTC_TIMESTAMP() WHERE id = ?')->execute([(int) $ctx['token']['id']]);
        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        throw $e;
    }

    $fresh = elips_user_row($userId);
    elips_remember_revoke_all($userId, 'Akun diaktifkan.', $fresh, true, 'security');
    elips_audit('update', 'user', $userId, $fullName, 'Karyawan mengaktifkan akun lewat link aktivasi.', $fresh);
    elips_session_apply($fresh);

    return elips_ok('Akun aktif. Selamat datang!', [
        'user' => elips_serialize_user($fresh),
        'redirect' => 'employee/shared/dashboard.php',
    ]);
}
