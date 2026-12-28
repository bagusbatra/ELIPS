<?php
require_once __DIR__ . '/includes/bootstrap.php';
$page = [
    'page_script' => 'verify-certificate',
    'title' => 'Verifikasi Sertifikat - ELIPS LMS',
    'description' => 'Verifikasi keaslian sertifikat ELIPS LMS dengan nomor sertifikat atau token QR.',
    'css' => ['index'],
    'body_class' => 'landing landing-top',
    'scripts' => ['@crud', 'ui', 'landing'],
    'navbar' => 'landing',
    'footer' => 'landing',
];
layout('page', $page);
?>
    <main>
        <section class="lp-verify-hero" aria-labelledby="verifyTitle">
            <div class="lp-verify-wrap">
                <nav class="lp-verify-breadcrumb" aria-label="Breadcrumb">
                    <a href="<?= url('') ?>">Beranda</a>
                    <i class="bi bi-chevron-right" aria-hidden="true"></i>
                    <span>Verifikasi Sertifikat</span>
                </nav>
                <p class="lp-eyebrow">Verifikasi</p>
                <h1 class="lp-verify-title" id="verifyTitle">Verifikasi Keaslian Sertifikat</h1>
                <p class="lp-verify-lead">Masukkan nomor sertifikat atau pindai kode QR untuk memastikan keabsahannya.</p>
            </div>
        </section>

        <section class="lp-verify-section">
            <div class="lp-verify-wrap">
                <div class="verify-card lp-verify-card">
                    <div class="verify-header">
                        <div class="verify-icon">
                            <i class="bi bi-patch-check"></i>
                        </div>
                        <h2 class="verify-title">Cek Sertifikat</h2>
                        <p class="verify-subtitle">Masukkan nomor sertifikat untuk memeriksa keabsahannya</p>
                    </div>
                    <div class="verify-body">
                        <div class="verify-form">
                            <input type="text" id="verifyInput" class="verify-input" placeholder="Contoh: EC / 000001 / AP / XI / 2026" maxlength="60">
                            <button id="verifyBtn" class="btn btn-primary">
                                <i class="bi bi-search"></i>
                                Verifikasi
                            </button>
                        </div>
                        <div id="verifyResult" class="verify-result"></div>
                        <div id="verifyTranscriptPager" class="lm-pager"></div>
                    </div>
                </div>
                <p class="lp-verify-note">Pindai kode QR pada sertifikat atau masukkan nomor sertifikat untuk memeriksa keasliannya.</p>
            </div>
        </section>
    </main>
<?php end_layout(); ?>
