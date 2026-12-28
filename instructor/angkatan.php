<?php
// Direktori: instructor/angkatan.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'instructor/angkatan',
    'roles' => ['instruktur'],
    'title' => 'Angkatan Saya - ELIPS LMS',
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
                <h1 class="dashboard-title">Angkatan saya</h1>
                <p class="dashboard-subtitle">Angkatan yang ditugaskan admin kepada Anda. Satu angkatan diampu satu tentor.</p>
            </div>

            <div id="tpError"></div>

            <nav class="us-tabs" role="tablist" id="tpFilter" aria-label="Filter angkatan">
                <button type="button" class="us-tab is-active" role="tab" data-f="all" aria-selected="true">Semua <span class="us-chip-n" id="cAll">0</span></button>
                <button type="button" class="us-tab" role="tab" data-f="berjalan" aria-selected="false" tabindex="-1">Berjalan <span class="us-chip-n" id="cBerjalan">0</span></button>
                <button type="button" class="us-tab" role="tab" data-f="pendaftaran" aria-selected="false" tabindex="-1">Pendaftaran <span class="us-chip-n" id="cPendaftaran">0</span></button>
                <button type="button" class="us-tab" role="tab" data-f="selesai" aria-selected="false" tabindex="-1">Selesai <span class="us-chip-n" id="cSelesai">0</span></button>
            </nav>

            <section class="dashboard-section" aria-label="Daftar angkatan">
                <div class="tg-toolbar">
                    <label class="us-search">
                        <i class="bi bi-search" aria-hidden="true"></i>
                        <span class="tg-sr">Cari angkatan</span>
                        <input type="search" id="tpSearch" class="form-input" placeholder="Cari nama angkatan atau kursus" autocomplete="off">
                    </label>
                    <label class="tg-sort">
                        <span class="tg-sr">Urutkan</span>
                        <select id="tpSort" class="form-input">
                            <option value="status">Urut: status</option>
                            <option value="name">Urut: nama</option>
                            <option value="period">Urut: periode terbaru</option>
                            <option value="pending">Urut: perlu dinilai</option>
                        </select>
                    </label>
                </div>
                <div id="tpRows">
                    <div class="tg-skel" style="height: 220px; margin: 0 1.5rem 1.5rem"></div>
                </div>
                <div id="tpPager" class="lm-pager"></div>
                <div class="tg-foot" id="tpCount" aria-live="polite"></div>
            </section>
        </main>
<?php end_layout(); ?>