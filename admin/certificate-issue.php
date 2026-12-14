<?php
// Direktori: admin/certificate-issue.php
// COMPAT-ONLY (alias/legacy): halaman UI aktif ini sudah digabung ke menu Sertifikat.
// File ini dipertahankan hanya untuk kompatibilitas URL lama/bookmark;
// jangan tambah UI/logika baru di sini.
require_once __DIR__ . '/../includes/bootstrap.php';
header('Location: ' . url('admin/certificates.php'));
exit;