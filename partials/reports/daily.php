<?php
// Direktori: partials/reports/daily.php
// Isi halaman Laporan (admin). Diisi oleh assets/js/pages/admin/reports.js.
?>
        <main class="dashboard-main us-main rp-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Laporan</h1>
                    <p class="dashboard-subtitle">Rekap harian seluruh kegiatan lembaga: peserta, kursus, karyawan, keuangan, marketing, dan operasional. Pekan dan bulan merangkum data yang sama.</p>
                </div>
            </div>

            <section class="dashboard-section us-card rp-bar" aria-label="Pengaturan laporan">
                <div class="rp-date">
                    <button type="button" class="btn btn-ghost ac-nav" id="rpPrev" aria-label="Sebelumnya"><i class="bi bi-chevron-left"></i></button>
                    <div class="rp-date-text">
                        <b id="rpTitle" aria-live="polite">-</b>
                        <span id="rpSub">-</span>
                    </div>
                    <button type="button" class="btn btn-ghost ac-nav" id="rpNext" aria-label="Berikutnya"><i class="bi bi-chevron-right"></i></button>
                    <button type="button" class="btn btn-outline" id="rpToday">Hari ini</button>
                </div>
                <div class="rp-bar-right">
                    <div class="us-tabs" id="rpRange" role="tablist" aria-label="Rentang laporan">
                        <button type="button" class="us-tab is-active" role="tab" data-range="day">Harian</button>
                        <button type="button" class="us-tab" role="tab" data-range="week">Pekan</button>
                        <button type="button" class="us-tab" role="tab" data-range="month">Bulan</button>
                    </div>
                    <label class="us-field"><span class="us-sr">Cabang</span>
                        <select class="form-input" id="rpBranch"><option value="0">Semua cabang</option></select>
                    </label>
                    <span class="rp-status" id="rpStatus"><i></i>Belum ditutup</span>
                    <button type="button" class="btn btn-primary" id="rpPrint"><i class="bi bi-file-earmark-pdf"></i> Ekspor PDF</button>
                </div>
            </section>

            <div class="rp-layout">
                <nav class="dashboard-section us-card rp-rail" id="rpRail" aria-label="Domain laporan"></nav>
                <div class="rp-content" id="rpContent" aria-live="polite"></div>
            </div>

            <section class="dashboard-section us-card rp-log" aria-labelledby="rpLogTitle">
                <div class="rp-log-head">
                    <h2 class="dashboard-section-title" id="rpLogTitle">Log aktivitas sistem</h2>
                    <p class="us-count">Siapa melakukan apa, kapan, dan di cabang mana. Mengikuti tanggal dan cabang di atas.</p>
                </div>
                <div class="us-filters rp-log-filters">
                    <label class="us-field"><span class="us-sr">Domain</span>
                        <select class="form-input" id="rpLogDomain">
                            <option value="">Semua domain</option>
                            <option value="peserta">Peserta</option>
                            <option value="kursus">Kursus</option>
                            <option value="karyawan">Karyawan</option>
                            <option value="keuangan">Keuangan</option>
                            <option value="marketing">Marketing</option>
                            <option value="ops">Operasional</option>
                        </select>
                    </label>
                    <label class="us-field"><span class="us-sr">Pengguna</span>
                        <select class="form-input" id="rpLogActor"><option value="0">Semua pengguna</option></select>
                    </label>
                    <label class="us-field"><span class="us-sr">Aksi</span>
                        <select class="form-input" id="rpLogKind">
                            <option value="">Semua aksi</option>
                            <option value="Buat">Buat</option>
                            <option value="Ubah">Ubah</option>
                            <option value="Hapus">Hapus</option>
                            <option value="Verifikasi">Verifikasi</option>
                        </select>
                    </label>
                    <label class="us-search">
                        <i class="bi bi-search" aria-hidden="true"></i>
                        <span class="us-sr">Cari aktivitas</span>
                        <input type="search" id="rpLogQ" class="form-input" placeholder="Cari objek atau pengguna" autocomplete="off">
                    </label>
                    <button type="button" class="btn btn-outline" id="rpLogCsv"><i class="bi bi-download"></i> Ekspor CSV</button>
                </div>
                <div class="rp-tablewrap">
                    <table class="rp-table rp-log-table">
                        <thead>
                            <tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Objek / keterangan</th><th>Domain</th><th>Cabang</th><th><span class="us-sr">Detail</span></th></tr>
                        </thead>
                        <tbody id="rpLogBody"></tbody>
                    </table>
                </div>
                <div class="rp-pager" id="rpLogPager"></div>
            </section>
        </main>