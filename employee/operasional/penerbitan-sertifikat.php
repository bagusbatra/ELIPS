<?php
// Direktori: employee/operasional/penerbitan-sertifikat.php
// Halaman Sertifikat operasional (registri + penerbitan), memakai partial yang sama dengan admin.
require_once __DIR__ . '/../../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/certificates',
    'roles' => ['admin', 'karyawan'],
    'divisions' => ['operasional'],
    'title' => 'Penerbitan Sertifikat - Operasional - ELIPS LMS',
    'active' => 'employee/operasional/penerbitan-sertifikat.php',
    'area' => 'employee',
    'css' => ['admin-registrations', 'dashboard-glass'],
    'scripts' => ['@crud', 'ui', 'certificate-pickup'],
    'navbar' => 'employee-operasional',
    'sidebar' => 'employee-operasional',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../../partials/academic/certificates.php';
end_layout(); ?>