<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
$u = function_exists('elips_current_user') ? elips_current_user() : null;
$division = is_array($u) ? (string) ($u['division'] ?? '') : '';
$isOperasional = is_array($u) && ($u['role'] ?? '') === 'karyawan' && $division === 'operasional';
$isKeuangan = is_array($u) && ($u['role'] ?? '') === 'karyawan' && $division === 'keuangan';
$isMarketing = is_array($u) && ($u['role'] ?? '') === 'karyawan' && $division === 'marketing';
$isNoNavbar = $isOperasional || $isKeuangan || $isMarketing;
$page = [
    'page_script' => 'employee/shared/dashboard',
    'roles' => ['karyawan'],
    'title' => 'Dashboard Karyawan - ELIPS LMS',
    'scripts' => $isOperasional
        ? ['@crud', 'ui', 'attendance', 'dashboard-analytics', 'certificate-pickup', 'employee/shared/dashboard', 'pages/admin/dashboard']
        : ['@crud', 'crud-marketing', 'ui', 'certificate-pickup', 'employee/shared/dashboard'],
    'navbar' => $isNoNavbar ? 'none' : 'employee-shared',
    'sidebar' => $isOperasional ? 'employee-operasional' : ($isKeuangan ? 'employee-keuangan' : ($isMarketing ? 'employee-marketing' : 'employee-shared')),
    'body_class' => 'dash-glass',
    'css' => ['dashboard-glass'],
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main">
            <div class="dashboard-header">
                <h1 class="dashboard-title">Dashboard Karyawan</h1>
                <p class="dashboard-subtitle" id="dashboardGreeting">Selamat datang. Berikut ringkasan kehadiran Anda.</p>
            </div>

<?php if ($isOperasional): ?>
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
                            Klik tombol absen untuk membuka kamera. Foto, jam, lokasi, dan informasi perangkat akan direkam otomatis sebagai bukti kehadiran.
                        </p>
                        <div class="attendance-hero-status" id="attendanceHeroStatus">Memuat status absensi hari ini&hellip;</div>
                        <div class="attendance-hero-today">
                            <span class="attendance-pill" id="attendanceTodayIn"><i class="bi bi-box-arrow-in-right"></i> Masuk: &ndash;</span>
                            <span class="attendance-pill" id="attendanceTodayOut"><i class="bi bi-box-arrow-right"></i> Pulang: &ndash;</span>
                        </div>
                    </div>
                </div>
                <div class="attendance-hero-actions" id="attendanceHeroActions">
                    <button type="button" class="btn btn-primary btn-lg" id="attendanceBtnIn" onclick="openAttendanceModal('in')" style="display: none;"><i class="bi bi-camera"></i> Absen Masuk</button>
                    <button type="button" class="btn btn-primary btn-lg" id="attendanceBtnOut" onclick="openAttendanceModal('out')" style="display: none;"><i class="bi bi-camera-fill"></i> Absen Pulang</button>
                    <div class="attendance-done" id="attendanceDone" style="display: none;"><i class="bi bi-check-circle-fill"></i> Absensi hari ini lengkap</div>
                </div>
            </section>

            <section class="attendance-hero" aria-labelledby="certPickupHeroTitle" style="margin-top:1rem">
                <div class="attendance-hero-content">
                    <div class="attendance-hero-icon" style="background:linear-gradient(135deg,#0ea5e9,#2563eb)">
                        <i class="bi bi-qr-code-scan"></i>
                    </div>
                    <div class="attendance-hero-text">
                        <h2 class="attendance-hero-title" id="certPickupHeroTitle">Ambil Sertifikat</h2>
                        <p class="attendance-hero-description">Scan QR/barcode sertifikat untuk menemukan data peserta, lalu ambil foto bukti penyerahan sertifikat.</p>
                        <div class="attendance-hero-status">Status pengambilan akan tercatat pada halaman Sertifikat.</div>
                    </div>
                </div>
                <div class="attendance-hero-actions">
                    <button type="button" class="btn btn-primary btn-lg" data-cert-pickup-open><i class="bi bi-qr-code-scan"></i> Scan Ambil Sertifikat</button>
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
                            <div class="an-ratio-value" id="anRatioValue">??"</div>
                            <div class="an-ratio-sub" id="anRatioSub"></div>
                            <div class="an-meter" id="anMeter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Rasio tepat waktu"><span class="an-meter-fill" id="anMeterFill"></span></div>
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
                        <a href="<?= url('employee/operasional/jadwal.php') ?>" class="btn btn-ghost">Buka <i class="bi bi-arrow-right"></i></a>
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
            <div id="operasionalArea" style="display: none;">
                <div class="dashboard-section marketing-hero">
                    <div class="dashboard-section-header">
                        <div>
                            <h2 class="dashboard-section-title">
                                <i class="bi bi-diagram-3"></i> Ringkasan Operasional
                            </h2>
                            <p class="form-hint" style="margin: 0.25rem 0 0;">
                                Ringkasan data operasional lintas semua cabang.
                            </p>
                        </div>
                        <div class="modal-actions" style="flex-wrap: wrap;">
                            <a href="<?= url('employee/operasional/siswa.php') ?>" class="btn btn-outline">
                                <i class="bi bi-mortarboard"></i> Siswa
                            </a>
                            <a href="<?= url('employee/operasional/tentor.php') ?>" class="btn btn-outline">
                                <i class="bi bi-easel"></i> Tentor
                            </a>
                            <a href="<?= url('employee/operasional/akademik.php') ?>" class="btn btn-outline">
                                <i class="bi bi-journal-bookmark"></i> Akademik
                            </a>
                            <a href="<?= url('employee/operasional/jadwal.php') ?>" class="btn btn-outline">
                                <i class="bi bi-calendar-week"></i> Kalender &amp; Jadwal
                            </a>
                        </div>
                    </div>
                    <div class="dashboard-section-body">
                        <div class="marketing-stats">
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Total Siswa</span>
                                <span class="marketing-stat-value" id="operasionalStatStudents">0</span>
                                <span class="marketing-stat-hint" id="operasionalStatStudentsHint">Peserta aktif</span>
                            </div>
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Total Tentor</span>
                                <span class="marketing-stat-value" id="operasionalStatInstructors">0</span>
                                <span class="marketing-stat-hint" id="operasionalStatInstructorsHint">Instruktur aktif</span>
                            </div>
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Kelas</span>
                                <span class="marketing-stat-value" id="operasionalStatClasses">0</span>
                                <span class="marketing-stat-hint" id="operasionalStatClassesHint">Semua cabang</span>
                            </div>
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Sesi Terjadwal</span>
                                <span class="marketing-stat-value" id="operasionalStatSessions">0</span>
                                <span class="marketing-stat-hint" id="operasionalStatSessionsHint">Mendatang</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Ringkasan per Cabang</h2>
                        <span class="badge badge-primary" id="operasionalBranchCount">0 cabang</span>
                    </div>
                    <div class="dashboard-section-body" style="padding: 0; overflow-x: auto;">
                        <table class="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Cabang</th>
                                    <th>Kelas</th>
                                    <th>Peserta Aktif</th>
                                    <th>Sesi Terjadwal</th>
                                </tr>
                            </thead>
                            <tbody id="operasionalBranchBody">
                                <tr><td colspan="4" style="text-align: center; color: var(--text-secondary);">Memuat ringkasan cabang&hellip;</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Jadwal Terdekat</h2>
                        <a href="<?= url('employee/operasional/jadwal.php') ?>" class="btn btn-ghost">Lihat Semua <i class="bi bi-arrow-right"></i></a>
                    </div>
                    <div class="dashboard-section-body" style="padding: 0; overflow-x: auto;">
                        <table class="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Tanggal</th>
                                    <th>Kelas</th>
                                    <th>Cabang</th>
                                    <th>Tentor</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody id="operasionalSessionBody">
                                <tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">Memuat jadwal&hellip;</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>


<?php else: ?>
            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-card-icon green">
                        <i class="bi bi-calendar2-check"></i>
                    </div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statToday">Belum Absen</div>
                        <div class="stat-card-label" id="statTodayLabel">Absen masuk belum tercatat</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon blue">
                        <i class="bi bi-calendar-month"></i>
                    </div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statMonthDays">0</div>
                        <div class="stat-card-label">Hari Absen Bulan Ini</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon orange">
                        <i class="bi bi-journal-check"></i>
                    </div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statMonthRecords">0</div>
                        <div class="stat-card-label">Catatan Bulan Ini</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon purple">
                        <i class="bi bi-diagram-3"></i>
                    </div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="statDivision">Tanpa divisi</div>
                        <div class="stat-card-label">Divisi Anda</div>
                    </div>
                </div>
            </div>

            <section class="attendance-hero" id="certPickupHero" aria-labelledby="certPickupHeroTitle" style="display:none;margin-bottom:1rem">
                <div class="attendance-hero-content">
                    <div class="attendance-hero-icon" style="background:linear-gradient(135deg,#0ea5e9,#2563eb)">
                        <i class="bi bi-qr-code-scan"></i>
                    </div>
                    <div class="attendance-hero-text">
                        <h2 class="attendance-hero-title" id="certPickupHeroTitle">Ambil Sertifikat</h2>
                        <p class="attendance-hero-description">Scan QR/barcode sertifikat lalu ambil foto bukti penyerahan sertifikat.</p>
                        <div class="attendance-hero-status">Khusus operasional untuk pencatatan pengambilan sertifikat.</div>
                    </div>
                </div>
                <div class="attendance-hero-actions">
                    <button type="button" class="btn btn-primary btn-lg" data-cert-pickup-open>
                        <i class="bi bi-qr-code-scan"></i> Scan Ambil Sertifikat
                    </button>
                </div>
            </section>

            <div id="marketingArea" style="display: none;">
                <div class="dashboard-section marketing-hero">
                    <div class="dashboard-section-header">
                        <div>
                            <h2 class="dashboard-section-title">
                                <i class="bi bi-funnel"></i> Ringkasan Marketing
                            </h2>
                            <p class="form-hint" style="margin: 0.25rem 0 0;">
                                Pantau lead, follow-up, dan target bulan ini.
                            </p>
                        </div>
                        <div class="modal-actions">
                            <a href="<?= url('employee/marketing/campaigns.php') ?>" class="btn btn-outline">
                                <i class="bi bi-megaphone"></i> Kelola Campaign
                            </a>
                            <a href="<?= url('employee/marketing/tasks.php') ?>" class="btn btn-outline">
                                <i class="bi bi-check2-square"></i> Kelola Task
                            </a>
                            <a href="<?= url('employee/marketing/clients.php') ?>" class="btn btn-outline">
                                <i class="bi bi-people"></i> Kelola Client
                            </a>
                            <a href="<?= url('employee/marketing/reports.php') ?>" class="btn btn-outline">
                                <i class="bi bi-file-earmark-bar-graph"></i> Lihat Report
                            </a>
                            <button class="btn btn-outline" type="button" id="marketingTargetButton">
                                <i class="bi bi-bullseye"></i> Atur Target
                            </button>
                            <button class="btn btn-primary" type="button" id="marketingLeadAddButton">
                                <i class="bi bi-plus-lg"></i> Tambah Lead
                            </button>
                        </div>
                    </div>
                    <div class="dashboard-section-body">
                        <div class="marketing-stats">
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Lead Aktif</span>
                                <span class="marketing-stat-value" id="marketingStatActive">0</span>
                                <span class="marketing-stat-hint" id="marketingStatActiveHint">0 lead baru</span>
                            </div>
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Follow-up Hari Ini</span>
                                <span class="marketing-stat-value" id="marketingStatFollowups">0</span>
                                <span class="marketing-stat-hint" id="marketingStatFollowupsHint">Tidak ada jadwal</span>
                            </div>
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Pendaftaran Bulan Ini</span>
                                <span class="marketing-stat-value" id="marketingStatEnrollments">0</span>
                                <span class="marketing-stat-hint" id="marketingStatEnrollmentsHint">Target 0 pendaftaran</span>
                            </div>
                        </div>
                        <div class="marketing-progress-grid">
                            <div class="marketing-progress-card">
                                <div class="marketing-progress-head">
                                    <span>Pendaftaran</span>
                                    <strong id="marketingProgressEnrollmentLabel">0 / 0</strong>
                                </div>
                                <div class="marketing-progress-track">
                                    <div class="marketing-progress-bar" id="marketingProgressEnrollment"></div>
                                </div>
                            </div>
                            <div class="marketing-progress-card">
                                <div class="marketing-progress-head">
                                    <span>Pendapatan</span>
                                    <strong id="marketingProgressRevenueLabel">Rp0 / Rp0</strong>
                                </div>
                                <div class="marketing-progress-track">
                                    <div class="marketing-progress-bar blue" id="marketingProgressRevenue"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Aksi Hari Ini</h2>
                        <span class="badge badge-warning" id="marketingActionCount">0 follow-up</span>
                    </div>
                    <div class="dashboard-section-body" id="marketingActionList">
                        <div class="attendance-empty">Memuat agenda follow-up&hellip;</div>
                    </div>
                </div>

                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Pipeline Lead</h2>
                    </div>
                    <div class="dashboard-section-body">
                        <div class="marketing-pipeline" id="marketingPipeline"></div>
                    </div>
                </div>

                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Daftar Lead</h2>
                        <button class="btn btn-ghost" type="button" id="marketingLeadRefresh">
                            <i class="bi bi-arrow-clockwise"></i> Muat Ulang
                        </button>
                    </div>
                    <div class="dashboard-section-body" style="padding: 0; overflow-x: auto;">
                        <table class="dashboard-table marketing-lead-table">
                            <thead>
                                <tr>
                                    <th>Nama / Kontak</th>
                                    <th>Sumber</th>
                                    <th>Status</th>
                                    <th>Follow-up</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody id="marketingLeadBody">
                                <tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">Memuat lead&hellip;</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div id="operasionalArea" style="display: none;">
                <div class="dashboard-section marketing-hero">
                    <div class="dashboard-section-header">
                        <div>
                            <h2 class="dashboard-section-title">
                                <i class="bi bi-diagram-3"></i> Ringkasan Operasional
                            </h2>
                            <p class="form-hint" style="margin: 0.25rem 0 0;">
                                Ringkasan data operasional lintas semua cabang.
                            </p>
                        </div>
                        <div class="modal-actions" style="flex-wrap: wrap;">
                            <a href="<?= url('employee/operasional/siswa.php') ?>" class="btn btn-outline">
                                <i class="bi bi-mortarboard"></i> Siswa
                            </a>
                            <a href="<?= url('employee/operasional/tentor.php') ?>" class="btn btn-outline">
                                <i class="bi bi-easel"></i> Tentor
                            </a>
                            <a href="<?= url('employee/operasional/akademik.php') ?>" class="btn btn-outline">
                                <i class="bi bi-journal-bookmark"></i> Akademik
                            </a>
                            <a href="<?= url('employee/operasional/jadwal.php') ?>" class="btn btn-outline">
                                <i class="bi bi-calendar-week"></i> Kalender &amp; Jadwal
                            </a>
                        </div>
                    </div>
                    <div class="dashboard-section-body">
                        <div class="marketing-stats">
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Total Siswa</span>
                                <span class="marketing-stat-value" id="operasionalStatStudents">0</span>
                                <span class="marketing-stat-hint" id="operasionalStatStudentsHint">Peserta aktif</span>
                            </div>
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Total Tentor</span>
                                <span class="marketing-stat-value" id="operasionalStatInstructors">0</span>
                                <span class="marketing-stat-hint" id="operasionalStatInstructorsHint">Instruktur aktif</span>
                            </div>
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Kelas</span>
                                <span class="marketing-stat-value" id="operasionalStatClasses">0</span>
                                <span class="marketing-stat-hint" id="operasionalStatClassesHint">Semua cabang</span>
                            </div>
                            <div class="marketing-stat">
                                <span class="marketing-stat-label">Sesi Terjadwal</span>
                                <span class="marketing-stat-value" id="operasionalStatSessions">0</span>
                                <span class="marketing-stat-hint" id="operasionalStatSessionsHint">Mendatang</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Ringkasan per Cabang</h2>
                        <span class="badge badge-primary" id="operasionalBranchCount">0 cabang</span>
                    </div>
                    <div class="dashboard-section-body" style="padding: 0; overflow-x: auto;">
                        <table class="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Cabang</th>
                                    <th>Kelas</th>
                                    <th>Peserta Aktif</th>
                                    <th>Sesi Terjadwal</th>
                                </tr>
                            </thead>
                            <tbody id="operasionalBranchBody">
                                <tr><td colspan="4" style="text-align: center; color: var(--text-secondary);">Memuat ringkasan cabang&hellip;</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Jadwal Terdekat</h2>
                        <a href="<?= url('employee/operasional/jadwal.php') ?>" class="btn btn-ghost">Lihat Semua <i class="bi bi-arrow-right"></i></a>
                    </div>
                    <div class="dashboard-section-body" style="padding: 0; overflow-x: auto;">
                        <table class="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Tanggal</th>
                                    <th>Kelas</th>
                                    <th>Cabang</th>
                                    <th>Tentor</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody id="operasionalSessionBody">
                                <tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">Memuat jadwal&hellip;</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div id="keuanganArea" style="display: none;">
                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title"><i class="bi bi-cash-coin"></i> Keuangan</h2>
                        <span class="badge badge-primary">Dalam penyiapan</span>
                    </div>
                    <div class="dashboard-section-body">
                        <p style="margin: 0; color: var(--text-secondary);">Modul dan dashboard khusus divisi <strong>Keuangan</strong> sedang disiapkan. Struktur folder dan navigasi telah dirapikan agar pengembangan fitur keuangan (mis. pencatatan transaksi, tagihan, laporan keuangan) dapat ditambahkan dengan mudah.</p>
                        <div style="margin-top: .75rem;">
                            <a href="<?= url('employee/keuangan/payments.php') ?>" class="btn btn-outline"><i class="bi bi-receipt"></i> Buka Pembayaran Siswa</a>
                        </div>
                    </div>
                </div>
            </div>

            <div class="dashboard-section">
                <div class="dashboard-section-header">
                    <h2 class="dashboard-section-title">Akses Cepat</h2>
                </div>
                <div class="dashboard-section-body">
                    <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
                        <a href="<?= url('employee/shared/attendance.php') ?>" class="btn btn-primary btn-lg">
                            <i class="bi bi-camera"></i> Absen Sekarang
                        </a>
                        <a href="<?= url('employee/shared/attendance.php') ?>#attendanceHistorySection" class="btn btn-outline btn-lg">
                            <i class="bi bi-clock-history"></i> Lihat Riwayat
                        </a>
                    </div>
                    <p class="form-hint" style="margin-top: 0.75rem;">
                        Absensi memerlukan foto dan lokasi GPS. Pastikan kamera dan izin lokasi aktif.
                    </p>
                </div>
            </div>

            <div class="dashboard-section">
                <div class="dashboard-section-header">
                    <h2 class="dashboard-section-title">Absensi Terbaru</h2>
                    <a href="<?= url('employee/shared/attendance.php') ?>#attendanceHistorySection" class="btn btn-ghost">
                        Lihat Semua <i class="bi bi-arrow-right"></i>
                    </a>
                </div>
                <div class="dashboard-section-body" style="padding: 0; overflow-x: auto;">
                    <table class="dashboard-table">
                        <thead>
                            <tr>
                                <th>Tanggal</th>
                                <th>Jenis</th>
                                <th>Jam</th>
                                <th>Lokasi</th>
                            </tr>
                        </thead>
                        <tbody id="recentAttendanceBody">
                            <tr><td colspan="4" style="text-align: center; color: var(--text-secondary);">Memuat riwayat absensi&hellip;</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    </div>
<?php endif; ?>
        </main>
    </div>

<?php if ($isOperasional): ?>
    <!-- Modal Absensi: kamera, foto, dan catatan -->
    <div id="attendanceModal" class="attendance-modal" style="display: none;">
        <div class="attendance-modal-card attendance-capture-card" role="dialog" aria-modal="true" aria-labelledby="attendanceModalTitle">
            <div class="attendance-modal-header">
                <div>
                    <h3 class="attendance-modal-title" id="attendanceModalTitle">Absen Masuk</h3>
                    <p class="attendance-modal-subtitle" id="attendanceModalSubtitle">Ambil foto melalui kamera atau unggah foto sebagai alternatif.</p>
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
                        <div class="attendance-camera-marker" id="attendanceCameraMarker" style="display: none;"><span><i class="bi bi-record-circle"></i> Kamera aktif</span></div>
                    </div>
                    <div class="attendance-camera-controls">
                        <button type="button" class="btn btn-primary" id="attendanceCaptureBtn" onclick="captureAttendancePhoto()" disabled><i class="bi bi-camera"></i> Ambil Foto</button>
                        <button type="button" class="btn btn-ghost" id="attendanceRetakeBtn" onclick="retakeAttendancePhoto()" style="display: none;"><i class="bi bi-arrow-counterclockwise"></i> Ulangi</button>
                        <button type="button" class="btn btn-outline" id="attendanceStartBtn" onclick="startAttendanceCamera()"><i class="bi bi-camera-video"></i> Nyalakan Kamera</button>
                        <label class="btn btn-ghost attendance-upload-btn"><i class="bi bi-upload"></i> Unggah Foto<input type="file" id="attendanceFile" accept="image/*" capture="user" onchange="handleAttendanceFile(event)" hidden></label>
                    </div>
                </div>
                <form class="attendance-meta-panel" id="attendanceForm" onsubmit="return saveStaffAttendance(event)">
                    <div class="form-group">
                        <label class="form-label" for="attendanceNotes">Catatan</label>
                        <textarea id="attendanceNotes" class="form-input" rows="2" maxlength="2000" placeholder="Catatan tambahan (opsional)"></textarea>
                    </div>
                    <div class="attendance-modal-actions">
                        <button type="button" class="btn btn-ghost" onclick="closeAttendanceModal()">Batal</button>
                        <button type="submit" class="btn btn-primary" id="attendanceSaveBtn" disabled><i class="bi bi-check2-circle"></i> Simpan Absensi</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- Modal Absensi Berhasil -->
    <div id="attendanceSuccessModal" class="attendance-modal" style="display: none;">
        <div class="attendance-modal-card attendance-detail-card attendance-success-card" role="alertdialog" aria-modal="true" aria-labelledby="attendanceSuccessTitle">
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
<?php endif; ?>

    <!-- Modal Lead Marketing -->
    <div class="attendance-modal" id="marketingLeadModal" style="display: none;">
        <div class="attendance-modal-card marketing-modal-card">
            <div class="attendance-modal-header">
                <div>
                    <div class="attendance-modal-title" id="marketingLeadModalTitle">Tambah Lead</div>
                    <div class="attendance-modal-subtitle">Catat calon peserta dan jadwal follow-up.</div>
                </div>
                <button class="attendance-modal-close" id="marketingLeadModalClose" type="button" aria-label="Tutup">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
            <form id="marketingLeadForm">
                <div class="attendance-modal-body marketing-modal-body">
                    <input type="hidden" id="marketingLeadId">
                    <div class="form-group marketing-span-2">
                        <label class="form-label" for="marketingLeadName">Nama Lead *</label>
                        <input class="form-input" type="text" id="marketingLeadName" maxlength="150"
                            placeholder="Contoh: Rina Pratama" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadPhone">Telepon</label>
                        <input class="form-input" type="text" id="marketingLeadPhone" maxlength="30"
                            placeholder="0812xxxxxxx">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadEmail">Email</label>
                        <input class="form-input" type="email" id="marketingLeadEmail" maxlength="190"
                            placeholder="nama@email.com">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadCity">Kota</label>
                        <input class="form-input" type="text" id="marketingLeadCity" maxlength="100"
                            placeholder="Contoh: Bandung">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadSource">Sumber Lead</label>
                        <select class="form-input" id="marketingLeadSource">
                            <option value="walk_in">Walk-in</option>
                            <option value="referensi">Referensi</option>
                            <option value="sekolah">Sekolah</option>
                            <option value="sosial_media">Sosial Media</option>
                            <option value="pameran">Pameran</option>
                            <option value="telemarketing">Telemarketing</option>
                            <option value="lainnya" selected>Lainnya</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadStatus">Status</label>
                        <select class="form-input" id="marketingLeadStatus">
                            <option value="baru" selected>Baru</option>
                            <option value="dihubungi">Dihubungi</option>
                            <option value="prospek">Prospek</option>
                            <option value="terdaftar">Terdaftar</option>
                            <option value="batal">Batal</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadNext">Follow-up Berikutnya</label>
                        <input class="form-input" type="date" id="marketingLeadNext">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadInterest">Minat Kursus</label>
                        <input class="form-input" type="text" id="marketingLeadInterest" maxlength="150"
                            placeholder="Contoh: Bahasa Inggris Dewasa">
                    </div>
                    <div class="form-group marketing-span-2">
                        <label class="form-label" for="marketingLeadCampaign">Campaign</label>
                        <select class="form-input" id="marketingLeadCampaign">
                            <option value="">Tanpa campaign</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingLeadValue">Nilai Pendaftaran (Rp)</label>
                        <input class="form-input" type="number" id="marketingLeadValue" min="0" step="0.01" value="0">
                    </div>
                    <div class="form-group marketing-span-2">
                        <label class="form-label" for="marketingLeadNotes">Catatan</label>
                        <textarea class="form-input marketing-textarea" id="marketingLeadNotes" maxlength="1000"
                            rows="3" placeholder="Kebutuhan, kendala, atau hasil percakapan terakhir."></textarea>
                    </div>
                </div>
                <div class="attendance-modal-actions" style="padding: 0 1.5rem 1.5rem;">
                    <button class="btn btn-outline" id="marketingLeadCancel" type="button">Batal</button>
                    <button class="btn btn-primary" id="marketingLeadSubmit" type="submit">
                        <i class="bi bi-check2-circle"></i> Simpan Lead
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- Modal Follow-up Marketing -->
    <div class="attendance-modal" id="marketingFollowupModal" style="display: none;">
        <div class="attendance-modal-card marketing-modal-card">
            <div class="attendance-modal-header">
                <div>
                    <div class="attendance-modal-title">Catat Follow-up</div>
                    <div class="attendance-modal-subtitle" id="marketingFollowupLeadName">-</div>
                </div>
                <button class="attendance-modal-close" id="marketingFollowupModalClose" type="button" aria-label="Tutup">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
            <form id="marketingFollowupForm">
                <div class="attendance-modal-body marketing-modal-body">
                    <input type="hidden" id="marketingFollowupId">
                    <input type="hidden" id="marketingFollowupLeadId">
                    <div class="form-group">
                        <label class="form-label" for="marketingFollowupChannel">Kanal</label>
                        <select class="form-input" id="marketingFollowupChannel">
                            <option value="telepon">Telepon</option>
                            <option value="whatsapp">WhatsApp</option>
                            <option value="email">Email</option>
                            <option value="kunjungan">Kunjungan</option>
                            <option value="lainnya">Lainnya</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingFollowupDate">Tanggal Follow-up *</label>
                        <input class="form-input" type="date" id="marketingFollowupDate" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingFollowupOutcome">Hasil Singkat</label>
                        <input class="form-input" type="text" id="marketingFollowupOutcome" maxlength="200"
                            placeholder="Contoh: Tertarik, minta jadwal trial">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingFollowupNext">Follow-up Berikutnya</label>
                        <input class="form-input" type="date" id="marketingFollowupNext">
                    </div>
                    <div class="form-group marketing-span-2">
                        <label class="form-label" for="marketingFollowupNote">Catatan</label>
                        <textarea class="form-input marketing-textarea" id="marketingFollowupNote" maxlength="1000"
                            rows="3" placeholder="Ringkasan percakapan dan langkah berikutnya."></textarea>
                    </div>
                </div>
                <div class="attendance-modal-actions" style="padding: 0 1.5rem 1.5rem;">
                    <button class="btn btn-outline" id="marketingFollowupCancel" type="button">Batal</button>
                    <button class="btn btn-primary" id="marketingFollowupSubmit" type="submit">
                        <i class="bi bi-check2-circle"></i> Simpan Follow-up
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- Modal Target Marketing -->
    <div class="attendance-modal" id="marketingTargetModal" style="display: none;">
        <div class="attendance-modal-card marketing-modal-card">
            <div class="attendance-modal-header">
                <div>
                    <div class="attendance-modal-title">Target Marketing</div>
                    <div class="attendance-modal-subtitle">Tetapkan target bulanan untuk memantau capaian.</div>
                </div>
                <button class="attendance-modal-close" id="marketingTargetModalClose" type="button" aria-label="Tutup">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
            <form id="marketingTargetForm">
                <div class="attendance-modal-body marketing-modal-body">
                    <div class="form-group">
                        <label class="form-label" for="marketingTargetPeriod">Periode</label>
                        <input class="form-input" type="month" id="marketingTargetPeriod" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingTargetLeads">Target Lead Baru</label>
                        <input class="form-input" type="number" id="marketingTargetLeads" min="0" step="1" value="0">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingTargetFollowups">Target Follow-up</label>
                        <input class="form-input" type="number" id="marketingTargetFollowups" min="0" step="1" value="0">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="marketingTargetEnrollments">Target Pendaftaran</label>
                        <input class="form-input" type="number" id="marketingTargetEnrollments" min="0" step="1" value="0">
                    </div>
                    <div class="form-group marketing-span-2">
                        <label class="form-label" for="marketingTargetRevenue">Target Pendapatan (Rp)</label>
                        <input class="form-input" type="number" id="marketingTargetRevenue" min="0" step="0.01" value="0">
                    </div>
                </div>
                <div class="attendance-modal-actions" style="padding: 0 1.5rem 1.5rem;">
                    <button class="btn btn-outline" id="marketingTargetCancel" type="button">Batal</button>
                    <button class="btn btn-primary" id="marketingTargetSubmit" type="submit">
                        <i class="bi bi-check2-circle"></i> Simpan Target
                    </button>
                </div>
            </form>
        </div>
<?php end_layout(); ?>
