<?php
/* Direktori: partials/sidebar/employee-operasional.php */
$__glass = strpos((string) ($page['body_class'] ?? ''), 'dash-glass') !== false;
?>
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

        <div class="dashboard-nav-section-label" style="padding:.75rem .9rem .25rem;font-size:.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--dg-muted,#8a7a6a);">Akademik</div>
        <a href="<?= url('employee/operasional/siswa.php') ?>" class="dashboard-nav-link<?= nav_active('employee/operasional/siswa.php') ?>"><i class="bi bi-mortarboard"></i><span>Siswa</span></a>
        <a href="<?= url('employee/operasional/tentor.php') ?>" class="dashboard-nav-link<?= nav_active('employee/operasional/tentor.php') ?>"><i class="bi bi-easel"></i><span>Tentor</span></a>
        <a href="<?= url('employee/operasional/kursus.php') ?>" class="dashboard-nav-link<?= nav_active('employee/operasional/kursus.php') ?>"><i class="bi bi-collection"></i><span>Kursus</span></a>
        <a href="<?= url('employee/operasional/kursus-publikasi.php') ?>" class="dashboard-nav-link<?= nav_active('employee/operasional/kursus-publikasi.php') ?>"><i class="bi bi-globe2"></i><span>Publikasi Kursus</span></a>
        <a href="<?= url('employee/operasional/akademik.php') ?>" class="dashboard-nav-link<?= nav_active('employee/operasional/akademik.php') ?>"><i class="bi bi-journal-bookmark"></i><span>Kurikulum &amp; Kelas</span></a>
        <a href="<?= url('employee/operasional/jadwal.php') ?>" class="dashboard-nav-link<?= nav_active('employee/operasional/jadwal.php') ?>"><i class="bi bi-calendar-week"></i><span>Kalender &amp; Jadwal</span></a>
        <a href="<?= url('employee/operasional/penerbitan-sertifikat.php') ?>" class="dashboard-nav-link<?= nav_active('employee/operasional/penerbitan-sertifikat.php') ?>"><i class="bi bi-patch-check"></i><span>Penerbitan Sertifikat</span></a>
    </nav>
<?php if ($__glass): ?>
    <div class="dashboard-sidebar-foot">
        <a href="<?= url('index.php') ?>" class="dashboard-nav-link dashboard-nav-logout" data-logout><i class="bi bi-box-arrow-right"></i><span>Keluar</span></a>
    </div>
<?php endif; ?>
</aside>