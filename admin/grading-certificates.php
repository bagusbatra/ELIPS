<?php
// Direktori: admin/grading-certificates.php
// Nilai & Sertifikat (admin): predikat nilai, aturan penerbitan, nomor dan masa berlaku, dengan
// pratinjau template sertifikat asli. Logika: assets/js/pages/admin/grading-certificates.js
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/grading-certificates',
    'roles' => ['admin', 'karyawan'], 'feature' => ['predicates', 'certificate_rules'],
    'title' => 'Nilai & Sertifikat - ' . brand_name(),
    'area' => 'admin',
    'css' => ['dashboard-glass'],
    'scripts' => ['@crud', 'crud-academic', 'ui'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/grading/board.php';
end_layout();