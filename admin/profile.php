<?php
// Direktori: admin/profile.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/profile',
    'roles' => ['admin', 'karyawan'],
    'title' => 'Profil - ELIPS LMS',
    'area' => 'admin',
    'scripts' => ['@crud', 'ui', 'password-rules', 'attendance'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'css' => ['dashboard-glass'],
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
$pfRoleLabel = 'Admin';
$pfRoleIcon = 'shield-check';
$pfAvatar = 'AD';
$pfName = 'Administrator';
layout('app', $page);
include __DIR__ . '/../partials/admin/profile.php';
end_layout();