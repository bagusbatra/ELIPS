<?php
// Direktori: admin/enrollment.php
// Penugasan siswa digabung ke Kelola Pengguna (tab Siswa > tombol "Kelas & penugasan").
// Alamat lama tetap hidup sebagai alihan.
require_once __DIR__ . '/../includes/bootstrap.php';
header('Location: ' . url('admin/users.php?kategori=siswa'), true, 302);
exit;