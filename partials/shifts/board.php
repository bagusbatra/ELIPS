<?php
// Direktori: partials/shifts/board.php
// Isi halaman Jadwal Shift (admin). Diisi oleh assets/js/pages/admin/shifts.js.
?>
        <main class="dashboard-main us-main sh-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Jadwal Shift</h1>
                    <p class="dashboard-subtitle">Tempatkan karyawan mana pun di cabang mana pun. Setiap tanggal di setiap cabang wajib punya minimal satu karyawan Pagi dan satu karyawan Sore (malam). Daftar cabang mengikuti Pengaturan.</p>
                </div>
                <a class="btn btn-outline" href="settings"><i class="bi bi-building-gear"></i> Kelola cabang</a>
            </div>

            <section class="dashboard-section us-card rp-bar" aria-label="Pengaturan jadwal">
                <div class="rp-date">
                    <button type="button" class="btn btn-ghost ac-nav" id="shPrev" aria-label="Sebelumnya"><i class="bi bi-chevron-left"></i></button>
                    <div class="rp-date-text">
                        <b id="shTitle" aria-live="polite">-</b>
                        <span id="shSub">-</span>
                    </div>
                    <button type="button" class="btn btn-ghost ac-nav" id="shNext" aria-label="Berikutnya"><i class="bi bi-chevron-right"></i></button>
                    <button type="button" class="btn btn-outline" id="shToday">Hari ini</button>
                </div>
                <div class="rp-bar-right">
                    <div class="us-tabs" id="shRange" role="tablist" aria-label="Tampilan jadwal">
                        <button type="button" class="us-tab is-active" role="tab" data-range="week">Pekan</button>
                        <button type="button" class="us-tab" role="tab" data-range="month">Bulan</button>
                    </div>
                    <label class="us-field"><span class="us-sr">Cabang</span>
                        <select class="form-input" id="shBranch"><option value="0">Semua cabang</option></select>
                    </label>
                    <button type="button" class="btn btn-outline" id="shCopy"><i class="bi bi-copy"></i> <span id="shCopyLabel">Salin pekan lalu</span></button>
                    <button type="button" class="btn btn-outline" id="shReload" aria-label="Muat ulang"><i class="bi bi-arrow-clockwise"></i></button>
                </div>
            </section>

            <div class="us-stats sh-stats" id="shStats" aria-label="Ringkasan jadwal"></div>

            <section class="dashboard-section us-card sh-board" aria-labelledby="shBoardTitle">
                <div class="sh-board-head">
                    <h2 class="dashboard-section-title" id="shBoardTitle">Kelengkapan per cabang</h2>
                    <div class="sh-legend" aria-label="Keterangan warna">
                        <label class="us-field sh-sort"><span class="us-sr">Urutan</span>
                            <select class="form-input" id="shSort">
                                <option value="need">Urut: perlu diisi dulu</option>
                                <option value="name">Urut: nama cabang</option>
                            </select>
                        </label>
                        <span class="sh-pill is-ok">Lengkap</span>
                        <span class="sh-pill is-partial">Kurang satu</span>
                        <span class="sh-pill is-empty">Kosong</span>
                        <span class="us-count" id="shCount"></span>
                    </div>
                </div>
                <div class="sh-scroll"><div id="shBoard" aria-live="polite"></div></div>
                <div id="shBoardPager" class="lm-pager"></div>
                <p class="sh-hint">Klik kotak tanggal untuk mengisi atau mengubah karyawan cabang itu. Pagi 08:00–16:00, Sore 16:00–00:00. Shift Custom tidak dihitung sebagai Pagi atau Sore.</p>
            </section>

            <section class="dashboard-section us-card sh-day" id="shDay" aria-live="polite" hidden></section>
        </main>

        <div id="shModal" class="dg-modal sh-modal" hidden>
            <div class="dg-modal-card">
                <div class="dg-modal-head">
                    <div>
                        <h3 class="dg-modal-title" id="shModalTitle">Tambah karyawan</h3>
                        <p class="dg-modal-sub" id="shModalSub">-</p>
                    </div>
                    <button type="button" class="dg-modal-close" id="shModalClose" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
                </div>
                <div class="dg-modal-body">
                    <p class="reg-inline-error" id="shError" hidden></p>
                    <div class="form-group">
                        <label class="form-label" for="shUser">Karyawan *</label>
                        <select class="form-input" id="shUser"></select>
                        <p class="sh-field-note" id="shUserNote" hidden></p>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="shType">Shift *</label>
                        <select class="form-input" id="shType">
                            <option value="pagi">Pagi (08:00–16:00)</option>
                            <option value="sore">Sore / malam (16:00–00:00)</option>
                            <option value="custom">Custom (atur jam)</option>
                        </select>
                    </div>
                    <div class="sh-times" id="shTimes" hidden>
                        <div class="form-group">
                            <label class="form-label" for="shStart">Jam mulai</label>
                            <input type="time" class="form-input" id="shStart" value="09:00">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="shEnd">Jam selesai</label>
                            <input type="time" class="form-input" id="shEnd" value="17:00">
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="shNote">Catatan</label>
                        <input type="text" class="form-input" id="shNote" maxlength="255" placeholder="Opsional">
                    </div>
                </div>
                <div class="dg-modal-foot">
                    <button type="button" class="btn btn-ghost" id="shModalCancel">Batal</button>
                    <button type="button" class="btn btn-primary" id="shModalSave"><i class="bi bi-check2"></i> Simpan</button>
                </div>
            </div>
        </div>