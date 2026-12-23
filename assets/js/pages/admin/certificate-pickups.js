// Direktori: assets/js/pages/admin/certificate-pickups.js
// ELIPS LMS - riwayat pengambilan sertifikat (khusus admin) + modal foto bukti.
document.addEventListener('DOMContentLoaded', function () {
    var user = ELIPS.getSessionUser();
    if (!user || !(user.role === 'admin' || window.ELIPS_PAGE_GRANTED)) return;

    var $ = function (id) { return document.getElementById(id); };
    var base = (typeof window.ELIPS_BASE === 'string' ? window.ELIPS_BASE : '');
    var rows = [];
    var total = 0;
    var totalAll = 0;
    var page = 1;
    var pageSize = 20;
    var pagination = { page: 1, pageSize: 20, total: 0, totalPages: 1 };
    var lastFocus = null;

    function esc(v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); }

    function formatTime(iso) {
        var d = iso ? new Date(iso) : null;
        if (!d || isNaN(d.getTime())) return '-';
        return d.toLocaleString('id-ID', {
            timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }) + ' WIB';
    }
    function formatDay(iso) {
        var d = iso ? new Date(iso) : null;
        if (!d || isNaN(d.getTime())) return '-';
        return d.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'long', year: 'numeric' });
    }

    function setError(message) {
        var el = $('phError');
        el.textContent = message || '';
        el.hidden = !message;
    }

    function load() {
        var result = ELIPS.api.call('cert.pickup.history', {
            page: page,
            pageSize: pageSize,
            q: $('phSearch').value.trim(),
            from: $('phFrom').value || '',
            to: $('phTo').value || ''
        });
        if (!result.ok) {
            rows = [];
            total = 0;
            totalAll = 0;
            pagination = { page: 1, pageSize: pageSize, total: 0, totalPages: 1 };
            setError(result.message || 'Gagal memuat riwayat pengambilan.');
        } else {
            setError('');
            rows = (result.data && result.data.rows) || [];
            total = Number((result.data && result.data.total) || 0);
            totalAll = Number((result.data && result.data.totalAll) || total);
            pagination = (result.data && result.data.pagination) || { page: page, pageSize: pageSize, total: total, totalPages: 1 };
            page = pagination.page || page;
        }
        render();
    }

    function renderPager() {
        var pager = $('phPager');
        var p = Number(pagination.page || 1);
        var pages = Math.max(1, Number(pagination.totalPages || 1));
        if (!total) { pager.innerHTML = ''; return; }
        if (pages <= 1) { pager.innerHTML = '<span class="us-count">Menampilkan semua ' + total + '</span>'; return; }
        var from = (p - 1) * pageSize + 1;
        var to = Math.min(total, p * pageSize);
        pager.innerHTML = '<span class="us-count">Menampilkan ' + from + '-' + to + ' dari ' + total + '</span><span class="lm-pages">' +
            '<button type="button" class="btn btn-outline" data-page="' + (p - 1) + '"' + (p <= 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya"><i class="bi bi-chevron-left"></i></button>' +
            '<b>' + p + ' / ' + pages + '</b>' +
            '<button type="button" class="btn btn-outline" data-page="' + (p + 1) + '"' + (p >= pages ? ' disabled' : '') + ' aria-label="Halaman berikutnya"><i class="bi bi-chevron-right"></i></button></span>';
    }

    function render() {
        $('phRows').innerHTML = rows.map(function (r) {
            return '<tr data-id="' + Number(r.id) + '">'
                + '<td data-label="Peserta"><strong>' + esc(r.name || '-') + '</strong></td>'
                + '<td data-label="Nomor">' + esc(r.number || '-') + '</td>'
                + '<td data-label="Kursus"><span>' + esc(r.course || '-')
                + (r.className ? '<small>' + esc(r.className) + '</small>' : '') + '</span></td>'
                + '<td data-label="Diambil">' + esc(formatTime(r.pickedUpAt)) + '</td>'
                + '<td data-label="Petugas">' + esc(r.pickedUpBy || '-') + '</td>'
                + '<td data-label="Foto"><button type="button" class="btn btn-outline ph-view" aria-label="Lihat foto bukti '
                + esc(r.name) + '"><i class="bi bi-image"></i> Lihat</button></td>'
                + '</tr>';
        }).join('');

        $('phCount').textContent = 'Menampilkan ' + rows.length + ' dari ' + total + ' pengambilan' + (totalAll !== total ? ' (total ' + totalAll + ')' : '');
        renderPager();

        var empty = $('phEmpty');
        empty.hidden = rows.length > 0 || !$('phError').hidden;
        empty.textContent = totalAll > 0
            ? 'Tidak ada data yang cocok dengan pencarian atau tanggal.'
            : 'Belum ada sertifikat yang diambil.';
    }

    function detail(label, value) {
        return '<div><dt>' + esc(label) + '</dt><dd>' + esc(value || '-') + '</dd></div>';
    }

    function openModal(r) {
        lastFocus = document.activeElement;
        $('phModalSub').textContent = (r.name || '-') + ' - ' + (r.number || '-');
        $('phDetail').innerHTML = detail('Peserta', r.name)
            + detail('Nomor sertifikat', r.number)
            + detail('Kursus', r.course)
            + detail('Angkatan', r.className)
            + detail('Tanggal terbit', formatDay(r.issuedAt))
            + detail('Waktu ambil', formatTime(r.pickedUpAt))
            + detail('Petugas', r.pickedUpBy)
            + detail('Catatan', r.note);

        var img = $('phPhoto');
        var status = $('phPhotoStatus');
        img.hidden = true;
        img.removeAttribute('src');
        status.hidden = false;
        if (r.hasPhoto) {
            status.textContent = 'Memuat foto...';
            img.alt = 'Foto bukti pengambilan sertifikat ' + (r.name || '');
            img.onload = function () { img.hidden = false; status.hidden = true; };
            img.onerror = function () { status.textContent = 'Foto bukti tidak ditemukan di server.'; };
            img.src = base + '/api/index.php?action=certificate.pickup_photo&id=' + Number(r.id);
        } else {
            img.onload = img.onerror = null;
            status.textContent = 'Tidak ada foto bukti.';
        }

        $('phModal').style.display = 'flex';
        document.body.style.overflow = 'hidden';
        $('phModalClose').focus();
    }

    function closeModal() {
        if ($('phModal').style.display === 'none') return;
        $('phModal').style.display = 'none';
        document.body.style.overflow = '';
        if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    }

    $('phRows').addEventListener('click', function (e) {
        var tr = e.target.closest('tr[data-id]');
        if (!tr) return;
        var id = Number(tr.getAttribute('data-id'));
        var row = rows.filter(function (r) { return Number(r.id) === id; })[0];
        if (row) openModal(row);
    });

    $('phModalClose').addEventListener('click', closeModal);
    $('phModal').addEventListener('click', function (e) { if (e.target === $('phModal')) closeModal(); });
    document.addEventListener('keydown', function (e) {
        if ($('phModal').style.display === 'none') return;
        if (e.key === 'Escape') closeModal();
        if (e.key === 'Tab') { e.preventDefault(); $('phModalClose').focus(); }
    });

    var timer = null;
    function queueLoad() { clearTimeout(timer); timer = setTimeout(function () { page = 1; load(); }, 250); }
    $('phSearch').addEventListener('input', queueLoad);
    $('phFrom').addEventListener('change', function () { page = 1; load(); });
    $('phTo').addEventListener('change', function () { page = 1; load(); });
    $('phRefresh').addEventListener('click', function () { load(); });
    $('phPager').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-page]');
        if (!btn || btn.disabled) return;
        page = Number(btn.getAttribute('data-page')) || 1;
        load();
    });

    load();
});
