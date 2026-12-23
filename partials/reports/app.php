<?php
// Direktori: partials/navbar/app.php
$home = ['admin' => 'admin/dashboard', 'instructor' => 'instructor/dashboard', 'student' => 'student/dashboard'][$page['area'] ?? 'admin'];
?>
<header class="navbar">
    <div class="container nav-container">
        <div class="nav-brand">
            <?= brand_icon('<i class="bi bi-mortarboard-fill brand-icon"></i>') ?>
            <span class="brand-text"><?= e(brand_name()) ?></span>
        </div>
        <nav class="nav-menu" id="navMenu">
            <a href="<?= url('') ?>" class="nav-link<?= nav_active('') ?>">Beranda</a>
            <a href="<?= url('') ?>#courses" class="nav-link">Kursus</a>
            <a href="<?= url('verify-certificate') ?>" class="nav-link<?= nav_active('verify-certificate') ?>">Verifikasi Sertifikat</a>
        </nav>
        <div class="nav-actions">
            <a href="<?= url($home) ?>" class="btn btn-ghost">Dashboard</a>
            <a href="<?= url('') ?>" class="btn btn-outline" data-logout>Keluar</a>
        </div>
        <button class="nav-toggle" id="navToggle" aria-label="Buka menu">
            <i class="bi bi-list"></i>
        </button>
    </div>
</header>