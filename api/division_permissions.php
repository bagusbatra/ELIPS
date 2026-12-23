<?php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - api/division_permissions.php
// Hak akses karyawan per divisi (Lihat / Tambah / Ubah / Hapus).
// Diatur admin lewat admin/permissions.php.
//
// Penerapannya: api/access_rules.php (API & data), 'feature' pada $page
// (halaman), partials/sidebar/admin.php (menu), assets/js/access.js (tombol).
//
// Selalu khusus admin (sengaja tidak ada di katalog, tidak bisa diberikan):
// akun Admin, Hak Akses, Reset data, dan menghapus Audit Trail.
// ============================================================

function elips_permission_divisions(): array
{
    return ['operasional' => 'Operasional', 'keuangan' => 'Keuangan', 'marketing' => 'Marketing'];
}

function elips_permission_action_labels(): array
{
    return ['view' => 'Lihat', 'create' => 'Tambah', 'update' => 'Ubah', 'delete' => 'Hapus'];
}

/**
 * Daftar fitur. 'actions' = aktivitas yang tersedia (v=lihat, c=tambah, u=ubah, d=hapus).
 * 'default' = akses awal per divisi, disamakan dengan akses yang berlaku sebelum fitur ini.
 */
function elips_permission_catalog(): array
{
    $f = static function (string $group, string $label, string $hint, string $actions, array $default = []): array {
        return compact('group', 'label', 'hint', 'actions', 'default');
    };
    $ops = static function (string $a): array { return ['operasional' => $a]; };
    $keu = static function (string $a): array { return ['keuangan' => $a]; };
    $mkt = static function (string $a): array { return ['marketing' => $a]; };

    return [
        'users_peserta' => $f('Pengguna', 'Siswa &amp; Pendaftar', 'Akun siswa, pendaftar baru, dan penugasan kelas.', 'vcud', $ops('vcud')),
        'users_tentor' => $f('Pengguna', 'Tentor', 'Akun tentor, berkas, dan penugasan kursus.', 'vcud', $ops('vud')),
        'users_karyawan' => $f('Pengguna', 'Karyawan', 'Akun karyawan dan divisinya.', 'vcud'),

        'courses' => $f('Akademik', 'Kelola Kursus', 'Termasuk publikasi kursus.', 'vcud', $ops('vcud')),
        'curriculum' => $f('Akademik', 'Kurikulum &amp; Kelas', 'Versi kurikulum, angkatan, dan kelas.', 'vcud', $ops('vcud')),
        'schedule' => $f('Akademik', 'Kalender &amp; Jadwal', 'Sesi dan jadwal kelas.', 'vcud', $ops('vcud')),

        'payments' => $f('Keuangan', 'Pembayaran', 'Tagihan dan verifikasi. Hapus = membatalkan pembayaran.', 'vcud', $keu('vcud')),
        'payment_settings' => $f('Keuangan', 'Rekening &amp; Target', 'Rekening pembayaran dan target keuangan.', 'vu', $keu('v')),
        'finance_report' => $f('Keuangan', 'Laporan Keuangan', 'Ringkasan dan laporan pembayaran.', 'v', $keu('v')),

        'certificates' => $f('Sertifikat', 'Sertifikat', 'Terbitkan, setujui, dan catat pengambilan.', 'vcu', $ops('vcu')),
        'certificate_pickups' => $f('Sertifikat', 'Riwayat Pengambilan', 'Daftar pengambilan beserta foto bukti.', 'v'),
        'predicates' => $f('Sertifikat', 'Predikat Nilai', 'Rentang nilai dan sebutannya.', 'vu', $ops('vu')),
        'certificate_rules' => $f('Sertifikat', 'Aturan &amp; Nomor Sertifikat', 'Masa berlaku dan format nomor.', 'vu'),

        'reports' => $f('Operasional', 'Laporan Operasional', 'Rekap harian, pekanan, dan bulanan.', 'v', $ops('v')),
        'attendance_recap' => $f('Operasional', 'Rekap Absensi', 'Rekap kehadiran seluruh karyawan.', 'vd'),
        'shifts' => $f('Operasional', 'Shift Karyawan', 'Jadwal shift.', 'vcud', $ops('vcud')),
        'letters' => $f('Operasional', 'Surat Menyurat', 'Surat masuk dan keluar.', 'vcud', $ops('vcud')),

        'marketing_campaigns' => $f('Marketing', 'Campaign', 'Kampanye pemasaran.', 'vcud', $mkt('vcud')),
        'marketing_tasks' => $f('Marketing', 'Tugas Marketing', 'Daftar tugas tim marketing.', 'vcud', $mkt('vcud')),
        'marketing_clients' => $f('Marketing', 'Klien &amp; Lead', 'Data klien, calon siswa, dan tindak lanjut.', 'vcud', $mkt('vcud')),
        'marketing_reports' => $f('Marketing', 'Laporan Marketing', 'Ringkasan hasil pemasaran.', 'v', $mkt('v')),

        'analytics' => $f('Sistem', 'Analitik', 'Grafik perkembangan siswa dan ketepatan jadwal.', 'v', $ops('v')),
        'audit' => $f('Sistem', 'Audit Trail', 'Riwayat aktivitas. Menghapus log tetap khusus admin.', 'v', $ops('v')),
        'settings_general' => $f('Sistem', 'Pengaturan Umum &amp; Beranda', 'Nama, logo, kontak, dan tampilan beranda.', 'vu'),
        // Awalnya kosong: daftar cabang hanya bisa dibaca admin, jadi karyawan belum bisa mengelolanya.
        'settings_branches' => $f('Sistem', 'Pengaturan Cabang', 'Data dan lokasi cabang.', 'vcud'),
    ];
}

/** 'vud' -> ['view', 'update', 'delete'] (urutan tetap). */
function elips_permission_expand(string $letters): array
{
    $out = [];
    foreach (['v' => 'view', 'c' => 'create', 'u' => 'update', 'd' => 'delete'] as $letter => $name) {
        if (strpos($letters, $letter) !== false) $out[] = $name;
    }
    return $out;
}

/** Akses awal satu divisi: [fitur => [aktivitas, ...]]. */
function elips_permission_defaults(string $division): array
{
    $out = [];
    foreach (elips_permission_catalog() as $key => $feature) {
        $out[$key] = elips_permission_expand($feature['default'][$division] ?? '');
    }
    return $out;
}

function elips_ensure_permission_schema(): void
{
    static $done = false;
    if ($done) return;
    elips_db()->exec(
        'CREATE TABLE IF NOT EXISTS `division_permissions` (
            `division` VARCHAR(40) NOT NULL,
            `feature` VARCHAR(60) NOT NULL,
            `actions` VARCHAR(4) NOT NULL DEFAULT \'\',
            `updated_by` INT UNSIGNED NULL,
            `updated_at` DATETIME NOT NULL,
            PRIMARY KEY (`division`, `feature`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $done = true;
}

/** Akses berlaku satu divisi: akses awal, ditimpa oleh yang sudah disimpan admin. */
function elips_permission_matrix(string $division): array
{
    elips_ensure_permission_schema();
    $matrix = elips_permission_defaults($division);
    $catalog = elips_permission_catalog();
    $stmt = elips_db()->prepare('SELECT feature, actions FROM division_permissions WHERE division = ?');
    $stmt->execute([$division]);
    foreach ($stmt->fetchAll() as $row) {
        $key = (string) $row['feature'];
        if (!isset($catalog[$key])) continue; // fitur yang sudah tidak ada
        $matrix[$key] = array_values(array_intersect(
            elips_permission_expand((string) $row['actions']),
            elips_permission_expand($catalog[$key]['actions'])
        ));
    }
    return $matrix;
}

/** Admin selalu boleh. Karyawan mengikuti hak akses divisinya. Role lain tidak. */
function elips_can(array $user, string $feature, string $action = 'view'): bool
{
    if (($user['role'] ?? '') === 'admin') return true;
    if (($user['role'] ?? '') !== 'karyawan') return false;
    $division = (string) ($user['division'] ?? '');
    if (!isset(elips_permission_divisions()[$division])) return false;
    return in_array($action, elips_permission_matrix($division)[$feature] ?? [], true);
}

function elips_action_permission_get(array $p): array
{
    elips_require_admin();
    elips_ensure_permission_schema();
    $db = elips_db();

    $members = [];
    foreach ($db->query("SELECT division, COUNT(*) AS n FROM users WHERE role = 'karyawan' AND status = 'aktif' GROUP BY division")->fetchAll() as $row) {
        $members[(string) $row['division']] = (int) $row['n'];
    }

    $divisions = [];
    $matrix = [];
    $defaults = [];
    foreach (elips_permission_divisions() as $key => $label) {
        $stmt = $db->prepare(
            'SELECT dp.updated_at, u.name FROM division_permissions dp
             LEFT JOIN users u ON u.id = dp.updated_by
             WHERE dp.division = ? ORDER BY dp.updated_at DESC LIMIT 1'
        );
        $stmt->execute([$key]);
        $last = $stmt->fetch() ?: null;
        $divisions[] = [
            'key' => $key, 'label' => $label, 'members' => $members[$key] ?? 0,
            'updatedAt' => $last ? elips_iso($last['updated_at']) : null,
            'updatedBy' => $last ? (string) ($last['name'] ?? '') : '',
        ];
        $matrix[$key] = elips_permission_matrix($key);
        $defaults[$key] = elips_permission_defaults($key);
    }

    $features = [];
    foreach (elips_permission_catalog() as $key => $feature) {
        $features[] = [
            'key' => $key,
            'group' => $feature['group'],
            // Label katalog memakai entitas HTML; klien yang melakukan escaping.
            'label' => html_entity_decode($feature['label']),
            'hint' => $feature['hint'],
            'actions' => elips_permission_expand($feature['actions']),
        ];
    }

    return elips_ok('', ['divisions' => $divisions, 'features' => $features, 'matrix' => $matrix, 'defaults' => $defaults]);
}

function elips_action_permission_save(array $p): array
{
    $actor = elips_require_admin();
    elips_ensure_permission_schema();

    $division = (string) ($p['division'] ?? '');
    $divisions = elips_permission_divisions();
    if (!isset($divisions[$division])) return elips_fail('Divisi tidak valid.');

    $input = $p['matrix'] ?? null;
    $catalog = elips_permission_catalog();
    // Wajib lengkap: kiriman sebagian tidak boleh diam-diam mencabut fitur lain.
    if (!is_array($input) || array_diff_key($catalog, $input) || array_diff_key($input, $catalog)) {
        return elips_fail('Data hak akses tidak lengkap atau tidak dikenal. Muat ulang halaman lalu coba lagi.');
    }

    $labels = elips_permission_action_labels();
    $before = elips_permission_matrix($division);
    $next = [];
    $changes = [];
    foreach ($catalog as $key => $feature) {
        if (!is_array($input[$key])) return elips_fail('Data hak akses tidak valid.');
        $actions = array_values(array_intersect(elips_permission_expand($feature['actions']), $input[$key]));
        // Tanpa "Lihat" fitur tidak bisa dibuka, jadi aktivitas lain ikut dicabut.
        if (!in_array('view', $actions, true)) $actions = [];
        $next[$key] = $actions;

        $diff = [];
        foreach (array_diff($actions, $before[$key]) as $a) $diff[] = '+' . $labels[$a];
        foreach (array_diff($before[$key], $actions) as $a) $diff[] = '-' . $labels[$a];
        if ($diff) $changes[] = html_entity_decode($feature['label']) . ' (' . implode(', ', $diff) . ')';
    }
    if (!$changes) return elips_ok('Tidak ada perubahan.', ['matrix' => $before]);

    elips_tx(static function () use ($division, $next, $actor): void {
        $stmt = elips_db()->prepare(
            'INSERT INTO division_permissions (division, feature, actions, updated_by, updated_at)
             VALUES (?, ?, ?, ?, UTC_TIMESTAMP())
             ON DUPLICATE KEY UPDATE actions = VALUES(actions), updated_by = VALUES(updated_by), updated_at = VALUES(updated_at)'
        );
        $letters = ['view' => 'v', 'create' => 'c', 'update' => 'u', 'delete' => 'd'];
        foreach ($next as $feature => $actions) {
            $code = implode('', array_map(static function ($a) use ($letters) { return $letters[$a]; }, $actions));
            $stmt->execute([$division, $feature, $code, (int) $actor['id']]);
        }
    });

    elips_audit(
        'update',
        'permission',
        null,
        'Divisi ' . $divisions[$division],
        'Mengubah hak akses divisi ' . $divisions[$division] . ': ' . implode('; ', $changes) . '.',
        $actor
    );

    return elips_ok('Hak akses divisi ' . $divisions[$division] . ' disimpan.', ['matrix' => $next]);
}