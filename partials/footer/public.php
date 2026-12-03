<?php /* Direktori: partials/footer/public.php */ ?><footer class="footer">
    <div class="container">
        <div class="footer-content">
            <div class="footer-brand">
                <div class="nav-brand">
                    <?= brand_icon('<i class="bi bi-mortarboard-fill brand-icon"></i>') ?>
                    <span class="brand-text"><?= e(brand_name()) ?></span>
                </div>
                <p class="footer-desc"><?= e(elips_identity()['description']) ?></p>
            </div>
            <div class="footer-links">
                <div class="footer-column">
                    <h4 class="footer-title">Navigasi</h4>
                    <a href="<?= url('index.php') ?>" class="footer-link">Beranda</a>
                    <a href="<?= url('index.php') ?>#courses" class="footer-link">Kursus</a>
                    <a href="<?= url('verify-certificate.php') ?>" class="footer-link">Verifikasi Sertifikat</a>
                </div>
                <div class="footer-column">
                    <h4 class="footer-title">Akun</h4>
                    <a href="<?= url('login.php') ?>" class="footer-link">Masuk</a>
                    <a href="<?= url('index.php#pelatihan') ?>" class="footer-link">Daftar</a>
                </div>
            </div>
        </div>
        <div class="footer-bottom">
            <p>&copy; 2026 <?= e(brand_name()) ?>. All rights reserved.</p>
        </div>
    </div>
</footer>