<?php
// Direktori: student/courses.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'student/courses',
    'roles' => ['peserta'],
    'title' => 'Kursus Saya - ELIPS LMS',
    'area' => 'student',
    'css' => ['dashboard-glass', 'student-courses'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'student',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main scs-main">
            <div class="dashboard-header scs-head">
                <div>
                    <h1 class="dashboard-title">Kursus Saya</h1>
                    <p class="dashboard-subtitle">Semua kursus yang ditugaskan Admin kepada Anda beserta progres belajarnya.</p>
                </div>
                <a href="<?= url('student/explore') ?>" class="btn btn-primary"><i class="bi bi-compass"></i> Jelajahi kursus</a>
            </div>

            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-card-icon orange"><i class="bi bi-journal-bookmark"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statActiveCourses">0</div>
                        <div class="stat-card-label">Kursus Aktif</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon green"><i class="bi bi-check-circle"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statCompletedCourses">0</div>
                        <div class="stat-card-label">Kursus Selesai</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon blue"><i class="bi bi-journal-check"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statCompletedLessons">0</div>
                        <div class="stat-card-label">Pelajaran Selesai</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon purple"><i class="bi bi-award"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statCertificates">0</div>
                        <div class="stat-card-label">Sertifikat Terbit</div>
                    </div>
                </div>
            </div>

            <div class="scs-tools">
                <div class="us-tabs" id="courseTabs" role="tablist" aria-label="Filter kursus">
                    <button type="button" class="us-tab is-active" role="tab" data-filter="all">Semua <span class="us-chip-n" id="courseTabAll">0</span></button>
                    <button type="button" class="us-tab" role="tab" data-filter="active">Sedang Berjalan <span class="us-chip-n" id="courseTabActive">0</span></button>
                    <button type="button" class="us-tab" role="tab" data-filter="completed">Selesai <span class="us-chip-n" id="courseTabCompleted">0</span></button>
                    <button type="button" class="us-tab" role="tab" data-filter="inactive">Dihentikan <span class="us-chip-n" id="courseTabInactive">0</span></button>
                </div>
                <label class="us-search">
                    <i class="bi bi-search" aria-hidden="true"></i>
                    <span class="us-sr">Cari kursus atau instruktur</span>
                    <input type="search" id="courseSearch" class="form-input" placeholder="Cari kursus atau instruktur" oninput="renderCourseRows()">
                </label>
            </div>

            <div class="scs-grid" id="studentCourses" aria-live="polite"></div>
            <div id="studentCoursesPager" class="lm-pager"></div>
        </main>
<?php end_layout(); ?>