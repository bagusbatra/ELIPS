<?php
// Direktori: activate-karyawan.php
require_once __DIR__ . '/includes/bootstrap.php';
$page = [
    'page_script' => 'activate-karyawan',
    'title' => 'Aktivasi Akun Karyawan - ELIPS LMS',
    'body_class' => 'auth-page',
    'css' => ['auth', 'activation'],
    'scripts' => ['@crud', 'ui', 'password-rules'],
];
layout('page', $page);
?>
    <div class="auth-shell">
        <aside class="auth-aside">
            <a href="<?= url('index.php') ?>" class="auth-brand">
                <i class="bi bi-mortarboard-fill" aria-hidden="true"></i>
                <span>ELIPS LMS</span>
            </a>
            <div class="auth-aside-copy">
                <span class="auth-eyebrow">SELAMAT BERGABUNG</span>
                <h1>Aktifkan akun karyawan Anda.</h1>
                <p>Lengkapi data diri dan buat sandi. Setelah itu akun langsung aktif dan Anda bisa masuk ke dashboard.</p>
            </div>
            <div class="auth-aside-foot">
                <i class="bi bi-shield-lock" aria-hidden="true"></i>
                <span>Link aktivasi hanya berlaku untuk Anda dan hanya bisa dipakai sekali.</span>
            </div>
        </aside>

        <main class="auth-main">
            <div class="auth-card">
                <div class="auth-card-head">
                    <span class="auth-mark" aria-hidden="true"><i class="bi bi-person-badge"></i></span>
                    <h2>Aktivasi akun karyawan</h2>
                    <p id="actIntro">Memeriksa link aktivasi…</p>
                </div>

                <div class="act-state" id="actError" hidden>
                    <i class="bi bi-exclamation-octagon" aria-hidden="true"></i>
                    <p id="actErrorText"></p>
                    <p><a href="<?= url('login.php') ?>">Ke halaman masuk</a></p>
                </div>

                <div id="actBody" hidden>
                    <form class="auth-form" id="actForm" novalidate>
                        <p class="auth-error" id="actFormError" role="alert" hidden></p>

                        <div class="auth-field">
                            <label for="fullName">Nama lengkap</label>
                            <div class="auth-input">
                                <i class="bi bi-person" aria-hidden="true"></i>
                                <input type="text" id="fullName" class="form-input" maxlength="150" autocomplete="name" required>
                            </div>
                        </div>

                        <div class="auth-field">
                            <label for="phone">No. telepon / WhatsApp</label>
                            <div class="auth-input">
                                <i class="bi bi-telephone" aria-hidden="true"></i>
                                <input type="tel" id="phone" class="form-input" maxlength="40" autocomplete="tel" placeholder="08xxxxxxxxxx" required>
                            </div>
                        </div>

                        <div class="auth-field">
                            <label for="password">Sandi</label>
                            <div class="auth-input">
                                <i class="bi bi-lock" aria-hidden="true"></i>
                                <input type="password" id="password" class="form-input" autocomplete="new-password" required>
                                <button class="auth-toggle-pass" type="button" data-toggle-password="password" aria-label="Tampilkan sandi" aria-pressed="false">
                                    <i class="bi bi-eye" aria-hidden="true"></i>
                                </button>
                            </div>
                        </div>
                        <ul class="pw-rules" id="pwRules" aria-live="polite"></ul>

                        <div class="auth-field">
                            <label for="passwordConfirm">Ulangi sandi</label>
                            <div class="auth-input">
                                <i class="bi bi-lock" aria-hidden="true"></i>
                                <input type="password" id="passwordConfirm" class="form-input" autocomplete="new-password" required>
                                <button class="auth-toggle-pass" type="button" data-toggle-password="passwordConfirm" aria-label="Tampilkan konfirmasi sandi" aria-pressed="false">
                                    <i class="bi bi-eye" aria-hidden="true"></i>
                                </button>
                            </div>
                        </div>

                        <button type="submit" class="auth-submit" id="actSubmit">Aktifkan akun <i class="bi bi-check2-circle" aria-hidden="true"></i></button>
                    </form>
                </div>
            </div>
        </main>
    </div>
<?php end_layout(); ?>
