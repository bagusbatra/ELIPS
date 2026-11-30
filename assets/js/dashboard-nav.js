// Direktori: assets/js/dashboard-nav.js
// ============================================================
// ELIPS LMS - dashboard-nav.js
// Menu sidebar admin per kategori (akordeon): semua tertutup secara bawaan,
// membuka satu menu menutup yang lain; grup halaman aktif terbuka di halaman itu.
// Titik penanda tampil bila ada badge di grup yang tertutup.
// ============================================================
(function () {
    'use strict';

    var sections = Array.prototype.slice.call(document.querySelectorAll('.dashboard-nav-section'));
    if (!sections.length) return;

    var LEGACY_KEY = 'elips.adminNav.open';
    // Versi lama menyimpan menu yang terbuka; hapus agar tak ada sisa keadaan.
    try { localStorage.removeItem(LEGACY_KEY); } catch (e) { /* abaikan */ }

    function refreshDot(section) {
        var dot = section.querySelector('.dng-dot');
        if (!dot) return;
        var has = Array.prototype.some.call(section.querySelectorAll('.nav-badge'), function (b) { return !b.hidden; });
        var hide = !(has && !section.classList.contains('is-open'));
        if (dot.hidden !== hide) dot.hidden = hide; // hanya ubah bila beda, agar tak memicu pengamat lagi
    }
    function setOpen(section, open) {
        section.classList.toggle('is-open', open);
        var btn = section.querySelector('.dashboard-nav-group');
        if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        refreshDot(section);
    }

    sections.forEach(function (s) {
        if (s.classList.contains('has-active')) setOpen(s, true);
        refreshDot(s);

        s.querySelector('.dashboard-nav-group').addEventListener('click', function () {
            var willOpen = !s.classList.contains('is-open');
            if (willOpen) {
                sections.forEach(function (o) {
                    if (o !== s && o.classList.contains('is-open')) setOpen(o, false);
                });
            }
            setOpen(s, willOpen);
        });

        if (typeof MutationObserver === 'function') {
            // Pantau hanya badge angka (bukan titik penanda) supaya tidak berputar sendiri.
            var watcher = new MutationObserver(function () { refreshDot(s); });
            Array.prototype.forEach.call(s.querySelectorAll('.nav-badge'), function (b) {
                watcher.observe(b, { attributes: true, attributeFilter: ['hidden', 'data-count'] });
            });
        }
    });

    // Aktifkan animasi hanya setelah keadaan awal terpasang (tanpa kedip).
    requestAnimationFrame(function () {
        var sb = document.querySelector('.dashboard-sidebar');
        if (sb) sb.classList.add('is-ready');
    });
})();