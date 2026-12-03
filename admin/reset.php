<?php
// Direktori: admin/reset.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/reset',
    'roles' => ['admin'],
    'title' => 'Reset - ' . brand_name(),
    'area' => 'admin',
    'css' => ['danger-zone'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'admin',
];
layout('app', $page);
?>
        <main class="dashboard-main">
            <div class="dashboard-header">
                <div>
                    <h1 class="dashboard-title">Reset</h1>
                    <p class="dashboard-subtitle">Fungsi pemeliharaan data aplikasi</p>
                </div>
            </div>

            <!-- FUNGSI SEMENTARA: reset data (lihat api/maintenance.php) -->
            <div class="dashboard-section dz-section">
                <div class="dashboard-section-header">
                    <div>
                        <h2 class="dashboard-section-title dz-title"><i class="bi bi-exclamation-triangle-fill"></i> Zona Berbahaya</h2>
                        <p class="dz-note">Fungsi sementara untuk masa uji. Tidak dapat dibatalkan.</p>
                    </div>
                </div>
                <div class="dashboard-section-body dz-body">
                    <div>
                        <strong>Hapus semua data</strong>
                        <p>Menghapus seluruh siswa, tentor, karyawan, kursus, kelas, tagihan, pembayaran, nilai, sertifikat, notifikasi, log, dan berkas unggahan. Hanya akun admin yang tetap ada.</p>
                    </div>
                    <button type="button" class="btn dz-btn" id="resetDataOpen"><i class="bi bi-trash3"></i> Hapus Semua Data</button>
                </div>
            </div>
        </main>
    </div>

        <div id="resetDataModal" class="dz-modal" hidden>
            <div class="dz-card" role="dialog" aria-modal="true" aria-labelledby="resetDataTitle">
                <div class="dz-icon"><i class="bi bi-exclamation-triangle-fill"></i></div>
                <h3 id="resetDataTitle">Hapus semua data?</h3>
                <p class="dz-lead">Semua data akan terhapus permanen dan <strong>tidak bisa dikembalikan</strong>. Hanya akun admin yang tetap ada. Disarankan membuat cadangan database terlebih dahulu.</p>

                <p class="dz-error" id="resetDataError" hidden></p>

                <label class="dz-check">
                    <input type="checkbox" id="resetKeepSettings">
                    <span>Pertahankan pengaturan (rekening bank, kategori, cabang, predikat &amp; skema nilai)</span>
                </label>

                <div class="form-group">
                    <label class="form-label" for="resetPassword">Kata sandi admin</label>
                    <input type="password" id="resetPassword" class="form-input" autocomplete="current-password">
                </div>
                <div class="form-group">
                    <label class="form-label" for="resetPhrase">Ketik <code>HAPUS SEMUA DATA</code> untuk melanjutkan</label>
                    <input type="text" id="resetPhrase" class="form-input" autocomplete="off" spellcheck="false">
                </div>

                <div class="dz-actions">
                    <button type="button" class="btn btn-ghost" id="resetDataCancel">Batal</button>
                    <button type="button" class="btn dz-btn dz-btn-solid" id="resetDataConfirm" disabled><i class="bi bi-trash3"></i> Hapus Permanen</button>
                </div>
            </div>
        </div>
<?php end_layout(); ?>