<?php
// Direktori: admin/dashboard.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/dashboard',
    'roles' => ['admin'],
    'title' => 'Dashboard Admin - ELIPS LMS',
    'area' => 'admin',
    'scripts' => ['@crud', 'ui', 'attendance', 'certificate-pickup', 'pages/admin/dashboard-shortcuts'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'css' => ['dashboard-glass', 'dashboard-shortcuts'],
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
$dsTitle = 'Dashboard Admin';
$dsCert = $dsCalendar = true;
$dsMarketing = false;
$dsShow = ['students' => true, 'schedule' => true, 'certificates' => true];
partial('dashboard/admin-main', compact('dsTitle', 'dsCert', 'dsCalendar', 'dsMarketing', 'dsShow'));
end_layout();