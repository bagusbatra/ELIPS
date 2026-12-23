<?php /* Direktori: partials/navbar/employee-marketing.php */ ?><header class="navbar">
    <div class="container nav-container">
        <div class="nav-brand">
            <?= brand_icon('<i class="bi bi-mortarboard-fill brand-icon"></i>') ?>
            <span class="brand-text"><?= e(brand_name()) ?></span>
        </div>
        <nav class="nav-menu" id="navMenu">
            <a href="<?= url('') ?>" class="nav-link<?= nav_active('') ?>">Beranda</a>
            <a href="<?= url('employee/shared/dashboard') ?>" class="nav-link<?= nav_active('employee/shared/dashboard') ?>">Dashboard</a>
            <a href="<?= url('employee/marketing/campaigns') ?>" class="nav-link<?= nav_active('employee/marketing/campaigns') ?>">Campaigns</a>
            <a href="<?= url('employee/marketing/tasks') ?>" class="nav-link<?= nav_active('employee/marketing/tasks') ?>">Task</a>
            <a href="<?= url('employee/marketing/clients') ?>" class="nav-link<?= nav_active('employee/marketing/clients') ?>">Clients</a>
            <a href="<?= url('employee/marketing/reports') ?>" class="nav-link<?= nav_active('employee/marketing/reports') ?>">Report</a>
        </nav>
        <div class="nav-actions">
            <span class="nav-link" style="display: inline-flex; align-items: center; gap: 0.5rem;">
                <i class="bi bi-person-badge"></i>
                <span class="dashboard-user-name" id="employeeName">Karyawan</span>
            </span>
            <a href="<?= url('') ?>" class="btn btn-outline" data-logout>Keluar</a>
        </div>
        <button class="nav-toggle" id="navToggle" aria-label="Buka menu">
            <i class="bi bi-list"></i>
        </button>
    </div>
</header>