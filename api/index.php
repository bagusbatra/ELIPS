<?php
// Direktori: api/index.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - front controller API
// Semua permintaan: JSON { action, payload } atau GET ?action=...
// ============================================================

require __DIR__ . '/db.php';
require __DIR__ . '/helpers.php';
require __DIR__ . '/snapshot.php';
require __DIR__ . '/actions.php';
require __DIR__ . '/self_service.php';
require __DIR__ . '/user_activity.php';
require __DIR__ . '/alerts.php';
require __DIR__ . '/admin_shortcuts.php';
require __DIR__ . '/data_list.php';

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = isset($_GET['action']) ? (string) $_GET['action'] : '';
$payload = [];

if ($method === 'POST') {
    $body = elips_request_body();
    if (isset($body['action'])) {
        $action = (string) $body['action'];
    }
    if (isset($body['payload']) && is_array($body['payload'])) {
        $payload = $body['payload'];
    } elseif ($body && !isset($body['action'])) {
        $payload = $body;
    }
}

try {
    if ($action === 'bootstrap' || $action === 'ping') {
        elips_json_response([
            'ok' => true,
            'message' => '',
            'data' => null,
            'authenticated' => elips_session_user() !== null,
            'session' => elips_session_payload(),
            'collections' => elips_snapshot(),
        ]);
    }

    // Angka badge sidebar: ringan, tanpa snapshot.
    if ($action === 'badges') {
        elips_json_response([
            'ok' => true,
            'message' => '',
            'data' => elips_badge_counts(elips_session_user()),
        ]);
    }

    // Pemberitahuan ikon mengambang (admin): siswa baru, bukti bayar, sertifikat.
    if ($action === 'alerts') {
        elips_json_response([
            'ok' => true,
            'message' => '',
            'data' => elips_admin_alerts(elips_session_user()),
        ]);
    }

    // Hak akses karyawan: berlaku untuk semua aksi di bawah ini, termasuk berkas.
    elips_access_gate($action, $payload);

    // Bukti pembayaran: berkas, bukan JSON.
    if ($action === 'tutor.document') {
        elips_tutor_document_send((int) ($_GET['id'] ?? 0));
    }
    if ($action === 'certificate.file') {
        elips_certificate_file_send((int) ($_GET['id'] ?? 0), (string) ($_GET['format'] ?? 'pdf'), (string) ($_GET['side'] ?? 'front'));
    }
    if ($action === 'certificate.pickup_photo') {
        elips_certificate_pickup_photo_send((int) ($_GET['id'] ?? 0));
    }
    if ($action === 'payment.proof') {
        elips_payment_proof_send((int) ($_GET['id'] ?? 0));
    }

    elips_sync_class_status();
    $result = elips_self_service_dispatch($action, $payload)
        ?? elips_user_activity_dispatch($action, $payload)
        ?? elips_dispatch($action, $payload);
    // Aksi baca-saja / publik / keuangan tidak perlu snapshot penuh
    // (data pembayaran & biodata sengaja tidak ikut snapshot).
    $noSnapshot = [
        'course.classes', 'course.register', 'course.registration.list',
        'activation.info', 'password.forgot', 'password.requests', 'password.reset.issue',
        'password.request.dismiss', 'password.reset.info', 'password.reset.complete',
        'payment.mine', 'payment.submit', 'payment.invoices', 'payment.invoice', 'payment.record',
        'tutor.sendActivation', 'tutor.profile', 'tutor.activationInfo', 'tutor.document.upload',
        'tutor.document.remove', 'tutor.activationComplete',
        'employee.sendActivation', 'employee.activationInfo', 'employee.activationComplete',
        'cert.queue', 'cert.registry', 'cert.issue', 'cert.mine', 'cert.verify', 'cert.pickup.lookup', 'cert.pickup.confirm', 'cert.pickup.history', 'permission.get', 'permission.save',
        'payment.markPaid', 'payment.verify', 'payment.void', 'payment.setNumber', 'payment.settings.get', 'payment.settings.save',
        'payment.summary', 'payment.target.save', 'report.daily', 'report.log', 'report.table', 'shift.board', 'shift.copy', 'attendance.board', 'letter.stats', 'letter.certificates', 'letter.list',
        'settings.general.get', 'settings.general.save', 'settings.logo', 'settings.home.get', 'settings.home.upload', 'settings.home.save',
        'settings.branches','settings.certificate.get','settings.certificate.save','settings.certificate.preview',
        'audit.list', 'audit.clear', 'data.list', 'public.list', 'user.activity', 'account.password', 'system.resetPreview', 'request.leave.list', 'request.leave.create', 'request.leave.cancel',
        'request.overtime.list', 'request.overtime.create', 'request.overtime.cancel',
        'dashboard.shortcuts', 'dashboard.sessionStudents',
    ];
    // Portal tentor (tp.*) dan halaman publikasi (cp.*) memuat datanya sendiri per halaman, tanpa snapshot.
    if ($result['ok'] && !in_array($action, $noSnapshot, true) && strpos($action, 'tp.') !== 0 && strpos($action, 'cp.') !== 0) {
        // Setiap perubahan mengembalikan snapshot terbaru sehingga cache
        // client selalu identik dengan database.
        $result['snapshot'] = elips_snapshot();
    }
    $result['session'] = elips_session_payload();
    elips_json_response($result);
} catch (ElipsError $e) {
    elips_json_response([
        'ok' => false,
        'message' => $e->getMessage(),
        'data' => null,
        'session' => elips_session_payload(),
    ]);
} catch (Throwable $e) {
    error_log('[ELIPS] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    elips_json_response([
        'ok' => false,
        'message' => 'Terjadi kesalahan pada server. Periksa koneksi database.',
        'data' => null,
        'session' => elips_session_payload(),
    ]);
}