<?php
// Direktori: admin/registrations.php
// Halaman ini digabung ke Kelola Pengguna (tab "Pendaftar"). Alamat lama tetap hidup sebagai alihan.
require_once __DIR__ . '/../includes/bootstrap.php';
header('Location: ' . url('admin/users.php?kategori=pendaftar'), true, 302);
exit;