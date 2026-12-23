<?php
// Direktori: employee/operasional/siswa.php
// Alamat lama: karyawan sekarang memakai halaman admin yang sama.
require_once __DIR__ . '/../../includes/bootstrap.php';
elips_guard(['roles' => ['admin', 'karyawan']]);
elips_redirect('admin/users.php?kategori=siswa');