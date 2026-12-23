<?php
// Direktori: partials/sidebar/admin.php
// Angka badge dihitung di server agar sudah benar saat halaman terbuka.
$__badges = ['registrationsNew' => 0, 'unpaidInvoices' => 0, 'resetRequests' => 0];
try {
    $__badges = array_merge($__badges, elips_badge_counts(elips_current_user()));
} catch (Throwable $e) {
    error_log('[ELIPS badge] ' . $e->getMessage());
}
// Mode "dash-glass": sidebar tetap, menu dikelompokkan dan bisa dibuka-tutup.
// Konvensi admin: halaman aktif wajib dash-glass + punya entry point (sidebar/flow). Redirect alias ditandai COMPAT-ONLY.
$__glass = strpos((string) ($page['body_class'] ?? ''), 'dash-glass') !== false;

// [file, ikon, label, kunci badge|null]
$__menu = [
    ['id' => 'pengguna', 'label' => 'Pengguna', 'icon' => 'people', 'items' => [
        ['users', 'people', 'Kelola Pengguna', ['registrationsNew', 'resetRequests']],
    ]],
    ['id' => 'akademik', 'label' => 'Akademik', 'icon' => 'mortarboard', 'items' => [
        ['courses', 'journal-bookmark', 'Kelola Kursus', null],
        ['academic', 'diagram-3', 'Kurikulum &amp; Kelas', null],
        ['schedule', 'calendar-week', 'Kalender &amp; Jadwal', null],
    ]],
    ['id' => 'keuangan', 'label' => 'Keuangan &amp; Sertifikat', 'icon' => 'wallet2', 'items' => [
        ['payments', 'cash-coin', 'Pembayaran', 'unpaidInvoices'],
        ['certificates', 'award', 'Sertifikat', null],
        ['certificate-pickups', 'journal-check', 'Riwayat Pengambilan', null],
    ]],
    ['id' => 'operasional', 'label' => 'Operasional', 'icon' => 'kanban', 'items' => [
        ['reports', 'file-earmark-bar-graph', 'Laporan', null],
        ['attendance-recap', 'calendar2-check', 'Rekap Absensi', null],
        ['shifts', 'clock-history', 'Shift Karyawan', null],
        ['letters', 'envelope-paper', 'Surat Menyurat', null],
    ]],
    ['id' => 'sistem', 'label' => 'Sistem', 'icon' => 'sliders', 'items' => [
        ['permissions', 'shield-lock', 'Hak Akses', null],
        ['audit', 'clock-history', 'Audit Trail', null],
        ['settings', 'gear', 'Pengaturan', null],
        ['grading-certificates', 'award', 'Nilai & Sertifikat', null],
        ['reset', 'arrow-counterclockwise', 'Reset', null],
    ]],
];
$__badgeMeta = [
    'resetRequests' => ['nav-badge-red', 'Permintaan reset sandi'],
    'registrationsNew' => ['nav-badge-red', 'Pendaftar siswa baru'],
    'unpaidInvoices' => ['nav-badge-yellow', 'Siswa aktif belum lunas'],
];
$__renderLink = function (array $it) use ($__badges, $__badgeMeta): void {
    [$file, $icon, $label, $badge] = $it;
    $path = 'admin/' . $file . '.php';
    ?>
        <a href="<?= url($path) ?>" class="dashboard-nav-link<?= nav_active($path) ?>">
            <i class="bi bi-<?= $icon ?>"></i>
            <span><?= $label ?></span>
<?php foreach ((array) $badge as $__key): [$cls, $title] = $__badgeMeta[$__key]; $n = (int) $__badges[$__key]; ?>
            <span class="nav-badge <?= $cls ?>" data-badge="<?= $__key ?>" data-count="<?= $n ?>"<?= $n > 0 ? '' : ' hidden' ?><?= $title !== '' ? ' title="' . $title . '"' : '' ?>><?= $n ?></span>
<?php endforeach; ?>
        </a>
<?php
};
?>
<aside class="dashboard-sidebar" id="dashboardSidebar">
<?php if ($__glass): ?>
    <a href="<?= url('admin/dashboard.php') ?>" class="dashboard-brand">
        <?= brand_icon('<i class="bi bi-mortarboard-fill"></i>', 30) ?>
        <span><?= e(brand_name()) ?></span>
    </a>
<?php endif; ?>
<?php $__sbUser = function_exists('elips_sidebar_user') ? elips_sidebar_user() : ['name' => 'Administrator', 'role' => 'Admin', 'position' => 'Administrator', 'initials' => 'AD']; ?>
    <div class="dashboard-sidebar-header">
        <div class="dashboard-user">
            <div class="dashboard-avatar" id="adminAvatar"><?= e($__sbUser['initials']) ?></div>
            <div class="dashboard-user-info">
                <div class="dashboard-user-name" id="adminSidebarName"><?= e($__sbUser['name']) ?></div>
                <div class="dashboard-user-role" id="adminSidebarRole"><?= e($__sbUser['role']) ?></div>
                <div class="dashboard-user-role dashboard-user-position" id="adminSidebarPosition"><?= e($__sbUser['position']) ?></div>
            </div>
        </div>
    </div>
    <nav class="dashboard-nav" aria-label="Menu admin">
<?php $__renderLink(['dashboard', 'speedometer2', 'Dashboard', null]); ?>
<?php $__renderLink(['analytics', 'bar-chart-line', 'Analitik', null]); ?>
<?php foreach ($__menu as $__g):
    $__hasActive = false;
    foreach ($__g['items'] as $__it) {
        if (nav_active('admin/' . $__it[0] . '.php') !== '') { $__hasActive = true; }
    }
    // Grup dengan satu menu tampil sebagai tautan biasa (tanpa akordeon).
    if (count($__g['items']) === 1) { $__renderLink($__g['items'][0]); continue; }
    if (!$__glass): foreach ($__g['items'] as $__it) { $__renderLink($__it); } continue; endif;
?>
        <div class="dashboard-nav-section<?= $__hasActive ? ' is-open has-active' : '' ?>" data-group="<?= $__g['id'] ?>">
            <button type="button" class="dashboard-nav-group" aria-expanded="<?= $__hasActive ? 'true' : 'false' ?>" aria-controls="dnav-<?= $__g['id'] ?>">
                <i class="bi bi-<?= $__g['icon'] ?> dng-icon"></i>
                <span class="dng-label"><?= $__g['label'] ?></span>
                <span class="dng-dot" hidden aria-label="Ada yang perlu ditindaklanjuti"></span>
                <i class="bi bi-chevron-down dng-chev"></i>
            </button>
            <div class="dashboard-nav-items" id="dnav-<?= $__g['id'] ?>">
                <div class="dashboard-nav-items-inner">
<?php foreach ($__g['items'] as $__it) { $__renderLink($__it); } ?>
                </div>
            </div>
        </div>
<?php endforeach; ?>
    </nav>
<?php if ($__glass): ?>
    <div class="dashboard-sidebar-foot">
        <a href="<?= url('admin/profile.php') ?>" class="dashboard-nav-link<?= nav_active('admin/profile.php') ?>"><i class="bi bi-person-circle"></i><span>Profil</span></a>
        <a href="<?= url('index.php') ?>" class="dashboard-nav-link dashboard-nav-logout" data-logout><i class="bi bi-box-arrow-right"></i><span>Keluar</span></a>
    </div>
<?php endif; ?>
</aside>
<script src="<?= asset('js/admin-badges.js') ?>" defer></script>
<?php if ($__glass): ?>
<script src="<?= asset('js/dashboard-nav.js') ?>" defer></script>
<?php endif; ?>

<!-- Ikon pemberitahuan mengambang: siswa baru, bukti bayar, verifikasi sertifikat -->
<link rel="stylesheet" href="<?= asset('css/alerts-fab.css') ?>">
<div class="af-root" id="alertFab">
    <div class="af-panel" role="dialog" aria-label="Pemberitahuan admin" hidden>
        <div class="af-head">
            <div><h2>Perlu tindakan</h2><span class="af-sub">Memuat…</span></div>
            <button type="button" class="af-close" aria-label="Tutup pemberitahuan"><i class="bi bi-x-lg"></i></button>
        </div>
        <div class="af-body"></div>
    </div>
    <button type="button" class="af-btn" aria-label="Pemberitahuan" aria-expanded="false"><i class="bi bi-bell-fill"></i><span class="af-badge" hidden>0</span></button>
</div>
<script src="<?= asset('js/alerts-fab.js') ?>" defer></script>