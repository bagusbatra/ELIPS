<?php
// Direktori: includes/maintenance.php
// ============================================================
// KONFIGURASI MAINTENANCE MODE ELIPS LMS
// ------------------------------------------------------------
// Cara pakai:
// 1. Isi 'dev_code' dengan kode rahasia Anda sendiri (huruf/angka).
// 2. Set 'enabled' => true  = maintenance aktif (pengunjung dialihkan).
//    Set 'enabled' => false = maintenance nonaktif (situs normal).
// 3. Akses dev saat maintenance aktif:
//    - Kode via URL sekali:  https://elipsacademyindonesia.com/?dev=KODE_ANDA
//    - Atau lewat form pada halaman /maintenance.php
//    Cookie akses dev berlaku permanen (1 tahun) di browser tersebut.
// ============================================================

return [
    // Mode development/maintenance:
    // false = situs normal; true = semua halaman & API dialihkan ke maintenance.php.
    'enabled' => false,

    // WAJIB: ganti dengan kode rahasia Anda sendiri sebelum aktif.
    // Hindari spasi; gunakan huruf/angka/simbol sederhana. Contoh: elipsDev-2026-XYZ
    'dev_code' => 'GANTI_DENGAN_KODE_RAHASIA_ANDA',

    // Nama parameter URL & cookie. Bisa diganti bila perlu.
    'query_param' => 'dev',
    'cookie_name' => 'elips_dev_access',
    'cookie_days' => 365,

    // Halaman tujuan redirect.
    'maintenance_file' => 'maintenance.php',
];
