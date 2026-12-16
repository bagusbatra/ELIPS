<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
$u = function_exists('elips_current_user') ? elips_current_user() : null;
$isOperasional = is_array($u) && ($u['role'] ?? '') === 'karyawan' && ($u['division'] ?? '') === 'operasional';
$isKeuangan = is_array($u) && ($u['role'] ?? '') === 'karyawan' && ($u['division'] ?? '') === 'keuangan';
$isMarketing = is_array($u) && ($u['role'] ?? '') === 'karyawan' && ($u['division'] ?? '') === 'marketing';
$isGlass = $isOperasional || $isKeuangan || $isMarketing;
$page = [
    'page_script' => 'employee/shared/attendance',
    'roles' => ['karyawan'],
    'title' => 'Absensi Karyawan - ELIPS LMS',
    'scripts' => ['@crud', 'ui', 'attendance'],
    'navbar' => $isGlass ? 'none' : 'employee-attendance',
    'sidebar' => $isOperasional ? 'employee-operasional' : ($isKeuangan ? 'employee-keuangan' : ($isMarketing ? 'employee-marketing' : null)),
    'body_class' => $isGlass ? 'dash-glass' : '',
    'css' => $isGlass ? ['dashboard-glass'] : [],
    'head_extra' => $isGlass ? '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">' : '',
];
if ($isGlass) {
    layout('app', $page);
} else {
    layout('page', $page);
}
?>
    <main class="dashboard-main"<?= $isGlass ? '' : ' style="margin: 0 auto; width: 100%;"' ?>>
        <div class="dashboard-header">
            <h1 class="dashboard-title">Absensi Karyawan</h1>
            <p class="dashboard-subtitle" id="employeeGreeting">
                Catat kehadiran harian Anda langsung dari perangkat ini.
            </p>
        </div>

        <section class="attendance-hero" aria-labelledby="attendanceHeroTitle">
            <div class="attendance-hero-content">
                <div class="attendance-hero-icon">
                    <i class="bi bi-camera-video-fill"></i>
                </div>
                <div class="attendance-hero-text">
                    <h2 class="attendance-hero-title" id="attendanceHeroTitle">Absensi Kehadiran</h2>
                    <p class="attendance-hero-description">
                        Klik tombol absen untuk membuka kamera. Foto, jam, lokasi, dan informasi
                        perangkat akan direkam otomatis sebagai bukti kehadiran.
                    </p>
                    <div class="attendance-hero-status" id="attendanceHeroStatus">
                        Memuat status absensi hari ini&hellip;
                    </div>
                    <div class="attendance-hero-today">
                        <span class="attendance-pill" id="attendanceTodayIn">
                            <i class="bi bi-box-arrow-in-right"></i> Masuk: &ndash;
                        </span>
                        <span class="attendance-pill" id="attendanceTodayOut">
                            <i class="bi bi-box-arrow-right"></i> Pulang: &ndash;
                        </span>
                    </div>
                </div>
            </div>
            <div class="attendance-hero-actions" id="attendanceHeroActions">
                <button type="button" class="btn btn-primary btn-lg" id="attendanceBtnIn"
                    onclick="openAttendanceModal('in')" style="display: none;">
                    <i class="bi bi-camera"></i> Absen Masuk
                </button>
                <button type="button" class="btn btn-primary btn-lg" id="attendanceBtnOut"
                    onclick="openAttendanceModal('out')" style="display: none;">
                    <i class="bi bi-camera-fill"></i> Absen Pulang
                </button>
                <div class="attendance-done" id="attendanceDone" style="display: none;">
                    <i class="bi bi-check-circle-fill"></i> Absensi hari ini lengkap
                </div>
            </div>
        </section>

        <div class="dashboard-section" id="attendanceHistorySection">
            <div class="dashboard-section-header">
                <div>
                    <h2 class="dashboard-section-title">Riwayat Absensi Saya</h2>
                    <p class="attendance-history-hint">
                        Catatan terbaru lengkap dengan foto dan metadata perangkat.
                    </p>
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
    </main>

    <!-- Modal Absensi: kamera, foto, dan catatan -->
    <div id="attendanceModal" class="attendance-modal" style="display: none;">
        <div class="attendance-modal-card attendance-capture-card" role="dialog" aria-modal="true"
            aria-labelledby="attendanceModalTitle">
            <div class="attendance-modal-header">
                <div>
                    <h3 class="attendance-modal-title" id="attendanceModalTitle">Absen Masuk</h3>
                    <p class="attendance-modal-subtitle" id="attendanceModalSubtitle">
                        Ambil foto melalui kamera atau unggah foto sebagai alternatif.
                    </p>
                </div>
            </div>
            <div class="attendance-modal-body attendance-capture-body">
                <div class="attendance-camera-panel">
                    <div class="attendance-camera-stage">
                        <video id="attendanceVideo" autoplay playsinline muted style="display: none;"></video>
                        <canvas id="attendanceCanvas" style="display: none;"></canvas>
                        <img id="attendancePreview" alt="Pratinjau foto absensi" style="display: none;">
                        <div class="attendance-camera-placeholder" id="attendanceCameraPlaceholder">
                            <i class="bi bi-camera-video"></i>
                            <p>Kamera belum aktif</p>
                            <small>Klik &ldquo;Nyalakan Kamera&rdquo; atau unggah foto sebagai alternatif.</small>
                        </div>
                        <div class="attendance-camera-marker" id="attendanceCameraMarker" style="display: none;">
                            <span><i class="bi bi-record-circle"></i> Kamera aktif</span>
                        </div>
                    </div>
                    <div class="attendance-camera-controls">
                        <button type="button" class="btn btn-primary" id="attendanceCaptureBtn"
                            onclick="captureAttendancePhoto()" disabled>
                            <i class="bi bi-camera"></i> Ambil Foto
                        </button>
                        <button type="button" class="btn btn-ghost" id="attendanceRetakeBtn"
                            onclick="retakeAttendancePhoto()" style="display: none;">
                            <i class="bi bi-arrow-counterclockwise"></i> Ulangi
                        </button>
                        <button type="button" class="btn btn-outline" id="attendanceStartBtn"
                            onclick="startAttendanceCamera()">
                            <i class="bi bi-camera-video"></i> Nyalakan Kamera
                        </button>
                        <label class="btn btn-ghost attendance-upload-btn">
                            <i class="bi bi-upload"></i> Unggah Foto
                            <input type="file" id="attendanceFile" accept="image/*" capture="user"
                                onchange="handleAttendanceFile(event)" hidden>
                        </label>
                    </div>
                </div>
                <form class="attendance-meta-panel" id="attendanceForm" onsubmit="return saveStaffAttendance(event)">
                    <div class="form-group">
                        <label class="form-label" for="attendanceNotes">Catatan</label>
                        <textarea id="attendanceNotes" class="form-input" rows="2" maxlength="2000"
                            placeholder="Catatan tambahan (opsional)"></textarea>
                    </div>
                    <div class="attendance-modal-actions">
                        <button type="button" class="btn btn-ghost" onclick="closeAttendanceModal()">Batal</button>
                        <button type="submit" class="btn btn-primary" id="attendanceSaveBtn" disabled>
                            <i class="bi bi-check2-circle"></i> Simpan Absensi
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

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

    <!-- Modal Absensi Berhasil: hanya bisa ditutup lewat tombol Selesai -->
    <div id="attendanceSuccessModal" class="attendance-modal" style="display: none;">
        <div class="attendance-modal-card attendance-detail-card attendance-success-card" role="alertdialog"
            aria-modal="true" aria-labelledby="attendanceSuccessTitle">
            <div class="attendance-success-header">
                <div class="attendance-success-icon"><i class="bi bi-check-lg"></i></div>
                <h3 class="attendance-modal-title" id="attendanceSuccessTitle">Absensi Berhasil Disimpan</h3>
                <p class="attendance-modal-subtitle" id="attendanceSuccessSubtitle"></p>
            </div>
            <div class="attendance-detail-body" id="attendanceSuccessBody"></div>
            <div class="attendance-success-footer">
                <button type="button" class="btn btn-primary btn-lg" onclick="closeAttendanceSuccess()">Selesai</button>
            </div>
        </div>
    </div>
<?php end_layout(); ?>
