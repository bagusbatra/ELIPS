<?php
// Direktori: partials/sidebar/instructor.php
// Mode "dash-glass": panel kaca melayang seperti sidebar admin (brand, kartu pengguna,
// tautan, kaki berisi Profil dan Keluar).
// Konvensi instruktur: halaman aktif wajib dash-glass + punya entry point/breadcrumb jelas.
// Halaman legacy hanya dipertahankan sementara (ditandai LEGACY) dan tidak jadi entry point utama.
$__glass = strpos((string) ($page['body_class'] ?? ''), 'dash-glass') !== false;

// [file, ikon, label]
$__links = [
    ['dashboard', 'speedometer2', 'Dashboard'],
    ['angkatan', 'people', 'Angkatan saya'],
    ['kurikulum', 'journal-text', 'Kurikulum'],
    ['penilaian', 'clipboard-check', 'Penilaian'],
    ['certificates', 'award', 'Sertifikat Peserta'],
];
?>
<aside class="dashboard-sidebar" id="dashboardSidebar">
<?php if ($__glass): ?>
    <a href="<?= url('instructor/dashboard.php') ?>" class="dashboard-brand">
        <?= brand_icon('<i class="bi bi-mortarboard-fill"></i>', 30) ?>
        <span><?= e(brand_name()) ?></span>
    </a>
<?php endif; ?>
<?php $__sbUser = function_exists('elips_sidebar_user') ? elips_sidebar_user() : ['name' => 'Tentor', 'role' => 'Tentor', 'position' => 'Tentor', 'initials' => 'TN']; ?>
    <div class="dashboard-sidebar-header">
        <div class="dashboard-user">
            <div class="dashboard-avatar" id="instructorAvatar"><?= e($__sbUser['initials']) ?></div>
            <div class="dashboard-user-info">
                <div class="dashboard-user-name" id="instructorName"><?= e($__sbUser['name']) ?></div>
                <div class="dashboard-user-role" id="instructorRoleLabel"><?= e($__sbUser['role']) ?></div>
                <div class="dashboard-user-role dashboard-user-position" id="instructorPositionLabel"><?= e($__sbUser['position']) ?></div>
            </div>
        </div>
    </div>
    <nav class="dashboard-nav" aria-label="Menu tentor">
<?php foreach ($__links as [$__file, $__icon, $__label]): $__path = 'instructor/' . $__file . '.php'; ?>
        <a href="<?= url($__path) ?>" class="dashboard-nav-link<?= nav_active($__path) ?>">
            <i class="bi bi-<?= $__icon ?>"></i>
            <span><?= $__label ?></span>
        </a>
<?php endforeach; ?>
<?php if (!$__glass): ?>
        <a href="<?= url('instructor/profile.php') ?>" class="dashboard-nav-link<?= nav_active('instructor/profile.php') ?>">
            <i class="bi bi-person"></i>
            <span>Profil Saya</span>
        </a>
<?php endif; ?>
    </nav>
<?php if ($__glass): ?>
    <div class="dashboard-sidebar-foot">
        <a href="<?= url('instructor/profile.php') ?>" class="dashboard-nav-link<?= nav_active('instructor/profile.php') ?>"><i class="bi bi-person-circle"></i><span>Profil Saya</span></a>
        <a href="<?= url('index.php') ?>" class="dashboard-nav-link dashboard-nav-logout" data-logout><i class="bi bi-box-arrow-right"></i><span>Keluar</span></a>
    </div>
<?php endif; ?>
</aside>