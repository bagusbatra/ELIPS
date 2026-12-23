<?php
// Direktori: admin/payments.php
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'finance/payments',
    'roles' => ['admin', 'karyawan'], 'feature' => 'payments',
    'title' => 'Pembayaran Siswa - ELIPS LMS',
    'area' => 'admin',
    'css' => ['admin-registrations', 'finance', 'dashboard-glass'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/finance/payments.php';
end_layout();