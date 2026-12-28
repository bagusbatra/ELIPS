<?php
// Direktori: student/certificates.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'student/certificates',
    'roles' => ['peserta'],
    'title' => 'Sertifikat Saya - ELIPS LMS',
    'area' => 'student',
    'css' => ['dashboard-glass', 'student-certificates'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'student',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main sct-main">
            <div class="dashboard-header">
                <h1 class="dashboard-title">Sertifikat Saya</h1>
                <p class="dashboard-subtitle">Pantau status e-sertifikat Anda. Sertifikat terbit dapat dilihat dan diverifikasi secara publik.</p>
            </div>

            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-card-icon green"><i class="bi bi-patch-check"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statPublished">0</div>
                        <div class="stat-card-label">Sertifikat Terbit</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon orange"><i class="bi bi-graph-up"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statAverage">-</div>
                        <div class="stat-card-label">Rata-rata Nilai</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon blue"><i class="bi bi-clock-history"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statJp">0</div>
                        <div class="stat-card-label">Total JP</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon purple"><i class="bi bi-lock"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statLocked">0</div>
                        <div class="stat-card-label">Terkunci</div>
                    </div>
                </div>
            </div>

            <div id="certLockNotice" class="sct-lock" role="status" style="display: none;">
                <i class="bi bi-lock-fill"></i>
                <span class="sct-lock-text">Sertifikat untuk program yang tagihannya belum lunas terkunci: <strong id="certLockCourses"></strong>. Selesaikan pembayaran di Dashboard agar sertifikat dapat diterbitkan dan dibuka.</span>
                <a href="<?= url('student/dashboard') ?>#billingSection" class="btn btn-ghost"><i class="bi bi-receipt"></i> Buka tagihan</a>
            </div>

            <section id="certHero" class="sct-hero" style="display: none;" aria-label="Sertifikat terbaru"></section>

            <section id="certOthersSection" class="sct-others-wrap" style="display: none;">
                <h2 class="sct-sec-title">Sertifikat lainnya</h2>
                <div id="certOthers" class="sct-others"></div>
                <div id="certOthersPager" class="lm-pager"></div>
            </section>

            <div id="certificatesEmpty" class="dashboard-section" style="display: none;">
                <div class="dashboard-section-body sct-empty">
                    <i class="bi bi-award"></i>
                    <p class="sct-empty-title">Belum ada sertifikat</p>
                    <p>Sertifikat akan muncul setelah instruktur memberi nilai dan Admin menyetujui penerbitannya.</p>
                    <p id="studentAccountInfo" class="sct-empty-note"></p>
                    <p class="sct-empty-note">Jika Admin baru saja menyetujui sertifikat, muat ulang halaman ini.</p>
                    <div class="sct-empty-actions">
                        <button type="button" class="btn btn-ghost" onclick="window.location.reload()">
                            <i class="bi bi-arrow-clockwise"></i>
                            Muat Ulang
                        </button>
                        <a href="<?= url('student/courses') ?>" class="btn btn-primary">
                            <i class="bi bi-journal-bookmark"></i>
                            Lihat Kursus Saya
                        </a>
                    </div>
                </div>
            </div>
        </main>
<?php end_layout(); ?>