<?php
// Direktori: partials/settings/system.php
// Isi halaman Pengaturan (admin): Umum (identitas aplikasi), Gambar Hero dan Foto Profil (display.php),
// dan Manajemen Cabang (alamat lengkap + peta).
// Diisi oleh assets/js/pages/admin/settings.js.
?>
        <main class="dashboard-main us-main st-main">
            <div class="dashboard-header us-header">
                <div>
                    <h1 class="dashboard-title">Pengaturan</h1>
                    <p class="dashboard-subtitle">Identitas aplikasi dan gambar yang tampil di beranda, serta cabang beserta alamat dan lokasinya di peta.</p>
                </div>
            </div>

            <section class="dashboard-section us-card st-general" aria-labelledby="stGenTitle">
                <div class="sh-board-head">
                    <div>
                        <h2 class="dashboard-section-title" id="stGenTitle">Umum</h2>
                        <p class="us-count">Logo, nama, deskripsi, dan paragraf singkat di hero beranda.</p>
                    </div>
                    <span class="us-count" id="stSavedAt"></span>
                </div>
                <div class="st-general-grid">
                    <form id="stForm" class="st-form" novalidate>
                        <div class="st-logo-row">
                            <div class="st-logo-box" id="stLogoBox" aria-label="Logo aplikasi"><i class="bi bi-mortarboard-fill"></i></div>
                            <div class="st-logo-side">
                                <div class="st-logo-btns">
                                    <button type="button" class="btn btn-outline" id="stLogoPick"><i class="bi bi-upload"></i> Unggah logo</button>
                                    <button type="button" class="btn btn-ghost" id="stLogoRemove" hidden><i class="bi bi-trash"></i> Hapus</button>
                                </div>
                                <p class="sh-field-note st-note">PNG, JPG, WebP, atau SVG. Gambar di atas 1 MB dikompres otomatis. Tampil di navbar; tanpa logo dipakai ikon bawaan.</p>
                                <input type="file" id="stLogoFile" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden>
                            </div>
                        </div>
                        <div class="lm-grid">
                            <div class="form-group">
                                <label class="form-label" for="stName">Nama aplikasi</label>
                                <input class="form-input" type="text" id="stName" maxlength="60" autocomplete="off">
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="stEmail">Email</label>
                                <input class="form-input" type="email" id="stEmail" maxlength="150" placeholder="info@contoh.id" autocomplete="off">
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="stDesc">Deskripsi aplikasi <span class="st-count" id="stDescN"></span></label>
                            <textarea class="form-input" id="stDesc" rows="2" maxlength="160"></textarea>
                            <p class="st-hint">Dipakai sebagai deskripsi halaman (mesin pencari) dan footer.</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="stTag">Paragraf singkat hero <span class="st-count" id="stTagN"></span></label>
                            <textarea class="form-input" id="stTag" rows="3" maxlength="200"></textarea>
                            <p class="st-hint">Tampil di bawah judul pada hero halaman beranda.</p>
                        </div>
                        <p class="reg-inline-error" id="stError" role="alert" hidden></p>
                        <div class="st-actions">
                            <button type="submit" class="btn btn-primary" id="stSave"><i class="bi bi-check2"></i> Simpan perubahan</button>
                            <button type="button" class="btn btn-ghost" id="stCancel">Batalkan</button>
                        </div>
                    </form>

                    <aside class="st-preview" aria-label="Pratinjau langsung">
                        <p class="st-prev-label">Pratinjau langsung</p>
                        <div class="st-prev-nav">
                            <span class="st-prev-brand"><span id="stPrevLogo"><i class="bi bi-mortarboard-fill"></i></span><b id="stPrevName">ELIPS LMS</b></span>
                            <span class="st-prev-links"><i></i><i></i><i></i></span>
                        </div>
                        <div class="st-prev-hero">
                            <h3 id="stPrevTitle">Belajar terarah, sertifikat terverifikasi</h3>
                            <p id="stPrevTag"></p>
                            <span class="st-prev-btn">Daftar sekarang</span>
                        </div>
                        <p class="st-prev-foot"><i class="bi bi-envelope"></i> <span id="stPrevEmail">-</span></p>
                    </aside>
                </div>
            </section>

<?php include __DIR__ . '/display.php'; ?>

            <section class="dashboard-section us-card st-branches" aria-labelledby="stBrTitle">
                <div class="sh-board-head">
                    <div>
                        <h2 class="dashboard-section-title" id="stBrTitle">Manajemen Cabang</h2>
                        <p class="us-count">Cabang dipakai sebagai konteks kelas, jadwal, shift, dan kalender akademik.</p>
                    </div>
                    <button type="button" class="btn btn-primary" id="stBrAdd"><i class="bi bi-plus-lg"></i> Tambah cabang</button>
                </div>
                <div class="st-br-grid">
                    <div class="us-tablewrap st-br-table">
                        <table class="dashboard-table lm-table st-table">
                            <thead>
                                <tr><th>Cabang</th><th>Alamat lengkap</th><th class="lm-r">Kelas</th><th>Status</th><th>Aksi</th></tr>
                            </thead>
                            <tbody id="stBrBody"><tr><td colspan="5" class="st-empty">Memuat cabang…</td></tr></tbody>
                        </table>
                        <div id="stBrPager" class="lm-pager"></div>
                    </div>
                    <aside class="st-map-card" aria-label="Peta cabang">
                        <div class="st-map" id="stMap" role="img" aria-label="Peta lokasi cabang"></div>
                        <div class="st-map-info" id="stMapInfo"></div>
                    </aside>
                </div>
            </section>
        </main>
    </div>

    <div id="stBrModal" class="dg-modal sh-modal st-modal" hidden>
        <div class="dg-modal-card st-modal-card" role="dialog" aria-modal="true" aria-labelledby="stBrModalTitle">
            <div class="dg-modal-head">
                <div>
                    <h3 class="dg-modal-title" id="stBrModalTitle">Tambah cabang</h3>
                    <p class="dg-modal-sub" id="stBrModalSub">Isi data cabang dan tandai lokasinya di peta.</p>
                </div>
                <button type="button" class="dg-modal-close" id="stBrClose" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
            </div>
            <div class="dg-modal-body">
                <div class="lm-grid">
                    <div class="form-group">
                        <label class="form-label" for="stBrName">Nama cabang *</label>
                        <input class="form-input" type="text" id="stBrName" maxlength="120" placeholder="Cabang Jakarta">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="stBrCode">Kode</label>
                        <input class="form-input" type="text" id="stBrCode" maxlength="30" placeholder="Otomatis bila kosong">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="stBrManager">Penanggung jawab</label>
                        <input class="form-input" type="text" id="stBrManager" maxlength="120">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="stBrPhone">Telepon</label>
                        <input class="form-input" type="text" id="stBrPhone" maxlength="40" placeholder="021-5550101">
                    </div>
                    <div class="form-group lm-span">
                        <label class="form-label" for="stBrAddress">Alamat (jalan, nomor)</label>
                        <input class="form-input" type="text" id="stBrAddress" maxlength="255" placeholder="Jl. Jenderal Sudirman No. 21">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="stBrSub">Kecamatan</label>
                        <input class="form-input" type="text" id="stBrSub" maxlength="100">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="stBrCity">Kota / kabupaten</label>
                        <input class="form-input" type="text" id="stBrCity" maxlength="100">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="stBrProv">Provinsi</label>
                        <input class="form-input" type="text" id="stBrProv" maxlength="100">
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="stBrPost">Kode pos</label>
                        <input class="form-input" type="text" id="stBrPost" maxlength="10" inputmode="numeric">
                    </div>
                    <div class="form-group lm-span">
                        <label class="form-label">Lokasi di peta</label>
                        <div class="st-search">
                            <input class="form-input" type="search" id="stGeoQ" placeholder="Cari alamat atau tempat" autocomplete="off">
                            <button type="button" class="btn btn-outline" id="stGeoGo"><i class="bi bi-search"></i> Cari</button>
                        </div>
                        <div class="st-map st-map-edit" id="stMapEdit" role="application" aria-label="Peta untuk menandai lokasi"></div>
                        <div class="st-coords">
                            <label>Lintang <input class="form-input" type="text" id="stLat" inputmode="decimal" placeholder="-6.200000"></label>
                            <label>Bujur <input class="form-input" type="text" id="stLng" inputmode="decimal" placeholder="106.816666"></label>
                            <button type="button" class="btn btn-ghost" id="stGeoClear"><i class="bi bi-x-circle"></i> Hapus titik</button>
                        </div>
                        <p class="st-hint" id="stGeoHint">Klik peta atau seret pin untuk menandai lokasi.</p>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="stBrStatus">Status</label>
                        <select class="form-input" id="stBrStatus"><option value="active">Aktif</option><option value="inactive">Nonaktif</option></select>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="stBrNotes">Catatan</label>
                        <input class="form-input" type="text" id="stBrNotes" maxlength="500" placeholder="Opsional">
                    </div>
                </div>
                <p class="reg-inline-error" id="stBrError" role="alert" hidden></p>
            </div>
            <div class="dg-modal-foot">
                <button type="button" class="btn btn-ghost" id="stBrCancel">Batal</button>
                <button type="button" class="btn btn-primary" id="stBrSave"><i class="bi bi-check2"></i> Simpan cabang</button>
            </div>
        </div>
    </div>