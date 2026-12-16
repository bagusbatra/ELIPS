<?php
// Direktori: employee/operasional/attendance-recap.php
require_once __DIR__ . '/../../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/attendance-recap',
    'roles' => ['admin', 'karyawan'],
    'divisions' => ['operasional'],
    'title' => 'Rekap Absensi - Operasional - ELIPS LMS',
    'area' => 'employee',
    'css' => ['dashboard-glass'],
    'scripts' => ['@crud', 'ui', 'employee/shared/common'],
    'sidebar' => 'employee-operasional',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../../partials/attendance/recap.php';
end_layout();