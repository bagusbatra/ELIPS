<?php
// Direktori: instructor/penilaian-akhir.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'instructor/penilaian-akhir',
    'roles' => ['instruktur'],
    'title' => 'Penilaian Akhir - ELIPS LMS',
    'area' => 'instructor',
    'active' => 'instructor/penilaian',
    'css' => ['dashboard-glass', 'tentor-glass', 'tentor-app'],
    'scripts' => ['ui', 'pages/instructor/tp-core'],
    'sidebar' => 'instructor',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main tp-main">
            <header class="tp-head">
                <div>
                    <nav aria-label="Breadcrumb" style="font-size:.8125rem;color:var(--text-secondary);margin-bottom:.35rem;display:flex;align-items:center;gap:.4rem;flex-wrap:wrap;">
                        <a href="<?= url('instructor/dashboard') ?>" style="color:inherit;text-decoration:none;">Dashboard</a>
                        <span aria-hidden="true" style="color:var(--text-light);font-size:.6875rem;"><i class="bi bi-chevron-right"></i></span>
                        <a href="<?= url('instructor/penilaian') ?>" style="color:inherit;text-decoration:none;">Penilaian</a>
                        <span aria-hidden="true" style="color:var(--text-light);font-size:.6875rem;"><i class="bi bi-chevron-right"></i></span>
                        <span style="color:var(--text-primary);font-weight:600;">Penilaian Akhir</span>
                    </nav>
                    <a class="tp-crumb" id="tpCrumb" href="<?= url('instructor/penilaian') ?>" style="display:inline-flex;align-items:center;gap:.35rem;margin-bottom:.25rem;"><i class="bi bi-arrow-left"></i> Kembali</a>
                    <h1 class="tp-title">Penilaian akhir <span id="tpBadge"></span></h1>
                    <p class="tp-sub" id="tpSub">Memuat...</p>
                </div>
                <div class="tp-actions">
                    <button type="button" class="btn btn-primary is-disabled" id="tpSend" disabled><i class="bi bi-send"></i> Kirim nilai akhir ke operasional</button>
                </div>
            </header>

            <div id="tpError"></div>
            <div id="tpBanner"></div>
            <section class="tp-stats" id="tpStats"></section>
            <div id="tpList"><div class="tp-skel" style="height: 280px"></div></div>
        <div id="tpListPager" class="lm-pager"></div>
        </main>
<?php end_layout(); ?>