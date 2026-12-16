<?php
// Direktori: maintenance.php
// Halaman maintenance publik. Tidak memakai bootstrap/layout agar tetap tampil
// saat maintenance mode aktif dan semua halaman/API diblokir.

declare(strict_types=1);

$cfg = require __DIR__ . '/includes/maintenance.php';
$cfg = is_array($cfg) ? $cfg : [];
$enabled = !empty($cfg['enabled']);
$param = (string) ($cfg['query_param'] ?? 'dev');
$cookieName = (string) ($cfg['cookie_name'] ?? 'elips_dev_access');
$days = max(1, (int) ($cfg['cookie_days'] ?? 365));
$code = (string) ($cfg['dev_code'] ?? '');
$placeholder = 'GANTI_DENGAN_KODE_RAHASIA_ANDA';

// Deteksi base URL dengan logika ringan yang sama seperti bootstrap.
$base = (string) getenv('ELIPS_BASE_URL');
if ($base !== '') {
    $base = '/' . trim($base, '/');
    if ($base === '/') {
        $base = '';
    }
} else {
    $scriptName = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? ''));
    $scriptFile = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_FILENAME'] ?? ''));
    $root = str_replace('\\', '/', dirname(__DIR__));
    $root = str_replace('\\', '/', __DIR__);
    $root = str_replace('\\', '/', dirname($root));
    if ($scriptFile !== '' && strpos($scriptFile, $root . '/') === 0) {
        $relative = '/' . substr($scriptFile, strlen($root) + 1);
        $base = substr($scriptName, 0, max(0, strlen($scriptName) - strlen($relative)));
        $base = rtrim($base, '/');
    } else {
        $base = '';
    }
}

$error = '';
if (!$enabled) {
    // Maintenance tidak aktif: halaman ini masih bisa dilihat sebagai preview,
    // tetapi form akses dev sengaja dinonaktifkan.
    $notice = 'Maintenance mode sedang NONAKTIF. Ubah <code>enabled</code> menjadi <code>true</code> di <code>includes/maintenance.php</code> untuk mengaktifkan.';
} elseif ($code === '' || $code === $placeholder) {
    $notice = 'Kode rahasia belum diisi. Isi <code>dev_code</code> di <code>includes/maintenance.php</code> terlebih dahulu.';
} else {
    $notice = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $submitted = (string) ($_POST['dev_code'] ?? '');
        if (hash_equals($code, $submitted)) {
            $secure = (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off')
                || strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
            setcookie($cookieName, hash('sha256', $code), [
                'expires' => time() + $days * 86400,
                'path' => $base !== '' ? $base : '/',
                'secure' => $secure,
                'httponly' => true,
                'samesite' => 'Lax',
            ]);
            header('Location: ' . $base . '/index.php', true, 302);
            exit;
        }
        $error = 'Kode tidak sesuai. Coba lagi.';
    }
}
?>
<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Sedang Dalam Pemeliharaan - ELIPS LMS</title>
    <style>
        :root {
            --ink: #1a1714;
            --muted: #6f675f;
            --line: rgba(26,23,20,.09);
            --orange: #f16b2a;
            --orange-dark: #d8591e;
            --paper: #fffaf7;
        }
        * { box-sizing: border-box; }
        html, body { min-height: 100%; }
        body {
            margin: 0;
            font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
            color: var(--ink);
            background:
                radial-gradient(ellipse 70% 60% at 10% 0%, rgba(241,107,42,.12), transparent 60%),
                radial-gradient(ellipse 50% 50% at 90% 10%, rgba(241,107,42,.07), transparent 60%),
                linear-gradient(180deg, #fff8f3 0%, #ffffff 55%);
            display: grid;
            place-items: center;
            padding: 2rem 1.25rem;
        }
        .mt-card {
            width: min(620px, 100%);
            background: rgba(255,255,255,.92);
            border: 1px solid var(--line);
            border-radius: 28px;
            box-shadow: 0 24px 60px rgba(26,23,20,.10);
            padding: 2.25rem;
            text-align: center;
        }
        .mt-icon {
            width: 72px; height: 72px;
            margin: 0 auto 1.25rem;
            border-radius: 22px;
            background: rgba(241,107,42,.12);
            color: var(--orange);
            display: grid; place-items: center;
            font-size: 2rem;
        }
        .mt-brand {
            font-weight: 800;
            font-size: .78rem;
            letter-spacing: .12em;
            text-transform: uppercase;
            color: var(--orange-dark);
            margin: 0 0 .6rem;
        }
        .mt-title {
            margin: 0;
            font-size: clamp(1.8rem, 5vw, 2.7rem);
            line-height: 1.1;
            letter-spacing: -.02em;
        }
        .mt-lead {
            margin: .9rem 0 1.6rem;
            color: var(--muted);
            line-height: 1.7;
        }
        .mt-form {
            display: flex;
            gap: .65rem;
            justify-content: center;
            flex-wrap: wrap;
        }
        .mt-input {
            flex: 1 1 260px;
            min-width: 0;
            padding: .85rem 1rem;
            border-radius: 14px;
            border: 1px solid rgba(26,23,20,.14);
            background: #fff;
            font: inherit;
            outline: none;
        }
        .mt-input:focus { border-color: var(--orange); box-shadow: 0 0 0 4px rgba(241,107,42,.12); }
        .mt-btn {
            border: 0;
            border-radius: 14px;
            padding: .85rem 1.2rem;
            font: inherit;
            font-weight: 700;
            color: #fff;
            background: var(--orange);
            cursor: pointer;
        }
        .mt-btn:hover { background: var(--orange-dark); }
        .mt-status {
            margin: 1rem 0 0;
            font-size: .9rem;
            line-height: 1.6;
        }
        .mt-status.is-error { color: #b91c1c; }
        .mt-status.is-notice { color: var(--muted); }
        .mt-hint {
            margin-top: 1.5rem;
            padding-top: 1.25rem;
            border-top: 1px solid var(--line);
            font-size: .85rem;
            color: var(--muted);
            line-height: 1.6;
        }
        code {
            background: #f5f1ec;
            border-radius: 6px;
            padding: .1rem .35rem;
            font-size: .9em;
        }
        @media (max-width: 560px) {
            .mt-card { padding: 1.5rem; border-radius: 22px; }
            .mt-form { flex-direction: column; }
        }
    </style>
</head>
<body>
    <section class="mt-card">
        <div class="mt-icon" aria-hidden="true"><span>&#9881;</span></div>
        <p class="mt-brand">ELIPS LMS</p>
        <h1 class="mt-title">Sedang dalam pemeliharaan</h1>
        <p class="mt-lead">Situs kami sedang dalam tahap pengembangan. Halaman dan Layanan API sementara tidak dapat diakses publik.</p>

        <?php if ($enabled && $code !== '' && $code !== $placeholder): ?>
            <form class="mt-form" method="post">
                <input class="mt-input" type="password" name="dev_code" placeholder="Masukkan kode akses development" autocomplete="off" required>
                <button class="mt-btn" type="submit">Masuk</button>
            </form>
            <?php if ($error !== ''): ?>
                <p class="mt-status is-error"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></p>
            <?php endif; ?>
        <?php else: ?>
            <p class="mt-status is-notice"><?= $notice ?></p>
        <?php endif; ?>

        <p class="mt-hint">
            Akses development juga bisa dibuka sekali lewat alamat:
            <code>?<?= htmlspecialchars($param, ENT_QUOTES, 'UTF-8') ?>=KODE_ANDA</code>.
            Setelah berhasil, browser ini akan menyimpan akses development permanen.
        </p>
    </section>
</body>
</html>
