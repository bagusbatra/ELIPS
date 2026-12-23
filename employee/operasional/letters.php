<?php
// Direktori: employee/operasional/letters.php
// Alamat lama: karyawan sekarang memakai halaman admin yang sama.
require_once __DIR__ . '/../../includes/bootstrap.php';
elips_guard(['roles' => ['admin', 'karyawan']]);
$query = (string) ($_SERVER['QUERY_STRING'] ?? '');
elips_redirect('admin/letters.php' . ($query !== '' ? '?' . $query : ''));