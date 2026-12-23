<?php
// Direktori: employee/operasional/kursus-publikasi.php
// Alamat lama: karyawan sekarang memakai halaman admin yang sama.
require_once __DIR__ . '/../../includes/bootstrap.php';
elips_guard(['roles' => ['admin', 'karyawan']]);
$query = (string) ($_SERVER['QUERY_STRING'] ?? '');
elips_redirect('admin/course-publish.php' . ($query !== '' ? '?' . $query : ''));