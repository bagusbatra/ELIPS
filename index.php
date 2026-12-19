<?php
// Direktori: index.php
require_once __DIR__ . '/includes/bootstrap.php';
$identity = elips_identity();
// Gambar hero dan foto profil dari Pengaturan; bila gagal dibaca, beranda memakai gambar bawaan.
$homeMedia = ['hero' => ['slides' => [], 'interval' => 10, 'transition' => 1.2, 'animation' => 'fade', 'pauseOnHover' => true], 'profile' => ['file' => '', 'alt' => 'Suasana kegiatan belajar di ELIPS']];
try {
    require_once ELIPS_ROOT . '/api/home_media.php';
    $homeMedia = elips_home_media_public();
} catch (Throwable $e) {
    error_log('[ELIPS gambar beranda] ' . $e->getMessage());
}
$page = [
    'title' => $identity['name'] . ' - Platform Pelatihan dan Kursus Bersertifikat',
    'description' => $identity['description'],
    'css' => ['index'],
    'body_class' => 'landing landing-top',
    'scripts' => ['@crud', 'ui', 'landing'],
    'navbar' => 'landing',
    'footer' => 'landing',
];
ob_start(); ?>
    <meta property="og:type" content="website">
    <meta property="og:locale" content="id_ID">
    <meta property="og:title" content="<?= e($identity['name']) ?> - Platform Pelatihan dan Kursus Bersertifikat">
    <meta property="og:description" content="<?= e($identity['description']) ?>">
    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "EducationalOrganization",
        "name": <?= json_encode($identity['name'], JSON_UNESCAPED_UNICODE) ?>,
        "description": <?= json_encode($identity['description'], JSON_UNESCAPED_UNICODE) ?>
    }
    </script>
<?php $page['head_extra'] = ob_get_clean();
layout('page', $page);
?>
    <!-- Navbar: menempel di atas; saat di-scroll berubah menjadi bar oren melengkung (lihat landing.js) -->
    <!-- Dekorasi latar: lapisan tetap di belakang halaman. Bergerak melayang pelan dan
         bergeser mengikuti scroll (parallax) lewat landing.js (atribut data-parallax). -->
    <div class="lp-bg" aria-hidden="true">
        <span class="lp-orb lp-orb-a" data-parallax="0.10"><i></i></span>
        <span class="lp-orb lp-orb-b" data-parallax="0.18"><i></i></span>
        <span class="lp-orb lp-orb-c" data-parallax="0.26"><i></i></span>
        <span class="lp-orb lp-orb-d" data-parallax="0.14"><i></i></span>
        <span class="lp-ring lp-ring-a" data-parallax="0.30"><i></i></span>
        <span class="lp-ring lp-ring-b" data-parallax="0.22"><i></i></span>
        <span class="lp-dots" data-parallax="0.34"><i></i></span>
    </div>

    <main>
        <!-- Hero: gambar bergantian; jumlah, urutan, kecepatan, dan animasi dari Pengaturan (data-* di bawah).
             Tanpa pengaturan: tiga gambar bawaan, pudar silang 10 detik. Diatur landing.js; berhenti saat kursor di atas foto. -->
        <section class="lp-hero" aria-label="Foto utama">
            <h1 class="sr-only"><?= e($identity['name']) ?>: pelatihan terarah dengan sertifikat yang dapat diverifikasi</h1>
            <div class="lp-hero-frame">
<?php
    // Gambar hero dari Pengaturan > Gambar Hero Beranda; kosong = tiga gambar bawaan di bawah.
    $heroCfg = $homeMedia['hero'];
    $heroSlides = $heroCfg['slides'];
    if (!$heroSlides) {
        $heroCfg = ['interval' => 10, 'transition' => 1.2, 'animation' => 'fade', 'pauseOnHover' => true];
        $heroSlides = [
            ['url' => 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1920&h=800&q=80', 'alt' => 'Peserta pelatihan ELIPS sedang belajar bersama'],
            ['url' => 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1920&h=800&q=80', 'alt' => 'Diskusi tim dalam pelatihan ELIPS'],
            ['url' => 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1920&h=800&q=80', 'alt' => 'Sesi kolaborasi peserta program ELIPS'],
        ];
    }
?>
                <div class="lp-hero-slides" data-hero-slides
                     data-interval="<?= (int) round($heroCfg['interval'] * 1000) ?>"
                     data-transition="<?= (int) round($heroCfg['transition'] * 1000) ?>"
                     data-anim="<?= e($heroCfg['animation']) ?>"
                     data-pause="<?= $heroCfg['pauseOnHover'] ? '1' : '0' ?>"
                     style="--lp-hero-t: <?= (float) $heroCfg['transition'] ?>s; --lp-hero-cycle: <?= (float) ($heroCfg['interval'] + $heroCfg['transition']) ?>s">
<?php foreach ($heroSlides as $i => $slide):
    $slideUrl = isset($slide['file']) ? url($slide['file']) : $slide['url'];
    $slideAlt = trim((string) ($slide['alt'] ?? '')) !== '' ? $slide['alt'] : 'Foto kegiatan ' . $identity['name'] . ' (' . ($i + 1) . ')';
?>
                    <img class="lp-hero-slide<?= $i === 0 ? ' is-active' : '' ?>"
                         src="<?= e($slideUrl) ?>"
                         width="1920" height="<?= isset($slide['file']) ? 1080 : 800 ?>" <?= $i === 0 ? 'fetchpriority="high"' : 'loading="lazy"' ?>
                         alt="<?= e($slideAlt) ?>"
                         onerror="this.onerror=null;this.src='<?= url('assets/img/hero-dummy.svg') ?>'">
<?php endforeach; ?>
                </div>
                <!-- Isi hero: di tengah foto penuh. Strip fakta di bawah. -->
                <div class="lp-hero-card">
                    <p class="lp-hero-title">Pelatihan terarah dengan sertifikat yang dapat diverifikasi.</p>
                    <p class="lp-hero-sub"><?= e($identity['tagline']) ?></p>
                    <div class="lp-hero-cta">
                        <a class="lp-btn lp-btn-solid lp-btn-lg lp-btn-has-ic" href="#pelatihan"><span>Lihat pelatihan</span><span class="lp-btn-ic" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></span></a>
                        <a class="lp-btn lp-btn-line lp-btn-lg" href="#sertifikat">Cek sertifikat</a>
                    </div>
                </div>
                <!-- Legalitas dan akreditasi lembaga. Logo ada di assets/img/legalitas/.
                     Ubah nomor di sini bila ada pembaruan SK. -->
                <div class="lp-hero-facts" role="list" aria-label="Legalitas dan akreditasi">
                    <div class="lp-hero-fact" role="listitem">
                        <span class="lp-hero-fact-logo"><img src="<?= url('assets/img/legalitas/logo-tut-wuri-handayani.png') ?>" width="211" height="214" alt="Logo Tut Wuri Handayani"></span>
                        <span class="lp-hero-fact-txt">
                            <span class="lp-hero-fact-issuer">SK Dinas Pendidikan</span>
                            <strong>500.16.7.2/1720/438.5.16/2024</strong>
                            <span class="lp-hero-fact-sub">NPSN K9997165</span>
                        </span>
                    </div>
                    <div class="lp-hero-fact" role="listitem">
                        <span class="lp-hero-fact-logo"><img src="<?= url('assets/img/legalitas/logo-kabupaten-sidoarjo.png') ?>" width="227" height="204" alt="Logo Kabupaten Sidoarjo"></span>
                        <span class="lp-hero-fact-txt">
                            <span class="lp-hero-fact-issuer">SK Dinas Tenaga Kerja</span>
                            <strong>35.15.119.2023</strong>
                            <span class="lp-hero-fact-sub">Kabupaten Sidoarjo</span>
                        </span>
                    </div>
                    <div class="lp-hero-fact" role="listitem">
                        <span class="lp-hero-fact-logo"><img src="<?= url('assets/img/legalitas/logo-la-lpk.png') ?>" width="235" height="209" alt="Logo LA-LPK"></span>
                        <span class="lp-hero-fact-txt">
                            <span class="lp-hero-fact-issuer">Akreditasi LA-LPK</span>
                            <strong>30/KALPK/IX/2026</strong>
                            <span class="lp-hero-fact-sub">Nomor akreditasi</span>
                        </span>
                    </div>
                </div>
                </div>
        </section>

        <!-- Pelatihan: kartu dirender oleh assets/js/ui.js, filter lokasi oleh assets/js/landing.js -->
        <section class="lp-section lp-pelatihan" id="pelatihan" aria-labelledby="judul-pelatihan">
            <div class="lp-container">
                <div class="lp-pel-head">
                    <div>
                        <h2 class="lp-h2" id="judul-pelatihan">Pelatihan yang tersedia</h2>
                        <p class="lp-lead">Pilih kursus yang sesuai dengan kebutuhan pengembangan dirimu.</p>
                    </div>
                    <div class="lp-lok" id="lokasiWrap" hidden>
                        <div class="lp-lok-field" data-lok-field>
                            <span class="lp-lok-ic" aria-hidden="true">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
                            </span>
                            <!-- Select tetap ada sebagai sumber nilai; landing.js menggantinya dengan dropdown kustom. -->
                            <select class="lp-lok-select" id="lokasiFilter" aria-label="Filter lokasi pelatihan">
                                <option value="">Semua lokasi</option>
                            </select>
                            <button class="lp-lok-trigger" type="button" data-lok-trigger
                                    aria-haspopup="listbox" aria-expanded="false" aria-controls="lokasiOptions"
                                    aria-label="Filter lokasi pelatihan: Semua lokasi">
                                <span class="lp-lok-copy">
                                    <span class="lp-lok-caption">Lokasi</span>
                                    <span class="lp-lok-value" data-lok-value>Semua lokasi</span>
                                </span>
                                <span class="lp-lok-chev" aria-hidden="true">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
                                </span>
                            </button>
                            <div class="lp-lok-menu" id="lokasiOptions" role="listbox"
                                 aria-label="Pilih lokasi pelatihan" aria-hidden="true" tabindex="-1"></div>
                        </div>
                    </div>
                </div>
                <div class="lp-grid" id="coursesGrid"></div>
                <p class="lp-empty" id="coursesEmpty" hidden>Belum ada pelatihan di lokasi ini.</p>
            </div>
        </section>

        <!-- Program unggulan: pembelajaran 12 bulan, fokus TI dan Desain Grafis -->
        <section class="lp-section lp-unggulan" id="unggulan" aria-labelledby="judul-unggulan">
            <div class="lp-container">
                <h2 class="lp-h2 lp-h2-xl" id="judul-unggulan">Program unggulan, satu tahun belajar terarah.</h2>
                <p class="lp-lead lp-lead-lg">Dirancang untuk pembelajaran selama 12 bulan dengan dua bidang pilihan: Teknologi Informasi dan Desain Grafis.</p>

                <div class="lp-tracks">
                    <article class="lp-track">
                        <div class="lp-track-ic">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/><path d="M14 5l-4 14"/></svg>
                        </div>
                        <div>
                            <h3 class="lp-track-title">Teknologi Informasi</h3>
                            <p class="lp-track-desc">Bangun dasar yang kuat untuk bekerja di bidang teknologi, dari perangkat sampai aplikasi.</p>
                        </div>
                        <ul class="lp-checks">
                            <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Jaringan komputer dan dukungan teknis</li>
                            <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Pemrograman web dan aplikasi</li>
                            <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Basis data dan pengolahan data</li>
                            <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Keamanan digital dasar</li>
                        </ul>
                    </article>
                    <article class="lp-track">
                        <div class="lp-track-ic">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19l7-7 3 3-7 7z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18z"/><path d="M2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/></svg>
                        </div>
                        <div>
                            <h3 class="lp-track-title">Desain Grafis</h3>
                            <p class="lp-track-desc">Latih kepekaan visual dan keterampilan membuat karya yang siap dipakai klien.</p>
                        </div>
                        <ul class="lp-checks">
                            <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Prinsip desain, warna, dan tipografi</li>
                            <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Ilustrasi dan desain vektor</li>
                            <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Branding, logo, dan konten media sosial</li>
                            <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Editing foto dan video dasar</li>
                        </ul>
                    </article>
                </div>

                <h3 class="lp-h3">Perjalanan 12 bulan</h3>
                <p class="lp-lead">Tahapan yang sama berlaku untuk kedua bidang.</p>
                <ol class="lp-steps">
                    <li class="lp-step">
                        <span class="lp-step-when">Bulan 1 sampai 3</span>
                        <h4 class="lp-step-title">Fondasi</h4>
                        <p>Mengenal konsep dasar dan alat kerja sesuai bidang yang kamu pilih.</p>
                    </li>
                    <li class="lp-step">
                        <span class="lp-step-when">Bulan 4 sampai 6</span>
                        <h4 class="lp-step-title">Latihan terarah</h4>
                        <p>Praktik rutin lewat tugas mingguan dan umpan balik dari pengajar.</p>
                    </li>
                    <li class="lp-step">
                        <span class="lp-step-when">Bulan 7 sampai 9</span>
                        <h4 class="lp-step-title">Proyek nyata</h4>
                        <p>Mengerjakan proyek yang menyerupai kebutuhan di dunia kerja.</p>
                    </li>
                    <li class="lp-step">
                        <span class="lp-step-when">Bulan 10 sampai 12</span>
                        <h4 class="lp-step-title">Portofolio dan sertifikat</h4>
                        <p>Menyusun portofolio, mengikuti uji akhir, lalu menerima sertifikat yang bisa diverifikasi.</p>
                    </li>
                </ol>

                <a class="lp-btn lp-btn-solid lp-btn-lg lp-btn-has-ic lp-unggulan-cta" href="<?= url('index.php#pelatihan') ?>"><span>Daftar program unggulan</span><span class="lp-btn-ic" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></span></a>
            </div>
        </section>

        <!-- Cek sertifikat: mengirim ke halaman verifikasi yang sudah ada -->
        <section class="lp-section lp-sertifikat" id="sertifikat" aria-labelledby="judul-sertifikat">
            <div class="lp-container">
                <div class="lp-cert-panel">
                    <div class="lp-cert-copy">
                        <h2 class="lp-h2 lp-h2-xl" id="judul-sertifikat">Cek keaslian sertifikat.</h2>
                        <p class="lp-lead lp-lead-lg">Masukkan nomor sertifikat untuk memastikan sertifikat ELIPS LMS asli dan tercatat di sistem kami.</p>
                    </div>
                    <form class="lp-cert-form" id="certForm" action="<?= url('verify-certificate.php') ?>" method="get">
                        <label for="nomor-sertifikat" class="lp-label">Nomor sertifikat</label>
                        <div class="lp-cert-row">
                            <input id="nomor-sertifikat" class="lp-input" type="text" name="no" placeholder="Contoh: CERT-2026-ABC123" autocomplete="off" required>
                            <button class="lp-btn lp-btn-solid lp-btn-lg lp-btn-has-ic" type="submit"><span>Cek sertifikat</span><span class="lp-btn-ic" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></span></button>
                        </div>
                        <p class="lp-hint">Nomor sertifikat tertera di bagian bawah sertifikat.</p>
                    </form>
                </div>
            </div>
        </section>

        <!-- Profil singkat -->
        <section class="lp-section lp-profil" id="profil" aria-labelledby="judul-profil">
            <div class="lp-container lp-profil-grid">
                <div class="lp-profil-copy">
                    <h2 class="lp-h2 lp-h2-xl" id="judul-profil">Belajar jadi lebih terarah bersama ELIPS.</h2>
                    <p class="lp-lead lp-lead-lg">Kursus, jadwal, progres, dan sertifikat ada di satu tempat, jadi kamu bisa fokus pada hal yang paling penting: berkembang. Pilih ELIPS untuk belajar dengan arah yang jelas dan hasil yang bisa kamu buktikan.</p>
                    <ul class="lp-checks lp-checks-plain">
                        <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Materi tersusun per modul dan pelajaran</li>
                        <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Progres belajar terpantau di setiap kursus</li>
                        <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Sertifikat resmi yang keasliannya bisa dicek</li>
                    </ul>
                    <!-- Arahkan ke halaman profil lengkap bila sudah dibuat -->
                    <a class="lp-btn lp-btn-slide lp-btn-lg" href="#profil"><span class="lp-slide-txt"><span class="lp-slide-in"><span>Lihat profil lengkap</span><span aria-hidden="true">Kenali ELIPS</span></span></span></a>
                </div>
                <div class="lp-profil-media">
                    <!-- Foto dari Pengaturan > Foto Section Profil; kosong = foto bawaan dari internet. -->
                    <img src="<?= e($homeMedia['profile']['file'] !== '' ? url($homeMedia['profile']['file']) : 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&h=900&q=80') ?>"
                         width="1200" height="900" loading="lazy"
                         alt="<?= e($homeMedia['profile']['alt']) ?>"
                         onerror="this.onerror=null;this.src='<?= url('assets/img/course-laptop.svg') ?>'">
                </div>
            </div>
        </section>

        <!-- Modal verifikasi sertifikat (dipicu dari form "Cek Sertifikat") -->
        <div class="lp-modal" id="certModal" hidden aria-hidden="true">
            <div class="lp-modal-backdrop" data-cert-close></div>
            <div class="lp-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="certModalTitle">
                <button type="button" class="lp-modal-close" id="certModalClose" aria-label="Tutup">
                    <i class="bi bi-x-lg"></i>
                </button>
                <div class="lp-modal-body" id="certModalBody">
                    <div class="lp-cert-modal-state">
                        <div class="lp-spinner" aria-hidden="true"></div>
                        <p class="lp-cert-modal-label">Memeriksa sertifikat...</p>
                    </div>
                </div>
            </div>
        </div>
    </main>
<?php /* <!-- landing.js harus dimuat SETELAH ui.js (kartu kursus dirender ui.js lebih dulu) --> */ ?>
<?php end_layout(); ?>