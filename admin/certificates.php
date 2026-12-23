<?php
// Direktori: admin/certificates.php
// Halaman Sertifikat (gabungan Kelola Sertifikat dan Terbit Sertifikat).
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/certificates',
    'roles' => ['admin', 'karyawan'], 'feature' => 'certificates',
    'title' => 'Sertifikat - ELIPS LMS',
    'area' => 'admin',
    'css' => ['admin-registrations', 'dashboard-glass'],
    'scripts' => ['@crud', 'ui', 'certificate-pickup'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/academic/certificates.php';
end_layout();