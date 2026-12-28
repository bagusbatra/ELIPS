<?php
// Direktori: partials/grading/board.php
// Isi halaman Nilai & Sertifikat (admin): predikat nilai, aturan penerbitan, nomor dan masa berlaku,
// dengan pratinjau template sertifikat asli (depan dan belakang). Diisi oleh assets/js/pages/admin/grading-certificates.js.
?>
        <main class="dashboard-main us-main gc-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Nilai &amp; Sertifikat</h1>
                    <p class="dashboard-subtitle">Predikat nilai, aturan penerbitan, serta nomor dan masa berlaku sertifikat. Skema nilai tiap kelas tetap diatur tentor di kelasnya.</p>
                </div>
            </div>

            <ol class="gc-rail" aria-label="Alur nilai sampai sertifikat">
                <li>Tentor mengirim nilai</li><li class="gc-rail-sep" aria-hidden="true">→</li>
                <li>Predikat huruf (langkah 1)</li><li class="gc-rail-sep" aria-hidden="true">→</li>
                <li>Aturan terbit (langkah 2)</li><li class="gc-rail-sep" aria-hidden="true">→</li>
                <li>Sertifikat (langkah 3)</li>
            </ol>

            <div class="gc-layout">
                <div class="gc-steps">
                    <section class="dashboard-section us-card gc-card" aria-labelledby="gcT1">
                        <div class="gc-step-head"><span class="gc-n">1</span><div><h2 class="dashboard-section-title" id="gcT1">Predikat nilai</h2><p class="us-count">Mengubah angka akhir menjadi huruf dan label di transkrip dan sertifikat.</p></div></div>
                        <div class="gc-scale-wrap"><div class="gc-scale" id="gcScale" aria-hidden="true"></div><div class="gc-axis" aria-hidden="true"><span style="left:0">0</span><span style="left:50%">50</span><span style="left:70%">70</span><span style="left:90%">90</span><span style="left:100%">100</span></div></div>
                        <div class="us-tablewrap gc-tablewrap">
                            <table class="dashboard-table gc-table">
                                <thead><tr><th>Huruf</th><th>Label</th><th>Skor min</th><th>Skor maks</th><th class="gc-c">Aktif</th><th><span class="us-sr">Hapus</span></th></tr></thead>
                                <tbody id="gcPredBody"></tbody>
                            </table>
                            <div id="gcPredPager" class="lm-pager"></div>
                        </div>
                        <div class="gc-actions">
                            <button type="button" class="btn btn-outline" id="gcPredAdd"><i class="bi bi-plus-lg"></i> Rentang</button>
                            <button type="button" class="btn btn-outline" id="gcPredReset"><i class="bi bi-arrow-counterclockwise"></i> Default A–E</button>
                            <button type="button" class="btn btn-primary" id="gcPredSave"><i class="bi bi-check2"></i> Simpan predikat</button>
                        </div>
                        <p class="gc-cover" id="gcCover" role="status"></p>
                        <p class="st-hint">Perubahan berlaku untuk perhitungan berikutnya. Nilai yang sudah difinalisasi tetap memakai huruf saat finalisasi.</p>
                    </section>

                    <section class="dashboard-section us-card gc-card" aria-labelledby="gcT2">
                        <div class="gc-step-head"><span class="gc-n">2</span><div><h2 class="dashboard-section-title" id="gcT2">Aturan penerbitan</h2><p class="us-count">Kapan sertifikat dibuat dan siapa yang boleh mendaftar kursus.</p></div></div>
                        <label class="gc-toggle"><input type="checkbox" id="gcAuto"><span class="gc-sw" aria-hidden="true"></span><span><b>Terbitkan sertifikat otomatis</b><small>Sertifikat langsung terbit saat tentor sudah mengirim nilai, nilai peserta lengkap, dan tagihan lunas. Bila mati, admin atau operasional menerbitkannya dari halaman Sertifikat.</small></span></label>
                        <label class="gc-toggle"><input type="checkbox" id="gcSelf"><span class="gc-sw" aria-hidden="true"></span><span><b>Izinkan pendaftaran mandiri</b><small>Calon peserta bisa mendaftar kursus dari beranda. Bila mati, pendaftaran dari beranda ditolak dan peserta harus didaftarkan admin.</small></span></label>
                        <div class="gc-actions"><button type="button" class="btn btn-primary" id="gcRuleSave"><i class="bi bi-check2"></i> Simpan aturan</button><span class="us-count" id="gcRuleAt"></span></div>
                    </section>

                    <section class="dashboard-section us-card gc-card" aria-labelledby="gcT3">
                        <div class="gc-step-head"><span class="gc-n">3</span><div><h2 class="dashboard-section-title" id="gcT3">Nomor &amp; masa berlaku</h2><p class="us-count">Tampilan sertifikat memakai template bawaan; yang bisa diatur adalah nomor dan masa berlakunya.</p></div></div>
                        <div class="lm-grid">
                            <div class="form-group">
                                <label class="form-label" for="gcPrefix">Awalan nomor</label>
                                <input class="form-input" type="text" id="gcPrefix" maxlength="6" autocomplete="off" spellcheck="false">
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="gcDigits">Panjang nomor urut</label>
                                <select class="form-input" id="gcDigits"><option>4</option><option>5</option><option>6</option><option>7</option><option>8</option></select>
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="gcYears">Masa berlaku (tahun)</label>
                                <select class="form-input" id="gcYears"></select>
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="gcWarn">Peringatan kedaluwarsa (hari sebelumnya)</label>
                                <input class="form-input" type="number" id="gcWarn" min="0" max="1095" step="1" inputmode="numeric">
                            </div>
                        </div>
                        <p class="gc-example">Contoh nomor: <b id="gcExample">-</b></p>
                        <p class="st-hint">Format: awalan / nomor urut / singkatan kursus / bulan romawi / tahun. Nomor urut berlanjut otomatis dan tidak bisa diubah manual. Sertifikat yang sudah terbit tidak berubah.</p>
                        <p class="reg-inline-error" id="gcCertError" role="alert" hidden></p>
                        <div class="gc-actions"><button type="button" class="btn btn-primary" id="gcCertSave"><i class="bi bi-check2"></i> Simpan nomor &amp; masa berlaku</button><button type="button" class="btn btn-ghost" id="gcCertCancel">Batalkan</button></div>
                    </section>
                </div>

                <aside class="gc-side" aria-label="Pratinjau sertifikat">
                    <section class="dashboard-section us-card gc-card gc-prev-card">
                        <div class="sh-board-head">
                            <h2 class="dashboard-section-title">Pratinjau template</h2>
                            <div class="us-tabs gc-sides" role="tablist" aria-label="Sisi sertifikat">
                                <button type="button" class="us-tab is-active" role="tab" data-side="front" aria-selected="true">Depan</button>
                                <button type="button" class="us-tab" role="tab" data-side="back" aria-selected="false">Belakang</button>
                            </div>
                        </div>
                        <div class="gc-prev" id="gcPrev"><div class="gc-prev-load" id="gcPrevLoad">Membuat pratinjau…</div><img id="gcPrevImg" alt="Pratinjau sertifikat sisi depan" hidden></div>
                        <p class="st-hint">Template asli dengan data contoh (peserta fiktif). Nomor dan masa berlaku mengikuti isian langkah 3, huruf di sisi belakang mengikuti predikat yang sudah disimpan.</p>
                    </section>
                    <section class="dashboard-section us-card gc-card">
                        <h2 class="dashboard-section-title">Uji nilai</h2>
                        <div class="gc-test">
                            <label class="us-field"><span class="us-sr">Nilai</span><input class="form-input" type="number" id="gcTestIn" min="0" max="100" step="0.01" value="78"></label>
                            <span class="gc-test-arrow" aria-hidden="true">→</span>
                            <div class="gc-test-out" id="gcTestOut" role="status">-</div>
                        </div>
                        <p class="st-hint">Memakai rentang yang sedang Anda edit, jadi hasilnya terlihat sebelum disimpan.</p>
                    </section>
                </aside>
            </div>
        </main>
    </div>