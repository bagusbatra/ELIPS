<?php
// Direktori: partials/sidebar/student.php
// Mode "dash-glass": panel kaca melayang seperti sidebar admin dan tentor (brand, kartu
// pengguna, tautan, kaki berisi Profil dan Keluar). Halaman siswa lain yang belum pindah
// tema tetap memakai tampilan lama.
$__glass = strpos((string) ($page['body_class'] ?? ''), 'dash-glass') !== false;
?>
<aside class="dashboard-sidebar" id="dashboardSidebar">
<?php if ($__glass): ?>
    <a href="<?= url('student/dashboard.php') ?>" class="dashboard-brand">
        <?= brand_icon('<i class="bi bi-mortarboard-fill"></i>', 30) ?>
        <span><?= e(brand_name()) ?></span>
    </a>
<?php endif; ?>
<?php $__sbUser = function_exists('elips_sidebar_user') ? elips_sidebar_user() : ['name' => 'Siswa', 'role' => 'Siswa', 'position' => 'Siswa', 'initials' => 'BS']; ?>
    <div class="dashboard-sidebar-header">
        <div class="dashboard-user">
            <div class="dashboard-avatar" id="studentAvatar"><?= e($__sbUser['initials']) ?></div>
            <div class="dashboard-user-info">
                <div class="dashboard-user-name" id="studentName"><?= e($__sbUser['name']) ?></div>
                <div class="dashboard-user-role" id="studentRoleLabel"><?= e($__sbUser['role']) ?></div>
                <div class="dashboard-user-role dashboard-user-position" id="studentPositionLabel"><?= e($__sbUser['position']) ?></div>
            </div>
        </div>
    </div>
    <nav class="dashboard-nav" aria-label="Menu siswa">
        <a href="<?= url('student/dashboard.php') ?>" class="dashboard-nav-link<?= nav_active('student/dashboard.php') ?>">
            <i class="bi bi-speedometer2"></i>
            <span>Dashboard</span>
        </a>
        <a href="<?= url('student/courses.php') ?>" class="dashboard-nav-link<?= nav_active('student/courses.php') ?>">
            <i class="bi bi-journal-bookmark"></i>
            <span>Kursus Saya</span>
        </a>
        <a href="<?= url('student/explore.php') ?>" class="dashboard-nav-link<?= nav_active('student/explore.php') ?>">
            <i class="bi bi-compass"></i>
            <span>Jelajahi Kursus</span>
        </a>
        <a href="<?= url('student/certificates.php') ?>" class="dashboard-nav-link<?= nav_active('student/certificates.php') ?>">
            <i class="bi bi-award"></i>
            <span>Sertifikat Saya</span>
        </a>
<?php if (!$__glass): ?>
        <a href="<?= url('student/profile.php') ?>" class="dashboard-nav-link<?= nav_active('student/profile.php') ?>">
            <i class="bi bi-person"></i>
            <span>Profil Saya</span>
        </a>
<?php endif; ?>
    </nav>
<?php if ($__glass): ?>
    <div class="dashboard-sidebar-foot">
        <a href="<?= url('student/profile.php') ?>" class="dashboard-nav-link<?= nav_active('student/profile.php') ?>"><i class="bi bi-person-circle"></i><span>Profil Saya</span></a>
        <a href="<?= url('index.php') ?>" class="dashboard-nav-link dashboard-nav-logout" data-logout><i class="bi bi-box-arrow-right"></i><span>Keluar</span></a>
    </div>
<?php endif; ?>
</aside>