<?php
// Direktori: admin/audit.php
// Audit Trail (admin): riwayat perubahan sistem dengan statistik ringkas, filter satu baris,
// tabel padat yang bisa dibuka per baris, dan ekspor CSV. Isi halaman: partials/audit/board.php
// Logika: assets/js/pages/admin/audit.js. Gaya: assets/css/audit.css (di atas dashboard-glass).
require_once __DIR__ . '/../includes/bootstrap.php';
$page = [
    'page_script' => 'admin/audit',
    'roles' => ['admin', 'karyawan'], 'feature' => 'audit',
    'title' => 'Audit Trail - ELIPS LMS',
    'area' => 'admin',
    'css' => ['dashboard-glass', 'audit'],
    'scripts' => ['@crud', 'ui'],
    'sidebar' => 'admin',
    'navbar' => 'none',
    'body_class' => 'dash-glass',
    'head_extra' => '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&display=swap" rel="stylesheet">',
];
layout('app', $page);
include __DIR__ . '/../partials/audit/board.php';
end_layout();