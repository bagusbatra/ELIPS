<?php
// Direktori: api/system_settings.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - Pengaturan Sistem (Umum + Cabang)
// Umum   : identitas aplikasi (logo, nama, deskripsi, paragraf hero beranda, email),
//          disimpan di app_settings (kunci "app_identity"). Dibaca juga oleh halaman
//          publik lewat includes/identity.php.
// Cabang : alamat lengkap + koordinat peta di tabel branches (kolom ditambah otomatis).
// ============================================================

const ELIPS_IDENTITY_KEY = 'app_identity';

function elips_identity_defaults(): array
{
    return [
        'name' => 'ELIPS LMS',
        'description' => 'Platform Learning Management System untuk pelatihan dan kursus.',
        'tagline' => 'Program pelatihan dan kursus ELIPS dengan progres belajar terpantau dan program unggulan 12 bulan.',
        'email' => '',
        'logo' => '',
        'updatedAt' => null,
        'updatedBy' => '',
    ];
}

/** Identitas aplikasi (nilai tersimpan digabung dengan bawaan). Tidak melempar error. */
function elips_identity_read(): array
{
    $identity = elips_identity_defaults();
    try {
        $stmt = elips_db()->prepare('SELECT value FROM app_settings WHERE name = ? LIMIT 1');
        $stmt->execute([ELIPS_IDENTITY_KEY]);
        $raw = $stmt->fetchColumn();
        $saved = is_string($raw) ? json_decode($raw, true) : null;
        if (is_array($saved)) {
            foreach ($identity as $key => $default) {
                if (isset($saved[$key]) && is_string($saved[$key]) && ($saved[$key] !== '' || in_array($key, ['email', 'logo', 'updatedBy'], true))) {
                    $identity[$key] = $saved[$key];
                }
            }
            $identity['updatedAt'] = isset($saved['updatedAt']) && is_string($saved['updatedAt']) ? $saved['updatedAt'] : null;
        }
    } catch (Throwable $e) {
        // tabel belum ada atau database tidak tersedia: pakai bawaan
    }
    return $identity;
}

function elips_identity_store(array $identity): void
{
    elips_migrate_activation_schema();
    elips_db()->prepare(
        'INSERT INTO app_settings (name, value, updated_at) VALUES (?, ?, UTC_TIMESTAMP())
         ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = UTC_TIMESTAMP()'
    )->execute([ELIPS_IDENTITY_KEY, json_encode($identity, JSON_UNESCAPED_UNICODE)]);
}

function elips_identity_payload(): array
{
    $identity = elips_identity_read();
    return [
        'name' => $identity['name'],
        'description' => $identity['description'],
        'tagline' => $identity['tagline'],
        'email' => $identity['email'],
        'logoUrl' => $identity['logo'] !== '' ? $identity['logo'] : null,
        'updatedAt' => $identity['updatedAt'],
        'updatedBy' => $identity['updatedBy'],
        'defaults' => ['name' => elips_identity_defaults()['name'], 'description' => elips_identity_defaults()['description'], 'tagline' => elips_identity_defaults()['tagline']],
    ];
}

function elips_action_settings_general_get(array $p): array
{
    elips_require_admin();
    return elips_ok('', elips_identity_payload());
}

function elips_action_settings_general_save(array $p): array
{
    $actor = elips_require_admin();
    $name = trim((string) ($p['name'] ?? ''));
    $description = trim((string) ($p['description'] ?? ''));
    $tagline = trim((string) ($p['tagline'] ?? ''));
    $email = trim((string) ($p['email'] ?? ''));

    if (mb_strlen($name) < 2 || mb_strlen($name) > 60) return elips_fail('Nama aplikasi harus 2 sampai 60 karakter.');
    if ($description === '') return elips_fail('Deskripsi aplikasi wajib diisi.');
    if (mb_strlen($description) > 160) return elips_fail('Deskripsi aplikasi maksimal 160 karakter.');
    if ($tagline === '') return elips_fail('Paragraf singkat hero wajib diisi.');
    if (mb_strlen($tagline) > 200) return elips_fail('Paragraf singkat hero maksimal 200 karakter.');
    if ($email !== '' && (mb_strlen($email) > 190 || !filter_var($email, FILTER_VALIDATE_EMAIL))) {
        return elips_fail('Format email tidak valid.');
    }

    $identity = elips_identity_read();
    $identity['name'] = $name;
    $identity['description'] = $description;
    $identity['tagline'] = $tagline;
    $identity['email'] = $email;
    $identity['updatedAt'] = gmdate('Y-m-d\TH:i:s\Z');
    $identity['updatedBy'] = (string) $actor['name'];
    elips_identity_store($identity);

    elips_audit('update', 'settings', null, 'Pengaturan Umum', 'Memperbarui identitas aplikasi (nama, deskripsi, paragraf hero, email).', $actor);
    return elips_ok('Pengaturan umum disimpan.', elips_identity_payload());
}

/** Simpan berkas logo; mengembalikan path relatif (assets/uploads/branding/...). */
function elips_logo_store(string $dataUrl): string
{
    if (!preg_match('#^data:(image/(?:jpeg|png|webp|svg\+xml));base64,([A-Za-z0-9+/=\s]+)$#', $dataUrl, $m)) {
        throw new ElipsError('Logo harus berupa PNG, SVG, atau WebP.');
    }
    $bin = base64_decode(preg_replace('/\s+/', '', $m[2]), true);
    if ($bin === false || $bin === '') {
        throw new ElipsError('Berkas logo tidak valid.');
    }
    if (strlen($bin) > 1024 * 1024) {
        throw new ElipsError('Ukuran logo maksimal 1 MB.');
    }
    if ($m[1] === 'image/svg+xml') {
        $ext = 'svg';
        $head = ltrim(substr($bin, 0, 400));
        if (stripos($bin, '<svg') === false || ($head !== '' && $head[0] !== '<')) {
            throw new ElipsError('Berkas SVG tidak valid.');
        }
        if (preg_match('/<\s*(script|foreignObject|iframe|object|embed)\b|\son[a-z]+\s*=|javascript:|data:text\/html|<!ENTITY/i', $bin)) {
            throw new ElipsError('SVG mengandung elemen yang tidak diizinkan (skrip atau konten tertanam).');
        }
    } else {
        $info = @getimagesizefromstring($bin);
        $ext = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'][$info[2] ?? 0] ?? null;
        if (!$info || $ext === null) {
            throw new ElipsError('Berkas bukan gambar yang valid.');
        }
    }

    $dir = dirname(__DIR__) . '/assets/uploads/branding';
    if (!is_dir($dir) && !@mkdir($dir, 0775, true) && !is_dir($dir)) {
        throw new ElipsError('Folder logo tidak dapat dibuat.');
    }
    if (!is_file($dir . '/.htaccess')) {
        @file_put_contents($dir . '/.htaccess', "php_flag engine off\n<FilesMatch \"\\.(?i:php|phtml|phar)$\">\nRequire all denied\n</FilesMatch>\n");
    }
    $file = 'logo-' . bin2hex(random_bytes(10)) . '.' . $ext;
    if (@file_put_contents($dir . '/' . $file, $bin) === false) {
        throw new ElipsError('Logo gagal disimpan.');
    }
    return 'assets/uploads/branding/' . $file;
}

function elips_logo_remove_file(string $path): void
{
    if (strpos($path, 'assets/uploads/branding/') !== 0) {
        return; // hanya hapus berkas yang kita simpan sendiri
    }
    $full = dirname(__DIR__) . '/' . $path;
    if (basename($full) !== '' && is_file($full)) {
        @unlink($full);
    }
}

function elips_action_settings_logo(array $p): array
{
    $actor = elips_require_admin();
    $identity = elips_identity_read();
    $old = (string) $identity['logo'];
    $new = !empty($p['remove']) ? '' : elips_logo_store((string) ($p['dataUrl'] ?? ''));
    $identity['logo'] = $new;
    $identity['updatedAt'] = gmdate('Y-m-d\TH:i:s\Z');
    $identity['updatedBy'] = (string) $actor['name'];
    elips_identity_store($identity);
    if ($old !== '' && $old !== $new) {
        elips_logo_remove_file($old);
    }
    elips_audit('update', 'settings', null, 'Pengaturan Umum', $new === '' ? 'Menghapus logo aplikasi.' : 'Mengganti logo aplikasi.', $actor);
    return elips_ok($new === '' ? 'Logo dihapus.' : 'Logo diperbarui.', elips_identity_payload());
}

// ---------- Cabang: alamat lengkap + koordinat ----------

function elips_ensure_branch_geo_schema(): void
{
    static $done = false;
    if ($done) {
        return;
    }
    $db = elips_db();
    $have = [];
    foreach ($db->query(
        "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'branches'"
    ) as $row) {
        $have[(string) $row['COLUMN_NAME']] = true;
    }
    $add = [
        'subdistrict' => "VARCHAR(100) NOT NULL DEFAULT '' AFTER `address`",
        'province' => "VARCHAR(100) NOT NULL DEFAULT '' AFTER `city`",
        'postal_code' => "VARCHAR(10) NOT NULL DEFAULT '' AFTER `province`",
        'latitude' => 'DECIMAL(9,6) NULL AFTER `postal_code`',
        'longitude' => 'DECIMAL(9,6) NULL AFTER `latitude`',
    ];
    foreach ($add as $col => $def) {
        if (!isset($have[$col])) {
            $db->exec('ALTER TABLE branches ADD COLUMN `' . $col . '` ' . $def);
        }
    }
    $done = true;
}

/** Validasi kolom alamat lengkap + koordinat dari payload; kosong = tidak diubah. */
function elips_branch_geo_input(array $src): array
{
    $out = [];
    foreach (['subdistrict' => 'Kecamatan', 'province' => 'Provinsi'] as $key => $label) {
        if (array_key_exists($key, $src)) {
            $v = trim((string) $src[$key]);
            if (mb_strlen($v) > 100) throw new ElipsError($label . ' maksimal 100 karakter.');
            $out[$key] = $v;
        }
    }
    if (array_key_exists('postalCode', $src)) {
        $v = trim((string) $src['postalCode']);
        if ($v !== '' && !preg_match('/^\d{4,10}$/', $v)) throw new ElipsError('Kode pos harus berupa angka (4 sampai 10 digit).');
        $out['postal_code'] = $v;
    }
    if (array_key_exists('latitude', $src) || array_key_exists('longitude', $src)) {
        $lat = $src['latitude'] ?? null;
        $lng = $src['longitude'] ?? null;
        $blank = static fn ($v) => $v === null || trim((string) $v) === '';
        if ($blank($lat) && $blank($lng)) {
            $out['latitude'] = null;
            $out['longitude'] = null;
        } else {
            if ($blank($lat) || $blank($lng)) throw new ElipsError('Isi lintang dan bujur sekaligus, atau kosongkan keduanya.');
            $lat = str_replace(',', '.', trim((string) $lat));
            $lng = str_replace(',', '.', trim((string) $lng));
            if (!is_numeric($lat) || !is_numeric($lng)) throw new ElipsError('Koordinat harus berupa angka.');
            if ((float) $lat < -90 || (float) $lat > 90) throw new ElipsError('Lintang harus di antara -90 dan 90.');
            if ((float) $lng < -180 || (float) $lng > 180) throw new ElipsError('Bujur harus di antara -180 dan 180.');
            $out['latitude'] = round((float) $lat, 6);
            $out['longitude'] = round((float) $lng, 6);
        }
    }
    return $out;
}

function elips_branch_geo_save(int $id, array $geo): void
{
    if (!$geo) {
        return;
    }
    elips_ensure_branch_geo_schema();
    $sets = [];
    $vals = [];
    foreach ($geo as $col => $v) {
        $sets[] = '`' . $col . '` = ?';
        $vals[] = $v;
    }
    $vals[] = $id;
    elips_db()->prepare('UPDATE branches SET ' . implode(', ', $sets) . ' WHERE id = ?')->execute($vals);
}

function elips_branch_full_address(array $r): string
{
    $parts = [];
    if (trim((string) ($r['address'] ?? '')) !== '') $parts[] = trim((string) $r['address']);
    if (trim((string) ($r['subdistrict'] ?? '')) !== '') $parts[] = 'Kec. ' . trim((string) $r['subdistrict']);
    if (trim((string) ($r['city'] ?? '')) !== '') $parts[] = trim((string) $r['city']);
    $prov = trim((string) ($r['province'] ?? ''));
    $post = trim((string) ($r['postal_code'] ?? ''));
    if ($prov !== '' || $post !== '') $parts[] = trim($prov . ' ' . $post);
    return implode(', ', $parts);
}

function elips_branch_public_full(int $id): ?array
{
    $base = elips_branch_public($id);
    if (!$base) {
        return null;
    }
    elips_ensure_branch_geo_schema();
    $row = elips_branch_row($id) ?: [];
    return $base + elips_branch_geo_fields($row);
}

function elips_branch_geo_fields(array $row): array
{
    return [
        'subdistrict' => (string) ($row['subdistrict'] ?? ''),
        'province' => (string) ($row['province'] ?? ''),
        'postalCode' => (string) ($row['postal_code'] ?? ''),
        'latitude' => isset($row['latitude']) && $row['latitude'] !== null ? (float) $row['latitude'] : null,
        'longitude' => isset($row['longitude']) && $row['longitude'] !== null ? (float) $row['longitude'] : null,
        'fullAddress' => elips_branch_full_address($row),
    ];
}

/** Daftar cabang untuk halaman Pengaturan: alamat lengkap, koordinat, jumlah kelas dan staf bulan ini. */
function elips_action_settings_branches(array $p): array
{
    elips_require_admin();
    elips_ensure_branch_geo_schema();
    elips_ensure_shift_branch_schema();
    $db = elips_db();
    $monthStart = (new DateTimeImmutable('first day of this month', new DateTimeZone('Asia/Jakarta')))->format('Y-m-d');
    $monthEnd = (new DateTimeImmutable('last day of this month', new DateTimeZone('Asia/Jakarta')))->format('Y-m-d');
    $classes = [];
    foreach ($db->query('SELECT branch_id, COUNT(*) AS n FROM classes WHERE branch_id IS NOT NULL GROUP BY branch_id') as $r) {
        $classes[(int) $r['branch_id']] = (int) $r['n'];
    }
    $staff = [];
    try {
        $stmt = $db->prepare('SELECT branch_id, COUNT(DISTINCT user_id) AS n FROM ' . elips_pt('staff_shifts') . ' WHERE branch_id IS NOT NULL AND shift_date BETWEEN ? AND ? GROUP BY branch_id');
        $stmt->execute([$monthStart, $monthEnd]);
        foreach ($stmt->fetchAll() as $r) {
            $staff[(int) $r['branch_id']] = (int) $r['n'];
        }
    } catch (Throwable $e) {
        // Tabel presensi mungkin belum ada di DB utama sebelum skrip migrasi dijalankan.
        error_log('[ELIPS] settings.branches: hitung staf shift dilewati: ' . $e->getMessage());
    }
    $rows = [];
    foreach ($db->query('SELECT * FROM branches ORDER BY id ASC') as $row) {
        $id = (int) $row['id'];
        $rows[] = [
            'id' => $id, 'code' => (string) $row['code'], 'name' => (string) $row['name'],
            'address' => (string) $row['address'], 'city' => (string) $row['city'], 'phone' => (string) $row['phone'],
            'manager' => (string) $row['manager'], 'status' => (string) $row['status'], 'notes' => (string) $row['notes'],
            'classCount' => $classes[$id] ?? 0, 'staffCount' => $staff[$id] ?? 0,
        ] + elips_branch_geo_fields($row);
    }
    $q = mb_strtolower(trim((string) ($p['q'] ?? '')));
    $status = trim((string) ($p['status'] ?? 'all'));
    $filtered = array_values(array_filter($rows, static function ($r) use ($q, $status) {
        if ($status === 'active' || $status === 'inactive') {
            if ($r['status'] !== $status) return false;
        }
        if ($q !== '') {
            $hay = mb_strtolower($r['name'] . ' ' . $r['code'] . ' ' . $r['city'] . ' ' . $r['address']);
            if (mb_strpos($hay, $q) === false) return false;
        }
        return true;
    }));
    $page = max(1, (int) ($p['page'] ?? 1));
    $pageSize = (int) ($p['pageSize'] ?? 20);
    if ($pageSize < 1) $pageSize = 20;
    if ($pageSize > 20) $pageSize = 20;
    $all = !empty($p['all']);
    $total = count($filtered);
    $totalPages = max(1, (int) ceil($total / $pageSize));
    if ($page > $totalPages) $page = $totalPages;
    $paged = $all ? $filtered : array_slice($filtered, ($page - 1) * $pageSize, $pageSize);
    return elips_ok('', [
        'branches' => $paged,
        'allBranches' => $rows,
        'pagination' => [
            'page' => $all ? 1 : $page,
            'pageSize' => $all ? max(1, $total) : $pageSize,
            'total' => $total,
            'totalPages' => $all ? 1 : $totalPages,
            'hasPrev' => !$all && $page > 1,
            'hasNext' => !$all && $page < $totalPages,
        ],
    ]);
}

// ============================================================
// Nilai & Sertifikat: aturan penerbitan, nomor, masa berlaku, pratinjau template asli
// Disimpan di app_settings (kunci "cert_settings"). Template depan/belakang sertifikat
// memakai gambar asli di assets/certificate (tanpa tanda tangan).
// ============================================================

const ELIPS_CERT_SETTINGS_KEY = 'cert_settings';

function elips_cert_settings_defaults(): array
{
    return [
        'validityYears' => 3, 'warnDays' => 365, 'numberPrefix' => 'EC', 'numberDigits' => 6,
        'autoIssue' => false, 'selfRegistration' => true,
        'updatedAt' => null, 'updatedBy' => '',
    ];
}

/** Pengaturan sertifikat (nilai tersimpan + bawaan). Tidak melempar error. */
function elips_cert_settings(): array
{
    static $cache = null;
    if ($cache !== null) {
        return $cache;
    }
    $s = elips_cert_settings_defaults();
    try {
        $stmt = elips_db()->prepare('SELECT value FROM app_settings WHERE name = ? LIMIT 1');
        $stmt->execute([ELIPS_CERT_SETTINGS_KEY]);
        $raw = $stmt->fetchColumn();
        $saved = is_string($raw) ? json_decode($raw, true) : null;
        if (is_array($saved)) {
            foreach (['validityYears', 'warnDays', 'numberDigits'] as $k) {
                if (isset($saved[$k]) && is_numeric($saved[$k])) {
                    $s[$k] = (int) $saved[$k];
                }
            }
            if (isset($saved['numberPrefix']) && is_string($saved['numberPrefix']) && preg_match('/^[A-Z0-9]{1,6}$/', $saved['numberPrefix'])) {
                $s['numberPrefix'] = $saved['numberPrefix'];
            }
            foreach (['autoIssue', 'selfRegistration'] as $k) {
                if (isset($saved[$k])) {
                    $s[$k] = (bool) $saved[$k];
                }
            }
            $s['updatedAt'] = isset($saved['updatedAt']) && is_string($saved['updatedAt']) ? $saved['updatedAt'] : null;
            $s['updatedBy'] = isset($saved['updatedBy']) && is_string($saved['updatedBy']) ? $saved['updatedBy'] : '';
        }
    } catch (Throwable $e) {
        // pakai bawaan
    }
    $s['validityYears'] = max(1, min(10, (int) $s['validityYears']));
    $s['warnDays'] = max(0, min(1095, (int) $s['warnDays']));
    $s['numberDigits'] = max(4, min(8, (int) $s['numberDigits']));
    return $cache = $s;
}

function elips_cert_format_number(int $seq, string $courseCode, int $month, string $year, ?array $cs = null): string
{
    $cs = $cs ?: elips_cert_settings();
    return sprintf(
        '%s / %0' . (int) $cs['numberDigits'] . 'd / %s / %s / %s',
        $cs['numberPrefix'], $seq, $courseCode, elips_cert_roman($month), $year
    );
}

/** Validasi masukan pengaturan sertifikat; melempar ElipsError bila tidak valid. */
function elips_cert_settings_input(array $p, array $base): array
{
    $out = $base;
    if (array_key_exists('validityYears', $p)) {
        $v = $p['validityYears'];
        if (!is_numeric($v) || (int) $v != $v || (int) $v < 1 || (int) $v > 10) {
            throw new ElipsError('Masa berlaku harus 1 sampai 10 tahun.');
        }
        $out['validityYears'] = (int) $v;
    }
    if (array_key_exists('warnDays', $p)) {
        $v = $p['warnDays'];
        if (!is_numeric($v) || (int) $v != $v || (int) $v < 0 || (int) $v > 1095) {
            throw new ElipsError('Peringatan kedaluwarsa harus 0 sampai 1095 hari.');
        }
        $out['warnDays'] = (int) $v;
    }
    if (array_key_exists('numberPrefix', $p)) {
        $v = strtoupper(trim((string) $p['numberPrefix']));
        if (!preg_match('/^[A-Z0-9]{1,6}$/', $v)) {
            throw new ElipsError('Awalan nomor hanya huruf dan angka, 1 sampai 6 karakter.');
        }
        $out['numberPrefix'] = $v;
    }
    if (array_key_exists('numberDigits', $p)) {
        $v = $p['numberDigits'];
        if (!is_numeric($v) || (int) $v != $v || (int) $v < 4 || (int) $v > 8) {
            throw new ElipsError('Panjang nomor urut harus 4 sampai 8 digit.');
        }
        $out['numberDigits'] = (int) $v;
    }
    foreach (['autoIssue', 'selfRegistration'] as $k) {
        if (array_key_exists($k, $p)) {
            $out[$k] = filter_var($p[$k], FILTER_VALIDATE_BOOLEAN);
        }
    }
    return $out;
}

function elips_cert_settings_payload(?array $s = null): array
{
    $s = $s ?: elips_cert_settings();
    $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Jakarta'));
    return [
        'validityYears' => $s['validityYears'], 'warnDays' => $s['warnDays'],
        'numberPrefix' => $s['numberPrefix'], 'numberDigits' => $s['numberDigits'],
        'autoIssue' => (bool) $s['autoIssue'], 'selfRegistration' => (bool) $s['selfRegistration'],
        'exampleNumber' => elips_cert_format_number(123, 'EA', (int) $now->format('n'), $now->format('Y'), $s),
        'updatedAt' => $s['updatedAt'], 'updatedBy' => $s['updatedBy'],
    ];
}

function elips_action_settings_certificate_get(array $p): array
{
    elips_require_admin();
    return elips_ok('', elips_cert_settings_payload());
}

function elips_action_settings_certificate_save(array $p): array
{
    $actor = elips_require_admin();
    $new = elips_cert_settings_input($p, elips_cert_settings());
    $new['updatedAt'] = gmdate('Y-m-d\TH:i:s\Z');
    $new['updatedBy'] = (string) $actor['name'];
    elips_migrate_activation_schema();
    elips_db()->prepare(
        'INSERT INTO app_settings (name, value, updated_at) VALUES (?, ?, UTC_TIMESTAMP())
         ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = UTC_TIMESTAMP()'
    )->execute([ELIPS_CERT_SETTINGS_KEY, json_encode($new, JSON_UNESCAPED_UNICODE)]);
    elips_audit(
        'update', 'settings', null, 'Pengaturan Sertifikat',
        'Mengubah pengaturan sertifikat (masa berlaku ' . $new['validityYears'] . ' tahun, nomor ' . $new['numberPrefix'] . ', penerbitan otomatis ' . ($new['autoIssue'] ? 'aktif' : 'nonaktif') . ', pendaftaran mandiri ' . ($new['selfRegistration'] ? 'dibuka' : 'ditutup') . ').',
        $actor
    );
    return elips_ok('Pengaturan disimpan.', elips_cert_settings_payload($new));
}

/**
 * Pratinjau template sertifikat asli (depan/belakang) dengan data contoh. Memakai nilai
 * formulir yang belum disimpan bila dikirim. Mengembalikan JPEG kecil sebagai data URL.
 */
function elips_action_settings_certificate_preview(array $p): array
{
    elips_require_admin();
    $side = ($p['side'] ?? 'front') === 'back' ? 'back' : 'front';
    $cs = elips_cert_settings_input($p, elips_cert_settings());
    $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Jakarta'));
    $until = $now->modify('+' . $cs['validityYears'] . ' years');
    $groups = [];
    $spec = [
        ['Dasar Excel', [['Antarmuka dan input data', 88, 6], ['Rumus dasar dan fungsi', 82, 10]]],
        ['Pengolahan Data', [['Tabel dan pivot', 76, 12], ['Grafik dan laporan', 72, 10]]],
        ['Proyek Akhir', [['Laporan administrasi', 80, 10]]],
    ];
    $sum = 0.0;
    $n = 0;
    $jp = 0.0;
    foreach ($spec as [$gt, $items]) {
        $rows = [];
        foreach ($items as [$t, $score, $j]) {
            $rows[] = ['title' => $t, 'score' => (float) $score, 'letter' => elips_predicate_letter($score), 'jp' => (float) $j];
            $sum += $score;
            $n++;
            $jp += $j;
        }
        $groups[] = ['title' => $gt, 'items' => $rows];
    }
    $avg = round($sum / max(1, $n), 2);
    $letter = elips_predicate_letter($avg);
    $number = elips_cert_format_number(123, 'EA', (int) $now->format('n'), $now->format('Y'), $cs);
    $d = [
        'name' => 'Ayu Lestari', 'course' => 'Excel untuk Administrasi',
        'predicateLabel' => elips_cert_predicate_label($letter), 'totalJp' => $jp,
        'validText' => elips_cert_date_id($until), 'validYears' => $cs['validityYears'], 'groups' => $groups,
        'average' => $avg, 'averageLetter' => $letter,
        'number' => 'NO: ' . $number, 'url' => elips_cert_base_url() . '/verify-certificate?c=contoh',
    ];
    @ini_set('memory_limit', '768M');
    @set_time_limit(120);
    $im = $side === 'back' ? elips_cert_render_back($d) : elips_cert_render_front($d);
    $small = imagescale($im, 1400, -1, IMG_BICUBIC);
    imagedestroy($im);
    ob_start();
    imagejpeg($small, null, 84);
    $bytes = (string) ob_get_clean();
    imagedestroy($small);
    return elips_ok('', [
        'image' => 'data:image/jpeg;base64,' . base64_encode($bytes), 'side' => $side,
        'number' => $number, 'validText' => $d['validText'], 'average' => $avg, 'letter' => $letter,
    ]);
}

/**
 * Terbitkan otomatis sertifikat yang sudah memenuhi syarat (nilai dikirim tentor, nilai lengkap,
 * tagihan lunas) bila "Terbitkan sertifikat otomatis" aktif. Dipanggil setelah nilai dikirim
 * dan setelah pembayaran dicatat/diverifikasi. Tidak pernah melempar error.
 */
function elips_cert_auto_sweep(): int
{
    $issued = 0;
    try {
        if (!elips_cert_settings()['autoIssue']) {
            return 0;
        }
        elips_ensure_cert_schema();
        $db = elips_db();
        $adminId = (int) ($db->query("SELECT id FROM users WHERE role = 'admin' AND status = 'aktif' ORDER BY id ASC LIMIT 1")->fetchColumn() ?: 0);
        if ($adminId <= 0) {
            return 0;
        }
        $actor = ['id' => $adminId, 'name' => 'Sistem (otomatis)', 'role' => 'admin'];
        $rows = $db->query(
            "SELECT g.class_id, g.enrollment_id FROM final_grades g
             JOIN (SELECT DISTINCT class_id FROM final_dispatches) d ON d.class_id = g.class_id
             LEFT JOIN certificates ce ON ce.enrollment_id = g.enrollment_id AND ce.status = 'publish' AND ce.public_token IS NOT NULL
             WHERE g.status = 'complete' AND g.average IS NOT NULL AND ce.id IS NULL
             ORDER BY g.class_id, g.enrollment_id LIMIT 200"
        )->fetchAll();
        foreach ($rows as $r) {
            try {
                elips_cert_issue_one((int) $r['class_id'], (int) $r['enrollment_id'], $actor);
                $issued++;
            } catch (Throwable $e) {
                // belum lunas atau data belum lengkap: dilewati
            }
        }
    } catch (Throwable $e) {
        error_log('[ELIPS auto-terbit] ' . $e->getMessage());
    }
    return $issued;
}