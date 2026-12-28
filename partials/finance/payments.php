<?php
// Direktori: partials/finance/payments.php
// Isi halaman Pembayaran (dipakai bersama oleh admin dan karyawan Keuangan).
// Logika: assets/js/pages/finance/payments.js
// Tampilan baru (ringkasan per cabang + antrean verifikasi) aktif bila $page['body_class'] = 'dash-glass'
// (halaman admin); halaman Keuangan tetap memakai tampilan lama.
$payGlass = (($page['body_class'] ?? '') === 'dash-glass');
?>
<?php if ($payGlass): ?>
        <main class="dashboard-main us-main pay-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Pembayaran Siswa</h1>
                    <p class="dashboard-subtitle">Verifikasi bukti bayar, catat pembayaran sebagian, atau lunasi tagihan. Nomor siswa EC-xxxxxx terbit otomatis saat tagihan lunas.</p>
                </div>
                <div class="ac-head-actions">
                    <button class="btn btn-outline" type="button" id="payTargetBtn" hidden><i class="bi bi-bullseye"></i> Ubah target</button>
                    <button class="btn btn-outline" type="button" id="finBankBtn" hidden><i class="bi bi-bank"></i> Rekening pembayaran</button>
                    <button class="btn btn-primary" type="button" id="finRefreshBtn"><i class="bi bi-arrow-clockwise"></i> Muat ulang</button>
                </div>
            </div>

            <section class="dashboard-section us-card pay-card" aria-labelledby="paySumTitle">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="paySumTitle">Ringkasan Keuangan</h2>
                            <p class="us-count" id="payScope" aria-live="polite">Semua cabang</p>
                        </div>
                        <div class="pay-month">
                            <button type="button" class="btn btn-ghost ac-nav" id="payPrev" aria-label="Bulan sebelumnya"><i class="bi bi-chevron-left"></i></button>
                            <b id="payMonthLabel" aria-live="polite">-</b>
                            <button type="button" class="btn btn-ghost ac-nav" id="payNext" aria-label="Bulan berikutnya"><i class="bi bi-chevron-right"></i></button>
                            <button type="button" class="btn btn-ghost" id="payNow">Bulan ini</button>
                        </div>
                    </div>
                </div>
                <div class="pay-top">
                    <div class="pay-pie-card">
                        <div class="pay-pie" id="payPie" role="img" aria-label="Diagram tagihan"></div>
                        <div class="pay-legend" id="payLegend"></div>
                    </div>
                    <div class="pay-target-card" id="payTarget"></div>
                </div>
                <div class="pay-branches" id="payBranches" aria-label="Ringkasan per cabang"></div>
            </section>

            <section class="dashboard-section us-card pay-card" aria-labelledby="payCmpTitle">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="payCmpTitle">Perbandingan Cabang</h2>
                            <p class="us-count" id="payCmpSub">Capaian target dan data tiap cabang</p>
                        </div>
                    </div>
                </div>
                <div class="pay-tablewrap">
                    <table class="pay-table" id="payCompare">
                        <thead>
                            <tr>
                                <th>Cabang</th><th class="num">Siswa</th><th class="num">Tagihan</th><th class="num">Terbayar</th><th class="num">Sisa</th>
                                <th class="num">Lunas</th><th class="num">Uang masuk</th><th>Capaian target</th><th></th>
                            </tr>
                        </thead>
                        <tbody id="payCompareBody"></tbody>
                    </table>
                </div>
                <div class="pay-trend">
                    <div class="pay-trend-head"><b>Tren uang masuk 6 bulan terakhir</b><span class="us-count" id="payTrendSub"></span></div>
                    <div class="pay-trend-chart" id="payTrend" role="img" aria-label="Grafik tren uang masuk per cabang"></div>
                    <div class="pay-trend-legend" id="payTrendLegend"></div>
                </div>
            </section>

            <section class="dashboard-section us-card pay-card" id="payWork" aria-labelledby="payWorkTitle">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="payWorkTitle">Verifikasi &amp; Tagihan</h2>
                            <p class="us-count" id="payCount" aria-live="polite"></p>
                        </div>
                        <div class="us-filters">
                            <div class="us-tabs" id="finTabs" role="tablist">
                                <button type="button" class="us-tab is-active" role="tab" data-tab="pending">Menunggu verifikasi <span class="us-chip-n" id="finTabPendingN">0</span></button>
                                <button type="button" class="us-tab" role="tab" data-tab="all">Semua tagihan</button>
                            </div>
                            <label class="us-field" id="finStatusField" hidden><span class="us-sr">Status tagihan</span>
                                <select class="form-input" id="finFilterStatus">
                                    <option value="open">Belum lunas</option>
                                    <option value="unpaid">Belum bayar</option>
                                    <option value="partial">Dibayar sebagian</option>
                                    <option value="paid">Lunas</option>
                                    <option value="all">Semua</option>
                                </select>
                            </label>
                            <label class="us-search">
                                <i class="bi bi-search" aria-hidden="true"></i>
                                <span class="us-sr">Cari tagihan</span>
                                <input type="search" id="finSearch" class="form-input" placeholder="Cari nama, email, no. siswa" autocomplete="off">
                            </label>
                        </div>
                    </div>
                </div>
                <div class="pay-split">
                    <div class="pay-list" id="payList" aria-label="Daftar tagihan"></div>
                    <div id="payPager" class="lm-pager"></div>
                    <div class="pay-detail-wrap">
                        <div class="crs-empty-note" id="finEmpty">Pilih tagihan di daftar untuk memverifikasi pembayarannya.</div>
                        <div class="pay-detail" id="finModal" hidden>
                            <p class="reg-inline-error" id="finError" role="alert" hidden></p>
                            <div class="pay-d-head">
                                <span class="pay-avatar" id="finAvatar" aria-hidden="true"></span>
                                <div class="pay-d-titles">
                                    <h3 class="crs-d-title" id="finModalTitle"></h3>
                                    <p class="crs-d-sub" id="finModalSubtitle"></p>
                                </div>
                                <span id="finStatusPill"></span>
                            </div>
                            <div class="pay-steps" id="finSteps"></div>
                            <div id="finFocus"></div>
                            <div class="pay-kvs" id="finSummary"></div>
                            <div id="finNumberWrap" hidden>
                                <h3 class="pay-h3">Nomor siswa</h3 class="pay-h3">
                                <p class="form-hint">Isi atau ganti nomor siswa untuk tagihan yang sudah lunas. Kosongkan lalu simpan untuk memakai nomor otomatis berikutnya.</p>
                                <div class="fin-form-grid">
                                    <div class="form-group">
                                        <label class="form-label" for="finSetNumber">No. siswa <span id="finNumberTag"></span></label>
                                        <input class="form-input" type="text" id="finSetNumber" maxlength="20" autocomplete="off">
                                    </div>
                                </div>
                                <div class="fin-actions"><button class="btn btn-outline" type="button" id="finSetNumberBtn"><i class="bi bi-person-vcard"></i> Simpan nomor siswa</button></div>
                            </div>
                            <h3 class="pay-h3">Riwayat pembayaran</h3>
                            <div id="finPayments"></div>
                            <div class="pay-record" id="finRecordWrap">
                                <h3 class="pay-h3">Catat pembayaran langsung</h3>
                                <p class="form-hint">Untuk pembayaran tunai/offline atau pembayaran sebagian. Langsung terverifikasi.</p>
                                <div class="fin-form-grid">
                                    <div class="form-group">
                                        <label class="form-label" for="finAmount">Nominal (Rp)</label>
                                        <input class="form-input" type="text" inputmode="numeric" id="finAmount" placeholder="contoh: 500000">
                                    </div>
                                    <div class="form-group">
                                        <label class="form-label" for="finMethod">Metode</label>
                                        <select class="form-input" id="finMethod"></select>
                                    </div>
                                    <div class="form-group">
                                        <label class="form-label" for="finDate">Tanggal bayar</label>
                                        <input class="form-input" type="date" id="finDate">
                                    </div>
                                    <div class="form-group">
                                        <label class="form-label" for="finNote">Catatan</label>
                                        <input class="form-input" type="text" id="finNote" maxlength="500">
                                    </div>
                                    <div class="form-group">
                                        <label class="form-label" for="finNumber">No. siswa manual (opsional)</label>
                                        <input class="form-input" type="text" id="finNumber" maxlength="20" autocomplete="off" placeholder="kosong = otomatis EC-xxxxxx">
                                    </div>
                                </div>
                                <div class="fin-actions">
                                    <button class="btn btn-outline" type="button" id="finRecordBtn"><i class="bi bi-plus-circle"></i> Catat pembayaran</button>
                                    <button class="btn btn-primary" type="button" id="finPaidBtn"><i class="bi bi-check2-circle"></i> Lunas Pembayaran</button>
                                </div>
                                <div class="form-hint">“Lunas Pembayaran” mencatat seluruh sisa tagihan sebagai terbayar dan menerbitkan nomor siswa. Nomor manual hanya dipakai bila pembayaran ini melunasi tagihan.</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>
<?php else: ?>
        <main class="dashboard-main">
            <div class="dashboard-header">
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
                    <div>
                        <h1 class="dashboard-title">Pembayaran Siswa</h1>
                        <p class="dashboard-subtitle">Verifikasi bukti bayar, catat pembayaran sebagian, atau lunasi tagihan. Nomor siswa EC-xxxxxx terbit otomatis saat tagihan lunas.</p>
                    </div>
                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                        <button class="btn btn-outline" type="button" id="finBankBtn" hidden><i class="bi bi-bank"></i> Rekening pembayaran</button>
                        <button class="btn btn-primary" type="button" id="finRefreshBtn"><i class="bi bi-arrow-clockwise"></i> Muat ulang</button>
                    </div>
                </div>
            </div>

            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-card-icon orange"><i class="bi bi-hourglass-split"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="finStatPending">0</div>
                        <div class="stat-card-label">Bukti Menunggu Verifikasi</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon blue"><i class="bi bi-receipt"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="finStatOpen">0</div>
                        <div class="stat-card-label">Tagihan Belum Lunas</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon purple"><i class="bi bi-cash-stack"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="finStatRemaining">Rp 0</div>
                        <div class="stat-card-label">Total Sisa Tagihan</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-icon green"><i class="bi bi-patch-check"></i></div>
                    <div class="stat-card-info">
                        <div class="stat-card-value" id="finStatPaid">0</div>
                        <div class="stat-card-label">Tagihan Lunas</div>
                    </div>
                </div>
            </div>

            <div class="dashboard-section">
                <div class="dashboard-section-header" style="flex-wrap: wrap; gap: 1rem;">
                    <h2 class="dashboard-section-title">Daftar Tagihan</h2>
                    <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
                        <select class="form-input" id="finFilterStatus" style="max-width: 220px;">
                            <option value="open">Belum lunas</option>
                            <option value="pending">Ada bukti menunggu verifikasi</option>
                            <option value="unpaid">Belum bayar</option>
                            <option value="partial">Dibayar sebagian</option>
                            <option value="paid">Lunas</option>
                            <option value="all">Semua</option>
                        </select>
                        <input type="text" id="finSearch" class="form-input" style="max-width: 240px;" placeholder="Cari nama, email, no. siswa...">
                    </div>
                </div>
                <div class="dashboard-section-body" style="padding: 0; overflow-x: auto;">
                    <table class="dashboard-table">
                        <thead>
                            <tr>
                                <th>Siswa</th>
                                <th>Program / Kelas</th>
                                <th>Tagihan</th>
                                <th>Terbayar</th>
                                <th>Sisa</th>
                                <th>Status</th>
                                <th>No. Siswa</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="finTable"></tbody>
                    </table>
                    <div id="finPager" class="lm-pager"></div>
                </div>
            </div>
        </main>
<?php endif; ?>
    </div>

<?php if (!$payGlass): ?>
    <!-- Detail & verifikasi -->
    <div class="attendance-modal" id="finModal" style="display: none;">
        <div class="attendance-modal-card attendance-detail-card" style="max-width: 760px;">
            <div class="attendance-modal-header">
                <div>
                    <div class="attendance-modal-title" id="finModalTitle">Verifikasi Pembayaran</div>
                    <div class="attendance-modal-subtitle" id="finModalSubtitle"></div>
                </div>
                <button class="attendance-modal-close" type="button" id="finModalClose" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
            </div>
            <div class="attendance-modal-body">
                <p class="reg-inline-error" id="finError" role="alert" hidden></p>
                <div class="fin-summary" id="finSummary"></div>

                <div id="finNumberWrap" hidden>
                    <h3 class="fin-h3">Nomor siswa</h3 class="fin-h3">
                    <p class="form-hint">Isi atau ganti nomor siswa untuk tagihan yang sudah lunas. Kosongkan lalu simpan untuk memakai nomor otomatis berikutnya.</p>
                    <div class="fin-form-grid">
                        <div class="form-group">
                            <label class="form-label" for="finSetNumber">No. siswa <span id="finNumberTag"></span></label>
                            <input class="form-input" type="text" id="finSetNumber" maxlength="20" autocomplete="off">
                        </div>
                    </div>
                    <div class="fin-actions"><button class="btn btn-outline" type="button" id="finSetNumberBtn"><i class="bi bi-person-vcard"></i> Simpan nomor siswa</button></div>
                </div>
                <h3 class="fin-h3">Riwayat pembayaran</h3>
                <div id="finPayments"></div>

                <div id="finRecordWrap">
                    <h3 class="fin-h3">Catat pembayaran langsung</h3>
                    <p class="form-hint">Untuk pembayaran tunai/offline atau pembayaran sebagian. Langsung terverifikasi.</p>
                    <div class="fin-form-grid">
                        <div class="form-group">
                            <label class="form-label" for="finAmount">Nominal (Rp)</label>
                            <input class="form-input" type="text" inputmode="numeric" id="finAmount" placeholder="contoh: 500000">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="finMethod">Metode</label>
                            <select class="form-input" id="finMethod"></select>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="finDate">Tanggal bayar</label>
                            <input class="form-input" type="date" id="finDate">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="finNote">Catatan</label>
                            <input class="form-input" type="text" id="finNote" maxlength="500">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="finNumber">No. siswa manual (opsional)</label>
                            <input class="form-input" type="text" id="finNumber" maxlength="20" autocomplete="off" placeholder="kosong = otomatis EC-xxxxxx">
                        </div>
                    </div>
                    <div class="fin-actions">
                        <button class="btn btn-outline" type="button" id="finRecordBtn"><i class="bi bi-plus-circle"></i> Catat pembayaran</button>
                        <button class="btn btn-primary" type="button" id="finPaidBtn"><i class="bi bi-check2-circle"></i> Lunas Pembayaran</button>
                    </div>
                    <div class="form-hint">“Lunas Pembayaran” mencatat seluruh sisa tagihan sebagai terbayar dan menerbitkan nomor siswa. Nomor manual hanya dipakai bila pembayaran ini melunasi tagihan.</div>
                </div>
            </div>
        </div>
    </div>
<?php endif; ?>

    <!-- Setujui / tolak / batalkan -->
    <div class="<?= $payGlass ? 'dg-modal pay-modal' : 'attendance-modal' ?>" id="finActionModal" <?= $payGlass ? 'hidden' : 'style="display: none;"' ?>>
        <div class="<?= $payGlass ? 'dg-modal-card' : 'attendance-modal-card' ?>" style="max-width: 460px;">
            <div class="<?= $payGlass ? 'dg-modal-head' : 'attendance-modal-header' ?>">
                <div>
                    <div class="<?= $payGlass ? 'dg-modal-title' : 'attendance-modal-title' ?>" id="finActionTitle"></div>
                    <div class="<?= $payGlass ? 'dg-modal-sub' : 'attendance-modal-subtitle' ?>" id="finActionSubtitle"></div>
                </div>
                <button class="<?= $payGlass ? 'dg-modal-close' : 'attendance-modal-close' ?>" type="button" id="finActionClose" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
            </div>
            <form id="finActionForm">
                <div class="<?= $payGlass ? 'dg-modal-body' : 'attendance-modal-body' ?>">
                    <p class="reg-inline-error" id="finActionError" role="alert" hidden></p>
                    <div class="form-group" id="finActionAmountGroup">
                        <label class="form-label" for="finActionAmount">Nominal yang disetujui (Rp)</label>
                        <input class="form-input" type="text" inputmode="numeric" id="finActionAmount">
                        <div class="form-hint">Ubah bila nominal di bukti berbeda dari yang diisi siswa.</div>
                    </div>
                    <div class="form-group" id="finActionNumberGroup">
                        <label class="form-label" for="finActionNumber">No. siswa manual (opsional)</label>
                        <input class="form-input" type="text" id="finActionNumber" maxlength="20" autocomplete="off" placeholder="kosong = otomatis EC-xxxxxx">
                        <div class="form-hint">Dipakai hanya bila persetujuan ini melunasi tagihan.</div>
                    </div>
                    <div class="form-group" id="finActionReasonGroup">
                        <label class="form-label" for="finActionReason" id="finActionReasonLabel">Alasan</label>
                        <textarea class="form-input" id="finActionReason" rows="3" maxlength="500"></textarea>
                    </div>
                </div>
                <div class="<?= $payGlass ? 'dg-modal-foot' : 'attendance-modal-actions' ?>"<?= $payGlass ? '' : ' style="padding: 0 1.5rem 1.5rem;"' ?>>
                    <button class="btn btn-outline" type="button" id="finActionCancel">Kembali</button>
                    <button class="btn btn-primary" type="submit" id="finActionSubmit">Simpan</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Rekening pembayaran (admin) -->
    <div class="<?= $payGlass ? 'dg-modal pay-modal' : 'attendance-modal' ?>" id="finBankModal" <?= $payGlass ? 'hidden' : 'style="display: none;"' ?>>
        <div class="<?= $payGlass ? 'dg-modal-card' : 'attendance-modal-card' ?>" style="max-width: 460px;">
            <div class="<?= $payGlass ? 'dg-modal-head' : 'attendance-modal-header' ?>">
                <div>
                    <div class="<?= $payGlass ? 'dg-modal-title' : 'attendance-modal-title' ?>">Rekening Pembayaran</div>
                    <div class="<?= $payGlass ? 'dg-modal-sub' : 'attendance-modal-subtitle' ?>">Ditampilkan kepada siswa di halaman tagihan.</div>
                </div>
                <button class="<?= $payGlass ? 'dg-modal-close' : 'attendance-modal-close' ?>" type="button" id="finBankClose" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
            </div>
            <form id="finBankForm">
                <div class="<?= $payGlass ? 'dg-modal-body' : 'attendance-modal-body' ?>">
                    <p class="reg-inline-error" id="finBankError" role="alert" hidden></p>
                    <div class="form-group"><label class="form-label" for="finBankName">Nama bank</label><input class="form-input" id="finBankName" maxlength="80"></div>
                    <div class="form-group"><label class="form-label" for="finBankNumber">Nomor rekening</label><input class="form-input" id="finBankNumber" maxlength="40"></div>
                    <div class="form-group"><label class="form-label" for="finBankHolder">Atas nama</label><input class="form-input" id="finBankHolder" maxlength="100"></div>
                    <div class="form-group"><label class="form-label" for="finBankNote">Catatan untuk siswa</label><textarea class="form-input" id="finBankNote" rows="2" maxlength="300"></textarea></div>
                </div>
                <div class="<?= $payGlass ? 'dg-modal-foot' : 'attendance-modal-actions' ?>"<?= $payGlass ? '' : ' style="padding: 0 1.5rem 1.5rem;"' ?>>
                    <button class="btn btn-outline" type="button" id="finBankCancel">Batal</button>
                    <button class="btn btn-primary" type="submit">Simpan</button>
                </div>
            </form>
        </div>
    </div>

<?php if ($payGlass): ?>
    <!-- Target bulanan (admin) -->
    <div class="dg-modal pay-modal" id="finTargetModal" hidden>
        <div class="dg-modal-card">
            <div class="dg-modal-head">
                <div>
                    <div class="dg-modal-title">Target Uang Masuk</div>
                    <div class="dg-modal-sub">Berlaku untuk setiap cabang, per bulan.</div>
                </div>
                <button class="dg-modal-close" type="button" id="finTargetClose" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
            </div>
            <form id="finTargetForm">
                <div class="dg-modal-body">
                    <p class="reg-inline-error" id="finTargetError" role="alert" hidden></p>
                    <div class="form-group">
                        <label class="form-label" for="finTargetMonthly">Target per cabang per bulan (Rp)</label>
                        <input class="form-input" type="text" inputmode="numeric" id="finTargetMonthly" placeholder="20000000">
                        <div class="form-hint">Dihitung dari pembayaran terverifikasi menurut tanggal bayar.</div>
                    </div>
                </div>
                <div class="dg-modal-foot">
                    <button class="btn btn-outline" type="button" id="finTargetCancel">Batal</button>
                    <button class="btn btn-primary" type="submit">Simpan</button>
                </div>
            </form>
        </div>
    </div>
<?php endif; ?>