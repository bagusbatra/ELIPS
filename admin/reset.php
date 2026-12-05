<?php
// Direktori: admin/reset.php
// Reset (admin): hapus data per kelompok. Admin memilih kelompok, kelompok yang bergantung ikut terpilih
// otomatis, lalu konfirmasi dengan kata sandi dan frasa. Isi halaman: partials/reset/board.php
// Logika: assets/js/pages/admin/reset.js. Server: api/maintenance.php (system.resetPreview, system.resetData).
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/reset',
    'roles' => ['admin'],
    'title' => 'Reset - ' . brand_name(),
    'area' => 'admin',
    'css' => ['dashboard-glass', 'reset'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/reset/board.php';
end_layout();