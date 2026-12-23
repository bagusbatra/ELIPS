<?php
// Direktori: admin/course-publish.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/course-publish',
    'roles' => ['admin', 'karyawan'], 'feature' => 'courses',
    'title' => 'Publikasi Kursus - ELIPS LMS',
    'area' => 'admin',
    'active' => 'admin/courses.php',
    'css' => ['admin-registrations', 'academic', 'dashboard-glass', 'course-publish'],
    'scripts' => ['ui', 'employee/shared/common'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
$cpBackUrl = url('admin/courses.php');
layout('app', $page);
include __DIR__ . '/../partials/academic/course-publish.php';
end_layout();