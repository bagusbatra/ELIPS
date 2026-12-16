<?php
// Direktori: employee/keuangan/reports.php
require_once __DIR__ . '/../../includes/bootstrap.php';
$page = [
    'page_script' => 'employee/keuangan/reports',
    'roles' => ['admin', 'karyawan'],
    'divisions' => ['keuangan'],
    'title' => 'Laporan Keuangan - ELIPS LMS',
    'area' => 'employee',
    'css' => ['dashboard-glass', 'admin-registrations', 'finance'],
    'scripts' => ['@crud', 'ui', 'employee/shared/common', 'employee/keuangan/dashboard'],
    'navbar' => 'none',
    'sidebar' => 'employee-keuangan',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main us-main fr-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Laporan Keuangan</h1>
                    <p class="dashboard-subtitle">Pantau pemasukan dan tagihan per siswa dengan ringkasan yang mudah dibaca.</p>
                </div>
                <div class="ac-head-actions">
                    <label class="fr-period">
                        <span>Periode</span>
                        <select id="reportPeriod" class="form-input">
                            <option value="all">Semua data</option>
                            <option value="month">Bulan ini</option>
                            <option value="pick">Pilih bulan</option>
                        </select>
                    </label>
                    <input type="month" id="reportMonth" class="form-input fr-month" style="display:none" aria-label="Pilih bulan">
                    <button class="btn btn-outline" type="button" id="reportCsv"><i class="bi bi-download"></i> Ekspor CSV</button>
                    <button class="btn btn-primary" type="button" id="reportRefresh"><i class="bi bi-arrow-clockwise"></i> Muat ulang</button>
                </div>
            </div>

            <div class="fr-stats">
                <div class="pay-stat fr-stat">
                    <span class="pay-stat-icon is-green"><i class="bi bi-cash-stack"></i></span>
                    <div class="pay-stat-body"><span class="pay-stat-label">Total Pemasukan</span><span class="pay-stat-value" id="sumPemasukan">Rp 0</span><span class="pay-stat-sub">Uang sudah masuk</span></div>
                </div>
                <div class="pay-stat fr-stat">
                    <span class="pay-stat-icon is-blue"><i class="bi bi-receipt"></i></span>
                    <div class="pay-stat-body"><span class="pay-stat-label">Total Tagihan</span><span class="pay-stat-value" id="sumTagihan">Rp 0</span><span class="pay-stat-sub">Nilai tagihan siswa</span></div>
                </div>
                <div class="pay-stat fr-stat">
                    <span class="pay-stat-icon is-amber"><i class="bi bi-hourglass-split"></i></span>
                    <div class="pay-stat-body"><span class="pay-stat-label">Sisa Tagihan</span><span class="pay-stat-value" id="sumSisa">Rp 0</span><span class="pay-stat-sub">Belum terbayar</span></div>
                </div>
                <div class="pay-stat fr-stat">
                    <span class="pay-stat-icon is-teal"><i class="bi bi-people"></i></span>
                    <div class="pay-stat-body"><span class="pay-stat-label">Siswa</span><span class="pay-stat-value" id="sumSiswa">0</span><span class="pay-stat-sub">Tingkat pelunasan <b id="sumRate">0%</b></span>
                        <div class="fr-rate-track"><span class="fr-rate-fill" id="sumRateBar" style="width:0%"></span></div>
                    </div>
                </div>
            </div>

            <div class="fr-grid">
            <section class="dashboard-section us-card pay-card fr-card fr-card-main">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="reportChartTitle">Pemasukan per Siswa</h2>
                            <p class="us-count" id="reportChartSub">Batang menunjukkan total uang masuk (terbayar) per siswa.</p>
                        </div>
                        <div class="us-filters">
                            <div class="fr-tabs" role="tablist" aria-label="Jenis laporan">
                                <button type="button" class="fr-tab is-active" role="tab" aria-selected="true" data-fr-tab="pemasukan"><i class="bi bi-cash-coin"></i> Pemasukan</button>
                                <button type="button" class="fr-tab" role="tab" aria-selected="false" data-fr-tab="tagihan"><i class="bi bi-receipt-cutoff"></i> Tagihan</button>
                            </div>
                        </div>
                    </div>
                    <div class="fr-compose">
                        <div class="fr-compose-labels">
                            <span><i class="fr-dot is-paid"></i>Terbayar <b id="compPaid">Rp 0</b></span>
                            <span><i class="fr-dot is-due"></i>Sisa tagihan <b id="compRemain">Rp 0</b></span>
                        </div>
                        <div class="fr-compose-track" aria-label="Komposisi pemasukan terhadap tagihan">
                            <span class="fr-compose-fill" id="compBar" style="width:0%"></span>
                        </div>
                    </div>
                    <div class="us-toolbar-bottom fr-toolbar-bottom">
                        <label class="us-search" for="reportSearch">
                            <i class="bi bi-search"></i>
                            <input type="search" id="reportSearch" class="us-search-input" placeholder="Cari nama siswa...">
                        </label>
                        <div class="fr-legend" id="reportLegend">
                            <span><i class="fr-dot is-paid"></i>Terbayar</span>
                        </div>
                    </div>
                </div>
                <div class="fr-bars" id="reportBars">
                    <div class="fin-empty">Memuat laporan...</div>
                </div>
            </section>

            <section class="dashboard-section us-card pay-card fr-card fr-card-side">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title"><i class="bi bi-exclamation-circle" style="color:#d97706"></i> Perlu Ditagih</h2>
                            <p class="us-count">Siswa dengan sisa tagihan terbesar.</p>
                        </div>
                    </div>
                </div>
                <div class="fr-due-list" id="reportDueList">
                    <div class="fin-empty">Memuat data...</div>
                </div>
            </section>
            </div>

            <section class="dashboard-section us-card pay-card fr-card">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="reportTableTitle">Data Pemasukan Siswa</h2>
                            <p class="us-count" id="reportTableSub">Rincian per siswa (tagihan, terbayar, sisa).</p>
                        </div>
                    </div>
                </div>
                <div class="us-tablewrap">
                    <table class="us-table" aria-label="Laporan per siswa">
                        <thead>
                            <tr>
                                <th style="width:56px">No</th>
                                <th>Siswa</th>
                                <th class="num">Total Tagihan</th>
                                <th class="num">Terbayar</th>
                                <th class="num">Sisa</th>
                                <th style="width:180px">Pelunasan</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody id="reportTableBody">
                            <tr><td colspan="7" class="us-empty-cell">Memuat data...</td></tr>
                        </tbody>
                    </table>
                </div>
            </section>
        </main>

        <style>
        .fr-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:1rem; margin-bottom:1.25rem; }
        .fr-stat { min-width:0; }
        .fr-rate-track,.fr-progress-track { margin-top:.45rem; height:7px; background:rgba(0,0,0,.08); border-radius:999px; overflow:hidden; }
        .fr-rate-fill,.fr-progress-fill { display:block; height:100%; background:linear-gradient(90deg,#2f7d5c,#4cc38a); border-radius:999px; transition:width .3s ease; }
        .fr-tabs { display:flex; gap:.5rem; flex-wrap:wrap; }
        .fr-tab { border:1px solid rgba(0,0,0,.1); background:#fff; color:var(--text-secondary); padding:.6rem 1rem; border-radius:999px; font:inherit; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:.45rem; transition:.18s ease; }
        .fr-tab:hover { border-color:#b9d8cb; color:#1f6f54; }
        .fr-tab.is-active { background:#1f6f54; color:#fff; border-color:#1f6f54; box-shadow:0 6px 16px rgba(31,111,84,.18); }
        .fr-compose { margin-top:1rem; padding:1rem 0 0; border-top:1px solid rgba(0,0,0,.06); }
        .fr-compose-labels { display:flex; justify-content:space-between; gap:1rem; flex-wrap:wrap; font-size:.84rem; color:var(--text-secondary); margin-bottom:.55rem; }
        .fr-compose-labels b { color:var(--text-primary); margin-left:.25rem; }
        .fr-compose-track { height:14px; background:#e8ecea; border-radius:999px; overflow:hidden; position:relative; }
        .fr-compose-fill { display:block; height:100%; width:0; background:linear-gradient(90deg,#2f8f6b,#62d2a2); border-radius:999px; }
        .fr-toolbar-bottom { align-items:center; justify-content:space-between; gap:1rem; flex-wrap:wrap; }
        .fr-legend { display:flex; gap:1rem; flex-wrap:wrap; font-size:.8rem; color:var(--text-secondary); }
        .fr-dot { width:10px; height:10px; border-radius:999px; display:inline-block; margin-right:.4rem; vertical-align:middle; }
        .fr-dot.is-paid { background:#3fb488; }
        .fr-dot.is-due { background:#d7dde3; }
        .fr-bars { padding:1rem 1.25rem 1.25rem; display:flex; flex-direction:column; gap:1rem; }
        .fr-bar-row { display:grid; grid-template-columns:minmax(160px,260px) 1fr minmax(110px,auto); gap:.75rem 1rem; align-items:center; }
        .fr-bar-meta { min-width:0; }
        .fr-bar-name { font-weight:700; color:var(--text-primary); font-size:.92rem; display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .fr-bar-sub { font-size:.76rem; color:var(--text-secondary); margin-top:.15rem; display:block; }
        .fr-bar-track { position:relative; height:16px; background:#edf1ef; border-radius:999px; overflow:hidden; box-shadow:inset 0 0 0 1px rgba(0,0,0,.03); }
        .fr-bar-fill { position:absolute; left:0; top:0; bottom:0; border-radius:999px; transition:width .35s ease; }
        .fr-bar-fill.is-income { background:linear-gradient(90deg,#2f8f6b,#62d2a2); }
        .fr-bar-fill.is-bill { background:#d7dde3; }
        .fr-bar-fill.is-paid { background:linear-gradient(90deg,#2f8f6b,#62d2a2); }
        .fr-bar-val { font-weight:700; color:var(--text-primary); font-size:.88rem; white-space:nowrap; text-align:right; }
        .fr-bar-val small { display:block; font-size:.74rem; color:var(--text-secondary); font-weight:600; }
        .fr-bar-note { font-size:.8rem; color:var(--text-secondary); padding-top:.25rem; }
        .fr-progress { min-width:120px; }
        .fr-progress-meta { display:flex; justify-content:space-between; font-size:.74rem; color:var(--text-secondary); margin-bottom:.3rem; }
        .us-table td.num, .us-table th.num, .pay-table td.num, .pay-table th.num { text-align:right; white-space:nowrap; }
        .fr-period { display:flex; align-items:center; gap:.5rem; font-size:.84rem; color:var(--text-secondary); font-weight:600; }
        .fr-period .form-input { min-width:150px; }
        .fr-month { max-width:170px; }
        .fr-grid { display:grid; grid-template-columns:minmax(0,2fr) minmax(320px,1fr); gap:1.25rem; margin-bottom:1.25rem; align-items:start; }
        .fr-card-main,.fr-card-side { margin-bottom:0; }
        .fr-due-list { padding: .25rem 1rem 1rem; display:flex; flex-direction:column; }
        .fr-due-item { display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:.85rem 0; border-bottom:1px solid rgba(0,0,0,.06); }
        .fr-due-item:last-child { border-bottom:none; }
        .fr-due-name { font-weight:700; color:var(--text-primary); font-size:.9rem; }
        .fr-due-sub { font-size:.76rem; color:var(--text-secondary); margin-top:.15rem; }
        .fr-due-amt { text-align:right; white-space:nowrap; }
        .fr-due-amt b { display:block; color:#c2410c; font-size:.92rem; }
        .fr-due-amt span { font-size:.74rem; color:var(--text-secondary); }
        @media (max-width: 1100px) { .fr-stats { grid-template-columns:repeat(2,minmax(0,1fr)); } .fr-bar-row{ grid-template-columns:1fr; gap:.35rem; } .fr-bar-val{ text-align:left; } .fr-grid{ grid-template-columns:1fr; } }
        @media (max-width: 640px) { .fr-stats { grid-template-columns:1fr; } .fr-period{ width:100%; justify-content:space-between; } .fr-period .form-input{ flex:1; } }
        </style>
<?php end_layout(); ?>