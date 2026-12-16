<?php
/* Direktori: partials/sidebar/employee-marketing.php */
$__glass = strpos((string) ($page['body_class'] ?? ''), 'dash-glass') !== false;
?>
<?php $__sbUser = function_exists('elips_sidebar_user') ? elips_sidebar_user() : ['name' => 'Karyawan', 'role' => 'Karyawan', 'position' => 'Marketing', 'initials' => 'KM']; ?>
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
    <nav class="dashboard-nav" aria-label="Menu marketing">
        <a href="<?= url('employee/shared/dashboard.php') ?>" class="dashboard-nav-link<?= nav_active('employee/shared/dashboard.php') ?>">
            <i class="bi bi-speedometer2"></i>
            <span>Dashboard</span>
        </a>
        <a href="<?= url('employee/shared/attendance.php') ?>" class="dashboard-nav-link<?= nav_active('employee/shared/attendance.php') ?>">
            <i class="bi bi-camera"></i>
            <span>Absensi</span>
        </a>
        <a href="<?= url('employee/marketing/campaigns.php') ?>" class="dashboard-nav-link<?= nav_active('employee/marketing/campaigns.php') ?>">
            <i class="bi bi-megaphone"></i>
            <span>Campaigns</span>
        </a>
        <a href="<?= url('employee/marketing/tasks.php') ?>" class="dashboard-nav-link<?= nav_active('employee/marketing/tasks.php') ?>">
            <i class="bi bi-check2-square"></i>
            <span>Task</span>
        </a>
        <a href="<?= url('employee/marketing/clients.php') ?>" class="dashboard-nav-link<?= nav_active('employee/marketing/clients.php') ?>">
            <i class="bi bi-people"></i>
            <span>Clients</span>
        </a>
        <a href="<?= url('employee/marketing/reports.php') ?>" class="dashboard-nav-link<?= nav_active('employee/marketing/reports.php') ?>">
            <i class="bi bi-file-earmark-bar-graph"></i>
            <span>Report</span>
        </a>
        <a href="<?= url('employee/shared/dashboard.php') ?>#marketingArea" class="dashboard-nav-link">
            <i class="bi bi-funnel"></i>
            <span>Lead Marketing</span>
        </a>
    </nav>
<?php if ($__glass): ?>
    <div class="dashboard-sidebar-foot">
        <a href="<?= url('index.php') ?>" class="dashboard-nav-link dashboard-nav-logout" data-logout><i class="bi bi-box-arrow-right"></i><span>Keluar</span></a>
    </div>
<?php endif; ?>
</aside>
<?php if ($__glass): ?>
<script src="<?= asset('js/dashboard-nav.js') ?>" defer></script>
<?php endif; ?>