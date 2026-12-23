<?php
// Direktori: admin/letters.php
// Surat Menyurat (admin): surat masuk, surat keluar, dan register nomor sertifikat dalam tiga tab,
// dengan grafik bar surat masuk vs keluar per bulan. Logika: assets/js/pages/admin/letters.js
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/letters',
    'roles' => ['admin', 'karyawan'], 'feature' => 'letters',
    'title' => 'Surat Menyurat - ELIPS LMS',
    'area' => 'admin',
    'css' => ['dashboard-glass'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/letters/board.php';
end_layout();