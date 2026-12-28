<?php
// Direktori: instructor/penilaian-tugas.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'instructor/penilaian-tugas',
    'roles' => ['instruktur'],
    'title' => 'Menilai Tugas - ELIPS LMS',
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
                <a class="tg-crumb" id="tpCrumb" href="<?= url('instructor/penilaian') ?>"><i class="bi bi-arrow-left"></i> Penilaian</a>
                <h1 class="dashboard-title" id="tpTitle">Memuat...</h1>
                <p class="dashboard-subtitle" id="tpSub"></p>
            </div>

            <div id="tpError"></div>

            <div class="tg-grading">
                <aside class="dashboard-section tg-grading-list" aria-label="Daftar siswa">
                    <div class="tg-grading-tools">
                        <label class="us-search">
                            <i class="bi bi-search" aria-hidden="true"></i>
                            <span class="tg-sr">Cari siswa</span>
                            <input type="search" class="form-input" id="tpSearch" placeholder="Cari siswa" autocomplete="off">
                        </label>
                        <div class="tg-filters" id="tpFilters" role="group" aria-label="Filter siswa"></div>
                    </div>
                    <div class="tg-student-list" id="tpStudents"></div>
                <div id="tpStudentsPager" class="lm-pager"></div>
                </aside>
                <section class="dashboard-section tg-grading-detail" id="tpDetail" aria-live="polite"></section>
            </div>
        </main>
<?php end_layout(); ?>