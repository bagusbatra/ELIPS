<?php
/* Direktori: partials/sidebar/employee-keuangan.php */
$__glass = strpos((string) ($page['body_class'] ?? ''), 'dash-glass') !== false;
$__badges = ['unpaidInvoices' => 0];
try {
    $__badges = array_merge($__badges, elips_badge_counts(elips_current_user()));
} catch (Throwable $e) {
    error_log('[ELIPS badge] ' . $e->getMessage());
}
$__unpaid = (int) ($__badges['unpaidInvoices'] ?? 0);
?>
<?php $__sbUser = function_exists('elips_sidebar_user') ? elips_sidebar_user() : ['name' => 'Karyawan', 'role' => 'Karyawan', 'position' => 'Keuangan', 'initials' => 'KK']; ?>
<aside class="dashboard-sidebar" id="dashboardSidebar">
<?php if ($__glass): ?>
    <a href="<?= url('employee/shared/dashboard.php') ?>" class="dashboard-brand">
        <?= brand_icon('<i class="bi bi-mortarboard-fill"></i>', 30) ?>
        <span><?= e(brand_name()) ?></span>
    </a>
<?php endif; ?>
    <div class="dashboard-sidebar-header">
        <div class="dashboard-user">
            <div class="dashboard-avatar" id="employeeAvatar"><?= e($__sbUser['initials']) ?></div>
            <div class="dashboard-user-info">
                <div class="dashboard-user-name" id="employeeSidebarName"><?= e($__sbUser['name']) ?></div>
                <div class="dashboard-user-role" id="employeeRoleLabel"><?= e($__sbUser['role']) ?></div>
                <div class="dashboard-user-role dashboard-user-position" id="employeeDivision"><?= e($__sbUser['position']) ?></div>
            </div>
        </div>
    </div>
    <nav class="dashboard-nav" aria-label="Menu keuangan">
        <a href="<?= url('employee/shared/dashboard.php') ?>" class="dashboard-nav-link<?= nav_active('employee/shared/dashboard.php') ?>"><i class="bi bi-speedometer2"></i><span>Dashboard</span></a>
        <a href="<?= url('employee/shared/attendance.php') ?>" class="dashboard-nav-link<?= nav_active('employee/shared/attendance.php') ?>"><i class="bi bi-camera"></i><span>Absensi</span></a>
        <a href="<?= url('employee/keuangan/payments.php') ?>" class="dashboard-nav-link<?= nav_active('employee/keuangan/payments.php') ?>">
            <i class="bi bi-receipt"></i><span>Pembayaran</span>
            <span class="nav-badge nav-badge-amber" data-badge="unpaidInvoices" title="Siswa aktif belum lunas"<?= $__unpaid > 0 ? '' : ' hidden' ?>><?= $__unpaid ?></span>
        </a>
        <a href="<?= url('employee/keuangan/reports.php') ?>" class="dashboard-nav-link<?= nav_active('employee/keuangan/reports.php') ?>"><i class="bi bi-bar-chart-line"></i><span>Laporan</span></a>
    </nav>
<?php if ($__glass): ?>
    <div class="dashboard-sidebar-foot">
        <a href="<?= url('index.php') ?>" class="dashboard-nav-link dashboard-nav-logout" data-logout><i class="bi bi-box-arrow-right"></i><span>Keluar</span></a>
    </div>
<?php endif; ?>
</aside>
<script src="<?= asset('js/admin-badges.js') ?>" defer></script>
<?php if ($__glass): ?>
<script src="<?= asset('js/dashboard-nav.js') ?>" defer></script>
<?php endif; ?>