// Direktori: assets/js/alerts-fab.js
// ============================================================
// ELIPS LMS - alerts-fab.js
// Ikon pemberitahuan mengambang (pojok kanan bawah, semua halaman admin).
// Hanya tiga hal: siswa baru, bukti bayar yang perlu diverifikasi,
// dan sertifikat yang perlu diterbitkan/disetujui.
// Data dari endpoint ringan api/index.php?action=alerts (tanpa snapshot).
// ============================================================

(function () {
    'use strict';

    var root = document.getElementById('alertFab');
    if (!root || typeof window.fetch !== 'function') return;

    var base = typeof window.ELIPS_BASE === 'string' ? window.ELIPS_BASE : '';
    var endpoint = base + '/api/index.php?action=alerts';
    var INTERVAL_MS = 60000;

    var btn = root.querySelector('.af-btn');
    var badge = root.querySelector('.af-badge');
    var panel = root.querySelector('.af-panel');
    var body = root.querySelector('.af-body');
    var sub = root.querySelector('.af-sub');
    var loaded = false;

    var GROUPS = [
        { key: 'students', icon: 'person-plus', title: 'Siswa baru', empty: 'Tidak ada pendaftar baru.',
          href: 'admin/users.php?kategori=pendaftar', all: 'Buka pendaftar' },
        { key: 'payments', icon: 'cash-coin', title: 'Bukti bayar perlu diverifikasi', empty: 'Tidak ada bukti bayar menunggu.',
          href: 'admin/payments.php', all: 'Buka pembayaran' },
        { key: 'certificates', icon: 'award', title: 'Verifikasi sertifikat', empty: 'Tidak ada sertifikat menunggu.',
          href: 'admin/certificates.php', all: 'Buka sertifikat' }
    ];

    function esc(value) {
        return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function rupiah(n) {
        return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
    }

    function ago(iso) {
        var t = iso ? Date.parse(iso) : NaN;
        if (isNaN(t)) return '';
        var s = Math.max(0, Math.round((Date.now() - t) / 1000));
        if (s < 60) return 'baru saja';
        if (s < 3600) return Math.floor(s / 60) + ' mnt lalu';
        if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
        if (s < 86400 * 7) return Math.floor(s / 86400) + ' hari lalu';
        return new Date(t).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
    }

    function groupHtml(g, data) {
        var info = (data && data[g.key]) || { count: 0, items: [] };
        var items = info.items || [];
        var html = '<section class="af-group">'
            + '<header class="af-ghead"><span class="af-gicon"><i class="bi bi-' + g.icon + '"></i></span>'
            + '<b>' + esc(g.title) + '</b>'
            + '<span class="af-count' + (info.count > 0 ? '' : ' is-zero') + '">' + (info.count > 99 ? '99+' : info.count) + '</span></header>';
        if (!items.length) {
            html += '<p class="af-empty">' + esc(g.empty) + '</p>';
        } else {
            html += '<ul class="af-list">';
            items.slice(0, 3).forEach(function (it) {
                var extra = '';
                if (g.key === 'payments') extra = '<span class="af-amt">' + rupiah(it.amount) + '</span>';
                if (g.key === 'certificates' && it.tag) {
                    extra = '<span class="af-tag' + (it.tag === 'Siap terbit' ? ' is-ready' : ' is-wait') + '">' + esc(it.tag) + '</span>';
                }
                html += '<li><a class="af-item" href="' + esc(base + '/' + g.href) + '">'
                    + '<span class="af-main"><b>' + esc(it.title) + '</b><small>' + esc(it.meta) + '</small></span>'
                    + '<span class="af-side">' + extra + '<small>' + esc(ago(it.at)) + '</small></span></a></li>';
            });
            html += '</ul>';
            if (info.count > items.slice(0, 3).length) {
                html += '<a class="af-more" href="' + esc(base + '/' + g.href) + '">' + esc(g.all) + ' (' + info.count + ')</a>';
            }
        }
        return html + '</section>';
    }

    function render(data) {
        var total = Number(data && data.total) || 0;
        badge.textContent = total > 99 ? '99+' : String(total);
        badge.hidden = total <= 0;
        btn.setAttribute('aria-label', total > 0
            ? 'Pemberitahuan: ' + total + ' hal perlu ditindak'
            : 'Pemberitahuan: tidak ada yang perlu ditindak');
        sub.textContent = total > 0 ? total + ' hal perlu ditindak' : 'Semua sudah beres';
        // Selama ada yang perlu ditindak, tombol terus bergerak (lonceng bergoyang + cincin berdenyut).
        root.classList.toggle('has-alerts', total > 0);
        var hidden = (data && data.hidden) || [];
        body.innerHTML = GROUPS.filter(function (g) { return hidden.indexOf(g.key) === -1; }).map(function (g) { return groupHtml(g, data); }).join('');
        loaded = true;
    }

    function refresh() {
        if (document.hidden) return;
        window.fetch(endpoint, { credentials: 'same-origin', cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (res) {
                if (res && res.ok && res.data && typeof res.data.total === 'number') render(res.data);
            })
            .catch(function () { /* diam: tampilan lama tetap */ });
    }

    function setOpen(open) {
        root.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        panel.hidden = !open;
        if (open) refresh();
    }

    btn.addEventListener('click', function () { setOpen(panel.hidden); });
    root.querySelector('.af-close').addEventListener('click', function () { setOpen(false); btn.focus(); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
        if (!panel.hidden && !root.contains(e.target)) setOpen(false);
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });

    refresh();
    setInterval(refresh, INTERVAL_MS);
})();