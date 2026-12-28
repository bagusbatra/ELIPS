<?php
// Direktori: partials/academic/certificates.php
// Isi halaman Sertifikat admin: registri semua sertifikat, pratinjau, dan arsip akan kedaluwarsa.
// Logika: assets/js/pages/admin/certificates.js | Gaya: assets/css/dashboard-glass.css (blok .ct-*)
?>
        <main class="dashboard-main us-main ct-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Sertifikat</h1>
                    <p class="dashboard-subtitle">Tinjau nilai akhir dari tentor, terbitkan e-sertifikat, lalu unduh PDF, JPG, atau PNG. Hanya peserta dengan nilai lengkap dan tagihan lunas yang bisa diterbitkan.</p>
                </div>
                <div class="ac-head-actions">
                    <button class="btn btn-outline" type="button" data-cert-pickup-open><i class="bi bi-qr-code-scan"></i> Scan Ambil Sertifikat</button>
                    <button class="btn btn-primary" type="button" id="certRefresh"><i class="bi bi-arrow-clockwise"></i> Muat ulang</button>
                </div>
            </div>

            <div class="us-stats" id="certStats" aria-label="Ringkasan sertifikat">
                <button type="button" class="us-stat" data-filter="ready">
                    <span class="us-stat-icon" data-tone="peserta"><i class="bi bi-patch-check"></i></span>
                    <span class="us-stat-body"><span class="us-stat-label">Siap diterbitkan</span><span class="us-stat-value" id="certStatReady">0</span></span>
                </button>
                <button type="button" class="us-stat" data-filter="hold">
                    <span class="us-stat-icon" data-tone="admin"><i class="bi bi-hourglass-split"></i></span>
                    <span class="us-stat-body"><span class="us-stat-label">Tertahan</span><span class="us-stat-value" id="certStatHold">0</span><span class="us-stat-sub">nilai atau pembayaran</span></span>
                </button>
                <button type="button" class="us-stat" data-filter="draft">
                    <span class="us-stat-icon" data-tone="tentor"><i class="bi bi-pencil-square"></i></span>
                    <span class="us-stat-body"><span class="us-stat-label">Draft menunggu</span><span class="us-stat-value" id="certStatDraft">0</span><span class="us-stat-sub">persetujuan</span></span>
                </button>
                <button type="button" class="us-stat" data-filter="done">
                    <span class="us-stat-icon" data-tone="peserta"><i class="bi bi-award"></i></span>
                    <span class="us-stat-body"><span class="us-stat-label">Sudah terbit</span><span class="us-stat-value" id="certStatDone">0</span><span class="us-stat-sub" id="certStatDoneSub">0 sudah diambil</span></span>
                </button>
            </div>

            <section class="dashboard-section us-card ct-card" aria-labelledby="certTitle">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="certTitle">Registri Sertifikat</h2>
                            <p class="us-count" id="certCount" aria-live="polite"></p>
                        </div>
                        <div class="us-tabs" id="certTabs" role="tablist">
                            <button type="button" class="us-tab is-active" role="tab" data-tab="all">Semua <span class="us-chip-n" id="certTabAll">0</span></button>
                            <button type="button" class="us-tab" role="tab" data-tab="ready">Siap <span class="us-chip-n" id="certTabReady">0</span></button>
                            <button type="button" class="us-tab" role="tab" data-tab="hold">Tertahan <span class="us-chip-n" id="certTabHold">0</span></button>
                            <button type="button" class="us-tab" role="tab" data-tab="draft">Draft <span class="us-chip-n" id="certTabDraft">0</span></button>
                            <button type="button" class="us-tab" role="tab" data-tab="done">Terbit <span class="us-chip-n" id="certTabDone">0</span></button>
                        </div>
                    </div>
                    <div class="us-filters">
                        <label class="us-field"><span class="us-sr">Angkatan</span>
                            <select class="form-input" id="certClass"><option value="">Semua angkatan</option></select>
                        </label>
                        <label class="us-field" id="certPickupFilterWrap" style="display:none"><span class="us-sr">Status ambil</span>
                            <select class="form-input" id="certPickupFilter">
                                <option value="">Semua terbit</option>
                                <option value="not_picked">Belum diambil</option>
                                <option value="picked">Sudah diambil</option>
                            </select>
                        </label>
                        <label class="us-search">
                            <i class="bi bi-search" aria-hidden="true"></i>
                            <span class="us-sr">Cari peserta</span>
                            <input type="search" id="certSearch" class="form-input" placeholder="Cari peserta, kursus, atau nomor" autocomplete="off">
                        </label>
                        <button class="btn btn-primary" type="button" id="certIssueBtn" disabled><i class="bi bi-patch-check"></i> <span id="certIssueLabel">Terbitkan</span></button>
                    </div>
                </div>
                <p class="reg-inline-error" id="certError" role="alert" hidden></p>
                <div class="ct-split">
                    <div class="ct-table-wrap">
                        <div class="ct-table" id="certTable" role="table" aria-label="Daftar sertifikat"></div>
                <div id="certPager" class="lm-pager"></div>
                    </div>
                    <aside class="ct-preview" id="certPreview" aria-live="polite"></aside>
                </div>
            </section>

            <section class="dashboard-section us-card ct-card" aria-labelledby="certExpTitle">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="certExpTitle">Arsip Sertifikat Akan Kedaluwarsa</h2>
                            <p class="us-count" id="certExpCount" aria-live="polite"></p>
                        </div>
                    </div>
                    <p class="ct-note">Sertifikat berlaku 3 tahun sejak terbit. Daftar ini memuat sertifikat yang terbit lebih dari 2 tahun lalu, diurutkan dari tanggal kedaluwarsa paling dekat.</p>
                </div>
                <div class="ct-table-wrap">
                    <div class="ct-table ct-table-exp" id="certExpiring" role="table" aria-label="Sertifikat akan kedaluwarsa"></div>
                    <div id="certExpiringPager" class="lm-pager"></div>
                </div>
            </section>
        </main>