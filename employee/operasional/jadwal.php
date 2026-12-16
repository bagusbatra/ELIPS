<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
$page = [
    'roles' => ['admin', 'karyawan'],
    'divisions' => ['operasional'],
    'title' => 'Kalender & Jadwal - Operasional - ELIPS LMS',
    'scripts' => ['ui', 'employee/shared/common', 'employee/operasional/jadwal'],
    'navbar' => 'employee-operasional',
    'sidebar' => 'employee-operasional',
    'body_class' => 'dash-glass',
    'css' => ['dashboard-glass'],
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main">
            <div class="dashboard-header">
                <div>
                    <h1 class="dashboard-title">Kalender &amp; Jadwal</h1>
                    <p class="dashboard-subtitle">Pengelolaan sesi/pertemuan dan kalender lintas semua cabang.</p>
                </div>
            </div>
            <div class="dashboard-section">
                <div class="dashboard-section-header">
                    <h2 class="dashboard-section-title"><i class="bi bi-calendar-week"></i> Modul Jadwal</h2>
                    <span class="badge badge-warning">Dalam penyiapan</span>
                </div>
                <div class="dashboard-section-body">
                    <p style="margin:0; color: var(--text-secondary);">Halaman ini disiapkan untuk pengelolaan jadwal/sesi lintas cabang (tambah, ubah, hapus, kalender). Untuk sementara, pengelolaan jadwal dapat dilakukan melalui menu admin yang relevan.</p>
                </div>
            </div>
        </main>
<?php end_layout(); ?>
