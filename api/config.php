<?php
// Direktori: api/config.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - konfigurasi backend
// Kata sandi TIDAK ditulis di berkas ini. Urutan sumber nilai:
// environment variable, lalu api/config.local.php (tidak ikut Git), lalu bawaan.
// Contoh isinya ada di api/config.local.example.php.
// ============================================================

$local = is_file(__DIR__ . '/config.local.php') ? (array) require __DIR__ . '/config.local.php' : [];
$localDb = (array) ($local['db'] ?? []);

return [
    // development | production. Pada production seed demo ditolak.
    'env' => getenv('ELIPS_ENV') ?: ($local['env'] ?? 'development'),
    'db' => [
        'host' => getenv('ELIPS_DB_HOST') ?: ($localDb['host'] ?? '127.0.0.1'),
        'port' => (int) (getenv('ELIPS_DB_PORT') ?: ($localDb['port'] ?? 3306)),
        'name' => getenv('ELIPS_DB_NAME') ?: ($localDb['name'] ?? 'u403525286_elips_lms'),
        'user' => getenv('ELIPS_DB_USER') ?: ($localDb['user'] ?? 'u403525286_elips_lms'),
        'pass' => getenv('ELIPS_DB_PASS') ?: ($localDb['pass'] ?? 'Elips123!!'),
    ],
    // Mode 1 database: semua tabel (termasuk presensi karyawan) disimpan di database utama.
    // Password akun demo. Dipakai hanya oleh installer.
    'demo_password' => 'elips123',
    // Batas jumlah entri audit/notifikasi yang disimpan di database.
    // Aturan absensi karyawan (divalidasi di server, lihat attendance_rules.php).
    // Isi 'geofence' dengan titik kantor agar absensi di luar radius ditolak:
    //   [['name' => 'Kantor Pusat', 'lat' => -7.4478, 'lng' => 112.7183, 'radius_m' => 150]]
    // atau lewat env ELIPS_GEOFENCE (JSON). Set ELIPS_GEOFENCE_ENFORCE=1 untuk menolak
    // (tanpa itu absensi di luar radius tetap diterima tetapi diberi flag outside_geofence).
    'attendance' => [
        'geofence' => json_decode((string) (getenv('ELIPS_GEOFENCE') ?: '[]'), true) ?: [],
        'geofence_enforce' => in_array(getenv('ELIPS_GEOFENCE_ENFORCE'), ['1', 'true'], true),
        'max_accuracy_m' => (int) (getenv('ELIPS_MAX_ACCURACY_M') ?: 150),
        'default_start' => '08:00',
        'default_end' => '16:00',
        'late_grace_minutes' => 10,
        'early_grace_minutes' => 10,
    ],
    // Muat bundel JS gabungan (assets/js/dist) bila tersedia; ELIPS_BUNDLE=0 untuk berkas satuan.
    'bundle' => getenv('ELIPS_BUNDLE') !== '0',
    // Mode demo lokal tanpa server (localStorage + seed.js). Jangan aktifkan di production.
    'local_demo' => getenv('ELIPS_LOCAL_DEMO') === '1',
    'audit_limit' => 1000,
    'notification_limit' => 1000,
    // Kebijakan rekap kehadiran. Hanya status ini yang dihitung hadir,
    // dan hanya sesi berstatus ini yang masuk perhitungan JP wajib.
    'attendance_present_statuses' => ['present', 'late'],
    'attendance_counted_statuses' => ['confirmed', 'completed'],
];