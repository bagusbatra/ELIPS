<?php
// Direktori: employee/operasional/letters.php
require_once __DIR__ . '/../../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/letters',
    'roles' => ['admin', 'karyawan'],
    'divisions' => ['operasional'],
    'title' => 'Surat Menyurat - Operasional - ELIPS LMS',
    'area' => 'employee',
    'css' => ['dashboard-glass'],
    'scripts' => ['@crud', 'ui', 'employee/shared/common'],
    'sidebar' => 'employee-operasional',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../../partials/letters/board.php';
end_layout();