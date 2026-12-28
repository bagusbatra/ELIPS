<?php
// Direktori: api/access_rules.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - api/access_rules.php
// Penerapan hak akses karyawan (matriks di api/division_permissions.php).
//
// Cara kerja: api/index.php memanggil elips_access_gate() sebelum aksi
// dijalankan. Gate mencocokkan aksi dengan peta di bawah. Guard lama
// (elips_require_*) menolak karyawan kecuali gate sudah memberi izin,
// sehingga aksi yang lupa dipetakan TERTUTUP bagi karyawan.
//
// Aksi baru untuk karyawan: tambahkan ke elips_access_rules().
// Admin dan role lain tidak terpengaruh.
// ============================================================

/** Aksi berkas (GET): penolakan dikirim handler-nya sendiri sebagai HTTP 403. */
const ELIPS_ACCESS_FILE_ACTIONS = ['tutor.document', 'certificate.file', 'certificate.pickup_photo', 'payment.proof'];

/** Role akun -> fitur yang mengaturnya. Akun admin sengaja tidak ada. */
const ELIPS_ACCESS_ROLE_FEATURE = ['peserta' => 'users_peserta', 'instruktur' => 'users_tentor', 'karyawan' => 'users_karyawan'];

/**
 * Daftar "fitur:aktivitas" yang membuka sebuah aksi (cukup salah satu).
 * null = aksi tidak diatur di sini; [] = tidak pernah boleh untuk karyawan.
 */
function elips_access_rules(string $action, array $p, array $user): ?array
{
    static $map = [
        'branch.create' => ['settings_branches:create'],
        'branch.update' => ['settings_branches:update'],
        'branch.status' => ['settings_branches:update'],
        'branch.delete' => ['settings_branches:delete'],
        'settings.branches' => ['settings_branches:view'],
        'settings.general.get' => ['settings_general:view'],
        'settings.general.save' => ['settings_general:update'],
        'settings.logo' => ['settings_general:update'],
        'settings.home.get' => ['settings_general:view'],
        'settings.home.upload' => ['settings_general:update'],
        'settings.home.save' => ['settings_general:update'],
        'settings.certificate.get' => ['certificate_rules:view'],
        'settings.certificate.save' => ['certificate_rules:update'],
        'settings.certificate.preview' => ['certificate_rules:view'],
        'predicate.save' => ['predicates:update'],

        'course.create' => ['courses:create'],
        'course.update' => ['courses:update'],
        'course.delete' => ['courses:delete'],
        'course.status' => ['courses:update'],
        'course.image' => ['courses:create', 'courses:update'],
        'cp.get' => ['courses:view'],
        'cp.structure.save' => ['courses:update'],
        'cp.structure.copy' => ['courses:update'],
        'cp.angkatan.create' => ['courses:create', 'courses:update', 'curriculum:create'],

        'curriculum.detail' => ['curriculum:view', 'courses:view'],
        'curriculum.create' => ['curriculum:create'],
        'curriculum.clone' => ['curriculum:create'],
        'curriculum.update' => ['curriculum:update'],
        'curriculum.publish' => ['curriculum:update'],
        'curriculum.retire' => ['curriculum:update'],
        'curriculum.delete' => ['curriculum:delete'],
        'module.create' => ['curriculum:create', 'courses:create'],
        'module.update' => ['curriculum:update', 'courses:update'],
        'module.delete' => ['curriculum:delete', 'courses:delete'],
        'lesson.create' => ['curriculum:create', 'courses:create'],
        'lesson.update' => ['curriculum:update', 'courses:update'],
        'lesson.delete' => ['curriculum:delete', 'courses:delete'],
        'class.create' => ['curriculum:create', 'schedule:create'],
        'class.update' => ['curriculum:update', 'courses:update'],
        'class.status' => ['curriculum:update'],
        'class.assignInstructor' => ['curriculum:update'],
        'class.delete' => ['curriculum:delete'],
        'class.close' => ['curriculum:update', 'schedule:update', 'courses:update'],
        'class.reopen' => ['curriculum:update', 'schedule:update', 'courses:update'],

        'session.create' => ['schedule:create', 'curriculum:create'],
        'session.createBulk' => ['schedule:create', 'curriculum:create'],
        'session.update' => ['schedule:update'],
        'session.status' => ['schedule:update'],
        'session.delete' => ['schedule:delete'],
        'session.detail' => ['schedule:view', 'curriculum:view'],
        'attendance.saveBulk' => ['schedule:update', 'curriculum:update'],
        'attendance.correct' => ['schedule:update', 'curriculum:update'],
        'attendance.recap' => ['curriculum:view', 'schedule:view'],
        'dashboard.sessionStudents' => ['schedule:update'],
        'dashboard.shortcuts' => ['users_peserta:view', 'schedule:view', 'certificates:view', 'payments:view'],

        'material.settings' => ['curriculum:view'],
        'material.updateSettings' => ['curriculum:update'],
        'material.classroom' => ['curriculum:view'],
        'material.progress' => ['curriculum:view'],
        'material.create' => ['curriculum:create'],
        'material.update' => ['curriculum:update'],
        'material.status' => ['curriculum:update'],
        'material.delete' => ['curriculum:delete'],
        'assignment.classroom' => ['curriculum:view'],
        'assignment.detail' => ['curriculum:view'],
        'assignment.submissions' => ['curriculum:view'],
        'assignment.create' => ['curriculum:create'],
        'assignment.update' => ['curriculum:update'],
        'assignment.status' => ['curriculum:update'],
        'assignment.review' => ['curriculum:update'],
        'assignment.delete' => ['curriculum:delete'],
        'exam.classroom' => ['curriculum:view'],
        'exam.detail' => ['curriculum:view'],
        'exam.create' => ['curriculum:create'],
        'exam.update' => ['curriculum:update'],
        'exam.status' => ['curriculum:update'],
        'exam.result' => ['curriculum:update'],
        'exam.delete' => ['curriculum:delete'],
        'grade.roster' => ['curriculum:view', 'certificates:view'],
        'grade.transcript' => ['certificates:view', 'users_peserta:view'],
        'grade.save' => ['curriculum:update', 'certificates:update'],
        'grade.manualSave' => ['curriculum:update', 'certificates:update'],
        'grade.exempt' => ['curriculum:update', 'certificates:update'],
        'grade.finalize' => ['curriculum:update', 'certificates:update'],
        'grade.correct' => ['curriculum:update', 'certificates:update'],
        'gradeScheme.list' => ['curriculum:view'],
        'gradeScheme.save' => ['curriculum:update'],
        'gradeScheme.status' => ['curriculum:update'],
        'gradeScheme.delete' => ['curriculum:delete'],

        'enrollment.assign' => ['users_peserta:update', 'curriculum:update'],
        'enrollment.assignClass' => ['users_peserta:update', 'curriculum:update'],
        'enrollment.status' => ['users_peserta:update', 'curriculum:update'],
        'enrollment.classStatus' => ['users_peserta:update', 'curriculum:update'],
        'enrollment.delete' => ['users_peserta:delete', 'curriculum:delete'],
        'course.registration.list' => ['users_peserta:view', 'marketing_clients:view'],
        'registration.sendActivation' => ['users_peserta:create'],
        'registration.cancel' => ['users_peserta:update'],
        'password.requests' => ['users_peserta:view'],
        'password.reset.issue' => ['users_peserta:update'],
        'password.request.dismiss' => ['users_peserta:update'],
        'user.activity' => ['users_peserta:view', 'users_tentor:view', 'users_karyawan:view'],
        'user.assignCourses' => ['users_tentor:update'],
        'tutor.create' => ['users_tentor:create'],
        'tutor.sendActivation' => ['users_tentor:create', 'users_tentor:update'],
        'tutor.profile' => ['users_tentor:view'],
        'tutor.document' => ['users_tentor:view'],
        'employee.create' => ['users_karyawan:create'],
        'employee.sendActivation' => ['users_karyawan:create'],

        'audit.list' => ['audit:view'],
        'payment.invoices' => ['payments:view', 'finance_report:view'],
        'payment.invoice' => ['payments:view'],
        'payment.proof' => ['payments:view'],
        'payment.record' => ['payments:create'],
        'payment.markPaid' => ['payments:create'],
        'payment.verify' => ['payments:update'],
        'payment.setNumber' => ['payments:update'],
        'payment.void' => ['payments:delete'],
        'payment.summary' => ['finance_report:view', 'payments:view'],
        'payment.settings.get' => ['payments:view', 'payment_settings:view'],
        'payment.settings.save' => ['payment_settings:update'],
        'payment.target.save' => ['payment_settings:update'],

        'cert.queue' => ['certificates:view'],
        'cert.registry' => ['certificates:view'],
        'cert.issue' => ['certificates:create'],
        'certificate.draft' => ['certificates:create'],
        'certificate.approve' => ['certificates:update'],
        'certificate.file' => ['certificates:view'],
        'cert.pickup.lookup' => ['certificates:update'],
        'cert.pickup.confirm' => ['certificates:update'],
        'cert.pickup.history' => ['certificate_pickups:view'],
        'certificate.pickup_photo' => ['certificate_pickups:view', 'certificates:view'],

        'report.daily' => ['reports:view'],
        'report.log' => ['reports:view'],
        'report.table' => ['reports:view'],
        'attendance.board' => ['attendance_recap:view'],
        'staffAttendance.recap' => ['attendance_recap:view'],
        'staffAttendance.summary' => ['attendance_recap:view'],
        'staffAttendance.delete' => ['attendance_recap:delete'],
        'staffShift.list' => ['shifts:view'],
        'shift.board' => ['shifts:view'],
        'shift.copy' => ['shifts:create'],
        'staffShift.delete' => ['shifts:delete'],
        'letter.stats' => ['letters:view'],
        'letter.certificates' => ['letters:view'],
        'letter.list' => ['letters:view'],
        'letter.delete' => ['letters:delete'],

        'marketing.dashboard' => ['marketing_campaigns:view', 'marketing_tasks:view', 'marketing_clients:view', 'marketing_reports:view'],
        'marketing.campaign.list' => ['marketing_campaigns:view', 'marketing_tasks:view', 'marketing_clients:view', 'marketing_reports:view'],
        'marketing.campaign.delete' => ['marketing_campaigns:delete'],
        'marketing.task.list' => ['marketing_tasks:view', 'marketing_reports:view'],
        'marketing.task.delete' => ['marketing_tasks:delete'],
        'marketing.client.list' => ['marketing_clients:view', 'marketing_reports:view'],
        'marketing.client.delete' => ['marketing_clients:delete'],
        'marketing.lead.delete' => ['marketing_clients:delete'],
        'marketing.followup.delete' => ['marketing_clients:delete'],
        'marketing.target.save' => ['marketing_campaigns:update'],
    ];

    // Endpoint pagination generik: fitur ditentukan oleh koleksi yang diminta.
    if ($action === 'data.list') {
        $akun = ['users_peserta:view', 'users_tentor:view', 'users_karyawan:view'];
        $marketing = ['marketing_campaigns:view', 'marketing_tasks:view', 'marketing_clients:view', 'marketing_reports:view'];
        $byCollection = [
            'users' => $akun,
            'courseRegistrations' => ['users_peserta:view', 'marketing_clients:view'],
            'marketingLeads' => $marketing,
            'marketingActions' => $marketing,
            'marketingFollowups' => $marketing,
            'marketingCampaigns' => $marketing,
            'marketingTasks' => ['marketing_tasks:view', 'marketing_reports:view'],
            'marketingClients' => ['marketing_clients:view', 'marketing_reports:view'],
            'financeInvoices' => ['payments:view', 'finance_report:view'],
            'financeStudentAggregates' => ['payments:view', 'finance_report:view'],
        ];
        return $byCollection[(string) ($p['collection'] ?? '')] ?? null;
    }

    // Simpan = "tambah" bila tanpa id, "ubah" bila dengan id.
    static $saves = [
        'staffShift.save' => 'shifts',
        'letter.save' => 'letters',
        'marketing.campaign.save' => 'marketing_campaigns',
        'marketing.task.save' => 'marketing_tasks',
        'marketing.client.save' => 'marketing_clients',
        'marketing.lead.save' => 'marketing_clients',
        'marketing.followup.save' => 'marketing_clients',
    ];
    if (isset($saves[$action])) {
        $data = is_array($p['data'] ?? null) ? $p['data'] : $p;
        $isNew = empty($p['id']) && empty($data['id']);
        return [$saves[$action] . ($isNew ? ':create' : ':update')];
    }

    // Aksi terhadap akun: fitur ditentukan oleh role akun sasaran.
    if ($action === 'user.create') {
        $feature = ELIPS_ACCESS_ROLE_FEATURE[(string) ($p['role'] ?? 'peserta')] ?? null;
        return $feature ? [$feature . ':create'] : [];
    }
    if ($action === 'user.update' || $action === 'user.delete' || $action === 'user.resetDevice' || $action === 'users.resetDevice') {
        $id = (int) ($p['id'] ?? 0);
        // Mengubah profil sendiri selalu boleh (diperiksa handler).
        if ($action === 'user.update' && $id === (int) $user['id']) return null;
        if ($action === 'user.delete' && $id === (int) $user['id']) return [];
        $target = $id > 0 ? elips_user_row($id) : null;
        $feature = $target ? (ELIPS_ACCESS_ROLE_FEATURE[(string) $target['role']] ?? null) : null;
        return $feature ? [$feature . ($action === 'user.delete' ? ':delete' : ':update')] : [];
    }

    return $map[$action] ?? null;
}

/**
 * Batasan di luar matriks: mencegah karyawan menaikkan haknya sendiri.
 * Mengembalikan pesan penolakan, atau '' bila boleh.
 */
function elips_access_restriction(string $action, array $p, array $user): string
{
    $division = (string) ($user['division'] ?? '');
    $outside = 'Akun karyawan divisi lain hanya bisa dibuat atau diaktivasi oleh admin.';

    if ($action === 'employee.create' || ($action === 'user.create' && ($p['role'] ?? '') === 'karyawan')) {
        if (strtolower(trim((string) ($p['division'] ?? ''))) !== $division) return $outside;
    }
    if ($action === 'employee.sendActivation') {
        $target = elips_user_row((int) ($p['id'] ?? ($p['userId'] ?? 0)));
        if (!$target || (string) ($target['division'] ?? '') !== $division) return $outside;
    }
    if ($action === 'user.update') {
        $target = elips_user_row((int) ($p['id'] ?? 0));
        $data = is_array($p['data'] ?? null) ? $p['data'] : [];
        if ($target && $target['role'] === 'karyawan' && (int) $target['id'] !== (int) $user['id']) {
            $emailChanged = array_key_exists('email', $data)
                && strtolower(trim((string) $data['email'])) !== strtolower((string) $target['email']);
            if ($emailChanged || (string) ($data['password'] ?? '') !== '') {
                return 'Email dan password akun karyawan hanya bisa diubah oleh admin.';
            }
        }
    }
    return '';
}

/** Dipanggil api/index.php sebelum aksi dijalankan. */
function elips_access_gate(string $action, array $payload): void
{
    elips_access_set_granted(false);
    $user = elips_session_user();
    if (!$user || ($user['role'] ?? '') !== 'karyawan') return;
    $rules = elips_access_rules($action, $payload, $user);
    if ($rules === null) return;

    foreach ($rules as $rule) {
        [$feature, $act] = explode(':', $rule);
        if (elips_can($user, $feature, $act)) {
            elips_access_set_granted(true);
            break;
        }
    }
    if (!elips_access_granted()) {
        if (in_array($action, ELIPS_ACCESS_FILE_ACTIONS, true)) return;
        throw new ElipsError('Anda tidak berhak melakukan tindakan ini.');
    }
    $deny = elips_access_restriction($action, $payload, $user);
    if ($deny !== '') throw new ElipsError($deny);
}

/** Apakah karyawan boleh membuka salah satu fitur ini. */
function elips_can_view_any(array $user, array $features): bool
{
    foreach ($features as $feature) {
        if (elips_can($user, $feature, 'view')) return true;
    }
    return false;
}

/** Hak akses yang dikirim ke browser: [fitur => [aktivitas]]. */
function elips_access_for_client(array $user): array
{
    $division = (string) ($user['division'] ?? '');
    if (!isset(elips_permission_divisions()[$division])) return [];
    return elips_permission_matrix($division);
}

/**
 * Saring data yang dikirim ke browser karyawan, agar hak akses bukan
 * sekadar menyembunyikan tombol. Akun admin lain, log audit, notifikasi,
 * dan sertifikat hanya ikut bila ada fitur yang memerlukannya.
 */
function elips_access_filter_snapshot(array $data): array
{
    $user = elips_session_user();
    if (!$user || ($user['role'] ?? '') !== 'karyawan') return $data;

    $academic = ['courses', 'curriculum', 'schedule', 'certificates', 'analytics'];
    $roles = [];
    if (elips_can_view_any($user, array_merge($academic, ['users_peserta', 'payments']))) $roles[] = 'peserta';
    if (elips_can_view_any($user, array_merge($academic, ['users_peserta', 'users_tentor']))) $roles[] = 'instruktur';
    if (elips_can_view_any($user, ['users_karyawan'])) $roles[] = 'karyawan';

    $self = (int) $user['id'];
    $data['users'] = array_values(array_filter($data['users'], static function (array $u) use ($self, $roles): bool {
        return (int) $u['id'] === $self || in_array($u['role'], $roles, true);
    }));
    if (!elips_can($user, 'audit')) $data['auditLogs'] = [];
    if (!elips_can($user, 'users_peserta')) $data['notifications'] = [];
    if (!elips_can_view_any($user, ['certificates', 'certificate_pickups', 'users_peserta', 'analytics'])) {
        $data['certificates'] = [];
    }
    return $data;
}