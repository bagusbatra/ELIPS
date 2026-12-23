<?php
// Direktori: admin/users.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/users',
    'roles' => ['admin', 'karyawan'], 'feature' => ['users_peserta', 'users_tentor', 'users_karyawan'],
    'title' => 'Kelola Pengguna - ELIPS LMS',
    'area' => 'admin',
    'css' => ['tutor', 'admin-registrations', 'dashboard-glass'],
    'scripts' => ['@crud', 'ui', 'csv-export', 'pages/admin/users-registrations'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/admin/users.php';
end_layout();