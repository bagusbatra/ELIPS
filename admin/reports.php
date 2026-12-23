<?php
// Direktori: admin/reports.php
// Laporan Operasional: rekap harian (utama), pekan, dan bulan. Logika: assets/js/pages/admin/reports.js
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/reports',
    'roles' => ['admin', 'karyawan'], 'feature' => 'reports',
    'title' => 'Laporan - ELIPS LMS',
    'area' => 'admin',
    'css' => ['dashboard-glass'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/reports/daily.php';
end_layout();