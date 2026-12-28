<?php
// Direktori: partials/reset/board.php
// Isi halaman Reset (admin). Daftar kelompok data dan ringkasan diisi oleh assets/js/pages/admin/reset.js
// dari aksi system.resetPreview. Tidak ada data yang ditulis di markup ini.
?>
        <main class="dashboard-main us-main rs-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Reset</h1>
                    <p class="dashboard-subtitle">Hapus data aplikasi per kelompok. Semua aksi di sini permanen, hanya untuk admin, dan tercatat di Audit Trail. Akun admin tidak pernah dihapus.</p>
                </div>
                <div class="rs-head-chips" id="rsChips" aria-live="polite"></div>
            </div>

            <p class="rs-error" id="rsLoadError" hidden></p>

            <div class="rs-grid">
                <section class="dashboard-section us-card rs-list" aria-labelledby="rsListTitle">
                    <div class="sh-board-head">
                        <div>
                            <h2 class="dashboard-section-title" id="rsListTitle">Pilih data yang dihapus</h2>
                            <p class="us-count" id="rsCount">Memuat…</p>
                        </div>
                        <div class="rs-presets" role="group" aria-label="Pilihan cepat">
                            <button type="button" class="btn btn-outline" data-preset="log"><i class="bi bi-journal-x"></i> Hanya log</button>
                            <button type="button" class="btn btn-outline" data-preset="test"><i class="bi bi-eraser"></i> Data uji</button>
                            <button type="button" class="btn btn-outline" data-preset="all"><i class="bi bi-check2-all"></i> Semua</button>
                            <button type="button" class="btn btn-ghost" data-preset="none">Kosongkan</button>
                        </div>
                    </div>
                    <div class="rp-tablewrap" id="rsTable" aria-live="polite"></div>
                <div id="rsPager" class="lm-pager"></div>
                    <p class="us-hint">"Data uji" memilih semua kelompok kecuali Pengaturan aplikasi. Kelompok yang bergantung pada pilihanmu ikut terhapus dan tidak bisa dicentang terpisah.</p>
                </section>

                <aside class="dashboard-section us-card rs-side" aria-labelledby="rsSideTitle">
                    <h2 class="dashboard-section-title" id="rsSideTitle">Ringkasan penghapusan</h2>
                    <dl class="rs-sum">
                        <div><dt>Kelompok dipilih</dt><dd id="rsSumGroups">0 dari 0</dd></div>
                        <div><dt>Perkiraan data</dt><dd id="rsSumRows">0</dd></div>
                        <div><dt>Berkas unggahan</dt><dd id="rsSumFiles">0</dd></div>
                    </dl>
                    <div class="rs-note" id="rsAuto" hidden></div>
                    <p class="rs-keep" id="rsKeep"></p>

                    <p class="rs-error" id="rsError" hidden></p>

                    <div class="form-group">
                        <label class="form-label" for="rsPassword">Kata sandi admin</label>
                        <input type="password" id="rsPassword" class="form-input" autocomplete="current-password">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="rsPhrase">Ketik <code id="rsPhraseText">HAPUS DATA TERPILIH</code> untuk melanjutkan</label>
                        <input type="text" id="rsPhrase" class="form-input" autocomplete="off" spellcheck="false">
                    </div>
                    <p class="us-hint">Disarankan membuat cadangan database dan mengekspor Audit Trail ke CSV dulu. Penghapusan berjalan dalam satu transaksi: bila gagal, tidak ada data yang berubah.</p>
                    <button type="button" class="btn rs-danger" id="rsConfirm" disabled><i class="bi bi-trash3"></i> Hapus permanen</button>
                </aside>
            </div>
        </main>