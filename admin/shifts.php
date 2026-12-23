<?php
// Direktori: admin/shifts.php
// Jadwal Shift per cabang: pekan dan bulan. Logika: assets/js/pages/admin/shifts.js
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/shifts',
    'roles' => ['admin', 'karyawan'], 'feature' => 'shifts',
    'title' => 'Jadwal Shift - ELIPS LMS',
    'area' => 'admin',
    'css' => ['dashboard-glass'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/shifts/board.php';
end_layout();