<?php
// Direktori: instructor/certificates.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'instructor/certificates',
    'roles' => ['instruktur'],
    'title' => 'Sertifikat Peserta - ELIPS LMS',
    'area' => 'instructor',
    'css' => ['dashboard-glass', 'tentor-glass'],
    'scripts' => ['@crud', 'ui'],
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
                    <h1 class="dashboard-title">Sertifikat Peserta</h1>
                    <p class="dashboard-subtitle">Pantau e-sertifikat peserta pada kursus Anda. Sertifikat berstatus Draft akan diterbitkan setelah disetujui Admin.</p>
                </div>
                <a href="<?= url('instructor/penilaian.php') ?>" class="btn btn-ghost"><i class="bi bi-clipboard-check"></i> Buka Penilaian</a>
            </div>

            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-card-icon orange"><i class="bi bi-hourglass-split"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statDraft">0</div>
                        <div class="stat-card-label">Menunggu Persetujuan</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon green"><i class="bi bi-patch-check"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statPublish">0</div>
                        <div class="stat-card-label">Sertifikat Terbit</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon blue"><i class="bi bi-collection"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statTotal">0</div>
                        <div class="stat-card-label">Total Sertifikat</div>
                    </div>
                </div>
            </div>

            <section class="dashboard-section" id="missingSection" style="display: none;" aria-label="Peserta yang perlu diajukan sertifikatnya">
                <div class="dashboard-section-header">
                    <h2 class="dashboard-section-title">Sudah dinilai, belum ada sertifikat</h2>
                    <span class="badge badge-warning"><i class="bi bi-exclamation-triangle"></i> Perlu diajukan</span>
                </div>
                <div class="tg-tablewrap">
                    <table class="dashboard-table">
                        <thead>
                            <tr><th>Peserta</th><th>Kursus</th><th>Nilai</th><th>Progres</th><th>Aksi</th></tr>
                        </thead>
                        <tbody id="missingCertBody"></tbody>
                    </table>
                </div>
            </section>

            <section class="dashboard-section" aria-label="Daftar e-sertifikat">
                <div class="dashboard-section-header">
                    <h2 class="dashboard-section-title">Daftar e-sertifikat</h2>
                </div>
                <div class="tg-toolbar">
                    <label class="tg-sort">
                        <span class="tg-sr">Filter kursus</span>
                        <select id="certCourseFilter" class="form-input"></select>
                    </label>
                    <label class="tg-sort">
                        <span class="tg-sr">Filter status</span>
                        <select id="certStatusFilter" class="form-input">
                            <option value="all">Semua status</option>
                            <option value="draft">Menunggu Admin</option>
                            <option value="publish">Terbit</option>
                        </select>
                    </label>
                </div>
                <div class="tg-tablewrap">
                    <table class="dashboard-table">
                        <thead>
                            <tr><th>No. Sertifikat</th><th>Peserta</th><th>Kursus</th><th>Nilai</th><th>Diajukan</th><th>Status</th><th>Aksi</th></tr>
                        </thead>
                        <tbody id="instructorCertsBody"></tbody>
                    </table>
                </div>
            </section>
        </main>
<?php end_layout(); ?>