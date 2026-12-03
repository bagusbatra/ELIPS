<?php
// Direktori: partials/letters/board.php
// Isi halaman Surat Menyurat (admin). Diisi oleh assets/js/pages/admin/letters.js.
?>
        <main class="dashboard-main us-main lm-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Surat Menyurat</h1>
                    <p class="dashboard-subtitle">Arsip surat masuk, surat keluar, dan register nomor sertifikat. Nomor sertifikat dibuat otomatis saat sertifikat terbit dan hanya bisa dibaca di sini.</p>
                </div>
                <div class="lm-head-actions">
                    <button type="button" class="btn btn-outline" id="lmReload"><i class="bi bi-arrow-clockwise"></i> Muat ulang</button>
                    <button type="button" class="btn btn-outline" id="lmCsv"><i class="bi bi-file-earmark-spreadsheet"></i> Ekspor tab ini</button>
                    <button type="button" class="btn btn-primary" id="lmAdd"><i class="bi bi-plus-lg"></i> Catat surat</button>
                </div>
            </div>

            <div class="us-tabs lm-tabs" id="lmTabs" role="tablist" aria-label="Jenis arsip">
                <button type="button" class="us-tab is-active" role="tab" data-tab="masuk"><i class="bi bi-box-arrow-in-down"></i> Surat Masuk <span class="us-chip-n" id="lmCntMasuk">0</span></button>
                <button type="button" class="us-tab" role="tab" data-tab="keluar"><i class="bi bi-box-arrow-up"></i> Surat Keluar <span class="us-chip-n" id="lmCntKeluar">0</span></button>
                <button type="button" class="us-tab" role="tab" data-tab="cert"><i class="bi bi-patch-check"></i> Nomor Sertifikat <span class="us-chip-n" id="lmCntCert">0</span></button>
            </div>

            <section class="dashboard-section us-card lm-chart" id="lmChartCard" aria-labelledby="lmChartTitle">
                <div class="sh-board-head">
                    <div>
                        <h2 class="dashboard-section-title" id="lmChartTitle">Surat per bulan</h2>
                        <p class="us-count" id="lmChartSub">Klik sebuah bulan untuk menyaring daftar di bawah.</p>
                    </div>
                    <div class="sh-legend">
                        <span class="lm-key"><i class="lm-sw is-in"></i> Masuk <b id="lmTotIn">0</b></span>
                        <span class="lm-key"><i class="lm-sw is-out"></i> Keluar <b id="lmTotOut">0</b></span>
                        <label class="us-field"><span class="us-sr">Tahun</span>
                            <select class="form-input" id="lmYear"></select>
                        </label>
                    </div>
                </div>
                <div class="lm-chartwrap" id="lmChart" aria-live="polite"></div>
            </section>

            <div class="us-stats lm-stats" id="lmStats" aria-label="Ringkasan"></div>

            <section class="dashboard-section us-card lm-list" aria-labelledby="lmListTitle">
                <div class="sh-board-head">
                    <h2 class="dashboard-section-title" id="lmListTitle">Daftar surat masuk</h2>
                    <span class="us-count" id="lmCount"></span>
                </div>
                <div class="lm-filters" id="lmFilters">
                    <label class="us-search">
                        <i class="bi bi-search" aria-hidden="true"></i>
                        <span class="us-sr">Cari</span>
                        <input type="search" id="lmQ" class="form-input" placeholder="Cari nomor, perihal, pihak" autocomplete="off">
                    </label>
                    <label class="us-field lm-f-letter"><span class="us-sr">Kategori</span>
                        <select class="form-input" id="lmCat"><option value="">Semua kategori</option></select>
                    </label>
                    <label class="us-field lm-f-letter"><span class="us-sr">Sifat</span>
                        <select class="form-input" id="lmCls">
                            <option value="">Semua sifat</option>
                            <option value="biasa">Biasa</option>
                            <option value="penting">Penting</option>
                            <option value="segera">Segera</option>
                            <option value="rahasia">Rahasia</option>
                        </select>
                    </label>
                    <label class="us-field lm-f-letter"><span class="us-sr">Status</span>
                        <select class="form-input" id="lmStatus">
                            <option value="">Semua status</option>
                            <option value="baru">Baru</option>
                            <option value="diproses">Diproses</option>
                            <option value="selesai">Selesai</option>
                            <option value="arsip">Arsip</option>
                        </select>
                    </label>
                    <label class="us-field lm-f-cert" hidden><span class="us-sr">Masa berlaku</span>
                        <select class="form-input" id="lmCertState">
                            <option value="">Semua masa berlaku</option>
                            <option value="ok">Berlaku</option>
                            <option value="soon">Segera kedaluwarsa</option>
                            <option value="exp">Kedaluwarsa</option>
                        </select>
                    </label>
                    <button type="button" class="btn btn-ghost" id="lmReset"><i class="bi bi-arrow-counterclockwise"></i> Reset</button>
                    <span class="lm-chip" id="lmMonthChip" hidden></span>
                </div>
                <div class="rp-tablewrap" id="lmTable" aria-live="polite"></div>
                <div class="lm-pager" id="lmPager"></div>
            </section>
        </main>

        <div id="lmModal" class="dg-modal sh-modal" hidden>
            <div class="dg-modal-card lm-modal-card">
                <div class="dg-modal-head">
                    <div>
                        <h3 class="dg-modal-title" id="lmModalTitle">Catat surat</h3>
                        <p class="dg-modal-sub">Lengkapi detail surat masuk atau surat keluar.</p>
                    </div>
                    <button type="button" class="dg-modal-close" id="lmModalClose" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
                </div>
                <div class="dg-modal-body">
                    <p class="reg-inline-error" id="lmError" hidden></p>
                    <input type="hidden" id="lmId">
                    <div class="lm-grid">
                        <div class="form-group">
                            <label class="form-label" for="lmDir">Jenis surat *</label>
                            <select class="form-input" id="lmDir">
                                <option value="masuk">Surat Masuk</option>
                                <option value="keluar">Surat Keluar</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="lmNumber">Nomor surat *</label>
                            <input class="form-input" type="text" id="lmNumber" maxlength="100" placeholder="Contoh: 034/ELIPS/XI/2026">
                            <p class="sh-field-note" id="lmNumberNote" hidden></p>
                        </div>
                        <div class="form-group lm-span">
                            <label class="form-label" for="lmSubject">Perihal *</label>
                            <input class="form-input" type="text" id="lmSubject" maxlength="255" placeholder="Ringkas isi surat">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="lmDate">Tanggal surat *</label>
                            <input class="form-input" type="date" id="lmDate">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="lmHandled" id="lmHandledLabel">Tanggal diterima</label>
                            <input class="form-input" type="date" id="lmHandled">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="lmSender">Pengirim *</label>
                            <input class="form-input" type="text" id="lmSender" maxlength="150">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="lmRecipient">Penerima *</label>
                            <input class="form-input" type="text" id="lmRecipient" maxlength="150">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="lmCategory">Kategori</label>
                            <input class="form-input" type="text" id="lmCategory" maxlength="80" list="lmCatList" placeholder="Umum, Undangan, Permohonan...">
                            <datalist id="lmCatList"></datalist>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="lmClass">Sifat surat</label>
                            <select class="form-input" id="lmClass">
                                <option value="biasa">Biasa</option>
                                <option value="penting">Penting</option>
                                <option value="segera">Segera</option>
                                <option value="rahasia">Rahasia</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="lmFormStatus">Status</label>
                            <select class="form-input" id="lmFormStatus">
                                <option value="baru">Baru</option>
                                <option value="diproses">Diproses</option>
                                <option value="selesai">Selesai</option>
                                <option value="arsip">Arsip</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="lmAttach">Tautan lampiran</label>
                            <input class="form-input" type="url" id="lmAttach" maxlength="500" placeholder="https://...">
                        </div>
                        <div class="form-group lm-span">
                            <label class="form-label" for="lmSummary">Ringkasan</label>
                            <textarea class="form-input" id="lmSummary" rows="3" maxlength="5000" placeholder="Opsional"></textarea>
                        </div>
                        <div class="form-group lm-span">
                            <label class="form-label" for="lmNotes">Catatan</label>
                            <input class="form-input" type="text" id="lmNotes" maxlength="1000" placeholder="Opsional, misalnya tindak lanjut">
                        </div>
                    </div>
                </div>
                <div class="dg-modal-foot">
                    <button type="button" class="btn btn-ghost" id="lmModalCancel">Batal</button>
                    <button type="button" class="btn btn-primary" id="lmModalSave"><i class="bi bi-check2"></i> Simpan surat</button>
                </div>
            </div>
        </div>

        <div id="lmDetail" class="dg-modal sh-modal" hidden>
            <div class="dg-modal-card lm-modal-card">
                <div class="dg-modal-head">
                    <div>
                        <h3 class="dg-modal-title" id="lmDetailTitle">Detail surat</h3>
                        <p class="dg-modal-sub" id="lmDetailSub">-</p>
                    </div>
                    <button type="button" class="dg-modal-close" id="lmDetailClose" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
                </div>
                <div class="dg-modal-body" id="lmDetailBody"></div>
                <div class="dg-modal-foot lm-detail-foot">
                    <button type="button" class="btn btn-ghost lm-danger" id="lmDetailDelete"><i class="bi bi-trash"></i> Hapus</button>
                    <span class="lm-spacer"></span>
                    <button type="button" class="btn btn-outline" id="lmDetailEdit"><i class="bi bi-pencil"></i> Ubah</button>
                    <button type="button" class="btn btn-primary" id="lmDetailNext" hidden></button>
                </div>
            </div>
        </div>