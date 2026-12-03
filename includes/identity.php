<?php
// Direktori: includes/identity.php
declare(strict_types=1);

// ============================================================
// ELIPS LMS - includes/identity.php
// Identitas aplikasi (logo, nama, deskripsi, paragraf hero, email) dari
// Pengaturan > Umum, dipakai navbar, footer, dan beranda. Tidak pernah
// melempar error: bila database belum siap, nilai bawaan yang dipakai.
// ============================================================

/** Identitas aplikasi + alamat/telepon dari cabang aktif pertama (untuk footer). */
function elips_identity(): array
{
    static $cache = null;
    if ($cache !== null) {
        return $cache;
    }
    $cache = [
        'name' => 'ELIPS LMS',
        'description' => 'Platform Learning Management System untuk pelatihan dan kursus.',
        'tagline' => 'Program pelatihan dan kursus ELIPS dengan progres belajar terpantau dan program unggulan 12 bulan.',
        'email' => '', 'logo' => '', 'address' => '', 'phone' => '',
    ];
    try {
        require_once ELIPS_ROOT . '/api/db.php';
        require_once ELIPS_ROOT . '/api/helpers.php';
        require_once ELIPS_ROOT . '/api/system_settings.php';
        $identity = elips_identity_read();
        foreach (['name', 'description', 'tagline', 'email', 'logo'] as $key) {
            $cache[$key] = (string) $identity[$key];
        }
        $db = elips_db();
        try {
            $row = $db->query("SELECT address, subdistrict, city, province, postal_code, phone FROM branches WHERE status = 'active' ORDER BY id ASC LIMIT 1")->fetch();
        } catch (Throwable $e) {
            $row = $db->query("SELECT address, city, phone FROM branches WHERE status = 'active' ORDER BY id ASC LIMIT 1")->fetch();
        }
        if (is_array($row)) {
            $cache['address'] = elips_branch_full_address($row);
            $cache['phone'] = trim((string) ($row['phone'] ?? ''));
        }
    } catch (Throwable $e) {
        error_log('[ELIPS identitas] ' . $e->getMessage());
    }
    return $cache;
}

function brand_name(): string
{
    return elips_identity()['name'];
}

/** Logo (img) bila sudah diunggah, selain itu ikon bawaan yang diberikan. */
function brand_icon(string $fallbackHtml, int $height = 36): string
{
    $logo = elips_identity()['logo'];
    if ($logo === '') {
        return $fallbackHtml;
    }
    return '<img src="' . e(url($logo)) . '" alt="" height="' . $height . '" style="height:' . $height . 'px;width:auto;max-width:170px;object-fit:contain;display:block">';
}