<?php
// Direktori: admin/grading-certificates.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/grading-certificates',
    'roles' => ['admin'],
    'title' => 'Nilai & Sertifikat - ' . brand_name(),
    'area' => 'admin',
    'scripts' => ['@crud', 'crud-academic', 'ui'],
    'sidebar' => 'admin',
];
layout('app', $page);
?>
        <main class="dashboard-main">
            <div class="dashboard-header">
                <div>
                    <h1 class="dashboard-title">Nilai &amp; Sertifikat</h1>
                    <p class="dashboard-subtitle">Pengaturan sertifikat, predikat nilai, dan pembelajaran</p>
                </div>
            </div>

            <div class="dashboard-section-header">
                    <h2 class="dashboard-section-title">Pengaturan Sertifikat</h2>
                </div>
                <div class="dashboard-section-body">
                    <div style="display: flex; flex-direction: column; gap: 1.25rem; max-width: 600px;">
                        <div class="form-group">
                            <label class="form-label">Format Nomor Sertifikat</label>
                            <input type="text" class="form-input" value="CERT-YYYY-XXXXXX">
                            <small style="color: var(--text-secondary); font-size: 0.8125rem;">YYYY = Tahun, XXXXXX = Nomor urut acak</small>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Nama Penandatangan 1</label>
                            <input type="text" class="form-input" value="Ahmad Fauzi, M.M.">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Jabatan Penandatangan 1</label>
                            <input type="text" class="form-input" value="Tentor">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Nama Penandatangan 2</label>
                            <input type="text" class="form-input" value="Dr. H. Suryanto, M.Pd.">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Jabatan Penandatangan 2</label>
                            <input type="text" class="form-input" value="Direktur">
                        </div>
                        <button class="btn btn-primary" style="align-self: flex-start;" onclick="alert('Pengaturan sertifikat berhasil disimpan!')">
                            <i class="bi bi-save"></i>
                            Simpan Pengaturan
                        </button>
                    </div>
                </div>
            </div>

            <div class="dashboard-section-header" style="flex-wrap: wrap; gap: 0.75rem;">
                    <h2 class="dashboard-section-title">Predikat Nilai</h2>
                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                        <button type="button" class="btn btn-outline" onclick="addPredicateRow()"><i class="bi bi-plus-lg"></i> Rentang</button>
                        <button type="button" class="btn btn-outline" onclick="resetPredicateRanges()"><i class="bi bi-arrow-counterclockwise"></i> Default A-E</button>
                        <button type="button" class="btn btn-primary" onclick="savePredicates()"><i class="bi bi-save"></i> Simpan Predikat</button>
                    </div>
                </div>
                <div class="dashboard-section-body">
                    <p class="form-hint" style="margin-bottom: 0.75rem;">
                        Rentang predikat harus menutup skala 0-100 tanpa celah dan tanpa tumpang tindih.
                        Perubahan berlaku untuk perhitungan nilai berikutnya; nilai yang sudah difinalisasi tetap memakai huruf saat finalisasi.
                    </p>
                    <div style="overflow-x: auto;">
                        <table class="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Huruf</th>
                                    <th>Label</th>
                                    <th>Skor minimum</th>
                                    <th>Skor maksimum</th>
                                    <th style="text-align: center;">Aktif</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody id="predicateTableBody"></tbody>
                        </table>
                    </div>
                    <div id="predicateCoverage" class="form-hint" style="margin-top: 0.5rem; font-weight: 600;"></div>
                </div>
            </div>

            <div class="dashboard-section-header">
                    <h2 class="dashboard-section-title">Pengaturan Pembelajaran</h2>
                </div>
                <div class="dashboard-section-body">
                    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 600px;">
                        <label style="display: flex; align-items: center; gap: 0.75rem; cursor: pointer;">
                            <input type="checkbox" checked style="width: 18px; height: 18px;">
                            <div>
                                <div style="font-weight: 500; color: var(--text-primary);">Penerbitan sertifikat otomatis</div>
                                <div style="font-size: 0.875rem; color: var(--text-secondary);">Terbitkan sertifikat otomatis saat peserta menyelesaikan 100% kursus</div>
                            </div>
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.75rem; cursor: pointer;">
                            <input type="checkbox" checked style="width: 18px; height: 18px;">
                            <div>
                                <div style="font-weight: 500; color: var(--text-primary);">Izinkan pendaftaran mandiri</div>
                                <div style="font-size: 0.875rem; color: var(--text-secondary);">Peserta bisa mendaftar kursus sendiri tanpa persetujuan admin</div>
                            </div>
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.75rem; cursor: pointer;">
                            <input type="checkbox" style="width: 18px; height: 18px;">
                            <div>
                                <div style="font-weight: 500; color: var(--text-primary);">Wajib verifikasi email</div>
                                <div style="font-size: 0.875rem; color: var(--text-secondary);">Peserta harus verifikasi email saat mendaftar</div>
                            </div>
                        </label>
                        <button class="btn btn-primary" style="align-self: flex-start; margin-top: 0.5rem;" onclick="alert('Pengaturan pembelajaran berhasil disimpan!')">
                            <i class="bi bi-save"></i>
                            Simpan Pengaturan
                        </button>
                    </div>
                </div>
            </div>

        </main>
    </div>
<?php end_layout(); ?>