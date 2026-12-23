<?php
// Direktori: partials/head.php
/** <head> bersama. Kunci $page: title, description, css[], head_extra (HTML), noindex. */
$title = $page['title'] ?? 'ELIPS LMS';
// Pop up "Pasang ELIPS di layar utama" hanya untuk dashboard admin dan karyawan.
// Role sudah dijaga oleh 'roles' pada masing-masing halaman.
$pwaInstall = in_array(current_path(), ['admin/dashboard.php', 'employee/shared/dashboard.php'], true);
// Karyawan: kirim hak akses ke browser untuk assets/js/access.js.
$accessClient = null;
if (in_array('karyawan', (array) ($page['roles'] ?? []), true) && function_exists('elips_current_user')) {
    $u = elips_current_user();
    if (is_array($u) && ($u['role'] ?? '') === 'karyawan') {
        $accessClient = elips_access_for_client($u);
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= e($title) ?></title>
<?php if (!empty($page['description'])): ?>
    <meta name="description" content="<?= e($page['description']) ?>">
<?php endif; ?>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="<?= asset('css/style.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/badges.css') ?>">
<?php foreach (($page['css'] ?? []) as $css): ?>
    <link rel="stylesheet" href="<?= asset('css/' . $css . '.css') ?>">
<?php endforeach; ?>
    <link rel="stylesheet" href="<?= asset('css/glass.css') ?>">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
<?= $page['head_extra'] ?? '' ?>

    <link rel="manifest" href="<?= url('manifest.webmanifest') ?>">
    <meta name="theme-color" content="#e98c1e">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
    <meta name="apple-mobile-web-app-title" content="ELIPS">
    <link rel="icon" type="image/png" sizes="32x32" href="<?= asset('icons/favicon-32.png') ?>">
    <link rel="apple-touch-icon" href="<?= asset('icons/apple-touch-icon.png') ?>">
    <script>window.ELIPS_BASE = <?= json_encode(BASE_URL) ?>; window.ELIPS_PWA_INSTALL = <?= json_encode($pwaInstall) ?>;</script>
<?php if ($accessClient !== null): ?>
    <script>window.ELIPS_ACCESS = <?= json_encode((object) $accessClient) ?>; window.ELIPS_PAGE_KEY = <?= json_encode((string) ($page['page_script'] ?? '')) ?>; window.ELIPS_PAGE_GRANTED = true;</script>
<?php endif; ?>
    <script src="<?= asset('js/pwa.js') ?>" defer></script>
</head>
<body<?= !empty($page['body_class']) ? ' class="' . e($page['body_class']) . '"' : '' ?>>