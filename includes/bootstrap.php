<?php
// Direktori: includes/bootstrap.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - includes/bootstrap.php
// Dimuat di baris pertama setiap halaman .php.
// Menyediakan BASE_URL, helper URL/aset, dan fungsi komponen.
// ============================================================

define('ELIPS_ROOT', dirname(__DIR__));

/**
 * Path web proyek dari document root, mis. '' (Laragon virtual host
 * http://elips.test) atau '/ELIPS' (http://localhost/ELIPS).
 * Dihitung dari SCRIPT_NAME dikurangi lokasi skrip relatif terhadap
 * folder proyek, sehingga tidak bergantung pada nama folder.
 * Dapat dipaksa lewat environment variable ELIPS_BASE_URL.
 */
function elips_detect_base_url(): string
{
    $forced = getenv('ELIPS_BASE_URL');
    if ($forced !== false && $forced !== '') {
        return '/' . trim($forced, '/') === '/' ? '' : '/' . trim($forced, '/');
    }

    $scriptName = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? ''));
    $scriptFile = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_FILENAME'] ?? ''));
    $root = str_replace('\\', '/', ELIPS_ROOT);

    if ($scriptFile !== '' && stripos($scriptFile, $root . '/') === 0) {
        $relative = '/' . substr($scriptFile, strlen($root) + 1);
        if ($relative !== '' && substr($scriptName, -strlen($relative)) === $relative) {
            return rtrim(substr($scriptName, 0, strlen($scriptName) - strlen($relative)), '/');
        }
    }

    $docRoot = isset($_SERVER['DOCUMENT_ROOT']) ? str_replace('\\', '/', (string) $_SERVER['DOCUMENT_ROOT']) : '';
    if ($docRoot !== '' && stripos($root, $docRoot) === 0) {
        return rtrim(substr($root, strlen($docRoot)), '/');
    }
    return '';
}

define('BASE_URL', elips_detect_base_url());

// ============================================================
// Maintenance mode gate.
// Ditempatkan sebelum helper/layout agar semua halaman & API terkena.
// Konfigurasi: includes/maintenance.php
// ============================================================
(function (): void {
    $cfgPath = __DIR__ . '/maintenance.php';
    if (!is_file($cfgPath)) {
        return;
    }
    $cfg = require $cfgPath;
    if (!is_array($cfg) || empty($cfg['enabled'])) {
        return;
    }

    $script = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? ''));
    $path = str_replace('\\', '/', (string) parse_url($script, PHP_URL_PATH));
    $base = rtrim(BASE_URL, '/');
    $rel = ($base !== '' && strpos($path, $base . '/') === 0)
        ? substr($path, strlen($base))
        : $path;
    $normalized = '/' . ltrim($rel, '/');

    $maintenanceFile = '/' . ltrim((string) ($cfg['maintenance_file'] ?? 'maintenance.php'), '/');
    $param = (string) ($cfg['query_param'] ?? 'dev');
    $cookieName = (string) ($cfg['cookie_name'] ?? 'elips_dev_access');
    $days = max(1, (int) ($cfg['cookie_days'] ?? 365));
    $code = (string) ($cfg['dev_code'] ?? '');
    $placeholder = 'GANTI_DENGAN_KODE_RAHASIA_ANDA';

    // Kode rahasia belum diisi: jangan aktifkan maintenance (mengunci semua orang).
    if ($code === '' || $code === $placeholder) {
        return;
    }

    $validHash = hash('sha256', $code);
    $cookieValue = (string) ($_COOKIE[$cookieName] ?? '');
    $hasAccess = hash_equals($validHash, $cookieValue);

    // Akses dev lewat URL: ?dev=KODE -> set cookie permanen, lalu buang parameter.
    if (!$hasAccess && $param !== '' && isset($_GET[$param]) && hash_equals($code, (string) $_GET[$param])) {
        $secure = (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off')
            || (int) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 1
            || strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
        setcookie($cookieName, $validHash, [
            'expires' => time() + $days * 86400,
            'path' => $base !== '' ? $base : '/',
            'secure' => $secure,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        $_COOKIE[$cookieName] = $validHash;
        $hasAccess = true;

        $query = $_GET;
        unset($query[$param]);
        $clean = $normalized . ($query ? '?' . http_build_query($query) : '');
        header('Location: ' . $base . $clean, true, 302);
        exit;
    }

    // Halaman maintenance & aset statis tidak diblokir.
    $ext = strtolower((string) pathinfo($normalized, PATHINFO_EXTENSION));
    $assetExt = ['css', 'js', 'mjs', 'map', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'ico', 'woff', 'woff2', 'ttf', 'eot', 'json', 'webmanifest', 'txt', 'pdf'];
    $isMaintenance = rtrim($normalized, '/') === rtrim($maintenanceFile, '/');
    $isAsset = $ext !== '' && in_array($ext, $assetExt, true);

    if ($hasAccess || $isMaintenance || $isAsset) {
        define('ELIPS_MAINTENANCE_DEV', $hasAccess);
        return;
    }

    http_response_code(503);
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Retry-After: 3600');
    header('Location: ' . $base . $maintenanceFile, true, 302);
    exit;
})();

require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/layout.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/identity.php';