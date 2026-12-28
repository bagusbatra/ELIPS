<?php
// Direktori: student/explore.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'student/explore',
    'roles' => ['peserta'],
    'title' => 'Jelajahi Kursus - ELIPS LMS',
    'area' => 'student',
    'css' => ['dashboard-glass', 'student-explore'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'student',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main sx-main">
            <div class="dashboard-header sx-head">
                <div>
                    <h1 class="dashboard-title">Jelajahi Kursus</h1>
                    <p class="dashboard-subtitle">Pelatihan yang sedang dibuka. Kursus yang sudah ditugaskan Admin ditandai dan bisa langsung dipelajari.</p>
                </div>
                <a href="<?= url('student/courses') ?>" class="btn btn-ghost"><i class="bi bi-journal-bookmark"></i> Kursus saya</a>
            </div>

            <div class="sx-tools">
                <div class="us-tabs" id="exploreTabs" role="tablist" aria-label="Filter bidang"></div>
                <div class="sx-tools-right">
                    <label class="sx-select"><span class="us-sr">Lokasi</span>
                        <select class="form-input" id="exploreLocation"><option value="">Semua lokasi</option></select>
                    </label>
                    <label class="sx-select"><span class="us-sr">Urutkan</span>
                        <select class="form-input" id="exploreSort">
                            <option value="start">Mulai terdekat</option>
                            <option value="price">Harga terendah</option>
                            <option value="title">Judul A-Z</option>
                        </select>
                    </label>
                    <label class="us-search">
                        <i class="bi bi-search" aria-hidden="true"></i>
                        <span class="us-sr">Cari kursus</span>
                        <input type="search" id="exploreSearch" class="form-input" placeholder="Cari kursus">
                    </label>
                </div>
            </div>

            <p class="us-count" id="exploreCount" aria-live="polite"></p>

            <div id="explorePager" class="lm-pager"></div>
            <div class="sx-layout">
                <div class="sx-grid" id="exploreGrid"></div>
                <div class="sx-backdrop" id="exploreBackdrop" hidden></div>
                <aside class="sx-panel" id="exploreDetail" aria-label="Detail kursus" hidden></aside>
            </div>
        </main>
<?php end_layout(); ?>