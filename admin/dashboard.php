<?php
// Direktori: admin/dashboard.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/dashboard',
    'roles' => ['admin'],
    'title' => 'Dashboard Admin - ELIPS LMS',
    'area' => 'admin',
    'scripts' => ['@crud', 'ui', 'attendance', 'dashboard-analytics', 'certificate-pickup'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'css' => ['dashboard-glass'],
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main">
            <div class="dashboard-header">
                <h1 class="dashboard-title">Dashboard Admin</h1>
                <p class="dashboard-subtitle">Ringkasan keseluruhan sistem LMS</p>
            </div>

            <div class="dashboard-split">
            <div class="dashboard-col-main">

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

            <section class="attendance-hero" aria-labelledby="certPickupHeroTitle" style="margin-top:1rem">
                <div class="attendance-hero-content">
                    <div class="attendance-hero-icon" style="background:linear-gradient(135deg,#0ea5e9,#2563eb)">
                        <i class="bi bi-qr-code-scan"></i>
                    </div>
                    <div class="attendance-hero-text">
                        <h2 class="attendance-hero-title" id="certPickupHeroTitle">Ambil Sertifikat</h2>
                        <p class="attendance-hero-description">
                            Scan QR/barcode sertifikat untuk menemukan data peserta, lalu ambil foto bukti penyerahan sertifikat.
                        </p>
                        <div class="attendance-hero-status">Status pengambilan akan tercatat pada halaman Sertifikat.</div>
                    </div>
                </div>
                <div class="attendance-hero-actions">
                    <button type="button" class="btn btn-primary btn-lg" data-cert-pickup-open>
                        <i class="bi bi-qr-code-scan"></i> Scan Ambil Sertifikat
                    </button>
                </div>
            </section>

            <section class="an-main" id="anMain" aria-labelledby="anTitle">
                <div class="an-head">
                    <div>
                        <h2 class="an-title" id="anTitle">Analitik Pembelajaran</h2>
                        <p class="an-summary" id="anSummary" aria-live="polite"></p>
                    </div>
                    <button type="button" class="btn btn-ghost" id="anReset"><i class="bi bi-arrow-counterclockwise"></i> Atur ulang</button>
                </div>

                <form class="an-filters" onsubmit="return false" aria-label="Filter analitik">
                    <div class="an-presets" role="group" aria-label="Periode">
                        <button type="button" class="an-chip" data-preset="7" aria-pressed="false">7 hari</button>
                        <button type="button" class="an-chip" data-preset="30" aria-pressed="true">30 hari</button>
                        <button type="button" class="an-chip" data-preset="90" aria-pressed="false">90 hari</button>
                        <button type="button" class="an-chip" data-preset="year" aria-pressed="false">Tahun ini</button>
                        <button type="button" class="an-chip" data-preset="all" aria-pressed="false">Semua</button>
                        <button type="button" class="an-chip" data-preset="custom" aria-pressed="false">Kustom</button>
                    </div>
                    <div class="an-custom" id="anCustom" hidden>
                        <label class="an-field"><span>Dari</span><input type="date" id="anFrom" class="form-input"></label>
                        <label class="an-field"><span>Sampai</span><input type="date" id="anTo" class="form-input"></label>
                    </div>
                    <div class="an-selects">
                        <label class="an-field"><span>Cabang</span><select id="anBranch" class="form-input"></select></label>
                        <label class="an-field"><span>Kursus</span><select id="anCourse" class="form-input"></select></label>
                        <label class="an-field"><span>Kelas</span><select id="anClass" class="form-input"></select></label>
                        <label class="an-field"><span>Tentor</span><select id="anInstructor" class="form-input"></select></label>
                        <label class="an-field"><span>Satuan waktu</span>
                            <select id="anGran" class="form-input">
                                <option value="auto">Otomatis</option>
                                <option value="day">Harian</option>
                                <option value="week">Mingguan</option>
                                <option value="month">Bulanan</option>
                            </select>
                        </label>
                    </div>
                    <p class="an-notice" id="anNotice" role="alert" hidden></p>
                </form>

                <div class="an-kpis" id="anKpis"></div>

                <article class="an-card">
                    <header class="an-card-head">
                        <div>
                            <h3 class="an-card-title">Siswa baru &amp; siswa lulus</h3>
                            <p class="an-card-sub">Pendaftaran baru dan kelulusan per periode</p>
                        </div>
                        <div class="an-card-tools">
                            <div class="an-legend" id="anLegendPeople"></div>
                            <button type="button" class="an-toggle" data-toggle-table aria-pressed="false"><i class="bi bi-table"></i> <span>Tabel</span></button>
                        </div>
                    </header>
                    <div class="an-plot" id="anChartPeople"></div>
                    <div class="an-tablebox" id="anTablePeople"></div>
                </article>

                <article class="an-card">
                    <header class="an-card-head">
                        <div>
                            <h3 class="an-card-title">Rasio kelas tepat waktu</h3>
                            <p class="an-card-sub">Sesi tepat waktu dibanding seluruh sesi yang selesai atau berubah</p>
                        </div>
                        <div class="an-card-tools">
                            <button type="button" class="an-toggle" data-toggle-table aria-pressed="false"><i class="bi bi-table"></i> <span>Tabel</span></button>
                        </div>
                    </header>
                    <div class="an-ratio">
                        <div class="an-ratio-hero">
                            <div class="an-ratio-value" id="anRatioValue">–</div>
                            <div class="an-ratio-sub" id="anRatioSub"></div>
                            <div class="an-meter" id="anMeter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Rasio tepat waktu">
                                <span class="an-meter-fill" id="anMeterFill"></span>
                            </div>
                            <div class="an-comp-bar" id="anCompBar" aria-hidden="true"></div>
                            <ul class="an-comp-list" id="anCompList"></ul>
                        </div>
                        <div class="an-plot" id="anChartRatio"></div>
                    </div>
                    <div class="an-tablebox" id="anTableRatio"></div>
                </article>

                <article class="an-card">
                    <header class="an-card-head">
                        <div>
                            <h3 class="an-card-title">Reschedule &amp; batal</h3>
                            <p class="an-card-sub">Sesi yang dipindah jadwal dan sesi yang dibatalkan</p>
                        </div>
                        <div class="an-card-tools">
                            <div class="an-legend" id="anLegendMove"></div>
                            <button type="button" class="an-toggle" data-toggle-table aria-pressed="false"><i class="bi bi-table"></i> <span>Tabel</span></button>
                        </div>
                    </header>
                    <div class="an-plot" id="anChartMove"></div>
                    <div class="an-tablebox" id="anTableMove"></div>
                </article>

                <article class="an-card">
                    <header class="an-card-head">
                        <div>
                            <h3 class="an-card-title" id="anRankTitle">Ketepatan waktu per kursus</h3>
                            <p class="an-card-sub">Diurutkan dari rasio tertinggi</p>
                        </div>
                        <div class="an-card-tools">
                            <div class="an-presets" role="group" aria-label="Kelompokkan berdasarkan">
                                <button type="button" class="an-chip" data-by="course" aria-pressed="true">Kursus</button>
                                <button type="button" class="an-chip" data-by="branch" aria-pressed="false">Cabang</button>
                                <button type="button" class="an-chip" data-by="class" aria-pressed="false">Kelas</button>
                                <button type="button" class="an-chip" data-by="instructor" aria-pressed="false">Tentor</button>
                            </div>
                            <button type="button" class="an-toggle" data-toggle-table aria-pressed="false"><i class="bi bi-table"></i> <span>Tabel</span></button>
                        </div>
                    </header>
                    <div class="an-plot" id="anRank"></div>
                    <button type="button" class="an-more" id="anRankMore" hidden></button>
                    <div class="an-tablebox" id="anTableRank"></div>
                </article>

                <details class="an-method">
                    <summary>Cara data dihitung</summary>
                    <ul>
                        <li><strong>Siswa baru</strong>: pendaftaran siswa ke kelas pada tanggal daftar, tidak termasuk yang dibatalkan.</li>
                        <li><strong>Siswa lulus</strong>: pendaftaran berstatus selesai, pada tanggal sertifikat disetujui (atau tanggal pembaruan bila belum ada sertifikat).</li>
                        <li><strong>Tepat waktu</strong>: sesi selesai yang bukan hasil jadwal ulang.</li>
                        <li><strong>Reschedule</strong>: sesi yang jadwalnya dipindah. <strong>Batal</strong>: sesi berstatus dibatalkan.</li>
                        <li><strong>Rasio tepat waktu</strong>: tepat waktu dibagi jumlah sesi tepat waktu, reschedule, batal, dan tidak hadir.</li>
                        <li>Perubahan pada kartu dibandingkan dengan periode sebelumnya yang sama panjangnya.</li>
                    </ul>
                </details>
            </section>
            </div>

            <aside class="dashboard-col-side" aria-labelledby="schedTitle">
                <section class="dashboard-section sched-card">
                    <div class="dashboard-section-header">
                        <div>
                            <h2 class="dashboard-section-title" id="schedTitle">Kalender &amp; Jadwal</h2>
                            <p class="attendance-history-hint" id="schedToday">Memuat jadwal&hellip;</p>
                        </div>
                        <a href="<?= url('admin/schedule.php') ?>" class="btn btn-ghost">Buka <i class="bi bi-arrow-right"></i></a>
                    </div>
                    <div class="dashboard-section-body sched-body">
                        <div class="mini-cal">
                            <div class="mini-cal-head">
                                <button type="button" class="mini-cal-nav" id="miniCalPrev" aria-label="Bulan sebelumnya"><i class="bi bi-chevron-left"></i></button>
                                <div class="mini-cal-title" id="miniCalTitle" aria-live="polite"></div>
                                <button type="button" class="mini-cal-nav" id="miniCalNext" aria-label="Bulan berikutnya"><i class="bi bi-chevron-right"></i></button>
                            </div>
                            <div class="mini-cal-grid" id="miniCalGrid" role="grid" aria-labelledby="miniCalTitle"></div>
                        </div>
                        <div class="sched-agenda" id="schedAgenda"></div>
                    </div>
                </section>
            </aside>
            </div>
        </main>
    </div>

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
<?php end_layout(); ?>