<?php
// Direktori: admin/courses.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/courses',
    'roles' => ['admin', 'karyawan'], 'feature' => 'courses',
    'title' => 'Kelola Kursus - ELIPS LMS',
    'area' => 'admin',
    'css' => ['admin-registrations', 'academic', 'course-angkatan', 'dashboard-glass'],
    'scripts' => ['@crud', 'ui', 'csv-export', 'employee/shared/common'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/academic/courses.php';
end_layout();