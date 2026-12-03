<?php
// Direktori: admin/settings.php
// Pengaturan (admin): Umum (logo, nama, deskripsi, paragraf hero, email) dan Manajemen Cabang dengan peta.
// Pengaturan sertifikat/predikat/pembelajaran ada di admin/grading-certificates.php, reset data di admin/reset.php.
// Logika: assets/js/pages/admin/settings.js
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/settings',
    'roles' => ['admin'],
    'title' => 'Pengaturan - ' . brand_name(),
    'area' => 'admin',
    'css' => ['dashboard-glass'],
    'scripts' => ['@crud', 'ui', 'image-compress'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/settings/system.php';
end_layout();