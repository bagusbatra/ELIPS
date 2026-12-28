<?php
// Direktori: instructor/kurikulum.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'instructor/kurikulum',
    'roles' => ['instruktur'],
    'title' => 'Kurikulum - ELIPS LMS',
    'area' => 'instructor',
    'css' => ['dashboard-glass', 'tentor-glass'],
    'scripts' => ['ui', 'pages/instructor/tp-core'],
    'sidebar' => 'instructor',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main">
            <div class="dashboard-header">
                <h1 class="dashboard-title">Kurikulum</h1>
                <p class="dashboard-subtitle">Pilih kursus untuk mengisi tujuan, materi, penugasan, dan durasi tiap sesi. Modul dan judul sesi diatur admin.</p>
            </div>

            <div class="tg-guide" role="note">
                <i class="bi bi-info-circle" aria-hidden="true"></i>
                <p><strong>Yang Anda isi:</strong> tujuan, materi, penugasan, dan durasi tiap sesi. <strong>Diatur admin:</strong> modul dan judul sesi. Sesi yang sudah dikonfirmasi terkunci.</p>
            </div>

            <div id="tpError"></div>
            <div class="tg-grid" id="tpCards">
                <div class="tg-skel" style="height: 240px"></div>
                <div class="tg-skel" style="height: 240px"></div>
                <div class="tg-skel" style="height: 240px"></div>
            </div>
            <div id="tpCardsPager" class="lm-pager"></div>
        </main>
<?php end_layout(); ?>