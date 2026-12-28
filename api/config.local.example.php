<?php
// Direktori: api/config.local.example.php
// Salin menjadi api/config.local.php, lalu isi. JANGAN commit config.local.php.
return [
    'env' => 'production', // di komputer sendiri: 'development'
    'db' => [
        'host' => '127.0.0.1',
        'port' => 3306,
        'name' => 'nama_database',
        'user' => 'nama_pengguna_database',
        'pass' => 'kata_sandi_database',
    ],
];