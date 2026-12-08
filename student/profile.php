<?php
// Direktori: student/profile.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'student/profile',
    'roles' => ['peserta'],
    'title' => 'Profil Saya - ELIPS LMS',
    'area' => 'student',
    'css' => ['dashboard-glass', 'student-profile'],
    'scripts' => ['@crud', 'crud-academic', 'ui', 'password-rules'],
    'sidebar' => 'student',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main spf-main">
            <div class="dashboard-header">
                <h1 class="dashboard-title">Profil Saya</h1>
                <p class="dashboard-subtitle">Kelola informasi akun dan lihat ringkasan aktivitas belajar Anda.</p>
            </div>

            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-card-icon blue"><i class="bi bi-journal-bookmark"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statCourses">0</div>
                        <div class="stat-card-label">Kursus Aktif</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon green"><i class="bi bi-check-circle"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statLessons">0</div>
                        <div class="stat-card-label">Pelajaran Selesai</div>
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

            <div class="spf-grid">
                <div class="spf-col">
                    <div class="spf-idcard" aria-label="Kartu siswa">
                        <div class="spf-idcard-top">
                            <strong class="spf-idcard-brand">ELIPS ACADEMY</strong>
                            <span class="spf-idcard-tag">KARTU SISWA</span>
                        </div>
                        <div class="spf-idcard-who">
                            <div class="spf-idcard-avatar" id="profileAvatar" aria-hidden="true">BS</div>
                            <div class="spf-idcard-names">
                                <div class="spf-idcard-name" id="profileName">Budi Santoso</div>
                                <div class="spf-idcard-mail" id="profileEmail">budi.student@example.com</div>
                            </div>
                        </div>
                        <dl class="spf-idcard-meta">
                            <div><dt>ID Peserta</dt><dd id="profileId">-</dd></div>
                            <div><dt>Sejak</dt><dd id="profileCreatedAt">-</dd></div>
                            <div><dt>Status</dt><dd id="profileStatus">Aktif</dd></div>
                        </dl>
                    </div>

                    <div class="dashboard-section">
                        <div class="dashboard-section-header">
                            <h2 class="dashboard-section-title">Ubah Data Profil</h2>
                        </div>
                        <form id="profileForm" class="pf-form" novalidate>
                            <div class="form-group">
                                <label class="form-label" for="profileNameInput">Nama Lengkap *</label>
                                <input type="text" id="profileNameInput" class="form-input" placeholder="Nama lengkap" autocomplete="name" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="profileEmailInput">Email</label>
                                <input type="email" id="profileEmailInput" class="form-input spf-readonly" readonly>
                                <small class="pf-hint">Email digunakan untuk login dan tidak dapat diubah sendiri.</small>
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="profilePhoneInput">No. Telepon</label>
                                <input type="tel" id="profilePhoneInput" class="form-input" placeholder="08xxxxxxxxxx" autocomplete="tel">
                            </div>
                            <div class="pf-actions">
                                <button type="submit" class="btn btn-primary"><i class="bi bi-check-lg"></i> Simpan Perubahan</button>
                                <button type="button" class="btn btn-ghost" id="resetProfileBtn"><i class="bi bi-arrow-counterclockwise"></i> Reset</button>
                            </div>
                        </form>
                    </div>

                    <div class="dashboard-section">
                        <div class="dashboard-section-header">
                            <div>
                                <h2 class="dashboard-section-title">Ubah Kata Sandi</h2>
                                <p class="pf-hint">Setelah diubah, perangkat lain akan keluar otomatis.</p>
                            </div>
                        </div>
                        <form id="pfPasswordForm" class="pf-form" novalidate>
                            <div class="form-group">
                                <label class="form-label" for="pfPwCurrent">Sandi lama</label>
                                <div class="pf-pw">
                                    <input type="password" id="pfPwCurrent" class="form-input" autocomplete="current-password" required>
                                    <button type="button" class="pf-eye" data-toggle-password="pfPwCurrent" aria-label="Tampilkan sandi lama" aria-pressed="false"><i class="bi bi-eye" aria-hidden="true"></i></button>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="pfPwNew">Sandi baru</label>
                                <div class="pf-pw">
                                    <input type="password" id="pfPwNew" class="form-input" autocomplete="new-password" required>
                                    <button type="button" class="pf-eye" data-toggle-password="pfPwNew" aria-label="Tampilkan sandi baru" aria-pressed="false"><i class="bi bi-eye" aria-hidden="true"></i></button>
                                </div>
                                <ul class="pw-rules" id="pfPwRules" aria-live="polite"></ul>
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="pfPwConfirm">Ulangi sandi baru</label>
                                <div class="pf-pw">
                                    <input type="password" id="pfPwConfirm" class="form-input" autocomplete="new-password" required>
                                    <button type="button" class="pf-eye" data-toggle-password="pfPwConfirm" aria-label="Tampilkan konfirmasi sandi" aria-pressed="false"><i class="bi bi-eye" aria-hidden="true"></i></button>
                                </div>
                            </div>
                            <div class="pf-actions">
                                <button type="submit" class="btn btn-primary"><i class="bi bi-key"></i> Ubah Sandi</button>
                            </div>
                        </form>
                    </div>
                </div>

                <div class="spf-col">
                    <div class="dashboard-section">
                        <div class="dashboard-section-header">
                            <h2 class="dashboard-section-title">Kursus Saya</h2>
                            <a href="<?= url('student/courses.php') ?>" class="btn btn-ghost spf-link">Lihat semua</a>
                        </div>
                        <div class="dashboard-section-body"><div class="spf-list" id="spfCourses"></div></div>
                    </div>

                    <div class="dashboard-section">
                        <div class="dashboard-section-header">
                            <h2 class="dashboard-section-title">Sertifikat</h2>
                            <a href="<?= url('student/certificates.php') ?>" class="btn btn-ghost spf-link">Semua sertifikat</a>
                        </div>
                        <div class="dashboard-section-body"><div class="spf-list" id="spfCerts"></div></div>
                    </div>

                    <div class="dashboard-section">
                        <div class="dashboard-section-header">
                            <h2 class="dashboard-section-title">Kehadiran</h2>
                            <a href="<?= url('student/dashboard.php') ?>" class="btn btn-ghost spf-link">Detail di Dashboard</a>
                        </div>
                        <div class="dashboard-section-body"><div class="spf-list" id="spfAttendance"></div></div>
                    </div>

                    <div class="dashboard-section">
                        <div class="dashboard-section-header">
                            <h2 class="dashboard-section-title">Tagihan</h2>
                            <a href="<?= url('student/dashboard.php') ?>#billingSection" class="btn btn-ghost spf-link">Buka tagihan</a>
                        </div>
                        <div class="dashboard-section-body"><div class="spf-list" id="spfBilling"></div></div>
                    </div>
                </div>
            </div>
        </main>
<?php end_layout(); ?>