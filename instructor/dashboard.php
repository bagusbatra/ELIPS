<?php
// Direktori: instructor/dashboard.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'instructor/dashboard',
    'roles' => ['instruktur'],
    'title' => 'Dashboard Tentor - ELIPS LMS',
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
            <div class="dashboard-header tg-head">
                <div>
                    <h1 class="dashboard-title">Dashboard</h1>
                    <p class="dashboard-subtitle" id="tpGreeting">Memuat ringkasan Anda...</p>
                </div>
                <div class="tg-head-actions">
                    <a href="<?= url('instructor/kurikulum') ?>" class="btn btn-primary"><i class="bi bi-journal-text"></i> Buka kurikulum</a>
                </div>
            </div>

            <div id="tpError"></div>

            <section class="dashboard-stats" id="tpStats" aria-label="Ringkasan">
                <div class="tg-skel" style="height: 148px"></div>
                <div class="tg-skel" style="height: 148px"></div>
                <div class="tg-skel" style="height: 148px"></div>
                <div class="tg-skel" style="height: 148px"></div>
            </section>

            <div class="tg-split">
                <div class="tg-col">
                    <section aria-labelledby="tpTodayTitle">
                        <h2 class="tg-h2" id="tpTodayTitle">Sesi hari ini</h2>
                        <div class="tg-stack" id="tpToday"></div>
                    </section>

                    <section class="dashboard-section" aria-labelledby="tpClassesTitle">
                        <div class="dashboard-section-header">
                            <h2 class="dashboard-section-title" id="tpClassesTitle">Angkatan saya</h2>
                            <a class="tg-link" href="<?= url('instructor/angkatan') ?>">Lihat semua <i class="bi bi-arrow-right"></i></a>
                        </div>
                        <div id="tpClasses"></div>
                <div id="tpClassesPager" class="lm-pager"></div>
                    </section>
                </div>

                <aside class="tg-col" aria-labelledby="tpTodoTitle">
                    <h2 class="tg-h2" id="tpTodoTitle">Perlu tindakan</h2>
                    <div class="tg-stack" id="tpTodo"></div>
                </aside>
            </div>
        </main>
<?php end_layout(); ?>