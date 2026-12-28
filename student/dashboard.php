<?php
// Direktori: student/dashboard.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'student/dashboard',
    'roles' => ['peserta'],
    'title' => 'Dashboard Siswa - ELIPS LMS',
    'area' => 'student',
    'css' => ['admin-registrations', 'finance', 'dashboard-glass', 'student-glass'],
    'scripts' => ['@crud', 'crud-academic', 'ui', 'pages/student/billing'],
    'sidebar' => 'student',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main sg-main">
            <div class="dashboard-header sg-head">
                <div>
                    <h1 class="dashboard-title">Dashboard Siswa</h1>
                    <p class="dashboard-subtitle" id="dashboardGreeting">Selamat datang! Lanjutkan pembelajaranmu.</p>
                </div>
                <a class="btn btn-ghost" href="<?= url('student/explore') ?>"><i class="bi bi-compass"></i> Jelajahi kursus</a>
            </div>

            <div class="sg-note" id="studentNotice" hidden>
                <i class="bi bi-hourglass-split" aria-hidden="true"></i>
                <span id="studentNoticeText"></span>
            </div>

            <section class="sg-hero" id="sgHero" aria-label="Lanjutkan belajar"></section>

            <div class="dashboard-stats sg-stats">
                <div class="stat-card">
                    <div class="stat-card-icon green"><i class="bi bi-check-circle"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statLessons">0</div>
                        <div class="stat-card-label">Pelajaran Selesai</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon orange"><i class="bi bi-graph-up-arrow"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statProgress">0%</div>
                        <div class="stat-card-label">Rata-rata Progres</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon blue"><i class="bi bi-calendar-check"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statAttendance">0%</div>
                        <div class="stat-card-label">Rata-rata Kehadiran</div>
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

            <div class="sg-split">
                <div class="sg-col">
                    <section class="dashboard-section sg-card" aria-labelledby="sgCoursesTitle">
                        <div class="dashboard-section-header">
                            <h2 class="dashboard-section-title" id="sgCoursesTitle">Semua kursus <span class="us-chip-n" id="statCourses">0</span></h2>
                            <a href="<?= url('student/courses') ?>" class="btn btn-ghost">Lihat Semua <i class="bi bi-arrow-right"></i></a>
                        </div>
                        <div class="sg-pad">
                            <div class="sg-courses" id="studentCourses"></div>
                            <div id="studentCoursesPager" class="lm-pager"></div>
                        </div>
                    </section>

                    <section class="dashboard-section sg-card" aria-labelledby="sgAttTitle">
                        <div class="dashboard-section-header">
                            <h2 class="dashboard-section-title" id="sgAttTitle">Rekap Kehadiran Saya</h2>
                            <span class="badge badge-primary" id="attendancePolicyBadge">Hadir = present + late</span>
                        </div>
                        <div class="sg-pad" id="attendanceRecapBody">
                            <p class="sg-dim">Memuat rekap kehadiran...</p>
                        </div>
                        <div id="studentAttendancePager" class="lm-pager"></div>
                    </section>
                </div>

                <aside class="sg-col sg-side" aria-label="Tagihan">
                    <div id="billingSection"></div>
                    <div id="billPager" class="lm-pager"></div>
                </aside>
            </div>
        </main>
<?php end_layout(); ?>