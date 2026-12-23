// Direktori: assets/js/pages/admin/certificate-pickups.js
// ELIPS LMS - riwayat pengambilan sertifikat (khusus admin) + modal foto bukti.
document.addEventListener('DOMContentLoaded', function () {
    var user = ELIPS.getSessionUser();
    if (!user || !(user.role === 'admin' || window.ELIPS_PAGE_GRANTED)) return;

    var $ = function (id) { return document.getElementById(id); };
    var base = (typeof window.ELIPS_BASE === 'string' ? window.ELIPS_BASE : '');
    var rows = [];
    var total = 0;
    var lastFocus = null;

    function esc(v) { return ELIPS.escapeHtml(v === null || v === undefined ? '' : String(v)); }

    // Server mengirim waktu UTC; tampilkan dalam WIB.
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
    // Tanggal WIB berbentuk YYYY-MM-DD, sebanding dengan nilai <input type="date">.
    function dayKey(iso) {
        var d = iso ? new Date(iso) : null;
        if (!d || isNaN(d.getTime())) return '';
        return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
    }

    function setError(message) {
        var el = $('phError');
        el.textContent = message || '';
        el.hidden = !message;
    }

    // ---------- Daftar ----------

    function load() {
        var result = ELIPS.api.call('cert.pickup.history', {});
        if (!result.ok) {
            rows = [];
            total = 0;
            setError(result.message || 'Gagal memuat riwayat pengambilan.');
        } else {
            setError('');
            rows = (result.data && result.data.rows) || [];
            total = (result.data && result.data.total) || rows.length;
        }
        render();
    }

    function filtered() {
        var q = $('phSearch').value.trim().toLowerCase();
        var from = $('phFrom').value;
        var to = $('phTo').value;
        return rows.filter(function (r) {
            var day = dayKey(r.pickedUpAt);
            if (from && day < from) return false;
            if (to && day > to) return false;
            if (!q) return true;
            return [r.name, r.number, r.course, r.className, r.pickedUpBy, r.note]
                .join(' ').toLowerCase().indexOf(q) !== -1;
        });
    }

    function render() {
        var list = filtered();
        $('phRows').innerHTML = list.map(function (r) {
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

        var count = 'Menampilkan ' + list.length + ' dari ' + total + ' pengambilan';
        if (total > rows.length) count += ' (daftar memuat ' + rows.length + ' yang terbaru)';
        $('phCount').textContent = count;

        var empty = $('phEmpty');
        empty.hidden = list.length > 0 || !$('phError').hidden;
        empty.textContent = rows.length
            ? 'Tidak ada data yang cocok dengan pencarian atau tanggal.'
            : 'Belum ada sertifikat yang diambil.';
    }

    // ---------- Modal foto ----------

    function detail(label, value) {
        return '<div><dt>' + esc(label) + '</dt><dd>' + esc(value || '-') + '</dd></div>';
    }

    function openModal(r) {
        lastFocus = document.activeElement;
        $('phModalSub').textContent = (r.name || '-') + ' · ' + (r.number || '-');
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
            status.textContent = 'Memuat foto…';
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

    // Klik di mana saja pada baris (termasuk tombol "Lihat") membuka modal.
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
        // Tombol tutup adalah satu-satunya kontrol di modal: tahan fokus di sana.
        if (e.key === 'Tab') { e.preventDefault(); $('phModalClose').focus(); }
    });

    ['phSearch', 'phFrom', 'phTo'].forEach(function (id) { $(id).addEventListener('input', render); });
    $('phRefresh').addEventListener('click', load);

    load();
});