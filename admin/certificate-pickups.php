<?php
// Direktori: admin/certificate-pickups.php
// Riwayat pengambilan sertifikat (khusus admin). Klik baris untuk melihat foto bukti.
// Logika: assets/js/pages/admin/certificate-pickups.js | Gaya: assets/css/certificate-pickups.css
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/certificate-pickups',
    'roles' => ['admin', 'karyawan'], 'feature' => 'certificate_pickups',
    'title' => 'Riwayat Pengambilan Sertifikat - ELIPS LMS',
    'area' => 'admin',
    'css' => ['dashboard-glass', 'certificate-pickups'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main us-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Riwayat Pengambilan Sertifikat</h1>
                    <p class="dashboard-subtitle">Daftar sertifikat yang sudah diserahkan. Klik satu baris untuk melihat foto buktinya.</p>
                </div>
                <button class="btn btn-primary" type="button" id="phRefresh"><i class="bi bi-arrow-clockwise"></i> Muat ulang</button>
            </div>

            <section class="dashboard-section us-card" aria-labelledby="phTitle">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="phTitle">Riwayat</h2>
                            <p class="us-count" id="phCount" aria-live="polite"></p>
                        </div>
                    </div>
                    <div class="us-filters ph-filters">
                        <label class="us-search">
                            <i class="bi bi-search" aria-hidden="true"></i>
                            <span class="us-sr">Cari riwayat pengambilan</span>
                            <input type="search" id="phSearch" class="form-input" placeholder="Cari peserta, kursus, nomor, petugas" autocomplete="off">
                        </label>
                        <label class="ph-date">Dari <input type="date" id="phFrom" class="form-input"></label>
                        <label class="ph-date">Sampai <input type="date" id="phTo" class="form-input"></label>
                    </div>
                </div>
                <p class="ph-error" id="phError" role="alert" hidden></p>
                <div class="ph-tablewrap">
                    <table class="ph-table">
                        <thead>
                            <tr>
                                <th scope="col">Peserta</th>
                                <th scope="col">Nomor Sertifikat</th>
                                <th scope="col">Kursus</th>
                                <th scope="col">Diambil</th>
                                <th scope="col">Petugas</th>
                                <th scope="col">Foto</th>
                            </tr>
                        </thead>
                        <tbody id="phRows"></tbody>
                    </table>
                </div>
                <div id="phPager" class="lm-pager"></div>
                <p class="us-empty" id="phEmpty" hidden></p>
            </section>
        </main>

    <div id="phModal" class="dg-modal" style="display: none;" role="dialog" aria-modal="true" aria-labelledby="phModalTitle">
        <div class="dg-modal-card ph-modal-card">
            <div class="dg-modal-head">
                <div>
                    <h3 class="dg-modal-title" id="phModalTitle">Foto Bukti Pengambilan</h3>
                    <p class="dg-modal-sub" id="phModalSub"></p>
                </div>
                <button type="button" class="dg-modal-close" id="phModalClose" aria-label="Tutup"><i class="bi bi-x"></i></button>
            </div>
            <div class="dg-modal-body">
                <div class="ph-photo">
                    <p class="ph-photo-status" id="phPhotoStatus"></p>
                    <img id="phPhoto" alt="" hidden>
                </div>
                <dl class="ph-detail" id="phDetail"></dl>
            </div>
        </div>
    </div>
<?php
end_layout();