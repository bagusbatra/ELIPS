<?php
// Direktori: partials/attendance/recap.php
// Isi halaman Rekap Absensi (admin). Diisi oleh assets/js/pages/admin/attendance-recap.js.
?>
        <main class="dashboard-main us-main ar-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Rekap Absensi</h1>
                    <p class="dashboard-subtitle">Kehadiran karyawan mengikuti Jadwal Shift (tanpa shift dipakai jam default). Toleransi terlambat dan pulang cepat 10 menit. Alpa hanya dihitung bila ada shift; cuti yang disetujui tampil sebagai Izin.</p>
                </div>
                <div class="ar-head-actions">
                    <button type="button" class="btn btn-outline" id="arCsvDay"><i class="bi bi-table"></i> CSV harian</button>
                    <button type="button" class="btn btn-primary" id="arCsv"><i class="bi bi-file-earmark-spreadsheet"></i> CSV ringkasan</button>
                </div>
            </div>

            <section class="dashboard-section us-card rp-bar" aria-label="Periode dan filter">
                <div class="rp-date">
                    <button type="button" class="btn btn-ghost ac-nav" id="arPrev" aria-label="Periode sebelumnya"><i class="bi bi-chevron-left"></i></button>
                    <div class="rp-date-text">
                        <b id="arTitle" aria-live="polite">-</b>
                        <span id="arSub">-</span>
                    </div>
                    <button type="button" class="btn btn-ghost ac-nav" id="arNext" aria-label="Periode berikutnya"><i class="bi bi-chevron-right"></i></button>
                    <button type="button" class="btn btn-outline" id="arToday">Hari ini</button>
                </div>
                <div class="rp-bar-right">
                    <div class="us-tabs" id="arRange" role="tablist" aria-label="Rentang">
                        <button type="button" class="us-tab" role="tab" data-range="week">Pekan</button>
                        <button type="button" class="us-tab is-active" role="tab" data-range="month">Bulan</button>
                        <button type="button" class="us-tab" role="tab" data-range="custom">Kustom</button>
                    </div>
                    <label class="us-field"><span class="us-sr">Cabang</span>
                        <select class="form-input" id="arBranch"><option value="0">Semua cabang</option></select>
                    </label>
                    <label class="us-field"><span class="us-sr">Role</span>
                        <select class="form-input" id="arRole">
                            <option value="">Semua role</option>
                            <option value="karyawan">Karyawan</option>
                            <option value="admin">Admin</option>
                        </select>
                    </label>
                    <label class="us-search">
                        <i class="bi bi-search" aria-hidden="true"></i>
                        <span class="us-sr">Cari karyawan</span>
                        <input type="search" id="arQ" class="form-input" placeholder="Cari karyawan" autocomplete="off">
                    </label>
                    <button type="button" class="btn btn-outline" id="arReload" aria-label="Muat ulang"><i class="bi bi-arrow-clockwise"></i></button>
                </div>
                <div class="ar-custom" id="arCustom" hidden>
                    <label class="us-field"><span class="ar-lab">Dari</span><input type="date" class="form-input" id="arFrom"></label>
                    <label class="us-field"><span class="ar-lab">Sampai</span><input type="date" class="form-input" id="arTo"></label>
                    <button type="button" class="btn btn-primary" id="arApply"><i class="bi bi-funnel"></i> Terapkan</button>
                    <span class="ar-lab">Maksimal 62 hari</span>
                </div>
            </section>

            <div class="ar-stats" id="arStats" aria-label="Ringkasan kehadiran"></div>

            <section class="dashboard-section us-card ar-card" aria-labelledby="arCardTitle">
                <div class="sh-board-head">
                    <div class="us-tabs" id="arView" role="tablist" aria-label="Tampilan">
                        <button type="button" class="us-tab is-active" role="tab" data-view="table"><i class="bi bi-list-ul"></i> Ringkasan</button>
                        <button type="button" class="us-tab" role="tab" data-view="cal"><i class="bi bi-calendar3"></i> Kalender kehadiran</button>
                    </div>
                    <div class="sh-legend">
                        <label class="us-field sh-sort"><span class="us-sr">Urutan</span>
                            <select class="form-input" id="arSort">
                                <option value="name">Urut: nama</option>
                                <option value="issue">Urut: perlu perhatian</option>
                                <option value="pct">Urut: kehadiran terendah</option>
                            </select>
                        </label>
                        <span class="us-count" id="arCount"></span>
                    </div>
                </div>
                <h2 class="us-sr" id="arCardTitle">Rekap per karyawan</h2>
                <p class="ar-filter-note" id="arFilterNote" hidden></p>
                <div class="rp-tablewrap" id="arTable" aria-live="polite"></div>
                <div class="ar-calwrap" id="arCal" hidden></div>
                <div id="arPager" class="lm-pager"></div>
                <p class="sh-hint" id="arHint">Klik baris karyawan untuk melihat grafik jam masuk dan rincian harian.</p>
            </section>

            <section class="dashboard-section us-card ar-detail" id="arDetail" aria-live="polite" hidden></section>
        </main>