<?php
// Direktori: admin/registrations.php
// COMPAT-ONLY (alias/legacy): halaman UI aktif ini sudah digabung ke Kelola Pengguna
// (tab "Pendaftar"). File ini dipertahankan hanya untuk kompatibilitas URL lama/bookmark;
// jangan tambah UI/logika baru di sini.
require_once __DIR__ . '/../includes/bootstrap.php';
header('Location: ' . url('admin/users.php?kategori=pendaftar'), true, 302);
exit;