<?php
/* Direktori: partials/sidebar/employee-operasional.php */
$__glass = strpos((string) ($page['body_class'] ?? ''), 'dash-glass') !== false;
$__menu = [
    ['id' => 'pengguna', 'label' => 'Pengguna', 'icon' => 'people', 'items' => [
        ['users.php', 'people', 'Kelola Pengguna'],
    ]],
    ['id' => 'akademik', 'label' => 'Akademik', 'icon' => 'mortarboard', 'items' => [
        ['kursus.php', 'journal-bookmark', 'Kelola Kursus'],
        ['akademik.php', 'diagram-3', 'Kurikulum &amp; Kelas'],
        ['jadwal.php', 'calendar-week', 'Kalender &amp; Jadwal'],
    ]],
    ['id' => 'sertifikat', 'label' => 'Sertifikat', 'icon' => 'award', 'items' => [
        ['penerbitan-sertifikat.php', 'award', 'Sertifikat'],
    ]],
    ['id' => 'operasional', 'label' => 'Operasional', 'icon' => 'kanban', 'items' => [
        ['reports.php', 'file-earmark-bar-graph', 'Laporan'],
        ['attendance-recap.php', 'calendar2-check', 'Rekap Absensi'],
        ['shifts.php', 'clock-history', 'Shift Karyawan'],
        ['letters.php', 'envelope-paper', 'Surat Menyurat'],
    ]],
    ['id' => 'sistem', 'label' => 'Sistem', 'icon' => 'sliders', 'items' => [
        ['audit.php', 'clock-history', 'Audit Trail'],
        ['settings.php', 'gear', 'Pengaturan'],
        ['grading-certificates.php', 'patch-check', 'Nilai &amp; Sertifikat'],
    ]],
];
$__renderLink = function (string $file, string $icon, string $label): void {
    $path = 'employee/operasional/' . $file;
    ?>
        <a href="<?= url($path) ?>" class="dashboard-nav-link<?= nav_active($path) ?>">
            <i class="bi bi-<?= $icon ?>"></i>
            <span><?= $label ?></span>
        </a>
<?php }; ?>
<aside class="dashboard-sidebar" id="dashboardSidebar">
<?php if ($__glass): ?>
    <a href="<?= url('employee/shared/dashboard.php') ?>" class="dashboard-brand">
        <?= brand_icon('<i class="bi bi-mortarboard-fill"></i>', 30) ?>
        <span><?= e(brand_name()) ?></span>
    </a>
<?php endif; ?>
    <div class="dashboard-sidebar-header">
        <div class="dashboard-user">
            <div class="dashboard-avatar" id="employeeAvatar">OP</div>
            <div class="dashboard-user-info">
                <div class="dashboard-user-name" id="employeeSidebarName">Karyawan</div>
                <div class="dashboard-user-role" id="employeeDivision">Operasional</div>
            </div>
        </div>
    </div>
    <nav class="dashboard-nav" aria-label="Menu operasional">
        <a href="<?= url('employee/shared/dashboard.php') ?>" class="dashboard-nav-link<?= nav_active('employee/shared/dashboard.php') ?>"><i class="bi bi-speedometer2"></i><span>Dashboard</span></a>
        <a href="<?= url('employee/shared/attendance.php') ?>" class="dashboard-nav-link<?= nav_active('employee/shared/attendance.php') ?>"><i class="bi bi-camera"></i><span>Absensi</span></a>
<?php foreach ($__menu as $__g):
    $__hasActive = false;
    foreach ($__g['items'] as $__it) { if (nav_active('employee/operasional/' . $__it[0]) !== '') { $__hasActive = true; } }
    if (count($__g['items']) === 1) { $__renderLink($__g['items'][0][0], $__g['items'][0][1], $__g['items'][0][2]); continue; }
    if (!$__glass): foreach ($__g['items'] as $__it) { $__renderLink($__it[0], $__it[1], $__it[2]); } continue; endif; ?>
        <div class="dashboard-nav-section<?= $__hasActive ? ' is-open has-active' : '' ?>" data-group="<?= $__g['id'] ?>">
            <button type="button" class="dashboard-nav-group" aria-expanded="<?= $__hasActive ? 'true' : 'false' ?>" aria-controls="dnav-<?= $__g['id'] ?>">
                <i class="bi bi-<?= $__g['icon'] ?> dng-icon"></i>
                <span class="dng-label"><?= $__g['label'] ?></span>
                <span class="dng-dot" hidden aria-label="Ada yang perlu ditindaklanjuti"></span>
                <i class="bi bi-chevron-down dng-chev"></i>
            </button>
            <div class="dashboard-nav-items" id="dnav-<?= $__g['id'] ?>">
                <div class="dashboard-nav-items-inner">
<?php foreach ($__g['items'] as $__it) { $__renderLink($__it[0], $__it[1], $__it[2]); } ?>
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