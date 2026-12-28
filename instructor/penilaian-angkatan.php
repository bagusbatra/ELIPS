<?php
// Direktori: instructor/penilaian-angkatan.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'instructor/penilaian-angkatan',
    'roles' => ['instruktur'],
    'title' => 'Penilaian Angkatan - ELIPS LMS',
    'area' => 'instructor',
    'active' => 'instructor/penilaian',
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
                <a class="tg-crumb" href="<?= url('instructor/penilaian') ?>"><i class="bi bi-arrow-left"></i> Penilaian</a>
                <h1 class="dashboard-title"><span id="tpName">Memuat...</span> <span id="tpBadge" class="tg-title-badge"></span></h1>
                <p class="dashboard-subtitle" id="tpSub"></p>
            </div>

            <div id="tpError"></div>
            <div class="dashboard-stats" id="tpStats"></div>

            <div class="tg-detail">
                <section class="dashboard-section" aria-label="Daftar tugas">
                    <div class="dashboard-section-header"><h2 class="dashboard-section-title">Tugas</h2></div>
                    <div id="tpTasks"><div class="tg-skel" style="height: 180px; margin: 0 1.5rem 1.5rem"></div></div>
            <div id="tpTasksPager" class="lm-pager"></div>
                </section>
                <aside class="tg-detail-side">
                    <section class="dashboard-section" aria-label="Penilaian akhir">
                        <div class="dashboard-section-header"><h2 class="dashboard-section-title">Penilaian akhir</h2></div>
                        <div class="tg-pcard tg-stack" id="tpFinal"></div>
                    </section>
                </aside>
            </div>
        </main>
<?php end_layout(); ?>