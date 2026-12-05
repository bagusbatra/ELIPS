<?php
// Direktori: partials/settings/display.php
// Kartu "Gambar Hero Beranda" dan "Foto Section Profil" pada halaman Pengaturan (admin).
// Disisipkan oleh partials/settings/system.php di antara kartu Umum dan Manajemen Cabang.
// Diisi oleh assets/js/pages/admin/settings-display.js (aksi settings.home.get/upload/save).
?>
            <section class="dashboard-section us-card hm-card" aria-labelledby="hmHeroTitle">
                <div class="sh-board-head">
                    <div>
                        <h2 class="dashboard-section-title" id="hmHeroTitle">Gambar Hero Beranda</h2>
                        <p class="us-count" id="hmHeroCount">Memuat…</p>
                    </div>
                    <span class="hm-ratio"><i class="bi bi-aspect-ratio"></i> Rasio 16:9 · ideal 1920×1080 px</span>
                </div>

                <div class="hm-top">
                    <div class="hm-prev-wrap">
                        <div class="hm-prev" id="hmPrev" data-anim="fade" aria-label="Pratinjau hero"></div>
                        <p class="st-hint" id="hmPrevCap"></p>
                        <p class="st-hint">Hero tampil layar penuh. Di HP hanya bagian tengah gambar yang terlihat, jadi letakkan objek penting di tengah. Gambar di atas 1 MB dikompres otomatis. Rasio berbeda: Anda diminta memotong (crop).</p>
                    </div>

                    <div class="hm-set">
                        <div class="form-group">
                            <span class="form-label" id="hmAnimLbl">Animasi perpindahan</span>
                            <div class="hm-chips" id="hmAnim" role="radiogroup" aria-labelledby="hmAnimLbl">
                                <button type="button" class="hm-chip" role="radio" data-anim="fade">Pudar silang</button>
                                <button type="button" class="hm-chip" role="radio" data-anim="slide">Geser</button>
                                <button type="button" class="hm-chip" role="radio" data-anim="zoom">Zoom halus</button>
                                <button type="button" class="hm-chip" role="radio" data-anim="none">Tanpa animasi</button>
                            </div>
                        </div>
                        <div class="form-group">
                            <div class="hm-rw"><label class="form-label" for="hmInterval">Lama tiap gambar tampil</label><output id="hmIntervalV" for="hmInterval">6 dtk</output></div>
                            <input type="range" id="hmInterval" min="3" max="15" step="1" value="6">
                            <div class="hm-rw hm-minmax"><span>3 dtk</span><span>15 dtk</span></div>
                        </div>
                        <div class="form-group">
                            <div class="hm-rw"><label class="form-label" for="hmTrans">Lama transisi</label><output id="hmTransV" for="hmTrans">1,2 dtk</output></div>
                            <input type="range" id="hmTrans" min="3" max="25" step="1" value="12">
                            <div class="hm-rw hm-minmax"><span>0,3 dtk</span><span>2,5 dtk</span></div>
                        </div>
                        <label class="hm-check"><input type="checkbox" id="hmPause" checked><span><b>Jeda saat kursor di atas gambar</b><small>Pengunjung yang mengaktifkan "kurangi gerakan" di perangkatnya tidak melihat putar otomatis.</small></span></label>
                    </div>
                </div>

                <div class="hm-list-head">
                    <h3 class="hm-h3">Urutan gambar</h3>
                    <span class="us-count">Urutan di sini = urutan tampil di beranda.</span>
                </div>
                <div class="hm-slides" id="hmSlides" aria-live="polite"></div>
                <input type="file" id="hmHeroFile" accept="image/png,image/jpeg,image/webp" multiple hidden>
                <p class="reg-inline-error" id="hmError" role="alert" hidden></p>
            </section>

            <section class="dashboard-section us-card hm-card" aria-labelledby="hmProfTitle">
                <div class="sh-board-head">
                    <div>
                        <h2 class="dashboard-section-title" id="hmProfTitle">Foto Section Profil</h2>
                        <p class="us-count">Foto di samping teks "Belajar jadi lebih terarah bersama ELIPS" pada beranda.</p>
                    </div>
                    <span class="hm-ratio"><i class="bi bi-aspect-ratio"></i> Rasio 4:3 · ideal 1200×900 px</span>
                </div>
                <div class="hm-prof">
                    <div class="hm-prof-img" id="hmProfImg"></div>
                    <div class="hm-prof-side">
                        <p class="hm-prof-info" id="hmProfInfo"></p>
                        <p class="st-hint">Bila rasio berbeda, jendela potong terbuka otomatis. Gambar di atas 1 MB dikompres otomatis.</p>
                        <div class="st-logo-btns">
                            <button type="button" class="btn btn-primary" id="hmProfPick"><i class="bi bi-upload"></i> Ganti foto</button>
                            <button type="button" class="btn btn-ghost" id="hmProfReset" hidden><i class="bi bi-arrow-counterclockwise"></i> Kembalikan bawaan</button>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="hmProfAlt">Teks alternatif (untuk pembaca layar)</label>
                            <input class="form-input" type="text" id="hmProfAlt" maxlength="150" autocomplete="off">
                        </div>
                        <input type="file" id="hmProfFile" accept="image/png,image/jpeg,image/webp" hidden>
                    </div>
                </div>
            </section>

            <div class="hm-savebar" id="hmSaveBar">
                <span class="us-count" id="hmSavedAt"></span>
                <span class="hm-dirty" id="hmDirty" hidden><i class="bi bi-exclamation-circle"></i> Ada perubahan gambar yang belum disimpan</span>
                <span class="hm-bar-btns">
                    <button type="button" class="btn btn-ghost" id="hmCancel">Batalkan</button>
                    <button type="button" class="btn btn-primary" id="hmSave"><i class="bi bi-check2"></i> Simpan perubahan</button>
                </span>
            </div>