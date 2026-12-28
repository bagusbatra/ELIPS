<?php
// Direktori: tests/router.php
// Meniru .htaccess (alamat tanpa .php) untuk server bawaan PHP, dipakai tests/run.php.
$root = $_SERVER['DOCUMENT_ROOT'];
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$file = $root . $path;
$run = function (string $rel) use ($root) {
    $_SERVER['SCRIPT_NAME'] = $rel; $_SERVER['PHP_SELF'] = $rel;
    $_SERVER['SCRIPT_FILENAME'] = $root . $rel;
    chdir(dirname($root . $rel));
    require $root . $rel;
    return true;
};
if (is_file($file)) return false;
$clean = rtrim($path, '/');
if ($clean !== '' && is_file($root . $clean . '.php')) return $run($clean . '.php');
if (is_dir($file) && is_file(rtrim($file, '/') . '/index.php')) return $run(rtrim($path, '/') . '/index.php');
http_response_code(404); echo 'Not Found'; return true;