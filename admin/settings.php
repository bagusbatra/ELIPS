<?php
// Direktori: admin/settings.php
// Pengaturan (admin): Umum (logo, nama, deskripsi, paragraf hero, email), Gambar Hero Beranda, Foto Section Profil,
// dan Manajemen Cabang dengan peta.
// Pengaturan sertifikat/predikat/pembelajaran ada di admin/grading-certificates.php, reset data di admin/reset.php.
// Logika: assets/js/pages/admin/settings.js (umum + cabang) dan settings-display.js (gambar beranda)
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/settings',
    'roles' => ['admin', 'karyawan'], 'feature' => ['settings_general', 'settings_branches'],
    'title' => 'Pengaturan - ' . brand_name(),
    'area' => 'admin',
    'css' => ['dashboard-glass', 'settings-display'],
    'scripts' => ['@crud', 'ui', 'image-compress', 'image-crop', 'pages/admin/settings-display'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/settings/system.php';
end_layout();