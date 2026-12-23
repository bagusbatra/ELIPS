<?php
// Direktori: admin/attendance-recap.php
// Rekap Absensi karyawan (admin): tabel ringkasan, kalender kehadiran, grafik jam masuk.
// Logika: assets/js/pages/admin/attendance-recap.js
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/attendance-recap',
    'roles' => ['admin', 'karyawan'], 'feature' => 'attendance_recap',
    'title' => 'Rekap Absensi - ELIPS LMS',
    'area' => 'admin',
    'css' => ['dashboard-glass'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/attendance/recap.php';
end_layout();