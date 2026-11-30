<?php
// Direktori: admin/profile.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/profile',
    'roles' => ['admin'],
    'title' => 'Profil - ELIPS LMS',
    'area' => 'admin',
    'scripts' => ['@crud', 'ui', 'password-rules', 'attendance'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'css' => ['dashboard-glass'],
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main pf-main">
            <div class="dashboard-header">
                <h1 class="dashboard-title">Profil</h1>
                <p class="dashboard-subtitle">Kelola akun, lihat riwayat absen, dan ajukan cuti atau lembur.</p>
            </div>

            <nav class="pf-tabs" role="tablist" aria-label="Menu profil">
                <button type="button" class="pf-tab is-active" role="tab" id="tab-akun" data-tab="akun" aria-selected="true" aria-controls="pf-akun">
                    <i class="bi bi-person-gear"></i><span>Kelola Akun</span>
                </button>
                <button type="button" class="pf-tab" role="tab" id="tab-absen" data-tab="absen" aria-selected="false" aria-controls="pf-absen" tabindex="-1">
                    <i class="bi bi-calendar2-check"></i><span>Riwayat Absen</span>
                </button>
                <button type="button" class="pf-tab" role="tab" id="tab-cuti" data-tab="cuti" aria-selected="false" aria-controls="pf-cuti" tabindex="-1">
                    <i class="bi bi-sun"></i><span>Pengajuan Cuti</span>
                </button>
                <button type="button" class="pf-tab" role="tab" id="tab-lembur" data-tab="lembur" aria-selected="false" aria-controls="pf-lembur" tabindex="-1">
                    <i class="bi bi-moon-stars"></i><span>Pengajuan Lembur</span>
                </button>
            </nav>

            <!-- ====== Kelola Akun ====== -->
            <section class="pf-panel" id="pf-akun" role="tabpanel" aria-labelledby="tab-akun">
                <div class="pf-grid pf-grid-account">
                    <div class="dashboard-section pf-card">
                        <div class="pf-identity">
                            <div class="pf-avatar" id="pfAvatar">AD</div>
                            <div class="pf-name" id="pfName">Administrator</div>
                            <div class="pf-email" id="pfEmail">-</div>
                            <div class="pf-badges">
                                <span class="badge badge-primary"><i class="bi bi-shield-check"></i> Admin</span>
                                <span class="badge badge-success" id="pfStatus"><i class="bi bi-check-circle"></i> Aktif</span>
                            </div>
                        </div>
                        <dl class="pf-facts">
                            <div><dt>ID Pengguna</dt><dd id="pfId">-</dd></div>
                            <div><dt>No. Telepon</dt><dd id="pfPhone">-</dd></div>
                            <div><dt>Terdaftar sejak</dt><dd id="pfSince">-</dd></div>
                        </dl>
                    </div>

                    <div class="pf-stack">
                        <div class="dashboard-section pf-card">
                            <div class="dashboard-section-header"><h2 class="dashboard-section-title">Data profil</h2></div>
                            <form class="pf-form" id="pfProfileForm" novalidate>
                                <div class="form-group">
                                    <label class="form-label" for="pfNameInput">Nama lengkap</label>
                                    <input type="text" id="pfNameInput" class="form-input" autocomplete="name" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="pfEmailInput">Email</label>
                                    <input type="email" id="pfEmailInput" class="form-input" readonly>
                                    <small class="pf-hint">Email dipakai untuk masuk dan diubah lewat menu Kelola Pengguna.</small>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="pfPhoneInput">No. telepon</label>
                                    <input type="tel" id="pfPhoneInput" class="form-input" autocomplete="tel" placeholder="08xxxxxxxxxx">
                                </div>
                                <div class="pf-actions">
                                    <button type="submit" class="btn btn-primary"><i class="bi bi-check-lg"></i> Simpan perubahan</button>
                                    <button type="button" class="btn btn-ghost" id="pfProfileReset"><i class="bi bi-arrow-counterclockwise"></i> Reset</button>
                                </div>
                            </form>
                        </div>

                        <div class="dashboard-section pf-card">
                            <div class="dashboard-section-header">
                                <div>
                                    <h2 class="dashboard-section-title">Ubah kata sandi</h2>
                                    <p class="attendance-history-hint">Setelah diubah, perangkat lain akan keluar otomatis.</p>
                                </div>
                            </div>
                            <form class="pf-form" id="pfPasswordForm" novalidate>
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
                                    <button type="submit" class="btn btn-primary"><i class="bi bi-key"></i> Ubah sandi</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            <!-- ====== Riwayat Absen ====== -->
            <section class="pf-panel" id="pf-absen" role="tabpanel" aria-labelledby="tab-absen" hidden>
                <div class="dashboard-section pf-card" id="attendanceHistorySection">
                    <div class="dashboard-section-header">
                        <div>
                            <h2 class="dashboard-section-title">Riwayat absensi saya</h2>
                            <p class="attendance-history-hint">Catatan terbaru lengkap dengan foto dan metadata perangkat.</p>
                        </div>
                        <div class="attendance-history-tools">
                            <span class="attendance-history-count" id="attendanceHistoryCount">0 catatan</span>
                            <button type="button" class="btn btn-ghost" onclick="loadAttendanceHistory()">
                                <i class="bi bi-arrow-clockwise"></i> Muat Ulang
                            </button>
                        </div>
                    </div>
                    <div class="dashboard-section-body">
                        <div class="attendance-history" id="attendanceHistory">
                            <div class="attendance-empty">Memuat riwayat absensi&hellip;</div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- ====== Pengajuan Cuti ====== -->
            <section class="pf-panel" id="pf-cuti" role="tabpanel" aria-labelledby="tab-cuti" hidden>
                <div class="pf-grid pf-grid-request">
                    <div class="dashboard-section pf-card">
                        <div class="dashboard-section-header"><h2 class="dashboard-section-title">Ajukan cuti</h2></div>
                        <form class="pf-form" id="leaveForm" novalidate>
                            <div class="form-group">
                                <label class="form-label" for="leaveType">Jenis cuti</label>
                                <select id="leaveType" class="form-input">
                                    <option value="tahunan">Cuti tahunan</option>
                                    <option value="sakit">Cuti sakit</option>
                                    <option value="izin">Izin khusus</option>
                                    <option value="lainnya">Lainnya</option>
                                </select>
                            </div>
                            <div class="pf-two">
                                <div class="form-group">
                                    <label class="form-label" for="leaveStart">Mulai</label>
                                    <input type="date" id="leaveStart" class="form-input" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="leaveEnd">Selesai</label>
                                    <input type="date" id="leaveEnd" class="form-input" required>
                                </div>
                            </div>
                            <div class="pf-calc" id="leaveCalc" aria-live="polite">Pilih tanggal untuk melihat lamanya cuti.</div>
                            <div class="form-group">
                                <label class="form-label" for="leaveReason">Alasan</label>
                                <textarea id="leaveReason" class="form-input" rows="3" maxlength="1000" placeholder="Jelaskan keperluan cuti" required></textarea>
                            </div>
                            <div class="pf-actions">
                                <button type="submit" class="btn btn-primary"><i class="bi bi-send"></i> Kirim pengajuan</button>
                            </div>
                        </form>
                    </div>
                    <div class="dashboard-section pf-card">
                        <div class="dashboard-section-header">
                            <div>
                                <h2 class="dashboard-section-title">Pengajuan saya</h2>
                                <p class="attendance-history-hint" id="leaveSummary">Memuat…</p>
                            </div>
                        </div>
                        <div class="pf-chips" role="group" aria-label="Saring status cuti" data-filter-for="leave"></div>
                        <ul class="pf-list" id="leaveList"></ul>
                    </div>
                </div>
            </section>

            <!-- ====== Pengajuan Lembur ====== -->
            <section class="pf-panel" id="pf-lembur" role="tabpanel" aria-labelledby="tab-lembur" hidden>
                <div class="pf-grid pf-grid-request">
                    <div class="dashboard-section pf-card">
                        <div class="dashboard-section-header"><h2 class="dashboard-section-title">Ajukan lembur</h2></div>
                        <form class="pf-form" id="overtimeForm" novalidate>
                            <div class="form-group">
                                <label class="form-label" for="otDate">Tanggal lembur</label>
                                <input type="date" id="otDate" class="form-input" required>
                            </div>
                            <div class="pf-two">
                                <div class="form-group">
                                    <label class="form-label" for="otStart">Jam mulai</label>
                                    <input type="time" id="otStart" class="form-input" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="otEnd">Jam selesai</label>
                                    <input type="time" id="otEnd" class="form-input" required>
                                </div>
                            </div>
                            <div class="pf-calc" id="otCalc" aria-live="polite">Isi jam untuk melihat durasi lembur.</div>
                            <div class="form-group">
                                <label class="form-label" for="otReason">Alasan</label>
                                <textarea id="otReason" class="form-input" rows="3" maxlength="1000" placeholder="Pekerjaan apa yang dilembur" required></textarea>
                            </div>
                            <div class="pf-actions">
                                <button type="submit" class="btn btn-primary"><i class="bi bi-send"></i> Kirim pengajuan</button>
                            </div>
                        </form>
                    </div>
                    <div class="dashboard-section pf-card">
                        <div class="dashboard-section-header">
                            <div>
                                <h2 class="dashboard-section-title">Pengajuan saya</h2>
                                <p class="attendance-history-hint" id="otSummary">Memuat…</p>
                            </div>
                        </div>
                        <div class="pf-chips" role="group" aria-label="Saring status lembur" data-filter-for="overtime"></div>
                        <ul class="pf-list" id="otList"></ul>
                    </div>
                </div>
            </section>
        </main>

    <!-- Modal Detail Absensi -->
    <div id="attendanceDetailModal" class="attendance-modal" style="display: none;">
        <div class="attendance-modal-card attendance-detail-card" role="dialog" aria-modal="true"
            aria-labelledby="attendanceDetailTitle">
            <div class="attendance-modal-header">
                <div>
                    <h3 class="attendance-modal-title" id="attendanceDetailTitle">Detail Absensi</h3>
                    <p class="attendance-modal-subtitle" id="attendanceDetailSubtitle">Metadata lengkap catatan absensi.</p>
                </div>
                <button type="button" class="attendance-modal-close" onclick="closeAttendanceDetail()" aria-label="Tutup">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
            <div class="attendance-detail-body" id="attendanceDetailBody"></div>
        </div>
    </div>

<?php end_layout(); ?>