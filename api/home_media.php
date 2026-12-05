<?php
// Direktori: api/home_media.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - Gambar beranda (Pengaturan > Gambar Hero dan Foto Profil)
// Disimpan di app_settings (kunci "home_media") sebagai JSON; berkas gambar di
// assets/uploads/home/. Dibaca beranda lewat elips_home_media_public().
// Aksi admin: settings.home.get, settings.home.upload, settings.home.save.
// Gambar sudah dipotong (crop) dan dikompres di browser; server memeriksa ulang
// jenis berkas, ukuran, dimensi minimum, dan rasio sebelum menyimpan.
// ============================================================

const ELIPS_HOME_KEY = 'home_media';
const ELIPS_HOME_DIR = 'assets/uploads/home/';
const ELIPS_HOME_MAX_SLIDES = 8;
const ELIPS_HOME_MAX_BYTES = 1536 * 1024;   // hasil kompres klien sekitar 1 MB; sisakan ruang
const ELIPS_HOME_RATIO_TOLERANCE = 0.03;    // selisih rasio yang masih diterima server
const ELIPS_HOME_ANIMATIONS = ['fade', 'slide', 'zoom', 'none'];
const ELIPS_HOME_KINDS = [
    'hero' => ['ratio' => 16 / 9, 'minWidth' => 1280, 'label' => 'hero 16:9'],
    'profile' => ['ratio' => 4 / 3, 'minWidth' => 800, 'label' => 'profil 4:3'],
];

function elips_home_defaults(): array
{
    return [
        'hero' => ['slides' => [], 'interval' => 6, 'transition' => 1.2, 'animation' => 'fade', 'pauseOnHover' => true],
        'profile' => ['file' => '', 'alt' => 'Suasana kegiatan belajar di ELIPS'],
        'updatedAt' => null,
        'updatedBy' => '',
    ];
}

function elips_home_valid_path(string $path): bool
{
    return (bool) preg_match('#^' . preg_quote(ELIPS_HOME_DIR, '#') . '(hero|profile)-[a-f0-9]{16}\.(jpg|png|webp)$#', $path);
}

/** Pengaturan tersimpan digabung dengan bawaan. Tidak melempar error. */
function elips_home_read(): array
{
    $cfg = elips_home_defaults();
    try {
        $stmt = elips_db()->prepare('SELECT value FROM app_settings WHERE name = ? LIMIT 1');
        $stmt->execute([ELIPS_HOME_KEY]);
        $raw = $stmt->fetchColumn();
        $saved = is_string($raw) ? json_decode($raw, true) : null;
        if (!is_array($saved)) {
            return $cfg;
        }
        $hero = is_array($saved['hero'] ?? null) ? $saved['hero'] : [];
        $slides = [];
        foreach (is_array($hero['slides'] ?? null) ? $hero['slides'] : [] as $s) {
            if (is_array($s) && isset($s['file']) && is_string($s['file']) && elips_home_valid_path($s['file'])) {
                $slides[] = [
                    'file' => $s['file'],
                    'alt' => is_string($s['alt'] ?? null) ? $s['alt'] : '',
                    'width' => (int) ($s['width'] ?? 0),
                    'height' => (int) ($s['height'] ?? 0),
                    'size' => (int) ($s['size'] ?? 0),
                ];
            }
        }
        $cfg['hero']['slides'] = array_slice($slides, 0, ELIPS_HOME_MAX_SLIDES);
        if (isset($hero['interval']) && is_numeric($hero['interval'])) {
            $cfg['hero']['interval'] = max(3, min(15, (float) $hero['interval']));
        }
        if (isset($hero['transition']) && is_numeric($hero['transition'])) {
            $cfg['hero']['transition'] = max(0.3, min(2.5, (float) $hero['transition']));
        }
        if (isset($hero['animation']) && in_array($hero['animation'], ELIPS_HOME_ANIMATIONS, true)) {
            $cfg['hero']['animation'] = $hero['animation'];
        }
        if (isset($hero['pauseOnHover'])) {
            $cfg['hero']['pauseOnHover'] = (bool) $hero['pauseOnHover'];
        }
        $profile = is_array($saved['profile'] ?? null) ? $saved['profile'] : [];
        if (isset($profile['file']) && is_string($profile['file']) && ($profile['file'] === '' || elips_home_valid_path($profile['file']))) {
            $cfg['profile']['file'] = $profile['file'];
        }
        if (isset($profile['alt']) && is_string($profile['alt']) && $profile['alt'] !== '') {
            $cfg['profile']['alt'] = $profile['alt'];
        }
        $cfg['updatedAt'] = is_string($saved['updatedAt'] ?? null) ? $saved['updatedAt'] : null;
        $cfg['updatedBy'] = is_string($saved['updatedBy'] ?? null) ? $saved['updatedBy'] : '';
    } catch (Throwable $e) {
        // tabel belum ada atau database tidak tersedia: pakai bawaan
    }
    return $cfg;
}

/** Untuk beranda: hanya gambar yang berkasnya benar-benar ada. Kosong = beranda memakai gambar bawaan. */
function elips_home_media_public(): array
{
    $cfg = elips_home_read();
    $root = dirname(__DIR__) . '/';
    $cfg['hero']['slides'] = array_values(array_filter($cfg['hero']['slides'], static function ($s) use ($root) {
        return is_file($root . $s['file']);
    }));
    if ($cfg['profile']['file'] !== '' && !is_file($root . $cfg['profile']['file'])) {
        $cfg['profile']['file'] = '';
    }
    return $cfg;
}

function elips_home_store(array $cfg): void
{
    elips_migrate_activation_schema();
    elips_db()->prepare(
        'INSERT INTO app_settings (name, value, updated_at) VALUES (?, ?, UTC_TIMESTAMP())
         ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = UTC_TIMESTAMP()'
    )->execute([ELIPS_HOME_KEY, json_encode($cfg, JSON_UNESCAPED_UNICODE)]);
}

function elips_home_payload(): array
{
    $cfg = elips_home_read();
    $root = dirname(__DIR__) . '/';
    foreach ($cfg['hero']['slides'] as &$s) {
        $s['missing'] = !is_file($root . $s['file']);
    }
    unset($s);
    return [
        'hero' => $cfg['hero'],
        'profile' => $cfg['profile'],
        'updatedAt' => $cfg['updatedAt'],
        'updatedBy' => $cfg['updatedBy'],
        'limits' => ['maxSlides' => ELIPS_HOME_MAX_SLIDES, 'maxBytes' => ELIPS_HOME_MAX_BYTES],
    ];
}

function elips_home_dir(): string
{
    $dir = dirname(__DIR__) . '/' . ELIPS_HOME_DIR;
    if (!is_dir($dir) && !@mkdir($dir, 0775, true) && !is_dir($dir)) {
        throw new ElipsError('Folder gambar beranda tidak dapat dibuat.');
    }
    if (!is_file($dir . '.htaccess')) {
        @file_put_contents($dir . '.htaccess', "php_flag engine off\n<FilesMatch \"\\.(?i:php|phtml|phar)$\">\nRequire all denied\n</FilesMatch>\n");
    }
    return $dir;
}

function elips_action_settings_home_get(array $p): array
{
    elips_require_admin();
    return elips_ok('', elips_home_payload());
}

/** Simpan berkas gambar hasil crop/kompres. Belum berlaku sampai settings.home.save dipanggil. */
function elips_action_settings_home_upload(array $p): array
{
    elips_require_admin();
    $kind = (string) ($p['kind'] ?? '');
    if (!isset(ELIPS_HOME_KINDS[$kind])) {
        return elips_fail('Jenis gambar tidak dikenal.');
    }
    $rule = ELIPS_HOME_KINDS[$kind];
    $dataUrl = (string) ($p['dataUrl'] ?? '');
    if (!preg_match('#^data:image/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=\s]+)$#', $dataUrl, $m)) {
        return elips_fail('Gambar harus berupa PNG, JPG, atau WebP.');
    }
    $bin = base64_decode(preg_replace('/\s+/', '', $m[1]), true);
    if ($bin === false || $bin === '') {
        return elips_fail('Berkas gambar tidak valid.');
    }
    if (strlen($bin) > ELIPS_HOME_MAX_BYTES) {
        return elips_fail('Ukuran gambar maksimal 1,5 MB setelah dikompres.');
    }
    $info = @getimagesizefromstring($bin);
    $ext = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'][$info[2] ?? 0] ?? null;
    if (!$info || $ext === null || $info[0] < 1 || $info[1] < 1) {
        return elips_fail('Berkas bukan gambar yang valid.');
    }
    [$w, $h] = [(int) $info[0], (int) $info[1]];
    if ($w < $rule['minWidth']) {
        return elips_fail('Gambar terlalu kecil (' . $w . ' px). Lebar minimal ' . $rule['minWidth'] . ' px agar tidak buram.');
    }
    if (abs(($w / $h) - $rule['ratio']) / $rule['ratio'] > ELIPS_HOME_RATIO_TOLERANCE) {
        return elips_fail('Rasio gambar tidak sesuai ' . $rule['label'] . '. Potong gambar terlebih dahulu.');
    }

    $dir = elips_home_dir();
    $file = $kind . '-' . bin2hex(random_bytes(8)) . '.' . $ext;
    if (@file_put_contents($dir . $file, $bin) === false) {
        return elips_fail('Gambar gagal disimpan.');
    }
    return elips_ok('Gambar diunggah.', [
        'file' => ELIPS_HOME_DIR . $file,
        'width' => $w,
        'height' => $h,
        'size' => strlen($bin),
    ]);
}

function elips_home_remove_file(string $path): void
{
    if (!elips_home_valid_path($path)) {
        return;
    }
    $full = dirname(__DIR__) . '/' . $path;
    if (is_file($full)) {
        @unlink($full);
    }
}

function elips_action_settings_home_save(array $p): array
{
    $actor = elips_require_admin();
    $before = elips_home_read();
    $root = dirname(__DIR__) . '/';

    $heroIn = is_array($p['hero'] ?? null) ? $p['hero'] : [];
    $slidesIn = is_array($heroIn['slides'] ?? null) ? $heroIn['slides'] : [];
    if (count($slidesIn) > ELIPS_HOME_MAX_SLIDES) {
        return elips_fail('Maksimal ' . ELIPS_HOME_MAX_SLIDES . ' gambar hero.');
    }
    $known = [];
    foreach ($before['hero']['slides'] as $s) {
        $known[$s['file']] = $s;
    }
    $slides = [];
    $seen = [];
    foreach ($slidesIn as $s) {
        $file = is_array($s) ? (string) ($s['file'] ?? '') : '';
        if (!elips_home_valid_path($file) || strpos($file, ELIPS_HOME_DIR . 'hero-') !== 0 || !is_file($root . $file)) {
            return elips_fail('Salah satu gambar hero tidak ditemukan. Unggah ulang gambarnya.');
        }
        if (isset($seen[$file])) {
            continue;
        }
        $seen[$file] = true;
        $info = @getimagesize($root . $file) ?: [0, 0];
        $alt = trim((string) ($s['alt'] ?? ''));
        if (mb_strlen($alt) > 150) {
            return elips_fail('Teks alternatif maksimal 150 karakter.');
        }
        $slides[] = ['file' => $file, 'alt' => $alt, 'width' => (int) $info[0], 'height' => (int) $info[1], 'size' => (int) filesize($root . $file)];
    }

    $interval = $heroIn['interval'] ?? 6;
    $transition = $heroIn['transition'] ?? 1.2;
    $animation = (string) ($heroIn['animation'] ?? 'fade');
    if (!is_numeric($interval) || $interval < 3 || $interval > 15) {
        return elips_fail('Lama tiap gambar tampil harus 3 sampai 15 detik.');
    }
    if (!is_numeric($transition) || $transition < 0.3 || $transition > 2.5) {
        return elips_fail('Lama transisi harus 0,3 sampai 2,5 detik.');
    }
    if (!in_array($animation, ELIPS_HOME_ANIMATIONS, true)) {
        return elips_fail('Animasi tidak dikenal.');
    }
    if ((float) $transition >= (float) $interval) {
        return elips_fail('Lama transisi harus lebih pendek dari lama tiap gambar tampil.');
    }

    $profIn = is_array($p['profile'] ?? null) ? $p['profile'] : [];
    $pfile = (string) ($profIn['file'] ?? '');
    if ($pfile !== '' && (!elips_home_valid_path($pfile) || strpos($pfile, ELIPS_HOME_DIR . 'profile-') !== 0 || !is_file($root . $pfile))) {
        return elips_fail('Foto profil tidak ditemukan. Unggah ulang fotonya.');
    }
    $palt = trim((string) ($profIn['alt'] ?? ''));
    if ($palt === '') {
        $palt = elips_home_defaults()['profile']['alt'];
    }
    if (mb_strlen($palt) > 150) {
        return elips_fail('Teks alternatif maksimal 150 karakter.');
    }

    $cfg = [
        'hero' => [
            'slides' => $slides,
            'interval' => (float) $interval,
            'transition' => (float) $transition,
            'animation' => $animation,
            'pauseOnHover' => !empty($heroIn['pauseOnHover']),
        ],
        'profile' => ['file' => $pfile, 'alt' => $palt],
        'updatedAt' => gmdate('Y-m-d\TH:i:s\Z'),
        'updatedBy' => (string) $actor['name'],
    ];
    elips_home_store($cfg);

    // Hapus berkas yang tidak dipakai lagi, serta berkas unggahan yang tidak pernah disimpan (lebih tua dari 1 jam).
    $keep = [$pfile => true];
    foreach ($slides as $s) {
        $keep[$s['file']] = true;
    }
    foreach (array_merge(array_column($before['hero']['slides'], 'file'), [$before['profile']['file']]) as $old) {
        if ($old !== '' && !isset($keep[$old])) {
            elips_home_remove_file($old);
        }
    }
    foreach (glob(dirname(__DIR__) . '/' . ELIPS_HOME_DIR . '{hero,profile}-*', GLOB_BRACE) ?: [] as $path) {
        $rel = ELIPS_HOME_DIR . basename($path);
        if (!isset($keep[$rel]) && is_file($path) && filemtime($path) < time() - 3600) {
            @unlink($path);
        }
    }

    elips_audit('update', 'settings', null, 'Gambar Beranda', 'Memperbarui gambar hero (' . count($slides) . ' gambar, animasi ' . $animation . ', ' . $interval . ' dtk) dan foto profil.', $actor);
    return elips_ok('Gambar beranda disimpan.', elips_home_payload());
}