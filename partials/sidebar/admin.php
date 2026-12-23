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
// Sidebar ini juga dipakai karyawan: menu mengikuti Hak Akses divisinya.
$__me = function_exists('elips_current_user') ? elips_current_user() : null;
$__staff = is_array($__me) && ($__me['role'] ?? '') === 'karyawan';
$__home = $__staff ? 'employee/shared/dashboard.php' : 'admin/dashboard.php';
$__glass = strpos((string) ($page['body_class'] ?? ''), 'dash-glass') !== false;

// [path, ikon, label, kunci badge|null, fitur yang dibutuhkan karyawan] — tanpa fitur = khusus admin.
$__menu = [
    ['id' => 'pengguna', 'label' => 'Pengguna', 'icon' => 'people', 'items' => [
        ['admin/users.php', 'people', 'Kelola Pengguna', ['registrationsNew', 'resetRequests'], ['users_peserta', 'users_tentor', 'users_karyawan']],
    ]],
    ['id' => 'akademik', 'label' => 'Akademik', 'icon' => 'mortarboard', 'items' => [
        ['admin/courses.php', 'journal-bookmark', 'Kelola Kursus', null, ['courses']],
        ['admin/academic.php', 'diagram-3', 'Kurikulum &amp; Kelas', null, ['curriculum']],
        ['admin/schedule.php', 'calendar-week', 'Kalender &amp; Jadwal', null, ['schedule']],
    ]],
    ['id' => 'keuangan', 'label' => 'Keuangan &amp; Sertifikat', 'icon' => 'wallet2', 'items' => [
        ['admin/payments.php', 'cash-coin', 'Pembayaran', 'unpaidInvoices', ['payments']],
        ['admin/certificates.php', 'award', 'Sertifikat', null, ['certificates']],
        ['admin/certificate-pickups.php', 'journal-check', 'Riwayat Pengambilan', null, ['certificate_pickups']],
    ]],
    ['id' => 'operasional', 'label' => 'Operasional', 'icon' => 'kanban', 'items' => [
        ['admin/reports.php', 'file-earmark-bar-graph', 'Laporan', null, ['reports']],
        ['admin/attendance-recap.php', 'calendar2-check', 'Rekap Absensi', null, ['attendance_recap']],
        ['admin/shifts.php', 'clock-history', 'Shift Karyawan', null, ['shifts']],
        ['admin/letters.php', 'envelope-paper', 'Surat Menyurat', null, ['letters']],
    ]],
    ['id' => 'sistem', 'label' => 'Sistem', 'icon' => 'sliders', 'items' => [
        ['admin/permissions.php', 'shield-lock', 'Hak Akses', null],
        ['admin/audit.php', 'clock-history', 'Audit Trail', null, ['audit']],
        ['admin/settings.php', 'gear', 'Pengaturan', null, ['settings_general', 'settings_branches']],
        ['admin/grading-certificates.php', 'award', 'Nilai &amp; Sertifikat', null, ['predicates', 'certificate_rules']],
        ['admin/reset.php', 'arrow-counterclockwise', 'Reset', null],
    ]],
];
$__top = [['admin/dashboard.php', 'speedometer2', 'Dashboard', null], ['admin/analytics.php', 'bar-chart-line', 'Analitik', null, ['analytics']]];
if ($__staff) {
    // Menu yang hanya ada pada karyawan.
    $__top = [
        [$__home, 'speedometer2', 'Dashboard', null, []],
        ['employee/shared/attendance.php', 'camera', 'Absensi Saya', null, []],
        ['admin/analytics.php', 'bar-chart-line', 'Analitik', null, ['analytics']],
    ];
    $__menu[2]['items'][] = ['employee/keuangan/reports.php', 'bar-chart-line', 'Laporan Keuangan', null, ['finance_report']];
    array_splice($__menu, 4, 0, [['id' => 'marketing', 'label' => 'Marketing', 'icon' => 'megaphone', 'items' => [
        ['employee/marketing/campaigns.php', 'megaphone', 'Campaign', null, ['marketing_campaigns']],
        ['employee/marketing/tasks.php', 'check2-square', 'Tugas', null, ['marketing_tasks']],
        ['employee/marketing/clients.php', 'people', 'Klien &amp; Lead', null, ['marketing_clients']],
        ['employee/marketing/reports.php', 'file-earmark-bar-graph', 'Laporan Marketing', null, ['marketing_reports']],
    ]]]);
    $__allowed = static function (array $it) use ($__me): bool {
        // [] = selalu tersedia; tanpa daftar fitur = khusus admin.
        return isset($it[4]) && ($it[4] === [] || elips_can_view_any($__me, $it[4]));
    };
    $__top = array_values(array_filter($__top, $__allowed));
    foreach ($__menu as $__i => $__g) {
        $__menu[$__i]['items'] = array_values(array_filter($__g['items'], $__allowed));
    }
    $__menu = array_values(array_filter($__menu, static fn (array $g): bool => $g['items'] !== []));
}
$__badgeMeta = [
    'resetRequests' => ['nav-badge-red', 'Permintaan reset sandi'],
    'registrationsNew' => ['nav-badge-red', 'Pendaftar siswa baru'],
    'unpaidInvoices' => ['nav-badge-yellow', 'Siswa aktif belum lunas'],
];
$__renderLink = function (array $it) use ($__badges, $__badgeMeta): void {
    [$path, $icon, $label, $badge] = $it;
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
    <a href="<?= url($__home) ?>" class="dashboard-brand">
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
    <nav class="dashboard-nav" aria-label="Menu <?= $__staff ? 'karyawan' : 'admin' ?>">
<?php foreach ($__top as $__it) { $__renderLink($__it); } ?>
<?php foreach ($__menu as $__g):
    $__hasActive = false;
    foreach ($__g['items'] as $__it) {
        if (nav_active($__it[0]) !== '') { $__hasActive = true; }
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
<?php if (!$__staff || elips_can_view_any($__me, ['users_peserta', 'payments', 'certificates'])): ?>

<!-- Ikon pemberitahuan mengambang: siswa baru, bukti bayar, verifikasi sertifikat -->
<link rel="stylesheet" href="<?= asset('css/alerts-fab.css') ?>">
<div class="af-root" id="alertFab">
    <div class="af-panel" role="dialog" aria-label="Pemberitahuan" hidden>
        <div class="af-head">
            <div><h2>Perlu tindakan</h2><span class="af-sub">Memuat…</span></div>
            <button type="button" class="af-close" aria-label="Tutup pemberitahuan"><i class="bi bi-x-lg"></i></button>
        </div>
        <div class="af-body"></div>
    </div>
    <button type="button" class="af-btn" aria-label="Pemberitahuan" aria-expanded="false"><i class="bi bi-bell-fill"></i><span class="af-badge" hidden>0</span></button>
</div>
<script src="<?= asset('js/alerts-fab.js') ?>" defer></script>
<?php endif; ?>