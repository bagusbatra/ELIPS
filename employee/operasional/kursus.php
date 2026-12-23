<?php
// Direktori: employee/operasional/kursus.php
// Alamat lama: karyawan sekarang memakai halaman admin yang sama.
require_once __DIR__ . '/../../includes/bootstrap.php';
elips_guard(['roles' => ['admin', 'karyawan']]);
$query = (string) ($_SERVER['QUERY_STRING'] ?? '');
elips_redirect('admin/courses.php' . ($query !== '' ? '?' . $query : ''));