<?php
// Direktori: employee/operasional/akademik.php
require_once __DIR__ . '/../../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/academic',
    'roles' => ['admin', 'karyawan'],
    'divisions' => ['operasional'],
    'title' => 'Kurikulum & Kelas - Operasional - ELIPS LMS',
    'area' => 'employee',
    'body_class' => 'dash-glass',
    'css' => ['academic', 'dashboard-glass'],
    'scripts' => ['@crud', 'crud-academic', 'ui', 'employee/shared/common', 'pages/admin/academic-timeline'],
    'sidebar' => 'employee-operasional',
    'navbar' => 'none',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../../partials/academic/academic.php';
end_layout();