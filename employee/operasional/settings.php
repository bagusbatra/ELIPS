<?php
// Direktori: employee/operasional/settings.php
require_once __DIR__ . '/../../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/settings',
    'roles' => ['admin', 'karyawan'],
    'divisions' => ['operasional'],
    'title' => 'Pengaturan - Operasional - ELIPS LMS',
    'area' => 'employee',
    'css' => ['dashboard-glass', 'settings-display'],
    'scripts' => ['@crud', 'ui', 'image-compress', 'image-crop', 'pages/admin/settings-display', 'employee/shared/common'],
    'sidebar' => 'employee-operasional',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../../partials/settings/system.php';
end_layout();