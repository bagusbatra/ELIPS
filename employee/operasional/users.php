<?php
// Direktori: employee/operasional/users.php
require_once __DIR__ . '/../../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/users',
    'roles' => ['admin', 'karyawan'],
    'divisions' => ['operasional'],
    'title' => 'Kelola Pengguna - Operasional - ELIPS LMS',
    'area' => 'employee',
    'css' => ['tutor', 'admin-registrations', 'dashboard-glass'],
    'scripts' => ['@crud', 'ui', 'csv-export', 'pages/admin/users-registrations', 'employee/shared/common'],
    'sidebar' => 'employee-operasional',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../../partials/admin/users.php';
end_layout();