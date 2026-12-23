<?php /* Direktori: partials/navbar/employee-shared.php */ ?><header class="navbar">
    <div class="container nav-container">
        <div class="nav-brand">
            <?= brand_icon('<i class="bi bi-mortarboard-fill brand-icon"></i>') ?>
            <span class="brand-text"><?= e(brand_name()) ?></span>
        </div>
        <nav class="nav-menu" id="navMenu">
            <a href="<?= url('') ?>" class="nav-link<?= nav_active('') ?>">Beranda</a>
            <a href="<?= url('employee/shared/attendance') ?>" class="nav-link<?= nav_active('employee/shared/attendance') ?>">Absensi</a>
            <a href="<?= url('employee/shared/attendance') ?>#attendanceHistorySection" class="nav-link">Riwayat Absensi</a>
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