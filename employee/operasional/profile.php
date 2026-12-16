<?php
// Direktori: employee/operasional/profile.php
require_once __DIR__ . '/../../includes/bootstrap.php';
$u = function_exists('elips_current_user') ? elips_current_user() : null;
$page = [
    'page_script' => 'admin/profile',
    'roles' => ['admin', 'karyawan'],
    'divisions' => ['operasional'],
    'title' => 'Profil - Operasional - ELIPS LMS',
    'area' => 'employee',
    'scripts' => ['@crud', 'ui', 'password-rules', 'attendance', 'employee/shared/common'],
    'sidebar' => 'employee-operasional',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'css' => ['dashboard-glass'],
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
$pfRoleLabel = 'Karyawan Operasional';
$pfRoleIcon = 'person-badge';
$pfAvatar = 'OP';
$pfName = is_array($u) ? (string) ($u['name'] ?? 'Karyawan') : 'Karyawan';
layout('app', $page);
include __DIR__ . '/../../partials/admin/profile.php';
end_layout();