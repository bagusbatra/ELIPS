<?php
// Direktori: instructor/angkatan-detail.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'instructor/angkatan-detail',
    'roles' => ['instruktur'],
    'title' => 'Detail Angkatan - ELIPS LMS',
    'area' => 'instructor',
    'active' => 'instructor/angkatan.php',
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
            <div class="dashboard-header tg-head-row">
                <div>
                    <a class="tg-crumb" href="<?= url('instructor/angkatan.php') ?>"><i class="bi bi-arrow-left"></i> Angkatan saya</a>
                    <h1 class="dashboard-title"><span id="tpName">Memuat...</span> <span id="tpBadge" class="tg-title-badge"></span></h1>
                    <p class="dashboard-subtitle" id="tpSub"></p>
                </div>
                <div class="tg-actions" id="tpHeadActions"></div>
            </div>

            <div id="tpError"></div>
            <div id="tpBanner"></div>

            <div class="tg-detail">
                <div class="tg-col">
                    <nav class="us-tabs" role="tablist" id="tpTabs" aria-label="Bagian angkatan">
                        <button type="button" class="us-tab is-active" role="tab" data-t="sesi" aria-selected="true">Sesi dan kurikulum</button>
                        <button type="button" class="us-tab" role="tab" data-t="siswa" aria-selected="false" tabindex="-1">Siswa <span class="us-chip-n" id="nSiswa">0</span></button>
                        <button type="button" class="us-tab" role="tab" data-t="tugas" aria-selected="false" tabindex="-1">Tugas <span class="us-chip-n" id="nTugas">0</span></button>
                        <button type="button" class="us-tab" role="tab" data-t="nilai" aria-selected="false" tabindex="-1">Nilai</button>
                    </nav>
                    <section class="dashboard-section" id="panel-sesi" role="tabpanel" aria-label="Sesi dan kurikulum"></section>
                    <section class="dashboard-section" id="panel-siswa" role="tabpanel" aria-label="Siswa" hidden></section>
                    <section class="dashboard-section" id="panel-tugas" role="tabpanel" aria-label="Tugas" hidden></section>
                    <section class="dashboard-section" id="panel-nilai" role="tabpanel" aria-label="Nilai" hidden></section>
                </div>
                <aside class="tg-detail-side">
                    <section class="dashboard-section" aria-label="Ringkasan">
                        <div class="dashboard-section-header"><h2 class="dashboard-section-title">Ringkasan</h2></div>
                        <div class="tg-pcard" id="tpSummary"></div>
                    </section>
                </aside>
            </div>
        </main>
<?php end_layout(); ?>