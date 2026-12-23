<?php
// Direktori: admin/analytics.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/analytics',
    'roles' => ['admin', 'karyawan'], 'feature' => 'analytics',
    'title' => 'Analitik - ELIPS LMS',
    'area' => 'admin',
    'scripts' => ['@crud', 'ui', 'dashboard-analytics'],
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
                <h1 class="dashboard-title">Analitik</h1>
                <p class="dashboard-subtitle">Perkembangan siswa dan ketepatan jadwal kelas</p>
            </div>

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
        </main>
    </div>
<?php end_layout(); ?>