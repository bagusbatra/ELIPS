<?php
// Direktori: partials/audit/board.php
// Isi halaman Audit Trail (admin). Diisi oleh assets/js/pages/admin/audit.js.
// Penghapusan log tidak ada di halaman ini; dilakukan lewat halaman Reset.
?>
        <main class="dashboard-main us-main au-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Audit Trail</h1>
                    <p class="dashboard-subtitle">Jejak perubahan kursus, nilai, pengguna, dan karyawan. Setiap entri mencatat aktor, aksi, objek, waktu, dan detail. Log hanya bisa dibaca di sini.</p>
                </div>
                <div class="au-head-actions">
                    <button type="button" class="btn btn-primary" id="auCsv"><i class="bi bi-file-earmark-spreadsheet"></i> Ekspor CSV</button>
                </div>
            </div>

            <div class="us-stats au-stats" id="auStats" aria-label="Ringkasan">
                <div class="us-stat au-stat">
                    <span class="us-stat-icon" data-tone="peserta"><i class="bi bi-clock-history"></i></span>
                    <span class="us-stat-body"><span class="us-stat-label">Total log</span><span class="us-stat-value" id="auStatTotal">0</span><span class="us-stat-sub" id="auStatCap">dari batas 1.000</span></span>
                </div>
                <div class="us-stat au-stat">
                    <span class="us-stat-icon" data-tone="tentor"><i class="bi bi-calendar-check"></i></span>
                    <span class="us-stat-body"><span class="us-stat-label">Hari ini</span><span class="us-stat-value" id="auStatToday">0</span></span>
                </div>
                <div class="us-stat au-stat">
                    <span class="us-stat-icon" data-tone="karyawan"><i class="bi bi-people"></i></span>
                    <span class="us-stat-body"><span class="us-stat-label">Aktor terlibat</span><span class="us-stat-value" id="auStatActors">0</span></span>
                </div>
                <button type="button" class="us-stat au-stat" id="auStatRisk" aria-pressed="false" title="Klik untuk menyaring hanya aksi sensitif">
                    <span class="us-stat-icon" data-tone="admin"><i class="bi bi-exclamation-triangle"></i></span>
                    <span class="us-stat-body"><span class="us-stat-label">Perlu ditinjau</span><span class="us-stat-value" id="auStatRiskN">0</span><span class="us-stat-sub">7 hari terakhir</span></span>
                </button>
            </div>

            <section class="dashboard-section us-card au-filter" aria-label="Filter aktivitas">
                <form class="us-filters au-filters" id="auFilters" autocomplete="off">
                    <label class="us-search">
                        <i class="bi bi-search" aria-hidden="true"></i>
                        <span class="us-sr">Cari</span>
                        <input type="search" id="auQ" class="form-input" placeholder="Cari aktor, objek, atau detail">
                    </label>
                    <label class="us-field"><span class="us-sr">Domain</span>
                        <select class="form-input" id="auDomain"><option value="">Semua domain</option></select>
                    </label>
                    <label class="us-field"><span class="us-sr">Aksi</span>
                        <select class="form-input" id="auAction"><option value="">Semua aksi</option></select>
                    </label>
                    <label class="us-field"><span class="us-sr">Aktor</span>
                        <select class="form-input" id="auActor"><option value="">Semua aktor</option></select>
                    </label>
                    <label class="us-field"><span class="us-sr">Rentang waktu</span>
                        <select class="form-input" id="auRange">
                            <option value="">Semua waktu</option>
                            <option value="today">Hari ini</option>
                            <option value="7" selected>7 hari terakhir</option>
                            <option value="30">30 hari terakhir</option>
                            <option value="custom">Kustom</option>
                        </select>
                    </label>
                    <span class="au-custom" id="auCustom" hidden>
                        <label class="us-field"><span class="us-sr">Dari tanggal</span><input type="date" class="form-input" id="auFrom"></label>
                        <label class="us-field"><span class="us-sr">Sampai tanggal</span><input type="date" class="form-input" id="auTo"></label>
                    </span>
                    <button type="button" class="btn btn-ghost" id="auReset"><i class="bi bi-arrow-counterclockwise"></i> Reset</button>
                    <span class="lm-chip" id="auRiskChip" hidden>Hanya aksi sensitif <button type="button" id="auRiskOff" aria-label="Hapus filter aksi sensitif"><i class="bi bi-x-lg"></i></button></span>
                </form>
            </section>

            <section class="dashboard-section us-card au-list" aria-labelledby="auListTitle">
                <div class="sh-board-head">
                    <div>
                        <h2 class="dashboard-section-title" id="auListTitle">Riwayat aktivitas</h2>
                        <p class="us-count" id="auCount"></p>
                    </div>
                    <p class="au-cap">Log menyimpan maksimal 1.000 entri terbaru. Entri tertua terhapus otomatis.</p>
                </div>
                <div class="rp-tablewrap" id="auTable" aria-live="polite"></div>
                <div class="lm-pager" id="auPager"></div>
            </section>
        </main>