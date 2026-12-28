<?php
// Direktori: admin/permissions.php
// Hak akses karyawan per divisi (khusus admin).
// Logika: assets/js/pages/admin/permissions.js | Gaya: assets/css/permissions.css | API: api/division_permissions.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/permissions',
    'roles' => ['admin'],
    'title' => 'Hak Akses Karyawan - ELIPS LMS',
    'area' => 'admin',
    'css' => ['dashboard-glass', 'permissions'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
?>
        <main class="dashboard-main us-main">
            <div class="dashboard-header">
                <h1 class="dashboard-title">Hak Akses Karyawan</h1>
                <p class="dashboard-subtitle">Tentukan apa yang boleh dilihat, ditambah, diubah, dan dihapus oleh tiap divisi.</p>
            </div>

            <div class="pm-notice" role="note">
                <i class="bi bi-info-circle-fill" aria-hidden="true"></i>
                <p><strong>Berlaku setelah disimpan.</strong> Menu, tombol, dan data karyawan mengikuti pilihan di sini. Karyawan yang sedang membuka halaman perlu memuat ulang.</p>
            </div>

            <section class="dashboard-section us-card" aria-labelledby="pmTitle">
                <div class="us-toolbar">
                    <div class="us-toolbar-top">
                        <div>
                            <h2 class="dashboard-section-title" id="pmTitle">Akses per Divisi</h2>
                            <p class="us-count" id="pmMeta" aria-live="polite"></p>
                        </div>
                        <div class="us-tabs" id="pmTabs" role="tablist" aria-label="Divisi"></div>
                    </div>
                </div>
                <p class="pm-error" id="pmError" role="alert" hidden></p>
                <div class="pm-tablewrap">
                    <table class="pm-table">
                        <thead>
                            <tr>
                                <th scope="col">Fitur</th>
                                <th scope="col">Lihat</th>
                                <th scope="col">Tambah</th>
                                <th scope="col">Ubah</th>
                                <th scope="col">Hapus</th>
                                <th scope="col" class="pm-all">Semua</th>
                            </tr>
                        </thead>
                        <tbody id="pmRows"></tbody>
                    </table>
                    <div id="pmRowsPager" class="lm-pager"></div>
                </div>
                <div class="pm-bar">
                    <p class="pm-status" id="pmStatus" aria-live="polite"></p>
                    <button type="button" class="btn btn-outline" id="pmDefault" disabled><i class="bi bi-arrow-counterclockwise"></i> Akses awal</button>
                    <button type="button" class="btn btn-outline" id="pmCancel" disabled>Batalkan</button>
                    <button type="button" class="btn btn-primary" id="pmSave" disabled><i class="bi bi-check2"></i> Simpan</button>
                </div>
            </section>

            <section class="dashboard-section us-card pm-fixed" aria-labelledby="pmFixedTitle">
                <h2 class="dashboard-section-title" id="pmFixedTitle">Tidak bisa diatur</h2>
                <dl>
                    <div><dt><i class="bi bi-lock-fill" aria-hidden="true"></i> Selalu khusus admin</dt><dd>Akun Admin, Hak Akses, Reset data, dan menghapus Audit Trail.</dd></div>
                    <div><dt><i class="bi bi-check-circle-fill" aria-hidden="true"></i> Selalu tersedia untuk karyawan</dt><dd>Dashboard, Absensi Saya, dan Profil sendiri.</dd></div>
                </dl>
            </section>
        </main>
<?php
end_layout();