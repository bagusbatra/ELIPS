<?php
// Direktori: instructor/penilaian.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'instructor/penilaian',
    'roles' => ['instruktur'],
    'title' => 'Penilaian - ELIPS LMS',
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
                <h1 class="dashboard-title">Penilaian</h1>
                <p class="dashboard-subtitle">Nilai tugas siswa per angkatan. Data siswa dan progres selalu tampil; nilai akhir aktif setelah admin menutup pembelajaran dan materi siswa terkonfirmasi.</p>
            </div>

            <div id="tpError"></div>

            <div class="tg-two">
                <section class="tg-col" aria-labelledby="tpTaskTitle">
                    <div>
                        <div class="tg-h2-row"><h2 class="tg-h2" id="tpTaskTitle">Nilai tugas</h2><span id="tpTaskBadge"></span></div>
                        <p class="tg-lead">Angkatan yang masih berjalan. Antrian terbanyak ada di atas.</p>
                    </div>
                    <div class="tg-stack" id="tpTasks"><div class="tg-skel" style="height: 120px"></div><div class="tg-skel" style="height: 120px"></div></div>
                </section>

                <section class="tg-col" aria-labelledby="tpFinalTitle">
                    <div>
                        <div class="tg-h2-row"><h2 class="tg-h2" id="tpFinalTitle">Nilai akhir</h2><span id="tpFinalBadge"></span></div>
                        <p class="tg-lead">Aktif setelah admin menutup pembelajaran dan materi siswa terkonfirmasi.</p>
                    </div>
                    <div class="tg-stack" id="tpFinals"><div class="tg-skel" style="height: 120px"></div><div class="tg-skel" style="height: 120px"></div></div>
                </section>
            </div>
            <div id="tpGradingPager" class="lm-pager"></div>
        </main>
<?php end_layout(); ?>