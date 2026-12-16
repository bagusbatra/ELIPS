<?php
/* Direktori: partials/sidebar/employee-operasional.php */
$__glass = strpos((string) ($page['body_class'] ?? ''), 'dash-glass') !== false;
$__badges = ['registrationsNew' => 0, 'unpaidInvoices' => 0, 'resetRequests' => 0];
try {
    $__badges = array_merge($__badges, elips_badge_counts(elips_current_user()));
} catch (Throwable $e) {
    error_log('[ELIPS badge] ' . $e->getMessage());
}
$__menu = [
    ['id' => 'pengguna', 'label' => 'Pengguna', 'icon' => 'people', 'items' => [
        ['users.php', 'people', 'Kelola Pengguna', ['registrationsNew', 'resetRequests']],
    ]],
    ['id' => 'akademik', 'label' => 'Akademik', 'icon' => 'mortarboard', 'items' => [
        ['kursus.php', 'journal-bookmark', 'Kelola Kursus', null],
        ['akademik.php', 'diagram-3', 'Kurikulum &amp; Kelas', null],
        ['jadwal.php', 'calendar-week', 'Kalender &amp; Jadwal', null],
    ]],
    ['id' => 'sertifikat', 'label' => 'Sertifikat', 'icon' => 'award', 'items' => [
        ['penerbitan-sertifikat.php', 'award', 'Sertifikat', null],
    ]],
    ['id' => 'operasional', 'label' => 'Operasional', 'icon' => 'kanban', 'items' => [
        ['reports.php', 'file-earmark-bar-graph', 'Laporan', null],
        ['attendance-recap.php', 'calendar2-check', 'Rekap Absensi', null],
        ['shifts.php', 'clock-history', 'Shift Karyawan', null],
        ['letters.php', 'envelope-paper', 'Surat Menyurat', null],
    ]],
    ['id' => 'sistem', 'label' => 'Sistem', 'icon' => 'sliders', 'items' => [
        ['audit.php', 'clock-history', 'Audit Trail', null],
        ['settings.php', 'gear', 'Pengaturan', null],
        ['grading-certificates.php', 'patch-check', 'Nilai &amp; Sertifikat', null],
    ]],
];
$__badgeMeta = [
    'registrationsNew' => ['nav-badge-red', 'Pendaftar baru'],
    'resetRequests' => ['nav-badge-red', 'Permintaan reset sandi'],
    'unpaidInvoices' => ['nav-badge-amber', 'Tagihan belum lunas'],
];
$__renderLink = function (string $file, string $icon, string $label, $badgeKey = null) use ($__badges, $__badgeMeta): void {
    $path = 'employee/operasional/' . $file;
    $keys = $badgeKey === null ? [] : (is_array($badgeKey) ? $badgeKey : [$badgeKey]);
    ?>
        <a href="<?= url($path) ?>" class="dashboard-nav-link<?= nav_active($path) ?>">
            <i class="bi bi-<?= $icon ?>"></i>
            <span><?= $label ?></span>
<?php foreach ($keys as $k):
        $n = (int) ($__badges[$k] ?? 0);
        $meta = $__badgeMeta[$k] ?? ['nav-badge-red', 'Perlu ditindaklanjuti']; ?>
            <span class="nav-badge <?= $meta[0] ?>" data-badge="<?= $k ?>" title="<?= e($meta[1]) ?>"<?= $n > 0 ? '' : ' hidden' ?>><?= $n ?></span>
<?php endforeach; ?>
        </a>
<?php };
$__groupBadge = function (array $items) use ($__badges): int {
    $sum = 0;
    foreach ($items as $it) {
        $key = $it[3] ?? null;
        $keys = $key === null ? [] : (is_array($key) ? $key : [$key]);
        foreach ($keys as $k) { $sum += (int) ($__badges[$k] ?? 0); }
    }
    return $sum;
};
?>
<aside class="dashboard-sidebar" id="dashboardSidebar">
<?php if ($__glass): ?>
    <a href="<?= url('employee/shared/dashboard.php') ?>" class="dashboard-brand">
        <?= brand_icon('<i class="bi bi-mortarboard-fill"></i>', 30) ?>
        <span><?= e(brand_name()) ?></span>
    </a>
<?php endif; ?>
<?php $__sbUser = function_exists('elips_sidebar_user') ? elips_sidebar_user() : ['name' => 'Karyawan', 'role' => 'Karyawan', 'position' => 'Operasional', 'initials' => 'OP']; ?>
    <div class="dashboard-sidebar-header">
        <div class="dashboard-user">
            <div class="dashboard-avatar" id="employeeAvatar"><?= e($__sbUser['initials']) ?></div>
            <div class="dashboard-user-info">
                <div class="dashboard-user-name" id="employeeSidebarName"><?= e($__sbUser['name']) ?></div>
                <div class="dashboard-user-role dashboard-user-position" id="employeeDivision"><?= e($__sbUser['position']) ?></div>
            </div>
        </div>
    </div>
    <nav class="dashboard-nav" aria-label="Menu operasional">
        <a href="<?= url('employee/shared/dashboard.php') ?>" class="dashboard-nav-link<?= nav_active('employee/shared/dashboard.php') ?>"><i class="bi bi-speedometer2"></i><span>Dashboard</span></a>
        <a href="<?= url('employee/shared/attendance.php') ?>" class="dashboard-nav-link<?= nav_active('employee/shared/attendance.php') ?>"><i class="bi bi-camera"></i><span>Absensi</span></a>
<?php foreach ($__menu as $__g):
    $__hasActive = false;
    foreach ($__g['items'] as $__it) { if (nav_active('employee/operasional/' . $__it[0]) !== '') { $__hasActive = true; } }
    $__gCount = $__groupBadge($__g['items']);
    if (count($__g['items']) === 1) { $__renderLink($__g['items'][0][0], $__g['items'][0][1], $__g['items'][0][2], $__g['items'][0][3] ?? null); continue; }
    if (!$__glass): foreach ($__g['items'] as $__it) { $__renderLink($__it[0], $__it[1], $__it[2], $__it[3] ?? null); } continue; endif; ?>
        <div class="dashboard-nav-section<?= $__hasActive ? ' is-open has-active' : '' ?>" data-group="<?= $__g['id'] ?>">
            <button type="button" class="dashboard-nav-group" aria-expanded="<?= $__hasActive ? 'true' : 'false' ?>" aria-controls="dnav-<?= $__g['id'] ?>">
                <i class="bi bi-<?= $__g['icon'] ?> dng-icon"></i>
                <span class="dng-label"><?= $__g['label'] ?></span>
                <span class="dng-dot"<?= $__gCount > 0 ? '' : ' hidden' ?> aria-label="Ada yang perlu ditindaklanjuti"></span>
                <i class="bi bi-chevron-down dng-chev"></i>
            </button>
            <div class="dashboard-nav-items" id="dnav-<?= $__g['id'] ?>">
                <div class="dashboard-nav-items-inner">
<?php foreach ($__g['items'] as $__it) { $__renderLink($__it[0], $__it[1], $__it[2], $__it[3] ?? null); } ?>
                </div>
            </div>
        </div>
<?php endforeach; ?>
    </nav>
<?php if ($__glass): ?>
    <div class="dashboard-sidebar-foot">
        <a href="<?= url('employee/operasional/profile.php') ?>" class="dashboard-nav-link<?= nav_active('employee/operasional/profile.php') ?>"><i class="bi bi-person-circle"></i><span>Profil</span></a>
        <a href="<?= url('index.php') ?>" class="dashboard-nav-link dashboard-nav-logout" data-logout><i class="bi bi-box-arrow-right"></i><span>Keluar</span></a>
    </div>
<?php endif; ?>
</aside>
<?php if ($__glass): ?>
<script src="<?= asset('js/dashboard-nav.js') ?>" defer></script>
<?php endif; ?>