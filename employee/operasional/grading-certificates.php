<?php
// Direktori: employee/operasional/grading-certificates.php
// Alamat lama: karyawan sekarang memakai halaman admin yang sama.
require_once __DIR__ . '/../../includes/bootstrap.php';
elips_guard(['roles' => ['admin', 'karyawan']]);
$query = (string) ($_SERVER['QUERY_STRING'] ?? '');
elips_redirect('admin/grading-certificates.php' . ($query !== '' ? '?' . $query : ''));