<?php /* Direktori: partials/navbar/employee-operasional.php */ ?><header class="navbar">
    <div class="container nav-container">
        <div class="nav-brand"><?= brand_icon('<i class="bi bi-mortarboard-fill brand-icon"></i>') ?><span class="brand-text"><?= e(brand_name()) ?></span></div>
        <nav class="nav-menu" id="navMenu">
            <a href="<?= url('employee/shared/dashboard') ?>" class="nav-link<?= nav_active('employee/shared/dashboard') ?>">Dashboard</a>
            <a href="<?= url('employee/operasional/siswa') ?>" class="nav-link<?= nav_active('employee/operasional/siswa') ?>">Siswa</a>
            <a href="<?= url('employee/operasional/tentor') ?>" class="nav-link<?= nav_active('employee/operasional/tentor') ?>">Tentor</a>
            <a href="<?= url('employee/operasional/kursus') ?>" class="nav-link<?= nav_active('employee/operasional/kursus') ?>">Kursus</a>
            <a href="<?= url('employee/operasional/akademik') ?>" class="nav-link<?= nav_active('employee/operasional/akademik') ?>">Kurikulum &amp; Kelas</a>
            <a href="<?= url('employee/operasional/jadwal') ?>" class="nav-link<?= nav_active('employee/operasional/jadwal') ?>">Jadwal</a>
            <a href="<?= url('employee/operasional/penerbitan-sertifikat') ?>" class="nav-link<?= nav_active('employee/operasional/penerbitan-sertifikat') ?>">Sertifikat</a>
        </nav>
        <div class="nav-actions">
            <span class="nav-link" style="display:inline-flex;align-items:center;gap:.5rem;"><i class="bi bi-person-badge"></i><span id="employeeName">Karyawan</span></span>
            <a href="<?= url('') ?>" class="btn btn-outline" data-logout>Keluar</a>
        </div>
        <button class="nav-toggle" id="navToggle" aria-label="Buka menu"><i class="bi bi-list"></i></button>
    </div>
</header>