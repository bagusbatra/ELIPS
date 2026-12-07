<?php
// Direktori: instructor/profile.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'instructor/profile',
    'roles' => ['instruktur'],
    'title' => 'Profil Saya - ELIPS LMS',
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
            <div class="dashboard-header">
                <h1 class="dashboard-title">Profil Saya</h1>
                <p class="dashboard-subtitle">Kelola informasi akun instruktur dan lihat ringkasan kursus yang Anda ampu.</p>
            </div>

            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-card-icon blue"><i class="bi bi-journal-bookmark"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statCourses">0</div>
                        <div class="stat-card-label">Kursus Diampu</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon green"><i class="bi bi-people"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statStudents">0</div>
                        <div class="stat-card-label">Peserta Aktif</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon orange"><i class="bi bi-collection-play"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statLessons">0</div>
                        <div class="stat-card-label">Total Pelajaran</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon purple"><i class="bi bi-patch-check"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statCertificates">0</div>
                        <div class="stat-card-label">Sertifikat Terbit</div>
                    </div>
                </div>
            </div>

            <div class="tg-profile-grid">
                <section class="dashboard-section" aria-label="Informasi akun">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Informasi akun</h2>
                    </div>
                    <div class="tg-pcard">
                        <div class="tg-pid">
                            <div class="dashboard-avatar tg-avatar-lg" id="profileAvatar">AF</div>
                            <strong class="tg-pname" id="profileName">-</strong>
                            <span class="tg-dim" id="profileEmail">-</span>
                            <div class="tg-actions">
                                <span class="badge badge-primary"><i class="bi bi-person-badge"></i> Instruktur</span>
                                <span class="badge badge-success" id="profileStatus"><i class="bi bi-check-circle"></i> Aktif</span>
                            </div>
                        </div>
                        <dl class="tg-kv">
                            <div><dt>ID instruktur</dt><dd id="profileId">-</dd></div>
                            <div><dt>No. telepon</dt><dd id="profilePhone">-</dd></div>
                            <div><dt>Terdaftar sejak</dt><dd id="profileCreatedAt">-</dd></div>
                        </dl>
                    </div>
                </section>

                <section class="dashboard-section" aria-label="Ubah data profil">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Ubah data profil</h2>
                    </div>
                    <div class="tg-pcard">
                        <form id="profileForm" class="tg-form">
                            <div class="tg-fld">
                                <label for="profileNameInput">Nama lengkap *</label>
                                <input type="text" id="profileNameInput" class="form-input" placeholder="Nama lengkap" required>
                            </div>
                            <div class="tg-fld">
                                <label for="profileEmailInput">Email</label>
                                <input type="email" id="profileEmailInput" class="form-input" readonly>
                                <small class="tg-hint">Email digunakan untuk login dan tidak dapat diubah sendiri.</small>
                            </div>
                            <div class="tg-fld">
                                <label for="profilePhoneInput">No. telepon</label>
                                <input type="tel" id="profilePhoneInput" class="form-input" placeholder="08xxxxxxxxxx">
                            </div>
                            <div class="tg-actions">
                                <button type="submit" class="btn btn-primary"><i class="bi bi-check-lg"></i> Simpan Perubahan</button>
                                <button type="button" class="btn btn-ghost" id="resetProfileBtn"><i class="bi bi-arrow-counterclockwise"></i> Reset</button>
                            </div>
                        </form>
                    </div>
                </section>
            </div>

            <section class="dashboard-section" aria-label="Ringkasan kursus">
                <div class="dashboard-section-header">
                    <h2 class="dashboard-section-title">Ringkasan kursus</h2>
                    <a href="<?= url('instructor/manage-course.php') ?>" class="btn btn-ghost">Kelola Kursus <i class="bi bi-arrow-right"></i></a>
                </div>
                <div class="tg-tablewrap">
                    <table class="dashboard-table">
                        <thead>
                            <tr><th>Kursus</th><th>Peserta</th><th>Modul / Pelajaran</th><th>Status</th><th>Aksi</th></tr>
                        </thead>
                        <tbody id="profileCoursesBody"></tbody>
                    </table>
                </div>
            </section>
        </main>
<?php end_layout(); ?>